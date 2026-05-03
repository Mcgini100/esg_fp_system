const express = require('express');
const router = express.Router();
const { getLogs, clearOldLogs } = require('../controllers/logController');
const { protect, authorize } = require('../middleware/auth');

// Debug middleware to log all admin requests
router.use((req, res, next) => {
  console.log('Admin route accessed:', req.method, req.url);
  next();
});

// Apply auth middleware
router.use(protect);
router.use(authorize('admin'));

router.get('/logs', getLogs);
router.delete('/logs/clear', clearOldLogs);

module.exports = router;