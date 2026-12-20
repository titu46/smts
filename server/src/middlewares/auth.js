import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { prisma } from '../lib/prisma.js';

export async function requireAuth(req, res, next) {
  try {
    let token = req.cookies?.token;

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, config.jwtSecret);
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Session expired or invalid token. Please log in again.' });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { shop: true }
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Account is inactive or disabled.' });
    }

    // If account is temporarily locked
    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      const waitMinutes = Math.ceil((new Date(user.lockedUntil) - new Date()) / 60000);
      return res.status(403).json({
        success: false,
        message: `Account is temporarily locked due to multiple failed logins. Try again in ${waitMinutes} minute(s).`
      });
    }

    // Check shop status if user is shop affiliated
    if (user.shopId && user.shop) {
      if (user.shop.status === 'SUSPENDED') {
        return res.status(403).json({ success: false, message: 'Your shop access has been temporarily suspended by the Police Department.' });
      }
      if (user.shop.status === 'BLOCKED') {
        return res.status(403).json({ success: false, message: 'Your shop access has been blocked. Contact local police station.' });
      }
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('requireAuth error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during authentication.' });
  }
}

/**
 * Restricts access to Police Admins and Officers
 */
export function requirePolice(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (req.user.role !== 'SUPER_ADMIN' && req.user.role !== 'POLICE_OFFICER') {
    return res.status(403).json({ success: false, message: 'Access denied: Police authorization required.' });
  }
  next();
}

/**
 * Restricts access to Police Super Admin
 */
export function requireSuperAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ success: false, message: 'Access denied: Super Admin authorization required.' });
  }
  next();
}

/**
 * Restricts access to Shop Users (Owner or Employee)
 */
export function requireShop(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (req.user.role !== 'SHOP_OWNER' && req.user.role !== 'SHOP_EMPLOYEE') {
    return res.status(403).json({ success: false, message: 'Access denied: Shop authorization required.' });
  }
  if (!req.user.shopId) {
    return res.status(403).json({ success: false, message: 'Access denied: No registered shop attached.' });
  }
  next();
}

/**
 * Restricts access to Shop Owners only (for managing their own employees)
 */
export function requireShopOwner(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (req.user.role !== 'SHOP_OWNER') {
    return res.status(403).json({ success: false, message: 'Access denied: Shop Owner authorization required.' });
  }
  next();
}
