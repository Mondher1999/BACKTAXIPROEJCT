const express = require("express");
const {
  addCustomer,
  getCustomer,
  updateCustomer,
  deleteCustomer,
  getAllCustomers,
} = require("../controllers/customerController.js");

const router = express.Router();

router.post("/customers", addCustomer);
router.get("/customers", getAllCustomers);
router.get("/customers/:id", getCustomer);
router.patch("/customers/:id", updateCustomer);
router.delete("/customers/:id", deleteCustomer);

module.exports = router;
