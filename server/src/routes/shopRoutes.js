import express from 'express';
import {
  createEntry,
  getEntries,
  getShopStats,
  getEmployees,
  createEmployee,
  toggleEmployeeStatus
} from '../controllers/shopController.js';
import { requireAuth, requireShop, requireShopOwner } from '../middlewares/auth.js';

const router = express.Router();

// All shop routes require shop authorization
router.use(requireAuth, requireShop);

// Entry endpoints
router.post('/entries', createEntry);
router.get('/entries', getEntries);
router.get('/stats', getShopStats);

// Employee management (Shop Owner only)
router.get('/employees', requireShopOwner, getEmployees);
router.post('/employees', requireShopOwner, createEmployee);
router.patch('/employees/:id', requireShopOwner, toggleEmployeeStatus);

export default router;
