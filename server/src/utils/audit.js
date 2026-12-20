import { prisma } from '../lib/prisma.js';

/**
 * Creates an audit log entry in the database.
 * @param {object} params
 * @param {string} [params.userId]
 * @param {string} [params.role]
 * @param {string} params.action - e.g. LOGIN_SUCCESS, VIEW_DECRYPTED_CNIC, CREATE_ENTRY
 * @param {string} params.entity - e.g. USER, SHOP, TRANSACTION, STOLEN_REPORT, ALERT
 * @param {string} [params.entityId]
 * @param {import('express').Request} [params.req] - Express request for ip and user-agent
 * @param {object} [params.details] - Arbitrary JSON payload
 */
export async function logAudit({
  userId = null,
  role = null,
  action,
  entity,
  entityId = null,
  req = null,
  details = null
}) {
  try {
    const ipAddress = req
      ? (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1').toString().split(',')[0].trim()
      : '127.0.0.1';

    const userAgent = req ? req.headers['user-agent'] || 'Unknown' : 'System';

    await prisma.auditLog.create({
      data: {
        userId,
        role,
        action,
        entity,
        entityId: entityId ? String(entityId) : null,
        ipAddress,
        userAgent,
        details: details ? JSON.stringify(details) : null
      }
    });
  } catch (error) {
    // Never let audit logging failure crash the main business request
    console.error('Failed to write audit log:', error.message);
  }
}
