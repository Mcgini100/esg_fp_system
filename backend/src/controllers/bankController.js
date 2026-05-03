const Bank = require('../models/Bank');
const { calculateBankMetrics, calculateRiskScore } = require('../utils/calculations');

// Sample data for initial seeding
const sampleBanks = [
  { name: "Stanbic Zimbabwe", esg: 12, roa: 2.8, roe: 19.2, npl: 2.1, status: "low", scores: [1,1,1,1,1,1,1,1,1,1,1,1], assets: 1400 },
  { name: "Nedbank Zimbabwe", esg: 12, roa: 2.6, roe: 18.1, npl: 2.4, status: "low", scores: [1,1,1,1,1,1,1,1,1,1,1,1], assets: 900 },
  { name: "FBC Bank", esg: 11.86, roa: 2.4, roe: 17.5, npl: 3.1, status: "low", scores: [1,1,1,1,1,1,1,1,1,0,1,1], assets: 1100 },
  { name: "CBZ Holdings", esg: 11.71, roa: 2.1, roe: 16.2, npl: 3.8, status: "low", scores: [1,1,1,1,1,1,1,1,1,1,0,1], assets: 1200 },
  { name: "Ecobank Zimbabwe", esg: 11.57, roa: 2.0, roe: 15.8, npl: 4.2, status: "low", scores: [1,1,1,1,1,1,1,1,1,0,1,0], assets: 650 },
  { name: "NMBZ Holdings", esg: 11.43, roa: 1.9, roe: 14.9, npl: 5.1, status: "low", scores: [1,1,1,1,1,1,1,1,0,1,1,0], assets: 580 },
  { name: "First Capital Bank", esg: 11.29, roa: 1.8, roe: 13.7, npl: 6.2, status: "watch", scores: [1,1,0,1,1,1,1,1,1,0,1,0], assets: 450 },
  { name: "BancABC Zimbabwe", esg: 11.14, roa: 1.75, roe: 13.2, npl: 6.8, status: "low", scores: [1,1,0,1,1,1,1,1,0,1,1,0], assets: 480 },
  { name: "ZB Bank", esg: 10.57, roa: 1.5, roe: 11.4, npl: 9.1, status: "high", scores: [1,0,0,1,1,1,1,1,0,0,1,0], assets: 700 },
  { name: "Steward Bank", esg: 11.14, roa: 1.4, roe: 10.8, npl: 8.3, status: "high", scores: [1,1,1,1,1,1,1,1,0,0,1,0], assets: 300 },
];

// @desc    Get all banks
// @route   GET /api/banks
const getBanks = async (req, res) => {
  try {
    let banks = await Bank.find({}).sort({ name: 1 });
    
    // If no banks exist, seed the database
    if (banks.length === 0) {
      await Bank.insertMany(sampleBanks);
      banks = await Bank.find({}).sort({ name: 1 });
    }
    
    // Add calculated metrics to each bank
    const banksWithMetrics = banks.map(bank => {
      const bankObj = bank.toObject();
      const metrics = calculateBankMetrics(bank);
      const riskScore = calculateRiskScore(bank);
      return { ...bankObj, ...metrics, riskScore };
    });
    
    res.json({ success: true, data: banksWithMetrics, count: banksWithMetrics.length });
  } catch (error) {
    console.error('Error fetching banks:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch banks' });
  }
};

// @desc    Get single bank
// @route   GET /api/banks/:id
const getBank = async (req, res) => {
  try {
    const bank = await Bank.findById(req.params.id);
    
    if (!bank) {
      return res.status(404).json({ success: false, error: 'Bank not found' });
    }
    
    const metrics = calculateBankMetrics(bank);
    const riskScore = calculateRiskScore(bank);
    res.json({ success: true, data: { ...bank.toObject(), ...metrics, riskScore } });
  } catch (error) {
    console.error('Error fetching bank:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch bank' });
  }
};

// @desc    Create bank
// @route   POST /api/banks
const createBank = async (req, res) => {
  try {
    const bank = await Bank.create(req.body);
    const metrics = calculateBankMetrics(bank);
    const riskScore = calculateRiskScore(bank);
    res.status(201).json({ success: true, data: { ...bank.toObject(), ...metrics, riskScore } });
  } catch (error) {
    console.error('Error creating bank:', error);
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Update bank
// @route   PUT /api/banks/:id
const updateBank = async (req, res) => {
  try {
    const bank = await Bank.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastUpdated: new Date() },
      { new: true, runValidators: true }
    );
    
    if (!bank) {
      return res.status(404).json({ success: false, error: 'Bank not found' });
    }
    
    const metrics = calculateBankMetrics(bank);
    const riskScore = calculateRiskScore(bank);
    res.json({ success: true, data: { ...bank.toObject(), ...metrics, riskScore } });
  } catch (error) {
    console.error('Error updating bank:', error);
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Delete bank
// @route   DELETE /api/banks/:id
const deleteBank = async (req, res) => {
  try {
    const bank = await Bank.findByIdAndDelete(req.params.id);
    
    if (!bank) {
      return res.status(404).json({ success: false, error: 'Bank not found' });
    }
    
    res.json({ success: true, data: {} });
  } catch (error) {
    console.error('Error deleting bank:', error);
    res.status(500).json({ success: false, error: 'Failed to delete bank' });
  }
};

// @desc    Get bank statistics
// @route   GET /api/banks/stats/summary
const getBankStats = async (req, res) => {
  try {
    const banks = await Bank.find({});
    
    const stats = {
      totalBanks: banks.length,
      averageESG: (banks.reduce((acc, b) => acc + b.esg, 0) / banks.length).toFixed(2),
      averageROA: (banks.reduce((acc, b) => acc + b.roa, 0) / banks.length).toFixed(2),
      highRiskBanks: banks.filter(b => b.status === 'high').length,
      watchBanks: banks.filter(b => b.status === 'watch').length,
      lowRiskBanks: banks.filter(b => b.status === 'low').length,
      totalAssets: banks.reduce((acc, b) => acc + b.assets, 0),
    };
    
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch statistics' });
  }
};

module.exports = {
  getBanks,
  getBank,
  createBank,
  updateBank,
  deleteBank,
  getBankStats,
};