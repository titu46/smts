import express from 'express';
import {
  getPoliceStats,
  getAlerts,
  updateAlert,
  decryptCnic,
  getStolenReports,
  createStolenReport,
  updateStolenReportStatus,
  getShops,
  createShop,
  updateShopStatus,
  resetShopPassword,
  unifiedSearch,
  getAuditLogs,
  exportAlertsCsv,
  exportReportsCsv
} from '../controllers/policeController.js';
import { requireAuth, requirePolice } from '../middlewares/auth.js';

const router = express.Router();

// Strict Police Authorization for all routes
router.use(requireAuth, requirePolice);

// Dashboard & Stats
router.get('/stats', getPoliceStats);

// Alerts Management
router.get('/alerts', getAlerts);
router.patch('/alerts/:id', updateAlert);
router.post('/decrypt-cnic', decryptCnic);

// Stolen Mobile Reports
router.get('/stolen-reports', getStolenReports);
router.post('/stolen-reports', createStolenReport);
router.patch('/stolen-reports/:id', updateStolenReportStatus);

// Shop Administration
router.get('/shops', getShops);
router.post('/shops', createShop);
router.patch('/shops/:id/status', updateShopStatus);
router.post('/shops/:id/reset-password', resetShopPassword);

// Search & Audit
router.get('/search', unifiedSearch);
router.get('/audit-logs', getAuditLogs);

// CSV Data Exports
router.get('/export/alerts', exportAlertsCsv);
router.get('/export/reports', exportReportsCsv);

export default router;
