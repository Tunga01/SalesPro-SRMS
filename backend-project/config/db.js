const mysql = require('mysql2/promise');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'srms_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Test the connection on startup
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('MySQL Database Connected successfully to srms_db (XAMPP).');
    connection.release();
  } catch (error) {
    console.error('MySQL Connection Error:', error.message);
    process.exit(1);
  }
})();

module.exports = pool;
