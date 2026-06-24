const pool = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/hash');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require('../utils/jwt');
const {
  AppError,
  UnauthorizedError,
  NotFoundError,
} = require('../utils/errors');
const { v4: uuidv4 } = require('uuid');

async function registerUser({ email, password, firstName, lastName, role }) {
  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    throw new AppError('Email already registered', 409);
  }

  const passwordHash = await hashPassword(password);
  const verificationToken = uuidv4();

  const result = await pool.query(
    `INSERT INTO users (email, password_hash, first_name, last_name, verification_token)
     VALUES ($1, $2, $3, $4, $5) RETURNING id, email, first_name, last_name, created_at`,
    [email, passwordHash, firstName, lastName, verificationToken]
  );

  const user = result.rows[0];

  const roleResult = await pool.query(
    'SELECT id FROM roles WHERE name = $1',
    [role || 'student']
  );

  if (roleResult.rows.length > 0) {
    await pool.query(
      'INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)',
      [user.id, roleResult.rows[0].id]
    );
  }

  if (role === 'teacher') {
    await pool.query(
      'INSERT INTO teachers (user_id) VALUES ($1)',
      [user.id]
    );
  } else if (role === 'student') {
    await pool.query(
      'INSERT INTO students (user_id) VALUES ($1)',
      [user.id]
    );
  } else if (role === 'parent') {
    await pool.query(
      'INSERT INTO parents (user_id) VALUES ($1)',
      [user.id]
    );
  }

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
    },
    verificationToken,
  };
}

async function loginUser({ email, password, ipAddress, deviceInfo }) {
  const result = await pool.query(
    `SELECT u.id, u.email, u.password_hash, u.first_name, u.last_name, u.avatar_url,
            u.is_verified, u.is_locked, u.failed_attempts, u.lock_until,
            ARRAY_AGG(r.name) as roles
     FROM users u
     LEFT JOIN user_roles ur ON u.id = ur.user_id
     LEFT JOIN roles r ON ur.role_id = r.id
     WHERE u.email = $1
     GROUP BY u.id`,
    [email]
  );

  if (result.rows.length === 0) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const user = result.rows[0];

  if (user.is_locked) {
    if (user.lock_until && new Date() < new Date(user.lock_until)) {
      throw new UnauthorizedError('Account is locked. Try again later.');
    }
    await pool.query(
      'UPDATE users SET is_locked = false, failed_attempts = 0, lock_until = NULL WHERE id = $1',
      [user.id]
    );
  }

  const validPassword = await comparePassword(password, user.password_hash);
  if (!validPassword) {
    const attempts = (user.failed_attempts || 0) + 1;
    if (attempts >= 5) {
      await pool.query(
        'UPDATE users SET failed_attempts = $1, is_locked = true, lock_until = $2 WHERE id = $3',
        [attempts, new Date(Date.now() + 15 * 60 * 1000), user.id]
      );
      throw new UnauthorizedError('Account locked due to too many failed attempts. Try again in 15 minutes.');
    }
    await pool.query(
      'UPDATE users SET failed_attempts = $1 WHERE id = $2',
      [attempts, user.id]
    );
    throw new UnauthorizedError('Invalid email or password');
  }

  await pool.query(
    'UPDATE users SET failed_attempts = 0, last_login = NOW() WHERE id = $1',
    [user.id]
  );

  const roles = user.roles.filter(Boolean);
  const tokenPayload = { userId: user.id, email: user.email, roles };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  await pool.query(
    `INSERT INTO sessions (user_id, refresh_token, device_info, ip_address, expires_at)
     VALUES ($1, $2, $3, $4, NOW() + INTERVAL '7 days')`,
    [user.id, refreshToken, deviceInfo || null, ipAddress || null]
  );

  await pool.query(
    `INSERT INTO activity_logs (user_id, action, resource, ip_address)
     VALUES ($1, 'login', 'auth', $2)`,
    [user.id, ipAddress]
  );

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      avatarUrl: user.avatar_url,
      isVerified: user.is_verified,
      roles,
    },
  };
}

