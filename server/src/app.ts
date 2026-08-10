import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { config } from './config';
import { generalLimiter } from './middlewares/rateLimiter';
import { errorHandler } from './middlewares/errorHandler';

// Route imports
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import projectRoutes from './routes/project.routes';
import taskRoutes from './routes/task.routes';
import auditLogRoutes from './routes/auditLog.routes';

const app = express();

// ─── Security Middleware ─────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: config.frontendUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ─── Rate Limiting ───────────────────────────────────────────
app.use(generalLimiter);

// ─── Body Parsing ────────────────────────────────────────────
app.use(express.json({ limit: '10kb' })); // Limit request body size
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// ─── Logging ─────────────────────────────────────────────────
if (config.isDevelopment) {
  app.use(morgan('dev'));
}

// ─── Health Check ────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'NexaCRM API is running', timestamp: new Date().toISOString() });
});

// ─── API Routes ──────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/audit-logs', auditLogRoutes);

// ─── Dashboard Stats Route ──────────────────────────────────
import { authenticate } from './middlewares/authenticate';
import { AuthenticatedRequest } from './types';
import { User, Project, Task, AuditLog } from './models';
import { UserRole } from './config/constants';

app.get('/api/dashboard/stats', authenticate, async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = req.user!;
    let stats: Record<string, unknown> = {};

    if (user.role === UserRole.ADMIN) {
      const [totalUsers, activeUsers, totalProjects, activeProjects, totalTasks, completedTasks, pendingTasks, recentActivity] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ isActive: true }),
        Project.countDocuments(),
        Project.countDocuments({ status: 'ACTIVE' }),
        Task.countDocuments(),
        Task.countDocuments({ status: 'COMPLETED' }),
        Task.countDocuments({ status: { $in: ['TODO', 'IN_PROGRESS'] } }),
        AuditLog.find().sort({ createdAt: -1 }).limit(10).populate('userId', 'name email').lean(),
      ]);
      stats = { totalUsers, activeUsers, totalProjects, activeProjects, totalTasks, completedTasks, pendingTasks, recentActivity };
    } else if (user.role === UserRole.MANAGER) {
      const myProjects = await Project.find({
        $or: [{ createdBy: user._id }, { members: user._id }],
      }).select('_id');
      const projectIds = myProjects.map((p) => p._id);
      const [totalProjects, activeTasks, completedTasks, teamMembers, recentActivity] = await Promise.all([
        myProjects.length,
        Task.countDocuments({ projectId: { $in: projectIds }, status: { $in: ['TODO', 'IN_PROGRESS', 'REVIEW'] } }),
        Task.countDocuments({ projectId: { $in: projectIds }, status: 'COMPLETED' }),
        Project.distinct('members', { _id: { $in: projectIds } }),
        AuditLog.find({ $or: [{ userId: user._id }, { resource: { $in: ['project', 'task'] } }] })
          .sort({ createdAt: -1 }).limit(10).populate('userId', 'name email').lean(),
      ]);
      stats = { totalProjects, activeTasks, completedTasks, teamSize: teamMembers.length, recentActivity };
    } else {
      const [myTasks, completedTasks, inProgressTasks, todoTasks, myProjects, recentActivity] = await Promise.all([
        Task.countDocuments({ assignedTo: user._id }),
        Task.countDocuments({ assignedTo: user._id, status: 'COMPLETED' }),
        Task.countDocuments({ assignedTo: user._id, status: 'IN_PROGRESS' }),
        Task.countDocuments({ assignedTo: user._id, status: 'TODO' }),
        Project.countDocuments({ members: user._id }),
        AuditLog.find({ userId: user._id }).sort({ createdAt: -1 }).limit(10).populate('userId', 'name email').lean(),
      ]);
      stats = { myTasks, completedTasks, inProgressTasks, todoTasks, myProjects, recentActivity };
    }

    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
});

// ─── 404 Handler ─────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ─── Global Error Handler ────────────────────────────────────
app.use(errorHandler);

export default app;
