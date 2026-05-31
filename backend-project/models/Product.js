const db = require('../config/db');

const Product = {
  async create({ productCode, productName, quantityInStock, unitPrice }) {
    await db.execute(
      'INSERT INTO products (productCode, productName, quantityInStock, unitPrice) VALUES (?, ?, ?, ?)',
      [productCode, productName, quantityInStock || 0, unitPrice]
    );
    return { productCode, productName, quantityInStock, unitPrice };
  },

  async findByProductCode(productCode) {
    const [rows] = await db.execute(
      'SELECT productCode, productName, quantityInStock, unitPrice, createdAt FROM products WHERE productCode = ?',
      [productCode]
    );
    return rows[0];
  },

  async findAll(searchQuery = '') {
    if (searchQuery) {
      const q = `%${searchQuery}%`;
      const [rows] = await db.execute(
        `SELECT productCode, productName, quantityInStock, unitPrice, createdAt 
         FROM products 
         WHERE productCode LIKE ? 
            OR productName LIKE ? 
         ORDER BY createdAt DESC`,
        [q, q]
      );
      return rows;
    }

    const [rows] = await db.execute(
      'SELECT productCode, productName, quantityInStock, unitPrice, createdAt FROM products ORDER BY createdAt DESC'
    );
    return rows;
  }
};

module.exports = Product;
