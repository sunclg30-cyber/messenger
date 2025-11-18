const express = require('express');
const auth = require('../middleware/auth');
const Message = require('../models/Message');
const Chat = require('../models/Chat');
const router = express.Router();

// Send message
router.post('/', auth, async (req, res) => {
  try {
    const { chatId, content, receiverId } = req.body;

    const message = new Message({
      sender: req.user.userId,
      receiver: receiverId,
      content,
      chat: chatId,
      timestamp: new Date()
    });

    await message.save();

    // Update chat's last message
    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: message._id
    });

    // Populate sender info
    await message.populate('sender', 'name avatar');

    res.json(message);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Mark message as read
router.put('/:messageId/read', auth, async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.messageId,
      { isRead: true },
      { new: true }
    );

    res.json(message);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;