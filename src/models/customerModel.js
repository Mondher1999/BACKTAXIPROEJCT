import { db } from "../config/firebaseConfig.js";

export class CustomerModel {
  constructor() {
    this.collection = db.collection("Customers");
  }
  async createCustomer(customerData) {
    try {
      // Check if customer data is valid
      if (!customerData || typeof customerData !== "object") {
        throw new Error("Invalid customer data provided.");
      }

      // Add the customer data without an id
      const docRef = await this.collection.add(customerData);

      // Retrieve the generated document ID
      const generatedId = docRef.id;

      // Update the document to include the 'id' attribute
      await docRef.update({ id: generatedId });

      // Fetch the updated document data to return
      const newCustomer = await docRef.get();

      if (!newCustomer.exists) {
        throw new Error("Failed to retrieve the created customer.");
      }

      // Return the customer data with the generated id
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
      // Log the incoming customer ID and the update data

      // Perform the update
      await this.collection.doc(customerId).update(updateData);

      // Log success after the update

      // Return the updated customer data
      return { id: customerId, ...updateData };
    } catch (error) {
      // Log the error details if the update fails
      console.error("Error updating customer in DB:", error.message);
      console.error("Error stack trace:", error.stack);

      // Optionally throw the error to be caught by the calling function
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

export default new CustomerModel();
