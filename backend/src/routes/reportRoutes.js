const express = require('express');
const router = express.Router();
const {
  generateESGPerformanceReport,
  generateRiskAssessmentReport,
  generateComplianceReport,
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

router.post('/esg-performance', protect, authorize('admin', 'analyst'), generateESGPerformanceReport);
router.post('/risk-assessment', protect, authorize('admin', 'analyst'), generateRiskAssessmentReport);
router.post('/compliance', protect, authorize('admin', 'analyst'), generateComplianceReport);

module.exports = router;