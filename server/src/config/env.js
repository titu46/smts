import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'smts_super_secure_jwt_secret_token_key_for_authentication_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  aesKey: process.env.AES_KEY || '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
  hashPepper: process.env.HASH_PEPPER || 'smts_cnic_search_pepper_police_dept_secure_hash_seed_2026'
};
