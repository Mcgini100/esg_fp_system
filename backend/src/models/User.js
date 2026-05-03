const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  department: {
    type: String,
    enum: ['Risk Management', 'ESG Compliance', 'Executive', 'IT', 'Operations'],
    required: true,
  },
  position: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'analyst', 'viewer'],
    default: 'analyst',
  },
  permissions: {
    canViewReports: { type: Boolean, default: true },
    canGenerateReports: { type: Boolean, default: false },
    canManageAlerts: { type: Boolean, default: false },
    canEditBanks: { type: Boolean, default: false },
    canApproveData: { type: Boolean, default: false },
    canManageUsers: { type: Boolean, default: false },
    canViewAdminPanel: { type: Boolean, default: false },
  },
  lastLogin: {
    type: Date,
    default: null,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', UserSchema);