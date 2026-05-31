const Sale = require('../models/Sale');

const createSale = async (req, res, next) => {
  try {
    const {
      invoiceNumber,
      customerNumber,
      productCode,
      salesDate,
      quantitySold,
      paymentMethod,
      totalAmountPaid
    } = req.body;

    const newSale = await Sale.create({
      invoiceNumber,
      customerNumber,
      productCode,
      salesDate,
      quantitySold: parseInt(quantitySold),
      paymentMethod,
      totalAmountPaid: parseFloat(totalAmountPaid)
    });

    res.status(201).json({
      success: true,
      message: 'Sale registered successfully.',
      data: newSale
    });
  } catch (error) {
    next(error);
  }
};

const getSales = async (req, res, next) => {
  try {
    const { search, includeDeleted } = req.query;
    
    // Only allow Admin or Manager to request deleted items
    const showDeleted = includeDeleted === 'true' && 
      (req.user.role === 'Admin' || req.user.role === 'Manager');

    const sales = await Sale.findAll(search, showDeleted);

    res.status(200).json({
      success: true,
      data: sales
    });
  } catch (error) {
    next(error);
  }
};

const updateSale = async (req, res, next) => {
  try {
    const { id } = req.params; // invoiceNumber
    const {
      customerNumber,
      productCode,
      salesDate,
      quantitySold,
      paymentMethod,
      totalAmountPaid,
      isDeleted
    } = req.body;

    // Check if the sale exists
    const sale = await Sale.findById(id);
    if (!sale) {
      return res.status(404).json({
        success: false,
        error: 'NotFoundError',
        message: 'Sale record not found.'
      });
    }

    const updatedSale = await Sale.update(id, {
      customerNumber,
      productCode,
      salesDate,
      quantitySold: parseInt(quantitySold),
      paymentMethod,
      totalAmountPaid: parseFloat(totalAmountPaid),
      isDeleted
    });

    res.status(200).json({
      success: true,
      message: 'Sale record updated successfully.',
      data: updatedSale
    });
  } catch (error) {
    next(error);
  }
};

const deleteSale = async (req, res, next) => {
  try {
    const { id } = req.params; // invoiceNumber

    // Check if the sale exists
    const sale = await Sale.findById(id);
    if (!sale) {
      return res.status(404).json({
        success: false,
        error: 'NotFoundError',
        message: 'Sale record not found.'
      });
    }

    if (sale.isDeleted) {
      return res.status(400).json({
        success: false,
        error: 'BusinessLogicError',
        message: 'Sale is already deleted.'
      });
    }

    await Sale.softDelete(id);

    res.status(200).json({
      success: true,
      message: 'Sale record soft-deleted successfully (inventory restocked).'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createSale, getSales, updateSale, deleteSale };
