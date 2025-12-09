const CustomerModel = require("../models/customerModel.js");

exports.addCustomer = async (req, res) => {
  try {
    const customer = await CustomerModel.createCustomer(req.body);
    res.status(201).json({ customer });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getCustomer = async (req, res) => {
  try {
    const customer = await CustomerModel.getCustomerById(req.params.id);
    res.status(200).json(customer);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

exports.updateCustomer = async (req, res) => {
  try {
    const customer = await CustomerModel.updateCustomerById(
      req.params.id,
      req.body
    );
    res
      .status(200)
      .json({ message: "Customer updated successfully", customer });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteCustomer = async (req, res) => {
  try {
    await CustomerModel.deleteCustomerById(req.params.id);
    res.status(200).json({ message: "Customer deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllCustomers = async (req, res) => {
  try {
    const customers = await CustomerModel.getAllCustomers();
    res.status(200).json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
