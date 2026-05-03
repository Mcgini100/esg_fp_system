const { body, param, validationResult } = require('express-validator');

// Validation rules for bank creation/update
const validateBank = [
  body('name').notEmpty().withMessage('Bank name is required').trim(),
  body('esg').isFloat({ min: 0, max: 12 }).withMessage('ESG score must be between 0 and 12'),
  body('roa').isFloat().withMessage('ROA must be a number'),
  body('roe').isFloat().withMessage('ROE must be a number'),
  body('npl').isFloat().withMessage('NPL must be a number'),
  body('status').isIn(['low', 'watch', 'high']).withMessage('Invalid status'),
  body('scores').isArray({ min: 12, max: 12 }).withMessage('Scores must be an array of 12 numbers'),
  body('assets').isNumeric().withMessage('Assets must be a number'),
];

// Validation rules for alert creation
const validateAlert = [
  body('type').isIn(['critical', 'warning', 'info']).withMessage('Invalid alert type'),
  body('title').notEmpty().withMessage('Alert title is required'),
  body('description').notEmpty().withMessage('Alert description is required'),
  body('bank').notEmpty().withMessage('Bank name is required'),
];

// Validation rules for simulation
const validateSimulation = [
  body('env').isFloat({ min: 0, max: 4 }).withMessage('Environment score must be between 0 and 4'),
  body('soc').isFloat({ min: 0, max: 4 }).withMessage('Social score must be between 0 and 4'),
  body('gov').isFloat({ min: 0, max: 4 }).withMessage('Governance score must be between 0 and 4'),
  body('assets').optional().isNumeric().withMessage('Assets must be a number'),
  body('gain').optional().isFloat({ min: 0, max: 4 }).withMessage('Gain must be between 0 and 4'),
  body('beta').optional().isFloat().withMessage('Beta must be a number'),
];

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

module.exports = {
  validateBank,
  validateAlert,
  validateSimulation,
  handleValidationErrors,
};