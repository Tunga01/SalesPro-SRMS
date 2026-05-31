const express = require('express');
const { query } = require('express-validator');
const { getAnalytics } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(protect); // Protect report routes

// GET /api/reports/analytics?range=daily|weekly|monthly
router.get(
  '/analytics',
  [
    query('range')
      .optional()
      .isIn(['daily', 'weekly', 'monthly']).withMessage('Range must be daily, weekly, or monthly')
  ],
  validate,
  getAnalytics
);

module.exports = router;
