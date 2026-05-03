const express = require('express');
const router = express.Router();
const {
  analyzeBankRisk,
  getRiskSummary,
} = require('../controllers/riskEngineController');
const { protect, authorize } = require('../middleware/auth');

router.get('/analyze/:bankId', protect, analyzeBankRisk);
router.get('/summary', protect, getRiskSummary);

module.exports = router;