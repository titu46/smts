import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { config } from '../config/env.js';
import { logAudit } from '../utils/audit.js';

// Password policy regex: min 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char
const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^_\-+=<>~`|{}[\]:;.,/])[A-Za-z\d@$!%*?&#^_\-+=<>~`|{}[\]:;.,/]{8,}$/;

const sanitizeUser = (user) => {
  const { passwordHash, ...rest } = user;
  return rest;
};

const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000 // 8 hours
  });
};

/**
 * Police Login - strictly for SUPER_ADMIN and POLICE_OFFICER
 */
export async function policeLogin(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required.' });
    }

    const user = await prisma.user.findUnique({
      where: { username: username.trim().toLowerCase() }
    });

    // Check account lockout
    if (user && user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      const waitMinutes = Math.ceil((new Date(user.lockedUntil) - new Date()) / 60000);
      return res.status(403).json({
        success: false,
        message: `Account is temporarily locked. Try again in ${waitMinutes} minute(s).`
      });
    }

    // Must exist, be active, and role must be police role
    const isPoliceRole = user && (user.role === 'SUPER_ADMIN' || user.role === 'POLICE_OFFICER');

    let isValid = false;
    if (user && isPoliceRole && user.isActive) {
      isValid = await bcrypt.compare(password, user.passwordHash);
    }

    if (!isValid) {
      if (user) {
        const attempts = (user.failedLoginAttempts || 0) + 1;
        const updateData = { failedLoginAttempts: attempts };
        if (attempts >= 5) {
          updateData.lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 min lock
        }
        await prisma.user.update({ where: { id: user.id }, data: updateData });

        await logAudit({
          userId: user.id,
          role: user.role,
          action: 'LOGIN_FAILED',
          entity: 'USER',
          entityId: user.id,
          req,
          details: { portal: 'POLICE', attempts, locked: attempts >= 5 }
        });
      }

      // Constant timing / generic error message to prevent enumeration
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    // Reset failed attempts on success
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date()
      }
    });

    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        role: user.role,
        fullName: user.fullName
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    setTokenCookie(res, token);

    await logAudit({
      userId: user.id,
      role: user.role,
      action: 'LOGIN_SUCCESS',
      entity: 'USER',
      entityId: user.id,
      req,
      details: { portal: 'POLICE' }
    });

    return res.json({
      success: true,
      message: 'Police portal authentication successful.',
      user: sanitizeUser(user),
      token
    });
  } catch (error) {
    console.error('policeLogin error:', error);
    return res.status(500).json({ success: false, message: 'Authentication service encountered an error.' });
  }
}

/**
 * Shop Login - strictly for SHOP_OWNER and SHOP_EMPLOYEE
 */
export async function shopLogin(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required.' });
    }

    const user = await prisma.user.findUnique({
      where: { username: username.trim().toLowerCase() },
      include: { shop: true }
    });

    // Check account lockout
    if (user && user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      const waitMinutes = Math.ceil((new Date(user.lockedUntil) - new Date()) / 60000);
      return res.status(403).json({
        success: false,
        message: `Account is temporarily locked. Try again in ${waitMinutes} minute(s).`
      });
    }

    const isShopRole = user && (user.role === 'SHOP_OWNER' || user.role === 'SHOP_EMPLOYEE');

    let isValid = false;
    if (user && isShopRole && user.isActive) {
      isValid = await bcrypt.compare(password, user.passwordHash);
    }

    if (!isValid) {
      if (user) {
        const attempts = (user.failedLoginAttempts || 0) + 1;
        const updateData = { failedLoginAttempts: attempts };
        if (attempts >= 5) {
          updateData.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
        }
        await prisma.user.update({ where: { id: user.id }, data: updateData });

        await logAudit({
          userId: user.id,
          role: user.role,
          action: 'LOGIN_FAILED',
          entity: 'USER',
          entityId: user.id,
          req,
          details: { portal: 'SHOP', attempts, locked: attempts >= 5 }
        });
      }
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    // Check shop status
    if (user.shop) {
      if (user.shop.status === 'SUSPENDED') {
        return res.status(403).json({
          success: false,
          message: 'Your shop registration has been temporarily SUSPENDED by the Police Department.'
        });
      }
      if (user.shop.status === 'BLOCKED') {
        return res.status(403).json({
          success: false,
          message: 'Your shop registration has been BLOCKED. Contact your local Police Station.'
        });
      }
    }

    // Reset failed attempts
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date()
      }
    });

    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        role: user.role,
        shopId: user.shopId,
        fullName: user.fullName
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    setTokenCookie(res, token);

    await logAudit({
      userId: user.id,
      role: user.role,
      action: 'LOGIN_SUCCESS',
      entity: 'USER',
      entityId: user.id,
      req,
      details: { portal: 'SHOP', shopId: user.shopId }
    });

    return res.json({
      success: true,
      message: 'Shop portal authentication successful.',
      user: sanitizeUser(user),
      mustChangePassword: user.mustChangePassword,
      token
    });
  } catch (error) {
    console.error('shopLogin error:', error);
    return res.status(500).json({ success: false, message: 'Authentication service encountered an error.' });
  }
}

/**
 * Logout
 */
export async function logout(req, res) {
  try {
    if (req.user) {
      await logAudit({
        userId: req.user.id,
        role: req.user.role,
        action: 'LOGOUT',
        entity: 'USER',
        entityId: req.user.id,
        req
      });
    }

    res.clearCookie('token', {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'lax'
    });

    return res.json({ success: true, message: 'Logged out successfully.' });
  } catch (error) {
    console.error('logout error:', error);
    return res.status(500).json({ success: false, message: 'Logout error.' });
  }
}

/**
 * Get current authenticated user profile
 */
export async function getMe(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }
    return res.json({
      success: true,
      user: sanitizeUser(req.user)
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch user profile.' });
  }
}

/**
 * Change password
 */
export async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new password are required.' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    if (!STRONG_PASSWORD_REGEX.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.'
      });
    }

    const isSame = await bcrypt.compare(newPassword, user.passwordHash);
    if (isSame) {
      return res.status(400).json({ success: false, message: 'New password cannot be the same as your current password.' });
    }

    const newHash = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash: newHash,
        mustChangePassword: false
      }
    });

    await logAudit({
      userId: user.id,
      role: user.role,
      action: 'PASSWORD_CHANGED',
      entity: 'USER',
      entityId: user.id,
      req
    });

    return res.json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    console.error('changePassword error:', error);
    return res.status(500).json({ success: false, message: 'Failed to change password.' });
  }
}
