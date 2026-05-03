const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { createLog } = require('./logController');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Login user
// @route   POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('Login attempt for:', email);
    
    // Check for user email
    const user = await User.findOne({ email });
    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
    
    console.log('User found, comparing password...');
    
    // Compare password using bcrypt directly
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Password match result:', isMatch);
    
    if (!isMatch) {
      console.log('Password mismatch for:', email);
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
    
    if (!user.isActive) {
      return res.status(401).json({ success: false, error: 'Account is deactivated' });
    }
    
    // Update last login
    user.lastLogin = new Date();
    await user.save();
    
    console.log('Login successful for:', email);
    
    // Create login log
    await createLog({
      type: 'login',
      action: 'login',
      message: `User ${user.email} logged in successfully`,
      userId: user._id,
      userName: user.name,
      userRole: user.role,
      ipAddress: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
    });
    
    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        department: user.department,
        position: user.position,
        role: user.role,
        permissions: user.permissions,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error('Error logging in:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Register user
// @route   POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, department, position, role } = req.body;
    
    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, error: 'User already exists' });
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Set permissions based on role
    let permissions = {
      canViewReports: true,
      canGenerateReports: false,
      canManageAlerts: false,
      canEditBanks: false,
      canApproveData: false,
      canManageUsers: false,
      canViewAdminPanel: false,
    };
    
    if (role === 'admin') {
      permissions = {
        canViewReports: true,
        canGenerateReports: true,
        canManageAlerts: true,
        canEditBanks: true,
        canApproveData: true,
        canManageUsers: true,
        canViewAdminPanel: true,
      };
    } else if (role === 'analyst') {
      permissions = {
        canViewReports: true,
        canGenerateReports: true,
        canManageAlerts: true,
        canEditBanks: false,
        canApproveData: false,
        canManageUsers: false,
        canViewAdminPanel: false,
      };
    }
    
    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      department,
      position,
      role: role || 'analyst',
      permissions,
    });
    
    // Create user creation log
    await createLog({
      type: 'user',
      action: 'create',
      message: `New user created: ${email} (${role || 'analyst'})`,
      userId: user._id,
      userName: user.name,
      userRole: user.role,
      details: { department, position, createdBy: req.user?.name || 'System' },
      ipAddress: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
    });
    
    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        department: user.department,
        position: user.position,
        role: user.role,
        permissions: user.permissions,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Error getting user:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all users (admin only)
// @route   GET /api/auth/users
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    
    // Create view log
    await createLog({
      type: 'user',
      action: 'view',
      message: `User list viewed by ${req.user.name}`,
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      details: { count: users.length },
    });
    
    res.json({ success: true, data: users });
  } catch (error) {
    console.error('Error getting users:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update user (admin only)
// @route   PUT /api/auth/users/:id
const updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Create update log
    await createLog({
      type: 'user',
      action: 'update',
      message: `User ${user.email} was updated by ${req.user.name}`,
      userId: user._id,
      userName: user.name,
      userRole: user.role,
      details: { updatedBy: req.user.name, changes: req.body },
      ipAddress: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
    });
    
    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete user (admin only)
// @route   DELETE /api/auth/users/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Create delete log
    await createLog({
      type: 'user',
      action: 'delete',
      message: `User ${user.email} was deleted by ${req.user.name}`,
      userId: user._id,
      userName: user.name,
      userRole: user.role,
      details: { deletedBy: req.user.name },
      ipAddress: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
    });
    
    res.json({ success: true, data: {} });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Change password
// @route   POST /api/auth/change-password
const changePassword = async (req, res) => {
  try {
    const { userId, currentPassword, newPassword } = req.body;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Current password is incorrect' });
    }
    
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    
    // Create password change log
    await createLog({
      type: 'settings',
      action: 'update',
      message: `User ${user.email} changed their password`,
      userId: user._id,
      userName: user.name,
      userRole: user.role,
      ipAddress: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
    });
    
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Reset user password (admin only)
// @route   POST /api/auth/reset-password
const resetPassword = async (req, res) => {
  try {
    const { userId, newPassword } = req.body;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    
    // Create password reset log
    await createLog({
      type: 'user',
      action: 'update',
      message: `Password for user ${user.email} was reset by ${req.user.name}`,
      userId: user._id,
      userName: user.name,
      userRole: user.role,
      details: { resetBy: req.user.name },
      ipAddress: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
    });
    
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe,
  getUsers,
  changePassword,
  updateUser,
  deleteUser,
  resetPassword,
};