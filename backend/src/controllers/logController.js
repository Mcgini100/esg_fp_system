const SystemLog = require('../models/SystemLog');

// @desc    Create system log
const createLog = async (logData) => {
  try {
    const log = await SystemLog.create(logData);
    return log;
  } catch (error) {
    console.error('Error creating log:', error);
    return null;
  }
};

// @desc    Get system logs (admin only)
// @route   GET /api/admin/logs
const getLogs = async (req, res) => {
  try {
    const { limit = 100, type, userId, startDate, endDate } = req.query;
    
    let query = {};
    
    if (type) query.type = type;
    if (userId) query.userId = userId;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    const logs = await SystemLog.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    const summary = {
      total: await SystemLog.countDocuments(),
      byType: await SystemLog.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      last24Hours: await SystemLog.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      }),
    };
    
    res.json({ success: true, data: logs, summary });
  } catch (error) {
    console.error('Error fetching logs:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Clear old logs (admin only)
// @route   DELETE /api/admin/logs/clear
const clearOldLogs = async (req, res) => {
  try {
    const { days = 30 } = req.body;
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    const result = await SystemLog.deleteMany({ createdAt: { $lt: cutoffDate } });
    
    // Create log for clearing old logs
    await createLog({
      type: 'system',
      action: 'delete',
      message: `Cleared ${result.deletedCount} logs older than ${days} days`,
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      details: { days, deletedCount: result.deletedCount },
    });
    
    res.json({ 
      success: true, 
      message: `Cleared ${result.deletedCount} logs older than ${days} days` 
    });
  } catch (error) {
    console.error('Error clearing logs:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  createLog,
  getLogs,
  clearOldLogs,
};