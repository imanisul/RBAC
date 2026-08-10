import { Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { AuthenticatedRequest } from '../types';
import { config } from '../config';
import { parseDuration } from '../utils/jwt';

/**
 * Cookie options for tokens.
 */
const getCookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: config.isProduction,
  sameSite: config.isProduction ? ('strict' as const) : ('lax' as const),
  maxAge,
  path: '/',
});

export class AuthController {
  async login(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password, req);

      // Set HTTP-only cookies
      const accessMaxAge = parseDuration(config.accessTokenExpiresIn);
      const refreshMaxAge = parseDuration(config.refreshTokenExpiresIn);

      res.cookie('accessToken', result.accessToken, getCookieOptions(accessMaxAge));
      res.cookie('refreshToken', result.refreshToken, getCookieOptions(refreshMaxAge));

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: result.user,
          accessToken: result.accessToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async logout(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const refreshToken = req.cookies?.refreshToken;
      await authService.logout(refreshToken, req.user!._id, req);

      // Clear cookies
      res.clearCookie('accessToken', { path: '/' });
      res.clearCookie('refreshToken', { path: '/' });

      res.json({
        success: true,
        message: 'Logged out successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async refresh(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;

      if (!refreshToken) {
        res.status(401).json({
          success: false,
          message: 'Refresh token is required',
        });
        return;
      }

      const result = await authService.refresh(refreshToken, req);

      // Set new cookies
      const accessMaxAge = parseDuration(config.accessTokenExpiresIn);
      const refreshMaxAge = parseDuration(config.refreshTokenExpiresIn);

      res.cookie('accessToken', result.accessToken, getCookieOptions(accessMaxAge));
      res.cookie('refreshToken', result.refreshToken, getCookieOptions(refreshMaxAge));

      res.json({
        success: true,
        message: 'Token refreshed successfully',
        data: {
          accessToken: result.accessToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getMe(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await authService.getMe(req.user!._id);

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();
