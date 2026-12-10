const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { createMessage, getMessages, markRead, deleteMessage } = require('../controllers/messageController');

// Public — contact form submission
router.post('/', createMessage);

// Admin only
router.get('/', protect, adminOnly, getMessages);
router.patch('/:id/read', protect, adminOnly, markRead);
router.delete('/:id', protect, adminOnly, deleteMessage);

module.exports = router;
