import { Request } from 'express';
import { User } from '../models';
import { RefreshToken } from '../models';
import { comparePassword, hashPassword } from '../utils/password';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  parseDuration,
} from '../utils/jwt';
import { createAuditLog } from '../utils/auditLog';
import { AuditAction } from '../config/constants';
import { config } from '../config';
import { AppError } from '../middlewares/errorHandler';

export class AuthService {
  /**
   * Login: validate credentials, generate tokens, store hashed refresh token.
   */
  async login(email: string, password: string, req: Request) {
    // Generic error message to avoid user enumeration
    const genericError = 'Invalid email or password';

    // Find user with password field included
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    if (!user) {
      // Log failed attempt even if user doesn't exist
      await createAuditLog({
        action: AuditAction.LOGIN_FAILED,
        resource: 'auth',
        metadata: { email },
        req,
      });
      throw new AppError(genericError, 401);
    }

    if (!user.isActive) {
      await createAuditLog({
        userId: user._id.toString(),
        action: AuditAction.LOGIN_FAILED,
        resource: 'auth',
        metadata: { reason: 'Account deactivated' },
        req,
      });
      throw new AppError('Your account has been deactivated. Please contact an administrator.', 401);
    }

    // Compare password
    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      await createAuditLog({
        userId: user._id.toString(),
        action: AuditAction.LOGIN_FAILED,
        resource: 'auth',
        req,
      });
      throw new AppError(genericError, 401);
    }

    // Generate tokens
    const payload = { userId: user._id.toString(), role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    // Store hashed refresh token
    const tokenHash = hashToken(refreshToken);
    const expiresAt = new Date(
      Date.now() + parseDuration(config.refreshTokenExpiresIn)
    );

    await RefreshToken.create({
      userId: user._id,
      tokenHash,
      expiresAt,
    });

    // Audit log
    await createAuditLog({
      userId: user._id.toString(),
      action: AuditAction.LOGIN_SUCCESS,
      resource: 'auth',
      req,
    });

    // Return user data (no password)
    const userData = user.toJSON();

    return { accessToken, refreshToken, user: userData };
  }

  /**
   * Logout: revoke the refresh token and clear cookies.
   */
  async logout(refreshToken: string | undefined, userId: string, req: Request) {
    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await RefreshToken.updateOne(
        { tokenHash, userId, revokedAt: null },
        { revokedAt: new Date() }
      );
    }

    await createAuditLog({
      userId,
      action: AuditAction.LOGOUT,
      resource: 'auth',
      req,
    });
  }

  /**
   * Refresh: verify refresh token, rotate (revoke old, issue new).
   */
  async refresh(oldRefreshToken: string, req: Request) {
    // Verify the JWT signature
    let decoded;
    try {
      decoded = verifyRefreshToken(oldRefreshToken);
    } catch {
      throw new AppError('Invalid refresh token', 401);
    }

    // Find the stored hashed token
    const oldHash = hashToken(oldRefreshToken);
    const storedToken = await RefreshToken.findOne({
      tokenHash: oldHash,
      userId: decoded.userId,
    });

    if (!storedToken) {
      // Token reuse detection: if we can't find the token, it may have been stolen
      // Revoke ALL refresh tokens for this user as a precaution
      await RefreshToken.updateMany(
        { userId: decoded.userId, revokedAt: null },
        { revokedAt: new Date() }
      );
      throw new AppError('Invalid refresh token. All sessions have been revoked.', 401);
    }

    if (storedToken.revokedAt) {
      // Token was already revoked — possible token theft
      await RefreshToken.updateMany(
        { userId: decoded.userId, revokedAt: null },
        { revokedAt: new Date() }
      );
      throw new AppError('Token reuse detected. All sessions have been revoked.', 401);
    }

    if (storedToken.expiresAt < new Date()) {
      throw new AppError('Refresh token has expired', 401);
    }

    // Check user still exists and is active
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      throw new AppError('User account is no longer valid', 401);
    }

    // Rotate: revoke old, issue new
    storedToken.revokedAt = new Date();
    await storedToken.save();

    const payload = { userId: user._id.toString(), role: user.role };
    const newAccessToken = signAccessToken(payload);
    const newRefreshToken = signRefreshToken(payload);

    const newHash = hashToken(newRefreshToken);
    const expiresAt = new Date(
      Date.now() + parseDuration(config.refreshTokenExpiresIn)
    );

    await RefreshToken.create({
      userId: user._id,
      tokenHash: newHash,
      expiresAt,
    });

    await createAuditLog({
      userId: user._id.toString(),
      action: AuditAction.TOKEN_REFRESH,
      resource: 'auth',
      req,
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  /**
   * Get current user profile.
   */
  async getMe(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user.toJSON();
  }
}

export const authService = new AuthService();
