import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { hashPassword } from '../src/utils/password';
import { User } from '../src/models/User';
import { Project } from '../src/models/Project';
import { Task } from '../src/models/Task';
import { AuditLog } from '../src/models/AuditLog';
import { UserRole, ProjectStatus, TaskStatus, TaskPriority, AuditAction } from '../src/config/constants';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nexacrm';

/**
 * Development-only password for all seed accounts.
 * DO NOT use in production.
 */
const DEV_PASSWORD = 'NexaCRM@2024!';

async function seed() {
  try {
    console.log('🌱 Starting database seed...');
    console.log(`📦 Connecting to: ${MONGODB_URI}`);

    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Task.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // Hash password once
    const passwordHash = await hashPassword(DEV_PASSWORD);

    // ─── Create Users ────────────────────────────────────────
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@nexacrm.local',
        passwordHash,
        role: UserRole.ADMIN,
        isActive: true,
      },
      {
        name: 'Sarah Chen',
        email: 'manager@nexacrm.local',
        passwordHash,
        role: UserRole.MANAGER,
        isActive: true,
      },
      {
        name: 'James Wilson',
        email: 'employee@nexacrm.local',
        passwordHash,
        role: UserRole.EMPLOYEE,
        isActive: true,
      },
      {
        name: 'Emily Rodriguez',
        email: 'emily.rodriguez@nexacrm.local',
        passwordHash,
        role: UserRole.MANAGER,
        isActive: true,
      },
      {
        name: 'Michael Thompson',
        email: 'michael.thompson@nexacrm.local',
        passwordHash,
        role: UserRole.EMPLOYEE,
        isActive: true,
      },
      {
        name: 'Priya Sharma',
        email: 'priya.sharma@nexacrm.local',
        passwordHash,
        role: UserRole.EMPLOYEE,
        isActive: true,
      },
      {
        name: 'David Kim',
        email: 'david.kim@nexacrm.local',
        passwordHash,
        role: UserRole.EMPLOYEE,
        isActive: true,
      },
      {
        name: 'Lisa Anderson',
        email: 'lisa.anderson@nexacrm.local',
        passwordHash,
        role: UserRole.EMPLOYEE,
        isActive: false, // Deactivated user for testing
      },
    ]);

    console.log(`👥 Created ${users.length} users`);

    const [admin, manager1, employee1, manager2, employee2, employee3, employee4] = users;

    // ─── Create Projects ─────────────────────────────────────
    const projects = await Project.create([
      {
        name: 'E-Commerce Platform Redesign',
        description: 'Complete overhaul of the customer-facing e-commerce platform with modern UI/UX, improved performance, and mobile-first design approach.',
        status: ProjectStatus.ACTIVE,
        createdBy: manager1._id,
        members: [manager1._id, employee1._id, employee2._id, employee3._id],
      },
      {
        name: 'Mobile Banking App',
        description: 'Native mobile application for banking services including account management, transfers, bill payments, and real-time notifications.',
        status: ProjectStatus.ACTIVE,
        createdBy: manager2._id,
        members: [manager2._id, employee2._id, employee4._id],
      },
      {
        name: 'Internal HR Portal',
        description: 'Employee self-service portal for leave management, timesheet tracking, performance reviews, and company announcements.',
        status: ProjectStatus.PLANNING,
        createdBy: manager1._id,
        members: [manager1._id, employee1._id],
      },
      {
        name: 'Data Analytics Dashboard',
        description: 'Real-time analytics dashboard for business intelligence with interactive charts, KPI tracking, and automated reporting.',
        status: ProjectStatus.COMPLETED,
        createdBy: admin._id,
        members: [admin._id, manager1._id, employee3._id],
      },
      {
        name: 'API Gateway Migration',
        description: 'Migrate legacy REST APIs to a modern API gateway with rate limiting, caching, authentication, and monitoring capabilities.',
        status: ProjectStatus.ON_HOLD,
        createdBy: manager2._id,
        members: [manager2._id, employee4._id, employee1._id],
      },
    ]);

    console.log(`📁 Created ${projects.length} projects`);

    // ─── Create Tasks ────────────────────────────────────────
    const now = new Date();
    const daysFromNow = (days: number) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    const tasks = await Task.create([
      // E-Commerce Platform Redesign tasks
      {
        title: 'Design new product listing page',
        description: 'Create wireframes and high-fidelity mockups for the product listing page with filters, search, and grid/list view options.',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.HIGH,
        projectId: projects[0]._id,
        assignedTo: employee1._id,
        createdBy: manager1._id,
        dueDate: daysFromNow(-5),
      },
      {
        title: 'Implement shopping cart API',
        description: 'Build RESTful API endpoints for cart management including add, remove, update quantity, and checkout flow.',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.URGENT,
        projectId: projects[0]._id,
        assignedTo: employee2._id,
        createdBy: manager1._id,
        dueDate: daysFromNow(3),
      },
      {
        title: 'Set up payment gateway integration',
        description: 'Integrate Stripe payment processing with support for credit cards, Apple Pay, and Google Pay.',
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
        projectId: projects[0]._id,
        assignedTo: employee3._id,
        createdBy: manager1._id,
        dueDate: daysFromNow(10),
      },
      {
        title: 'Build product search with Elasticsearch',
        description: 'Implement full-text search with autocomplete, faceted navigation, and relevance scoring.',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.MEDIUM,
        projectId: projects[0]._id,
        assignedTo: employee1._id,
        createdBy: manager1._id,
        dueDate: daysFromNow(7),
      },
      {
        title: 'Write unit tests for cart service',
        description: 'Achieve 90% code coverage for the shopping cart service layer.',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        projectId: projects[0]._id,
        assignedTo: employee2._id,
        createdBy: manager1._id,
        dueDate: daysFromNow(14),
      },
      {
        title: 'Performance optimization audit',
        description: 'Analyze and optimize page load times, implement lazy loading, image optimization, and code splitting.',
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
        projectId: projects[0]._id,
        assignedTo: employee1._id,
        createdBy: manager1._id,
        dueDate: daysFromNow(21),
      },

      // Mobile Banking App tasks
      {
        title: 'Design login and authentication flow',
        description: 'Create UX flow for biometric login, PIN entry, MFA setup, and password recovery.',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.URGENT,
        projectId: projects[1]._id,
        assignedTo: employee2._id,
        createdBy: manager2._id,
        dueDate: daysFromNow(-10),
      },
      {
        title: 'Implement account overview screen',
        description: 'Build the main dashboard showing account balances, recent transactions, and quick action buttons.',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        projectId: projects[1]._id,
        assignedTo: employee4._id,
        createdBy: manager2._id,
        dueDate: daysFromNow(5),
      },
      {
        title: 'Build fund transfer module',
        description: 'Implement internal and external fund transfers with beneficiary management and scheduling.',
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
        projectId: projects[1]._id,
        assignedTo: employee2._id,
        createdBy: manager2._id,
        dueDate: daysFromNow(15),
      },
      {
        title: 'Push notification service setup',
        description: 'Set up FCM for Android and APNs for iOS. Create notification templates for transactions, alerts, and promotions.',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        projectId: projects[1]._id,
        assignedTo: employee4._id,
        createdBy: manager2._id,
        dueDate: daysFromNow(20),
      },
      {
        title: 'Security penetration testing',
        description: 'Conduct thorough security testing including OWASP mobile top 10, SSL pinning, and data encryption verification.',
        status: TaskStatus.TODO,
        priority: TaskPriority.URGENT,
        projectId: projects[1]._id,
        assignedTo: employee2._id,
        createdBy: manager2._id,
        dueDate: daysFromNow(25),
      },

      // Internal HR Portal tasks
      {
        title: 'Design leave management module',
        description: 'Create UI for leave application, approval workflow, leave balance display, and calendar integration.',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        projectId: projects[2]._id,
        assignedTo: employee1._id,
        createdBy: manager1._id,
        dueDate: daysFromNow(30),
      },
      {
        title: 'Build employee directory API',
        description: 'API for searching employees by name, department, role with pagination and profile photos.',
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
        projectId: projects[2]._id,
        assignedTo: employee1._id,
        createdBy: manager1._id,
        dueDate: daysFromNow(35),
      },

      // Data Analytics Dashboard tasks
      {
        title: 'Set up data pipeline with Apache Kafka',
        description: 'Configure Kafka topics, producers, and consumers for real-time data streaming.',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.HIGH,
        projectId: projects[3]._id,
        assignedTo: employee3._id,
        createdBy: admin._id,
        dueDate: daysFromNow(-20),
      },
      {
        title: 'Build interactive chart components',
        description: 'Create reusable D3.js chart components for line, bar, pie, and scatter plots.',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.HIGH,
        projectId: projects[3]._id,
        assignedTo: employee3._id,
        createdBy: admin._id,
        dueDate: daysFromNow(-15),
      },
      {
        title: 'Implement KPI tracking module',
        description: 'Build configurable KPI widgets with threshold alerts and historical trending.',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.MEDIUM,
        projectId: projects[3]._id,
        assignedTo: employee3._id,
        createdBy: manager1._id,
        dueDate: daysFromNow(-8),
      },
      {
        title: 'Generate automated PDF reports',
        description: 'Scheduled report generation with customizable templates and email distribution.',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.LOW,
        projectId: projects[3]._id,
        assignedTo: employee3._id,
        createdBy: manager1._id,
        dueDate: daysFromNow(-3),
      },

      // API Gateway Migration tasks
      {
        title: 'Audit existing API endpoints',
        description: 'Document all existing REST endpoints, their parameters, authentication methods, and usage statistics.',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.HIGH,
        projectId: projects[4]._id,
        assignedTo: employee4._id,
        createdBy: manager2._id,
        dueDate: daysFromNow(-12),
      },
      {
        title: 'Set up Kong API Gateway',
        description: 'Install and configure Kong gateway with plugins for rate limiting, authentication, and logging.',
        status: TaskStatus.REVIEW,
        priority: TaskPriority.HIGH,
        projectId: projects[4]._id,
        assignedTo: employee1._id,
        createdBy: manager2._id,
        dueDate: daysFromNow(2),
      },
      {
        title: 'Migrate user service APIs',
        description: 'Route user management APIs through the gateway with proper authentication and rate limiting.',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        projectId: projects[4]._id,
        assignedTo: employee4._id,
        createdBy: manager2._id,
        dueDate: daysFromNow(18),
      },
      {
        title: 'Set up API monitoring and alerting',
        description: 'Configure Grafana dashboards for API metrics, latency tracking, and error rate alerting.',
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
        projectId: projects[4]._id,
        assignedTo: employee1._id,
        createdBy: manager2._id,
        dueDate: daysFromNow(28),
      },
      {
        title: 'Load testing and capacity planning',
        description: 'Conduct load tests with k6, identify bottlenecks, and document scaling recommendations.',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        projectId: projects[4]._id,
        assignedTo: employee4._id,
        createdBy: manager2._id,
        dueDate: daysFromNow(35),
      },
    ]);

    console.log(`📝 Created ${tasks.length} tasks`);

    // ─── Create Sample Audit Logs ────────────────────────────
    const auditLogs = await AuditLog.create([
      {
        userId: admin._id,
        action: AuditAction.USER_CREATED,
        resource: 'user',
        resourceId: manager1._id.toString(),
        metadata: { name: 'Sarah Chen', role: 'MANAGER' },
        ipAddress: '192.168.1.1',
      },
      {
        userId: admin._id,
        action: AuditAction.USER_CREATED,
        resource: 'user',
        resourceId: employee1._id.toString(),
        metadata: { name: 'James Wilson', role: 'EMPLOYEE' },
        ipAddress: '192.168.1.1',
      },
      {
        userId: manager1._id,
        action: AuditAction.PROJECT_CREATED,
        resource: 'project',
        resourceId: projects[0]._id.toString(),
        metadata: { name: 'E-Commerce Platform Redesign' },
        ipAddress: '192.168.1.10',
      },
      {
        userId: manager1._id,
        action: AuditAction.TASK_CREATED,
        resource: 'task',
        metadata: { title: 'Design new product listing page' },
        ipAddress: '192.168.1.10',
      },
      {
        userId: admin._id,
        action: AuditAction.LOGIN_SUCCESS,
        resource: 'auth',
        ipAddress: '192.168.1.1',
      },
      {
        userId: manager2._id,
        action: AuditAction.PROJECT_CREATED,
        resource: 'project',
        resourceId: projects[1]._id.toString(),
        metadata: { name: 'Mobile Banking App' },
        ipAddress: '192.168.1.20',
      },
      {
        userId: employee1._id,
        action: AuditAction.TASK_STATUS_CHANGED,
        resource: 'task',
        metadata: { oldStatus: 'TODO', newStatus: 'COMPLETED' },
        ipAddress: '192.168.1.30',
      },
      {
        userId: admin._id,
        action: AuditAction.ROLE_CHANGED,
        resource: 'user',
        resourceId: employee2._id.toString(),
        metadata: { oldRole: 'EMPLOYEE', newRole: 'EMPLOYEE' },
        ipAddress: '192.168.1.1',
      },
    ]);

    console.log(`📋 Created ${auditLogs.length} audit log entries`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📧 Test Credentials:');
    console.log('─────────────────────────────────');
    console.log(`Admin:    admin@nexacrm.local    / ${DEV_PASSWORD}`);
    console.log(`Manager:  manager@nexacrm.local  / ${DEV_PASSWORD}`);
    console.log(`Employee: employee@nexacrm.local / ${DEV_PASSWORD}`);
    console.log('─────────────────────────────────\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
