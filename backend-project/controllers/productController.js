const Product = require('../models/Product');

const createProduct = async (req, res, next) => {
  try {
    const { productCode, productName, quantityInStock, unitPrice } = req.body;

    const newProduct = await Product.create({
      productCode,
      productName,
      quantityInStock,
      unitPrice
    });

    res.status(201).json({
      success: true,
      message: 'Product added successfully.',
      data: newProduct
    });
  } catch (error) {
    next(error);
  }
};

const getProducts = async (req, res, next) => {
  try {
    const { search } = req.query;
    const products = await Product.findAll(search);

    res.status(200).json({
      success: true,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createProduct, getProducts };
