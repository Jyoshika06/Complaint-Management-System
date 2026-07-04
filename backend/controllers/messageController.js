const Message = require('../models/Message');
const Complaint = require('../models/Complaint');
const asyncHandler = require('../utils/asyncHandler');

// Shared access check
const canAccessComplaint = (complaint, user) => {
  const isOwner = complaint.user.toString() === user._id.toString();
  const isAssignedAgent = complaint.agent && complaint.agent.toString() === user._id.toString();
  const isAdmin = user.role === 'ADMIN';
  return isOwner || isAssignedAgent || isAdmin;
};

// @desc    Get all messages for a complaint (polled by frontend every few seconds)
// @route   GET /api/complaints/:id/messages
// @access  Private
const getMessages = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    return res.status(404).json({ success: false, message: 'Complaint not found' });
  }
  if (!canAccessComplaint(complaint, req.user)) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  const messages = await Message.find({ complaint: req.params.id })
    .populate('sender', 'name role')
    .sort({ createdAt: 1 });

  // mark messages as read by current user
  await Message.updateMany(
    { complaint: req.params.id, readBy: { $ne: req.user._id } },
    { $addToSet: { readBy: req.user._id } }
  );

  res.json({ success: true, messages });
});

// @desc    Send a message on a complaint thread
// @route   POST /api/complaints/:id/messages
// @access  Private
const sendMessage = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ success: false, message: 'Message text is required' });
  }

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    return res.status(404).json({ success: false, message: 'Complaint not found' });
  }
  if (!canAccessComplaint(complaint, req.user)) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  const message = await Message.create({
    complaint: req.params.id,
    sender: req.user._id,
    senderRole: req.user.role,
    text: text.trim(),
    readBy: [req.user._id]
  });

  const populated = await message.populate('sender', 'name role');

  res.status(201).json({ success: true, message: populated });
});

module.exports = { getMessages, sendMessage };
