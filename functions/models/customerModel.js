const { db } = require("../config/firebaseConfig.js");

class CustomerModel {
  constructor() {
    this.collection = db.collection("Customers");
  }

  async createCustomer(customerData) {
    try {
      if (!customerData || typeof customerData !== "object") {
        throw new Error("Invalid customer data provided.");
      }
      const docRef = await this.collection.add(customerData);
      const generatedId = docRef.id;
      await docRef.update({ id: generatedId });
      const newCustomer = await docRef.get();
      if (!newCustomer.exists) {
        throw new Error("Failed to retrieve the created customer.");
      }
      return { id: generatedId, ...newCustomer.data() };
    } catch (error) {
      console.error("Error creating customer:", error);
      throw new Error("Error creating customer: " + error.message);
    }
  }

  async getCustomerById(customerId) {
    const customerDoc = await this.collection.doc(customerId).get();
    if (!customerDoc.exists) {
      throw new Error("Customer not found");
    }
    return { id: customerId, ...customerDoc.data() };
  }

  async updateCustomerById(customerId, updateData) {
    try {
      await this.collection.doc(customerId).update(updateData);
      return { id: customerId, ...updateData };
    } catch (error) {
      console.error("Error updating customer in DB:", error.message);
      console.error("Error stack trace:", error.stack);
      throw new Error("Error updating customer");
    }
  }

  async deleteCustomerById(customerId) {
    await this.collection.doc(customerId).delete();
  }

  async getAllCustomers() {
    const snapshot = await this.collection.get();
    const customers = [];
    snapshot.forEach((doc) => {
      customers.push({ id: doc.id, ...doc.data() });
    });
    return customers;
  }
}

module.exports = new CustomerModel();
