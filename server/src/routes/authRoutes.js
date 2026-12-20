import express from 'express';
import {
  policeLogin,
  shopLogin,
  logout,
  getMe,
  changePassword
} from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';
import { loginRateLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

// Strict portal separation
router.post('/police/login', loginRateLimiter, policeLogin);
router.post('/shop/login', loginRateLimiter, shopLogin);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);
router.post('/change-password', requireAuth, changePassword);

export default router;
