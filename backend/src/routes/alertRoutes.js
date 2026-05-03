const express = require('express');
const router = express.Router();
const {
  getAlerts,
  getAllAlerts,
  createAlert,
  resolveAlert,
  deleteAlert,
} = require('../controllers/alertController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getAlerts)
  .post(protect, authorize('admin', 'analyst'), createAlert);

router.route('/all')
  .get(protect, authorize('admin'), getAllAlerts);

router.route('/:id/resolve')
  .put(protect, authorize('admin', 'analyst'), resolveAlert);

router.route('/:id')
  .delete(protect, authorize('admin'), deleteAlert);

module.exports = router;