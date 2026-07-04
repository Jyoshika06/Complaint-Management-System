const Complaint = require('../models/Complaint');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const sendEmail = require('../utils/sendEmail');

// @desc    Create a complaint
// @route   POST /api/complaints
// @access  Private/User
const createComplaint = asyncHandler(async (req, res) => {
  const { title, description, category, priority, attachments } = req.body;

  const complaint = await Complaint.create({
    title,
    description,
    category,
    priority: priority || 'MEDIUM',
    attachments: attachments || [],
    user: req.user._id,
    statusHistory: [{ status: 'PENDING', changedBy: req.user._id, note: 'Complaint submitted' }]
  });

  res.status(201).json({ success: true, message: 'Complaint submitted successfully', complaint });
});

// @desc    Get complaints - scoped by role
//          USER  -> only their own complaints
//          AGENT -> only complaints assigned to them
//          ADMIN -> all complaints
// @route   GET /api/complaints
// @access  Private
const getComplaints = asyncHandler(async (req, res) => {
  const { status, category, priority, search, page = 1, limit = 10 } = req.query;

  const filter = {};

  if (req.user.role === 'USER') filter.user = req.user._id;
  if (req.user.role === 'AGENT') filter.agent = req.user._id;
  // ADMIN sees everything, no filter added

  if (status) filter.status = status;
  if (category) filter.category = category;
  if (priority) filter.priority = priority;
  if (search) filter.title = { $regex: search, $options: 'i' };

  const skip = (Number(page) - 1) * Number(limit);

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .populate('user', 'name email phone')
      .populate('agent', 'name email department')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Complaint.countDocuments(filter)
  ]);

  res.json({
    success: true,
    count: complaints.length,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    complaints
  });
});

// @desc    Get single complaint by id (with access check)
// @route   GET /api/complaints/:id
// @access  Private
const getComplaintById = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id)
    .populate('user', 'name email phone')
    .populate('agent', 'name email department')
    .populate('statusHistory.changedBy', 'name role');

  if (!complaint) {
    return res.status(404).json({ success: false, message: 'Complaint not found' });
  }

  const isOwner = complaint.user._id.toString() === req.user._id.toString();
  const isAssignedAgent = complaint.agent && complaint.agent._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'ADMIN';

  if (!isOwner && !isAssignedAgent && !isAdmin) {
    return res.status(403).json({ success: false, message: 'You do not have access to this complaint' });
  }

  res.json({ success: true, complaint });
});

// @desc    Update complaint (owner only, while still PENDING)
// @route   PUT /api/complaints/:id
// @access  Private/User
const updateComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    return res.status(404).json({ success: false, message: 'Complaint not found' });
  }

  if (complaint.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'You can only edit your own complaints' });
  }

  if (complaint.status !== 'PENDING') {
    return res.status(400).json({ success: false, message: 'Complaint can only be edited while still pending' });
  }

  const { title, description, category, priority, attachments } = req.body;
  if (title) complaint.title = title;
  if (description) complaint.description = description;
  if (category) complaint.category = category;
  if (priority) complaint.priority = priority;
  if (attachments) complaint.attachments = attachments;

  await complaint.save();
  res.json({ success: true, message: 'Complaint updated', complaint });
});

// @desc    Delete complaint (owner, only while PENDING) or Admin (any time)
// @route   DELETE /api/complaints/:id
// @access  Private
const deleteComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    return res.status(404).json({ success: false, message: 'Complaint not found' });
  }

  const isOwner = complaint.user.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'ADMIN';

  if (!isAdmin && !(isOwner && complaint.status === 'PENDING')) {
    return res.status(403).json({ success: false, message: 'You cannot delete this complaint' });
  }

  await complaint.deleteOne();
  res.json({ success: true, message: 'Complaint deleted' });
});

// @desc    Assign a complaint to an agent
// @route   PUT /api/complaints/:id/assign
// @access  Private/Admin
const assignComplaint = asyncHandler(async (req, res) => {
  const { agentId } = req.body;

  const agent = await User.findOne({ _id: agentId, role: 'AGENT' });
  if (!agent) {
    return res.status(404).json({ success: false, message: 'Agent not found' });
  }

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    return res.status(404).json({ success: false, message: 'Complaint not found' });
  }

  complaint.agent = agent._id;
  complaint.status = 'ASSIGNED';
  complaint.statusHistory.push({
    status: 'ASSIGNED',
    changedBy: req.user._id,
    note: `Assigned to agent ${agent.name}`
  });

  await complaint.save();

  sendEmail({
    to: agent.email,
    subject: 'New complaint assigned to you',
    html: `<p>Hi ${agent.name},</p><p>A new complaint "<b>${complaint.title}</b>" has been assigned to you.</p>`
  });

  res.json({ success: true, message: 'Complaint assigned successfully', complaint });
});

// @desc    Update complaint status (agent handling it, or admin)
// @route   PUT /api/complaints/:id/status
// @access  Private/Agent,Admin
const updateStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const validStatuses = ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED', 'CLOSED'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value' });
  }

  const complaint = await Complaint.findById(req.params.id).populate('user', 'name email');
  if (!complaint) {
    return res.status(404).json({ success: false, message: 'Complaint not found' });
  }

  const isAssignedAgent = complaint.agent && complaint.agent.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'ADMIN';

  if (!isAssignedAgent && !isAdmin) {
    return res.status(403).json({ success: false, message: 'Only the assigned agent or an admin can update status' });
  }

  complaint.status = status;
  complaint.statusHistory.push({ status, changedBy: req.user._id, note: note || '' });

  if (status === 'RESOLVED') {
    complaint.resolvedAt = new Date();
    complaint.resolutionNote = note || complaint.resolutionNote;
  }

  await complaint.save();

  sendEmail({
    to: complaint.user.email,
    subject: `Your complaint status has been updated: ${status}`,
    html: `<p>Hi ${complaint.user.name},</p><p>Your complaint "<b>${complaint.title}</b>" status is now <b>${status}</b>.</p>${note ? `<p>Note: ${note}</p>` : ''}`
  });

  res.json({ success: true, message: 'Status updated', complaint });
});

// @desc    Get list of agents (for admin assignment dropdown)
// @route   GET /api/complaints/meta/agents
// @access  Private/Admin
const getAgentsList = asyncHandler(async (req, res) => {
  const agents = await User.aggregate([
    { $match: { role: 'AGENT', isActive: true } },
    {
      $lookup: {
        from: 'complaints',
        let: { agentId: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$agent', '$$agentId'] } } },
          { $match: { status: { $in: ['ASSIGNED', 'IN_PROGRESS'] } } }
        ],
        as: 'activeComplaints'
      }
    },
    {
      $project: {
        name: 1,
        email: 1,
        department: 1,
        activeCount: { $size: '$activeComplaints' }
      }
    },
    { $sort: { activeCount: 1 } }
  ]);

  res.json({ success: true, agents });
});

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  assignComplaint,
  updateStatus,
  getAgentsList
};
