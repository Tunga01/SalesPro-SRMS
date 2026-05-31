const db = require('../config/db');

const User = {
  async findByUsername(username) {
    const [rows] = await db.execute(
      'SELECT userId, username, password, role, createdAt FROM users WHERE username = ?',
      [username]
    );
    return rows[0];
  },

  async findById(userId) {
    const [rows] = await db.execute(
      'SELECT userId, username, role, createdAt FROM users WHERE userId = ?',
      [userId]
    );
    return rows[0];
  },

  async create({ username, password, role }) {
    const [result] = await db.execute(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, password, role || 'Cashier']
    );
    return { userId: result.insertId, username, role: role || 'Cashier' };
  }
};

module.exports = User;
