const db = require('../config/db');

const Sale = {
  async create({ invoiceNumber, customerNumber, productCode, salesDate, quantitySold, paymentMethod, totalAmountPaid }) {
    // Database trigger automatically deducts stock and errors if insufficient
    await db.execute(
      `INSERT INTO sales (invoiceNumber, customerNumber, productCode, salesDate, quantitySold, paymentMethod, totalAmountPaid, isDeleted)
       VALUES (?, ?, ?, ?, ?, ?, ?, FALSE)`,
      [
        invoiceNumber,
        customerNumber,
        productCode,
        salesDate || new Date(),
        quantitySold,
        paymentMethod,
        totalAmountPaid
      ]
    );
    return this.findById(invoiceNumber);
  },

  async findById(invoiceNumber) {
    const [rows] = await db.execute(
      `SELECT s.*, 
              c.firstName, c.lastName, c.telephone, c.address,
              p.productName, p.unitPrice
       FROM sales s
       INNER JOIN customers c ON s.customerNumber = c.customerNumber
       INNER JOIN products p ON s.productCode = p.productCode
       WHERE s.invoiceNumber = ?`,
      [invoiceNumber]
    );
    return rows[0];
  },

  async findAll(searchQuery = '', includeDeleted = false) {
    let sql = `
      SELECT s.invoiceNumber, s.customerNumber, s.productCode, s.salesDate, 
             s.quantitySold, s.paymentMethod, s.totalAmountPaid, s.isDeleted, s.createdAt,
             c.firstName, c.lastName, c.telephone,
             p.productName, p.unitPrice
      FROM sales s
      INNER JOIN customers c ON s.customerNumber = c.customerNumber
      INNER JOIN products p ON s.productCode = p.productCode
    `;
    
    const conditions = [];
    const params = [];

    if (!includeDeleted) {
      conditions.push('s.isDeleted = FALSE');
    }

    if (searchQuery) {
      const q = `%${searchQuery}%`;
      conditions.push(
        `(s.invoiceNumber LIKE ? 
          OR c.firstName LIKE ? 
          OR c.lastName LIKE ? 
          OR p.productName LIKE ?)`
      );
      params.push(q, q, q, q);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY s.salesDate DESC';

    const [rows] = await db.execute(sql, params);
    return rows;
  },

  async update(invoiceNumber, { customerNumber, productCode, salesDate, quantitySold, paymentMethod, totalAmountPaid, isDeleted }) {
    // Database trigger tg_sales_update_inventory_adjust handles stock recalculation/checks
    await db.execute(
      `UPDATE sales 
       SET customerNumber = ?, 
           productCode = ?, 
           salesDate = ?, 
           quantitySold = ?, 
           paymentMethod = ?, 
           totalAmountPaid = ?,
           isDeleted = ?
       WHERE invoiceNumber = ?`,
      [
        customerNumber,
        productCode,
        salesDate || new Date(),
        quantitySold,
        paymentMethod,
        totalAmountPaid,
        isDeleted === undefined ? false : isDeleted,
        invoiceNumber
      ]
    );
    return this.findById(invoiceNumber);
  },

  async softDelete(invoiceNumber) {
    // Database trigger automatically restores stock when isDeleted is updated to TRUE
    const [result] = await db.execute(
      'UPDATE sales SET isDeleted = TRUE WHERE invoiceNumber = ?',
      [invoiceNumber]
    );
    return result.affectedRows > 0;
  },

  async getSummaryMetrics() {
    // We only aggregate non-deleted sales
    const [revenueRow] = await db.execute(
      'SELECT COALESCE(SUM(totalAmountPaid), 0) as totalRevenue FROM sales WHERE isDeleted = FALSE'
    );
    const [salesCountRow] = await db.execute(
      'SELECT COUNT(*) as activeSalesCount FROM sales WHERE isDeleted = FALSE'
    );
    const [customerCountRow] = await db.execute(
      'SELECT COUNT(DISTINCT customerNumber) as uniqueCustomers FROM sales WHERE isDeleted = FALSE'
    );

    return {
      totalRevenue: parseFloat(revenueRow[0].totalRevenue),
      activeSalesCount: salesCountRow[0].activeSalesCount,
      uniqueCustomers: customerCountRow[0].uniqueCustomers
    };
  },

  async getRevenueTrend(range = 'daily') {
    let dateFormat = '%Y-%m-%d'; // daily
    if (range === 'weekly') {
      dateFormat = '%Y-%u'; // weekly (Year-Week)
    } else if (range === 'monthly') {
      dateFormat = '%Y-%m'; // monthly (Year-Month)
    }

    const [rows] = await db.execute(
      `SELECT DATE_FORMAT(salesDate, ?) as period, 
              SUM(totalAmountPaid) as revenue,
              COUNT(invoiceNumber) as transactionCount
       FROM sales 
       WHERE isDeleted = FALSE 
       GROUP BY period 
       ORDER BY period ASC 
       LIMIT 30`,
      [dateFormat]
    );
    return rows;
  },

  async getTopSellingItems() {
    const [rows] = await db.execute(
      `SELECT p.productName, 
              SUM(s.quantitySold) as totalQuantity, 
              SUM(s.totalAmountPaid) as totalRevenue
       FROM sales s
       INNER JOIN products p ON s.productCode = p.productCode
       WHERE s.isDeleted = FALSE
       GROUP BY s.productCode, p.productName
       ORDER BY totalQuantity DESC
       LIMIT 5`
    );
    return rows;
  }
};

module.exports = Sale;
