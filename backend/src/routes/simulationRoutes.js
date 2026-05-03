const express = require('express');
const router = express.Router();
const { calculateESGContribution, calculateProfitAttribution } = require('../utils/calculations');
const { COEFFICIENTS, TREND_DATA } = require('../utils/coefficients');

// @desc    Run ESG simulation
// @route   POST /api/simulation
router.post('/', (req, res) => {
  try {
    const { env, soc, gov, assets, gain, beta } = req.body;
    
    const contribution = calculateESGContribution(env || 3.8, soc || 4.0, gov || 3.8);
    const profit = calculateProfitAttribution(beta || 0.101, gain || 1.0, assets || 500);
    
    res.json({
      success: true,
      data: {
        contribution,
        profit,
        coefficients: COEFFICIENTS,
        scenario: { env, soc, gov, assets, gain, beta },
      },
    });
  } catch (error) {
    console.error('Error running simulation:', error);
    res.status(500).json({ success: false, error: 'Failed to run simulation' });
  }
});

// @desc    Get trend data for forecasting
// @route   GET /api/simulation/trends
router.get('/trends', (req, res) => {
  res.json({ success: true, data: TREND_DATA });
});

module.exports = router;