async function refreshTokens(refreshToken, ipAddress) {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new UnauthorizedError('Invalid refresh token');
  }

  const session = await pool.query(
    'SELECT id FROM sessions WHERE refresh_token = $1 AND is_active = true AND expires_at > NOW()',
    [refreshToken]
  );

  if (session.rows.length === 0) {
    throw new UnauthorizedError('Refresh token expired or revoked');
  }

  const result = await pool.query(
    `SELECT u.id, u.email, u.first_name, u.last_name, u.avatar_url,
            u.is_verified, ARRAY_AGG(r.name) as roles
     FROM users u
     LEFT JOIN user_roles ur ON u.id = ur.user_id
     LEFT JOIN roles r ON ur.role_id = r.id
     WHERE u.id = $1
     GROUP BY u.id`,
    [decoded.userId]
  );

  if (result.rows.length === 0) {
    throw new UnauthorizedError('User not found');
  }

  const user = result.rows[0];
  const roles = user.roles.filter(Boolean);
  const tokenPayload = { userId: user.id, email: user.email, roles };

  const newAccessToken = generateAccessToken(tokenPayload);
  const newRefreshToken = generateRefreshToken(tokenPayload);

  await pool.query(
    'UPDATE sessions SET refresh_token = $1 WHERE id = $2',
    [newRefreshToken, session.rows[0].id]
  );

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      avatarUrl: user.avatar_url,
      isVerified: user.is_verified,
      roles,
    },
  };
}

async function logoutUser(refreshToken) {
  if (refreshToken) {
    await pool.query(
      'UPDATE sessions SET is_active = false WHERE refresh_token = $1',
      [refreshToken]
    );
  }
}

async function getUserById(userId) {
  const result = await pool.query(
    `SELECT u.id, u.email, u.first_name, u.last_name, u.avatar_url, u.phone,
            u.is_verified, u.created_at, ARRAY_AGG(r.name) as roles
     FROM users u
     LEFT JOIN user_roles ur ON u.id = ur.user_id
     LEFT JOIN roles r ON ur.role_id = r.id
     WHERE u.id = $1
     GROUP BY u.id`,
    [userId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('User not found');
  }

  const user = result.rows[0];
  return {
    id: user.id,
    email: user.email,
    firstName: user.first_name,
    lastName: user.last_name,
    avatarUrl: user.avatar_url,
    phone: user.phone,
    isVerified: user.is_verified,
    createdAt: user.created_at,
    roles: user.roles.filter(Boolean),
  };
}

async function verifyEmail(token) {
  const result = await pool.query(
    'SELECT id FROM users WHERE verification_token = $1',
    [token]
  );
  if (result.rows.length === 0) throw new AppError('Invalid verification token', 400);
  await pool.query(
    'UPDATE users SET is_verified = true, verification_token = NULL WHERE id = $1',
    [result.rows[0].id]
  );
  return { message: 'Email verified successfully' };
}

async function forgotPassword({ email, ipAddress }) {
  const result = await pool.query('SELECT id, email FROM users WHERE email = $1', [email]);
  if (result.rows.length === 0) {
    return { message: 'If that email exists, a reset link has been sent.' };
  }

  const user = result.rows[0];
  const resetToken = uuidv4();
  const resetTokenHash = await hashPassword(resetToken);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await pool.query(
    'UPDATE users SET reset_token = $1, reset_token_expires = $2 WHERE id = $3',
    [resetTokenHash, expiresAt, user.id]
  );

  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;

  await pool.query(
    `INSERT INTO activity_logs (user_id, action, resource, ip_address)
     VALUES ($1, 'forgot_password', 'auth', $2)`,
    [user.id, ipAddress]
  );

  return { resetUrl, message: 'If that email exists, a reset link has been sent.' };
}

async function resetPassword({ token, password, ipAddress }) {
  const result = await pool.query(
    'SELECT id, reset_token FROM users WHERE reset_token_expires > NOW()'
  );

  let userId = null;
  for (const row of result.rows) {
    const match = await comparePassword(token, row.reset_token);
    if (match) {
      userId = row.id;
      break;
    }
  }

  if (!userId) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  const passwordHash = await hashPassword(password);

  await pool.query(
    'UPDATE users SET password_hash = $1, reset_token = NULL, reset_token_expires = NULL WHERE id = $2',
    [passwordHash, userId]
  );

  await pool.query(
    `INSERT INTO activity_logs (user_id, action, resource, ip_address)
     VALUES ($1, 'reset_password', 'auth', $2)`,
    [userId, ipAddress]
  );

  await pool.query(
    'UPDATE sessions SET is_active = false WHERE user_id = $1',
    [userId]
  );

  return { message: 'Password reset successful' };
}

module.exports = {
  registerUser,
  loginUser,
  refreshTokens,
  logoutUser,
  getUserById,
  forgotPassword,
  resetPassword,
  verifyEmail,
};
