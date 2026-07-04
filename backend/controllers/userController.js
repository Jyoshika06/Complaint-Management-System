const User = require('../models/User');
const Complaint = require('../models/Complaint');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all users (filterable by role)
// @route   GET /api/users?role=AGENT
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const { role, search } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) filter.name = { $regex: search, $options: 'i' };

  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, users });
});

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  res.json({ success: true, user });
});

// @desc    Update a user (admin) - activate/deactivate, change role/department
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = asyncHandler(async (req, res) => {
  const { name, phone, role, department, isActive } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (role) user.role = role;
  if (department !== undefined) user.department = department;
  if (isActive !== undefined) user.isActive = isActive;

  await user.save();
  res.json({ success: true, message: 'User updated', user: user.toSafeObject() });
});

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  if (user.role === 'AGENT') {
    const assignedActive = await Complaint.countDocuments({
      agent: user._id,
      status: { $in: ['ASSIGNED', 'IN_PROGRESS'] }
    });
    if (assignedActive > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete agent with active assigned complaints. Reassign them first.'
      });
    }
  }

  await user.deleteOne();
  res.json({ success: true, message: 'User deleted' });
});

module.exports = { getUsers, getUserById, updateUser, deleteUser };
