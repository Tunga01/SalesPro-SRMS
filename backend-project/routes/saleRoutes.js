const express = require('express');
const { body, param } = require('express-validator');
const { createSale, getSales, updateSale, deleteSale } = require('../controllers/saleController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(protect); // Protect all sales routes

// GET /api/sales
router.get('/', getSales);

// POST /api/sales
router.post(
  '/',
  [
    body('invoiceNumber')
      .trim()
      .notEmpty().withMessage('Invoice number is required')
      .isLength({ max: 50 }).withMessage('Invoice number cannot exceed 50 characters'),
    body('customerNumber')
      .trim()
      .notEmpty().withMessage('Customer number is required'),
    body('productCode')
      .trim()
      .notEmpty().withMessage('Product code is required'),
    body('salesDate')
      .optional()
      .isISO8601().withMessage('Sales date must be a valid date'),
    body('quantitySold')
      .isInt({ min: 1 }).withMessage('Quantity sold must be an integer greater than 0'),
    body('paymentMethod')
      .isIn(['Cash', 'Mobile Money', 'Bank Transfer']).withMessage('Payment method must be Cash, Mobile Money, or Bank Transfer'),
    body('totalAmountPaid')
      .isFloat({ min: 0 }).withMessage('Total amount paid must be a non-negative decimal')
  ],
  validate,
  createSale
);

// PUT /api/sales/:id
router.put(
  '/:id',
  [
    param('id')
      .trim()
      .notEmpty().withMessage('Invoice number parameter is required'),
    body('customerNumber')
      .trim()
      .notEmpty().withMessage('Customer number is required'),
    body('productCode')
      .trim()
      .notEmpty().withMessage('Product code is required'),
    body('salesDate')
      .optional()
      .isISO8601().withMessage('Sales date must be a valid date'),
    body('quantitySold')
      .isInt({ min: 1 }).withMessage('Quantity sold must be an integer greater than 0'),
    body('paymentMethod')
      .isIn(['Cash', 'Mobile Money', 'Bank Transfer']).withMessage('Payment method must be Cash, Mobile Money, or Bank Transfer'),
    body('totalAmountPaid')
      .isFloat({ min: 0 }).withMessage('Total amount paid must be a non-negative decimal'),
    body('isDeleted')
      .optional()
      .isBoolean().withMessage('isDeleted must be a boolean')
  ],
  validate,
  updateSale
);

// DELETE /api/sales/:id (soft delete)
router.delete(
  '/:id',
  [
    param('id')
      .trim()
      .notEmpty().withMessage('Invoice number parameter is required')
  ],
  validate,
  deleteSale
);

module.exports = router;
