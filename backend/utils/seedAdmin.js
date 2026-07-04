const User = require('../models/User');

const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: 'ADMIN' });
    if (adminExists) return;

    const email = process.env.ADMIN_EMAIL || 'admin@complaints.com';
    const password = process.env.ADMIN_PASSWORD || 'Admin@123';

    await User.create({
      name: 'System Admin',
      email,
      password,
      role: 'ADMIN'
    });

    console.log(`Default admin created -> email: ${email} | password: ${password}`);
  } catch (error) {
    console.error('Failed to seed default admin:', error.message);
  }
};

module.exports = seedAdmin;
