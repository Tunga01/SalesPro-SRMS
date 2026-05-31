const Customer = require('../models/Customer');

const createCustomer = async (req, res, next) => {
  try {
    const { customerNumber, firstName, lastName, telephone, address } = req.body;

    const newCustomer = await Customer.create({
      customerNumber,
      firstName,
      lastName,
      telephone,
      address
    });

    res.status(201).json({
      success: true,
      message: 'Customer registered successfully.',
      data: newCustomer
    });
  } catch (error) {
    next(error);
  }
};

const getCustomers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const customers = await Customer.findAll(search);

    res.status(200).json({
      success: true,
      data: customers
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createCustomer, getCustomers };
