const Notification = require('../models/Notification');
const Bank = require('../models/Bank');
const Alert = require('../models/Alert');

// @desc    Get user notifications
// @route   GET /api/notifications
const getNotifications = async (req, res) => {
  try {
    const { unreadOnly = false, limit = 50 } = req.query;
    const userId = req.user.id;
    
    let query = { userId };
    if (unreadOnly === 'true') {
      query.read = false;
    }
    
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    const unreadCount = await Notification.countDocuments({ userId, read: false });
    
    res.json({
      success: true,
      data: notifications,
      unreadCount,
      count: notifications.length,
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch notifications' });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { read: true, readAt: new Date() },
      { new: true }
    );
    
    if (!notification) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }
    
    res.json({ success: true, data: notification });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ success: false, error: 'Failed to update notification' });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    
    await Notification.updateMany(
      { userId, read: false },
      { read: true, readAt: new Date() }
    );
    
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error marking all as read:', error);
    res.status(500).json({ success: false, error: 'Failed to update notifications' });
  }
};

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndDelete(req.params.id);
    
    if (!notification) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }
    
    res.json({ success: true, data: {} });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ success: false, error: 'Failed to delete notification' });
  }
};

// @desc    Create system notification (internal)
const createSystemNotification = async (userId, type, title, message, data = {}) => {
  try {
    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      data,
      createdAt: new Date(),
    });
    
    // Send real-time notification via WebSocket if available
    try {
      const { sendNotification } = require('../socket');
      sendNotification(userId, notification);
    } catch (err) {
      console.log('WebSocket not available');
    }
    
    return notification;
  } catch (error) {
    console.error('Error creating system notification:', error);
    return null;
  }
};

// @desc    Check for risk events and create notifications
// @route   POST /api/notifications/check-risk-events
const checkRiskEvents = async (req, res) => {
  try {
    const banks = await Bank.find({});
    const alerts = await Alert.find({ resolved: false, createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } });
    
    const notifications = [];
    
    // Check for high-risk banks
    const highRiskBanks = banks.filter(b => b.status === 'high');
    if (highRiskBanks.length > 0) {
      notifications.push({
        type: 'risk_alert',
        title: 'High Risk Banks Detected',
        message: `${highRiskBanks.length} bank(s) have been identified as high risk. Immediate attention required.`,
        data: { banks: highRiskBanks.map(b => ({ name: b.name, esg: b.esg, npl: b.npl })) },
      });
    }
    
    // Check for new critical alerts
    const criticalAlerts = alerts.filter(a => a.type === 'critical');
    if (criticalAlerts.length > 0) {
      notifications.push({
        type: 'critical_alert',
        title: 'New Critical Alerts',
        message: `${criticalAlerts.length} new critical alert(s) require immediate action.`,
        data: { alerts: criticalAlerts },
      });
    }
    
    // Check for ESG score changes (in production, compare with previous scores)
    const lowESGBanks = banks.filter(b => b.esg < 10);
    if (lowESGBanks.length > 0) {
      notifications.push({
        type: 'esg_alert',
        title: 'Low ESG Scores Detected',
        message: `${lowESGBanks.length} bank(s) have ESG scores below 10. Review recommended.`,
        data: { banks: lowESGBanks.map(b => ({ name: b.name, esg: b.esg })) },
      });
    }
    
    // Check for NPL spikes
    const highNPLBanks = banks.filter(b => b.npl > 8);
    if (highNPLBanks.length > 0) {
      notifications.push({
        type: 'risk_alert',
        title: 'NPL Spike Alert',
        message: `${highNPLBanks.length} bank(s) have NPL ratios above 8%. Credit risk elevated.`,
        data: { banks: highNPLBanks.map(b => ({ name: b.name, npl: b.npl })) },
      });
    }
    
    res.json({
      success: true,
      data: notifications,
      count: notifications.length,
    });
  } catch (error) {
    console.error('Error checking risk events:', error);
    res.status(500).json({ success: false, error: 'Failed to check risk events' });
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  createSystemNotification,
  checkRiskEvents,
};