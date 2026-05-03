const mongoose = require('mongoose');

const SystemLogSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['user', 'alert', 'report', 'risk', 'system', 'login', 'settings'],
    required: true,
  },
  action: {
    type: String,
    enum: ['create', 'update', 'delete', 'login', 'logout', 'generate', 'resolve', 'view', 'edit'],
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  userId: {
    type: String,
    required: true,
  },
  userName: {
    type: String,
    required: true,
  },
  userRole: {
    type: String,
    required: true,
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  ipAddress: {
    type: String,
    default: null,
  },
  userAgent: {
    type: String,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

SystemLogSchema.index({ createdAt: -1 });
SystemLogSchema.index({ type: 1, createdAt: -1 });
SystemLogSchema.index({ userId: 1 });

module.exports = mongoose.model('SystemLog', SystemLogSchema);