const Message = require('../models/Message');

// POST /api/messages — public, submit from contact form
exports.createMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email and message are required' });
    }
    const msg = await Message.create({ name, email, message, isRead: false });
    res.status(201).json({ message: 'Message sent successfully', id: msg._id });
  } catch (err) {
    console.error('createMessage error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/messages — admin only
exports.getMessages = async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    const unreadCount = await Message.countDocuments({ isRead: false });
    res.json({ messages, unreadCount });
  } catch (err) {
    console.error('getMessages error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PATCH /api/messages/:id/read — mark as read
exports.markRead = async (req, res) => {
  try {
    const msg = await Message.findByIdAndUpdate(
      req.params.id,
      { isRead: true, readAt: new Date() },
      { new: true }
    );
    if (!msg) return res.status(404).json({ message: 'Message not found' });
    res.json(msg);
  } catch (err) {
    console.error('markRead error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE /api/messages/:id — delete a message
exports.deleteMessage = async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    console.error('deleteMessage error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
