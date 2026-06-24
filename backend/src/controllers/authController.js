const { validationResult } = require('express-validator');
const authService = require('../services/authService');
const { success, error } = require('../utils/response');
const { ValidationError } = require('../utils/errors');

const authController = {
  async register(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new ValidationError('Validation failed', errors.array());
      }

      const { email, password, firstName, lastName, role } = req.body;
      const result = await authService.registerUser({
        email, password, firstName, lastName, role,
      });

      success(res, result.user, 'Registration successful. Please verify your email.', 201);
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new ValidationError('Validation failed', errors.array());
      }

      const { email, password } = req.body;
      const ipAddress = req.ip;
      const deviceInfo = req.headers['user-agent'];

      const result = await authService.loginUser({
        email, password, ipAddress, deviceInfo,
      });

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/api/v1/auth',
      });

      success(res, {
        accessToken: result.accessToken,
        user: result.user,
      }, 'Login successful');
    } catch (err) {
      next(err);
    }
  },

  async refresh(req, res, next) {
    try {
      const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
      if (!refreshToken) {
        return error(res, 'Refresh token required', 401);
      }

      const result = await authService.refreshTokens(refreshToken, req.ip);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/api/v1/auth',
      });

      success(res, {
        accessToken: result.accessToken,
        user: result.user,
      }, 'Token refreshed');
    } catch (err) {
      next(err);
    }
  },

  async logout(req, res, next) {
    try {
      const refreshToken = req.cookies.refreshToken;
      await authService.logoutUser(refreshToken);

      res.clearCookie('refreshToken', { path: '/api/v1/auth' });
      success(res, null, 'Logged out successfully');
    } catch (err) {
      next(err);
    }
  },

  async me(req, res, next) {
    try {
      const user = await authService.getUserById(req.user.id);
      success(res, user);
    } catch (err) {
      next(err);
    }
  },

  async verifyEmail(req, res, next) {
    try {
      const result = await authService.verifyEmail(req.params.token);
      success(res, result, 'Email verified');
    } catch (err) { next(err); }
  },

  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      if (!email) {
        return error(res, 'Email is required', 400);
      }
      const result = await authService.forgotPassword({ email, ipAddress: req.ip });
      success(res, result);
    } catch (err) {
      next(err);
    }
  },

  async resetPassword(req, res, next) {
    try {
      const { token, password } = req.body;
      if (!token || !password) {
        return error(res, 'Token and password are required', 400);
      }
      if (password.length < 8) {
        return error(res, 'Password must be at least 8 characters', 400);
      }
      const result = await authService.resetPassword({ token, password, ipAddress: req.ip });
      success(res, result, 'Password reset successful');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = authController;
