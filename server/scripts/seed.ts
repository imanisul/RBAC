import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { User } from '../src/models/User';
import { Project } from '../src/models/Project';
import { Task } from '../src/models/Task';
import { AuditLog } from '../src/models/AuditLog';
import { UserRole, ProjectStatus, TaskStatus, TaskPriority, AuditAction } from '../src/config/constants';

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/rbac_db';
    console.log(`Connecting to MongoDB: ${mongoUri}`);
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB.');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
    await AuditLog.deleteMany({});

    // Password
    const passwordHash = await bcrypt.hash('Admin@12345', 10);

    console.log('Creating users...');
    
    // Create Admin
    const admin = await User.create({
      name: 'Anisul Admin',
      email: 'admin@nexacrm.local',
      passwordHash,
      role: UserRole.ADMIN,
      isActive: true,
    });

    // Create Managers
    const manager1 = await User.create({
      name: 'Sarah Manager',
      email: 'manager@nexacrm.local',
      passwordHash,
      role: UserRole.MANAGER,
      isActive: true,
    });

    const manager2 = await User.create({
      name: 'David Manager',
      email: 'manager2@nexacrm.local',
      passwordHash,
      role: UserRole.MANAGER,
      isActive: true,
    });

    // Create Employees
    const employees = [];
    for (let i = 1; i <= 5; i++) {
      const email = i === 1 ? 'employee@nexacrm.local' : `employee${i}@nexacrm.local`;
      const employee = await User.create({
        name: `Employee ${i}`,
        email,
        passwordHash,
        role: UserRole.EMPLOYEE,
        isActive: true,
      });
      employees.push(employee);
    }

    console.log('Creating projects...');
    const project1 = await Project.create({
      name: 'Q3 Marketing Campaign',
      description: 'Comprehensive marketing campaign for Q3 product launches.',
      status: ProjectStatus.ACTIVE,
      createdBy: manager1._id,
      members: [manager1._id, employees[0]._id, employees[1]._id],
    });

    const project2 = await Project.create({
      name: 'Platform Migration',
      description: 'Migrating legacy systems to the new NexaCRM cloud infrastructure.',
      status: ProjectStatus.PLANNING,
      createdBy: manager2._id,
      members: [manager2._id, employees[2]._id, employees[3]._id],
    });

    console.log('Creating tasks...');
    await Task.create([
      {
        title: 'Design Assets',
        description: 'Create social media assets for the campaign launch.',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        projectId: project1._id,
        assignee: employees[0]._id,
        createdBy: manager1._id,
        dueDate: new Date(Date.now() + 86400000 * 3), // 3 days from now
      },
      {
        title: 'Copywriting',
        description: 'Write ad copy for Facebook and Google Ads.',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        projectId: project1._id,
        assignee: employees[1]._id,
        createdBy: manager1._id,
        dueDate: new Date(Date.now() + 86400000 * 5),
      },
      {
        title: 'Database Schema',
        description: 'Design the new database schema for migration.',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.HIGH,
        projectId: project2._id,
        assignee: employees[2]._id,
        createdBy: manager2._id,
        dueDate: new Date(Date.now() - 86400000), // 1 day ago
      },
    ]);

    console.log('Creating audit logs...');
    await AuditLog.create([
      {
        userId: admin._id,
        action: AuditAction.USER_CREATED,
        resource: 'User',
        resourceId: manager1._id.toString(),
        metadata: { email: manager1.email, role: manager1.role },
        ipAddress: '127.0.0.1',
      },
      {
        userId: manager1._id,
        action: AuditAction.PROJECT_CREATED,
        resource: 'Project',
        resourceId: project1._id.toString(),
        metadata: { projectName: project1.name },
        ipAddress: '127.0.0.1',
      }
    ]);

    console.log('Database seeded successfully!');
    console.log(`
      Admin: admin@nexacrm.local
      Manager: manager@nexacrm.local
      Employee: employee@nexacrm.local
      Password for all: Admin@12345
    `);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
