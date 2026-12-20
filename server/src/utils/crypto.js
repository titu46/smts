import crypto from 'crypto';
import { config } from '../config/env.js';

// Get 32-byte key buffer
const getKeyBuffer = () => {
  if (config.aesKey.length === 64) {
    return Buffer.from(config.aesKey, 'hex');
  }
  return crypto.createHash('sha256').update(config.aesKey).digest();
};

/**
 * Encrypts sensitive text using AES-256-GCM
 * @param {string} text - Plain text (e.g., CNIC)
 * @returns {string} iv:authTag:ciphertext (hex-encoded)
 */
export function encryptText(text) {
  if (!text) return null;
  const iv = crypto.randomBytes(12); // Recommended 12 bytes for GCM
  const cipher = crypto.createCipheriv('aes-256-gcm', getKeyBuffer(), iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

/**
 * Decrypts AES-256-GCM ciphertext
 * @param {string} payload - iv:authTag:ciphertext
 * @returns {string} Plain text
 */
export function decryptText(payload) {
  if (!payload) return null;
  try {
    const parts = payload.split(':');
    if (parts.length !== 3) {
      throw new Error('Invalid encrypted payload format');
    }
    const [ivHex, authTagHex, encryptedHex] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    
    const decipher = crypto.createDecipheriv('aes-256-gcm', getKeyBuffer(), iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    console.error('Decryption failed:', err.message);
    return '***-DECRYPTION-FAILED-***';
  }
}

/**
 * Cleans CNIC to standard 13 digits (removes hyphens, spaces)
 * @param {string} cnic 
 * @returns {string}
 */
export function normalizeCnic(cnic) {
  if (!cnic) return '';
  return cnic.replace(/\D/g, '');
}

/**
 * Formats a clean 13-digit CNIC into standard XXXXX-XXXXXXX-X format
 * @param {string} cleanCnic
 * @returns {string}
 */
export function formatCnic(cleanCnic) {
  const digits = normalizeCnic(cleanCnic);
  if (digits.length !== 13) return cleanCnic;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12, 13)}`;
}

/**
 * Generates deterministic search hash for CNIC using HMAC-SHA256 with server pepper
 * @param {string} cnic 
 * @returns {string} 64-char hex hash
 */
export function hashCnic(cnic) {
  const clean = normalizeCnic(cnic);
  if (!clean) return '';
  return crypto.createHmac('sha256', config.hashPepper).update(clean).digest('hex');
}
