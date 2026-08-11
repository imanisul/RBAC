import request from 'supertest';
import app from '../src/app';
import { User } from '../src/models/User';
import { Project } from '../src/models/Project';
import { hashPassword } from '../src/utils/password';
import { signAccessToken } from '../src/utils/jwt';

describe('CRUD API Tests', () => {
  let adminToken: string;
  let adminId: string;
  let projectId: string;

  beforeEach(async () => {
    const passwordHash = await hashPassword('Password123!');
    const admin = await User.create({ name: 'Admin', email: 'admin@test.com', passwordHash, role: 'ADMIN', isActive: true });
    
    adminId = admin._id.toString();
    adminToken = signAccessToken({ userId: adminId, role: admin.role });
  });

  describe('Project CRUD', () => {
    it('should create a project successfully', async () => {
      const res = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'New Project',
          description: 'Project description testing.',
          status: 'PLANNING',
          members: [adminId]
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('New Project');
      
      projectId = res.body.data._id;
    });

    it('should read projects successfully', async () => {
      // Create first
      const project = await Project.create({
        name: 'Another Project',
        description: 'Test',
        status: 'ACTIVE',
        createdBy: adminId,
        members: [adminId]
      });

      const res = await request(app)
        .get('/api/projects')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Task CRUD', () => {
    beforeEach(async () => {
      const project = await Project.create({
        name: 'Task Project',
        description: 'Test',
        status: 'ACTIVE',
        createdBy: adminId,
        members: [adminId]
      });
      projectId = project._id.toString();
    });

    it('should create a task under a project', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'First Task',
          description: 'Task description',
          status: 'TODO',
          priority: 'HIGH',
          projectId: projectId,
          assignedTo: adminId
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('First Task');
    });
    
    it('should fail to create task with invalid priority', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Invalid Task',
          status: 'TODO',
          priority: 'INVALID_PRIORITY',
          projectId: projectId
        });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });
  });
});
