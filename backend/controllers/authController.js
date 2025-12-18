const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

// Initialize default admin if not exists
// This is called after MongoDB connection is established
const initializeAdmin = async () => {
  try {
    // Wait for MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      // If not connected, wait for connection event
      mongoose.connection.once('connected', initializeAdmin);
      return;
    }

    const adminExists = await Admin.findOne();
    if (!adminExists) {
      const defaultAdmin = new Admin({
        username: process.env.ADMIN_USERNAME || 'admin',
        password: process.env.ADMIN_PASSWORD || 'admin123'
      });
      await defaultAdmin.save();
      console.log('✅ Default admin created');
    }
  } catch (error) {
    console.error('Error initializing admin:', error);
  }
};

// Export function to be called after MongoDB connection
module.exports.initializeAdmin = initializeAdmin;

// Admin login
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isPasswordValid = await admin.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: admin._id, username: admin.username },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({ token, username: admin.username });
  } catch (error) {
    res.status(500).json({ error: 'Error during login', message: error.message });
  }
};

// Verify token (for frontend)
exports.verifyToken = (req, res) => {
  // If middleware passed, token is valid
  res.json({ valid: true, user: req.user });
};


