const Feedback = require('../models/Feedback');
const Complaint = require('../models/Complaint');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Submit feedback for a resolved complaint
// @route   POST /api/feedback
// @access  Private/User
const submitFeedback = asyncHandler(async (req, res) => {
  const { complaintId, rating, comment } = req.body;

  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    return res.status(404).json({ success: false, message: 'Complaint not found' });
  }

  if (complaint.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'You can only give feedback on your own complaints' });
  }

  if (!['RESOLVED', 'CLOSED'].includes(complaint.status)) {
    return res.status(400).json({ success: false, message: 'Feedback can only be given after resolution' });
  }

  const existing = await Feedback.findOne({ complaint: complaintId });
  if (existing) {
    return res.status(400).json({ success: false, message: 'Feedback already submitted for this complaint' });
  }

  const feedback = await Feedback.create({
    complaint: complaintId,
    user: req.user._id,
    agent: complaint.agent,
    rating,
    comment
  });

  res.status(201).json({ success: true, message: 'Thank you for your feedback', feedback });
});

// @desc    Get feedback (admin: all / agent: own / user: own submissions)
// @route   GET /api/feedback
// @access  Private
const getFeedback = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'AGENT') filter.agent = req.user._id;
  if (req.user.role === 'USER') filter.user = req.user._id;

  const feedback = await Feedback.find(filter)
    .populate('complaint', 'title category status')
    .populate('user', 'name email')
    .populate('agent', 'name email')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: feedback.length, feedback });
});

// @desc    Get feedback for a specific complaint
// @route   GET /api/feedback/complaint/:complaintId
// @access  Private
const getFeedbackByComplaint = asyncHandler(async (req, res) => {
  const feedback = await Feedback.findOne({ complaint: req.params.complaintId });
  res.json({ success: true, feedback });
});

module.exports = { submitFeedback, getFeedback, getFeedbackByComplaint };
