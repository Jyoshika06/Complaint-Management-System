const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');

// @desc    Register a new user (role USER by default)
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(400).json({ success: false, message: 'Email is already registered' });
  }

  const user = await User.create({ name, email, password, phone, role: 'USER' });

  sendEmail({
    to: user.email,
    subject: 'Welcome to the Complaint Management System',
    html: `<p>Hi ${user.name},</p><p>Your account has been created successfully. You can now log in and submit complaints.</p>`
  });

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    token: generateToken(user._id, user.role),
    user: user.toSafeObject()
  });
});

// @desc    Register a new agent or admin (admin-only)
// @route   POST /api/auth/register-staff
// @access  Private/Admin
const registerStaff = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role, department } = req.body;

  if (!['AGENT', 'ADMIN'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Role must be AGENT or ADMIN' });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(400).json({ success: false, message: 'Email is already registered' });
  }

  const user = await User.create({ name, email, password, phone, role, department });

  sendEmail({
    to: user.email,
    subject: 'Your staff account has been created',
    html: `<p>Hi ${user.name},</p><p>An account with role <b>${role}</b> has been created for you on the Complaint Management System.</p>`
  });

  res.status(201).json({ success: true, message: `${role} created successfully`, user: user.toSafeObject() });
});

// @desc    Login
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  if (!user.isActive) {
    return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact admin.' });
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  res.json({
    success: true,
    message: 'Login successful',
    token: generateToken(user._id, user.role),
    user: user.toSafeObject()
  });
});

// @desc    Get currently logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeObject() });
});

// @desc    Update own profile
// @route   PUT /api/auth/me
// @access  Private
const updateMe = asyncHandler(async (req, res) => {
  const { name, phone, avatar } = req.body;

  const user = await User.findById(req.user._id);
  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (avatar !== undefined) user.avatar = avatar;

  await user.save();
  res.json({ success: true, message: 'Profile updated', user: user.toSafeObject() });
});

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    return res.status(400).json({ success: false, message: 'Current password is incorrect' });
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: 'Password changed successfully' });
});

module.exports = { register, registerStaff, login, getMe, updateMe, changePassword };
