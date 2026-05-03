const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  
  console.log('=== AUTH MIDDLEWARE ===');
  console.log('Headers:', req.headers);
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      console.log('Token found:', token.substring(0, 50) + '...');
      
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('Decoded token:', decoded);
      
      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');
      console.log('User found:', req.user ? req.user.email : 'NO USER');
      
      if (!req.user) {
        return res.status(401).json({ success: false, error: 'User not found' });
      }
      
      console.log('User role:', req.user.role);
      next();
    } catch (error) {
      console.error('Auth error:', error.message);
      return res.status(401).json({ success: false, error: 'Not authorized, token failed' });
    }
  }
  
  if (!token) {
    console.log('No token provided');
    return res.status(401).json({ success: false, error: 'Not authorized, no token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    console.log('Authorize middleware - User role:', req.user?.role);
    console.log('Required roles:', roles);
    
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Not authorized' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        error: `User role ${req.user.role} is not authorized to access this route` 
      });
    }
    next();
  };
};

module.exports = { protect, authorize };