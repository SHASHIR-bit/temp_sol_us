const router = require('express').Router();
const { 
  getPublicJobs, 
  getPublicJobById,
  submitApplication, 
  adminGetJobs, 
  adminCreateJob, 
  adminUpdateJob, 
  adminGetApplications, 
  adminUpdateApplicationStatus 
} = require('../controllers/careersController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/public', getPublicJobs);
router.get('/public/:id', getPublicJobById);
router.post('/apply', upload.single('resume'), submitApplication);

// Admin routes
router.get('/jobs', protect, adminOnly, adminGetJobs);
router.post('/jobs', protect, adminOnly, adminCreateJob);
router.put('/jobs/:id', protect, adminOnly, adminUpdateJob);

router.get('/applications', protect, adminOnly, adminGetApplications);
router.put('/applications/:id/status', protect, adminOnly, adminUpdateApplicationStatus);

module.exports = router;
