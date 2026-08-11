import request from 'supertest';
import app from '../src/app';
import { User } from '../src/models/User';
import { RefreshToken } from '../src/models/RefreshToken';
import { hashPassword } from '../src/utils/password';

describe('Authentication API', () => {
  const testUser = {
    name: 'Test Admin',
    email: 'admin@test.com',
    password: 'Password123!',
    role: 'ADMIN',
  };

  beforeEach(async () => {
    const hashedPassword = await hashPassword(testUser.password);
    await User.create({
      name: testUser.name,
      email: testUser.email,
      passwordHash: hashedPassword,
      role: testUser.role,
      isActive: true,
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(testUser.email);
      expect(response.body.data.accessToken).toBeDefined();
      
      // Should set refresh token cookie
      const setCookie = response.headers['set-cookie'];
      expect(setCookie).toBeDefined();
      expect((setCookie as unknown as string[]).join(';')).toMatch(/refreshToken=/);
    });

    it('should fail with wrong password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'WrongPassword123!',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should fail with unknown email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'unknown@test.com',
          password: testUser.password,
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should clear refresh token cookie and revoke token', async () => {
      // First login
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        });

      const cookies = loginRes.headers['set-cookie'];
      
      // Check that a refresh token exists in DB
      const activeTokensBefore = await RefreshToken.countDocuments({ revokedAt: null });
      expect(activeTokensBefore).toBe(1);

      // Then logout
      const logoutRes = await request(app)
        .post('/api/auth/logout')
        .set('Cookie', cookies);

      expect(logoutRes.status).toBe(200);
      expect(logoutRes.body.success).toBe(true);
      expect((logoutRes.headers['set-cookie'] as unknown as string[]).join(';')).toMatch(/refreshToken=;/);

      // Check that token was revoked in DB
      const activeTokensAfter = await RefreshToken.countDocuments({ revokedAt: null });
      expect(activeTokensAfter).toBe(0);
    });
  });
});
