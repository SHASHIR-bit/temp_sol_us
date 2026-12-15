const router = require('express').Router();
const { getAllEmployees, getEmployee, addEmployee, updateEmployee, deleteEmployee, updateProfile } = require('../controllers/employeeController');
const { protect, adminOnly, employeeOnly } = require('../middleware/auth');

// Admin routes
router.get('/', protect, adminOnly, getAllEmployees);
router.post('/', protect, adminOnly, addEmployee);
router.get('/:id', protect, getEmployee);
router.put('/:id', protect, adminOnly, updateEmployee);
router.delete('/:id', protect, adminOnly, deleteEmployee);

// Employee profile update
router.put('/profile/update', protect, employeeOnly, updateProfile);

module.exports = router;
