const mongoose = require('mongoose');

const BankSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Bank name is required'],
    unique: true,
    trim: true,
  },
  esg: {
    type: Number,
    required: true,
    min: 0,
    max: 12,
  },
  roa: {
    type: Number,
    required: true,
  },
  roe: {
    type: Number,
    required: true,
  },
  npl: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['low', 'watch', 'high'],
    default: 'low',
  },
  scores: {
    type: [Number],
    required: true,
    validate: {
      validator: function(v) {
        return v.length === 12;
      },
      message: 'Scores array must have exactly 12 elements',
    },
  },
  assets: {
    type: Number,
    required: true,
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Indexes for better query performance
BankSchema.index({ name: 1 });
BankSchema.index({ status: 1 });
BankSchema.index({ esg: -1 });

module.exports = mongoose.model('Bank', BankSchema);