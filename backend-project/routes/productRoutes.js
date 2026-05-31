const express = require('express');
const { body } = require('express-validator');
const { createProduct, getProducts } = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(protect); // Protect all product routes

// POST /api/products
router.post(
  '/',
  [
    body('productCode')
      .trim()
      .notEmpty().withMessage('Product code is required')
      .isLength({ max: 50 }).withMessage('Product code cannot exceed 50 characters'),
    body('productName')
      .trim()
      .notEmpty().withMessage('Product name is required')
      .isLength({ max: 100 }).withMessage('Product name cannot exceed 100 characters'),
    body('quantityInStock')
      .isInt({ min: 0 }).withMessage('Quantity in stock must be a non-negative integer'),
    body('unitPrice')
      .isFloat({ min: 0 }).withMessage('Unit price must be a non-negative decimal value')
  ],
  validate,
  createProduct
);

// GET /api/products
router.get('/', getProducts);

module.exports = router;
