const Alert = require('../models/Alert');

const sampleAlerts = [
  {
    type: "critical",
    title: "Steward Bank — Governance Indicator Failure",
    description: "G2 Sustainability Reporting absent for FY2024. Statistical model predicts ROA drop of -0.051 percentage points. Immediate governance review triggered.",
    bank: "Steward Bank",
  },
  {
    type: "critical",
    title: "ZB Bank — NPL Volatility Detected",
    description: "Non-performing loans rose from 6.8% to 9.1% in consecutive periods. Correlation (r=-0.916) signals severe profit compression.",
    bank: "ZB Bank",
  },
  {
    type: "warning",
    title: "First Capital Bank — Environmental Score Gap",
    description: "Bank currently scores 3/4. Missing indicator: Green Lending Disclosure (E3). Falling below sector mean of 3.80.",
    bank: "First Capital Bank",
  },
];

// @desc    Get all active alerts
// @route   GET /api/alerts
const getAlerts = async (req, res) => {
  try {
    let alerts = await Alert.find({ resolved: false }).sort({ createdAt: -1 });
    
    // If no alerts exist, seed the database
    if (alerts.length === 0) {
      await Alert.insertMany(sampleAlerts);
      alerts = await Alert.find({ resolved: false }).sort({ createdAt: -1 });
    }
    
    res.json({ success: true, data: alerts, count: alerts.length });
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch alerts' });
  }
};

// @desc    Get all alerts (including resolved)
// @route   GET /api/alerts/all
const getAllAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({}).sort({ createdAt: -1 });
    res.json({ success: true, data: alerts, count: alerts.length });
  } catch (error) {
    console.error('Error fetching all alerts:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch alerts' });
  }
};

// @desc    Create alert
// @route   POST /api/alerts
const createAlert = async (req, res) => {
  try {
    const alert = await Alert.create(req.body);
    res.status(201).json({ success: true, data: alert });
  } catch (error) {
    console.error('Error creating alert:', error);
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Resolve alert
// @route   PUT /api/alerts/:id/resolve
const resolveAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { 
        resolved: true,
        resolvedBy: req.body.resolvedBy || 'system',
        resolvedAt: new Date()
      },
      { new: true }
    );
    
    if (!alert) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }
    
    res.json({ success: true, data: alert });
  } catch (error) {
    console.error('Error resolving alert:', error);
    res.status(500).json({ success: false, error: 'Failed to resolve alert' });
  }
};

// @desc    Delete alert
// @route   DELETE /api/alerts/:id
const deleteAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndDelete(req.params.id);
    
    if (!alert) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }
    
    res.json({ success: true, data: {} });
  } catch (error) {
    console.error('Error deleting alert:', error);
    res.status(500).json({ success: false, error: 'Failed to delete alert' });
  }
};

module.exports = {
  getAlerts,
  getAllAlerts,
  createAlert,
  resolveAlert,
  deleteAlert,
};