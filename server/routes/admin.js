const router = require('express').Router();
const { createAdmin, getDashboardStats, getReports, getPlatformSettings, updatePlatformSettings } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/create', protect, adminOnly, createAdmin);
router.get('/dashboard-stats', protect, adminOnly, getDashboardStats);
router.get('/reports', protect, adminOnly, getReports);
router.get('/platform-settings', protect, adminOnly, getPlatformSettings);
router.put('/platform-settings', protect, adminOnly, updatePlatformSettings);

module.exports = router;
