const express = require('express');
const { body } = require('express-validator');
const { createCustomer, getCustomers } = require('../controllers/customerController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(protect); // Protect all routes in this router

// POST /api/customers
router.post(
  '/',
  [
    body('customerNumber')
      .trim()
      .notEmpty().withMessage('Customer number is required')
      .isLength({ max: 50 }).withMessage('Customer number cannot exceed 50 characters'),
    body('firstName')
      .trim()
      .notEmpty().withMessage('First name is required')
      .isLength({ max: 50 }).withMessage('First name cannot exceed 50 characters'),
    body('lastName')
      .trim()
      .notEmpty().withMessage('Last name is required')
      .isLength({ max: 50 }).withMessage('Last name cannot exceed 50 characters'),
    body('telephone')
      .trim()
      .notEmpty().withMessage('Telephone number is required')
      .isLength({ max: 20 }).withMessage('Telephone cannot exceed 20 characters'),
    body('address')
      .optional()
      .trim()
  ],
  validate,
  createCustomer
);

// GET /api/customers
router.get('/', getCustomers);

module.exports = router;
