const express = require('express');
const router = express.Router();
const {
  getBanks,
  getBank,
  createBank,
  updateBank,
  deleteBank,
  getBankStats,
} = require('../controllers/bankController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getBanks)
  .post(protect, authorize('admin', 'analyst'), createBank);

router.route('/stats/summary')
  .get(getBankStats);

router.route('/:id')
  .get(getBank)
  .put(protect, authorize('admin', 'analyst'), updateBank)
  .delete(protect, authorize('admin'), deleteBank);

module.exports = router;