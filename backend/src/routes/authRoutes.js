const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  getMe, 
  getUsers, 
  changePassword,
  updateUser,
  deleteUser,
  resetPassword
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/users', protect, authorize('admin'), getUsers);
router.put('/users/:id', protect, authorize('admin'), updateUser);
router.delete('/users/:id', protect, authorize('admin'), deleteUser);
router.post('/change-password', protect, changePassword);
router.post('/reset-password', protect, authorize('admin'), resetPassword);

module.exports = router;