const db = require('../config/db');

const Customer = {
  async create({ customerNumber, firstName, lastName, telephone, address }) {
    await db.execute(
      'INSERT INTO customers (customerNumber, firstName, lastName, telephone, address) VALUES (?, ?, ?, ?, ?)',
      [customerNumber, firstName, lastName, telephone, address || null]
    );
    return { customerNumber, firstName, lastName, telephone, address };
  },

  async findByCustomerNumber(customerNumber) {
    const [rows] = await db.execute(
      'SELECT customerNumber, firstName, lastName, telephone, address, createdAt FROM customers WHERE customerNumber = ?',
      [customerNumber]
    );
    return rows[0];
  },

  async findAll(searchQuery = '') {
    if (searchQuery) {
      const q = `%${searchQuery}%`;
      const [rows] = await db.execute(
        `SELECT customerNumber, firstName, lastName, telephone, address, createdAt 
         FROM customers 
         WHERE customerNumber LIKE ? 
            OR firstName LIKE ? 
            OR lastName LIKE ? 
            OR telephone LIKE ? 
         ORDER BY createdAt DESC`,
        [q, q, q, q]
      );
      return rows;
    }

    const [rows] = await db.execute(
      'SELECT customerNumber, firstName, lastName, telephone, address, createdAt FROM customers ORDER BY createdAt DESC'
    );
    return rows;
  },

  async countActive() {
    const [rows] = await db.execute('SELECT COUNT(*) as count FROM customers');
    return rows[0].count;
  }
};

module.exports = Customer;
