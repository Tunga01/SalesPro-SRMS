const Sale = require('../models/Sale');
const Customer = require('../models/Customer');

const getAnalytics = async (req, res, next) => {
  try {
    const { range } = req.query; // daily | weekly | monthly
    const timeRange = range || 'daily';

    // 1. High level metric summary cards
    const summary = await Sale.getSummaryMetrics();
    // Add total registered customers count
    const totalCustomers = await Customer.countActive();
    summary.totalActiveCustomers = totalCustomers;

    // 2. Dynamic time-frame chart data for revenue trends
    const revenueTrend = await Sale.getRevenueTrend(timeRange);

    // 3. Top selling items chart data (quantity + revenue)
    const topItems = await Sale.getTopSellingItems();

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalRevenue: summary.totalRevenue,
          activeSalesCount: summary.activeSalesCount,
          totalActiveCustomers: summary.totalActiveCustomers
        },
        revenueTrend: revenueTrend.map(item => ({
          period: item.period,
          revenue: parseFloat(item.revenue),
          transactions: item.transactionCount
        })),
        topItems: topItems.map(item => ({
          name: item.productName,
          quantity: parseInt(item.totalQuantity),
          revenue: parseFloat(item.totalRevenue)
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAnalytics };
