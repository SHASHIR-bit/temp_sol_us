const router = require('express').Router();
const { getTimesheets, getTimesheetOverview, submitTimesheet, updateTimesheet, deleteTimesheet, uploadFile, getEmployeeStats } = require('../controllers/timesheetController');
const { protect, adminOnly, employeeOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Employee routes
router.get('/my-stats', protect, employeeOnly, getEmployeeStats);
router.get('/my-entries', protect, employeeOnly, getTimesheets);
router.post('/', protect, employeeOnly, submitTimesheet);
router.put('/:id', protect, updateTimesheet);
router.delete('/:id', protect, deleteTimesheet);
router.post('/upload', protect, employeeOnly, upload.timesheetUpload.single('file'), uploadFile);

// Admin routes
router.get('/overview', protect, adminOnly, getTimesheetOverview);
router.get('/', protect, adminOnly, getTimesheets);

module.exports = router;
