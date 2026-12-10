const router = require('express').Router();
const { createAdmin, getDashboardStats, getReports } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/create', protect, adminOnly, createAdmin);
router.get('/dashboard-stats', protect, adminOnly, getDashboardStats);
router.get('/reports', protect, adminOnly, getReports);

module.exports = router;
