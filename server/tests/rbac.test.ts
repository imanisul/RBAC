import request from 'supertest';
import app from '../src/app';
import { User } from '../src/models/User';
import { hashPassword } from '../src/utils/password';
import { signAccessToken } from '../src/utils/jwt';

describe('RBAC Security Tests', () => {
  let adminToken: string;
  let managerToken: string;
  let employeeToken: string;

  beforeEach(async () => {
    const passwordHash = await hashPassword('Password123!');
    
    const admin = await User.create({ name: 'Admin', email: 'admin@test.com', passwordHash, role: 'ADMIN', isActive: true });
    const manager = await User.create({ name: 'Manager', email: 'manager@test.com', passwordHash, role: 'MANAGER', isActive: true });
    const employee = await User.create({ name: 'Employee', email: 'employee@test.com', passwordHash, role: 'EMPLOYEE', isActive: true });

    adminToken = signAccessToken({ userId: admin._id.toString(), role: admin.role });
    managerToken = signAccessToken({ userId: manager._id.toString(), role: manager.role });
    employeeToken = signAccessToken({ userId: employee._id.toString(), role: employee.role });
  });

  describe('GET /api/users - Admin API', () => {
    it('should allow ADMIN to access', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(res.status).toBe(200);
    });

    it('should allow MANAGER access (200)', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${managerToken}`);
      
      expect(res.status).toBe(200);
    });

    it('should deny EMPLOYEE access (403)', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${employeeToken}`);
      
      expect(res.status).toBe(403);
    });
    
    it('should deny unauthenticated access (401)', async () => {
      const res = await request(app).get('/api/users');
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/projects - Manager API', () => {
    it('should allow MANAGER to create projects', async () => {
      const res = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          name: 'Test Project',
          description: 'A test project description that is long enough.',
          status: 'PLANNING',
          members: []
        });
      
      expect(res.status).toBe(201);
    });

    it('should deny EMPLOYEE access to create projects', async () => {
      const res = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          name: 'Test Project',
          description: 'A test project description that is long enough.',
          status: 'PLANNING',
          members: []
        });
      
      expect(res.status).toBe(403);
    });
  });

  describe('Role Escalation Attack', () => {
    it('should reject mass assignment of role by unauthorized users', async () => {
      // Create another user to update
      const employee = await User.findOne({ email: 'employee@test.com' });
      
      // We try to patch the user to be an ADMIN
      const res = await request(app)
        .patch(`/api/users/${employee?._id}`)
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          role: 'ADMIN',
          name: 'Hacked Name'
        });
        
      // Only Admins can patch users
      expect(res.status).toBe(403);
    });
  });
});
