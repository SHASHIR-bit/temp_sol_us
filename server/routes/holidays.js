const router = require('express').Router();
const { getHolidays, addHoliday, deleteHoliday, getMonthlyWorkingHours, overrideMonthlyHours } = require('../controllers/holidayController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, getHolidays);
router.post('/', protect, adminOnly, addHoliday);
router.delete('/:id', protect, adminOnly, deleteHoliday);
router.get('/working-hours', protect, getMonthlyWorkingHours);
router.put('/working-hours', protect, adminOnly, overrideMonthlyHours);

module.exports = router;
