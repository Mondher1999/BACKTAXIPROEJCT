const { db } = require("../config/firebaseConfig.js");
const admin = require("firebase-admin");

class DriverModel {
  constructor() {
    this.collection = db.collection("Drivers");
  }

  async createDriver(driverData) {
    const docRef = await this.collection.add(driverData);
    const generatedId = docRef.id;
    await docRef.update({ id: generatedId });
    const newDriver = await docRef.get();
    if (!newDriver.exists) {
      throw new Error("Failed to retrieve the created ride.");
    }
    return { id: generatedId, ...newDriver.data() };
  }

  async getDriverById(driverId) {
    const driverDoc = await this.collection.doc(driverId).get();

    // If the driver doesn't exist, return null instead of throwing an error
    if (!driverDoc.exists) {
      return null;
    }

    return driverDoc.data();
  }

  async getAllDrivers() {
    const driverSnapshot = await this.collection.get();
    if (driverSnapshot.empty) {
      throw new Error("No drivers found");
    }
    const drivers = [];
    driverSnapshot.forEach((doc) => {
      drivers.push({ id: doc.id, ...doc.data() });
    });
    return drivers;
  }

  async updateDriverById(driverId, updateData) {
    try {
      await this.collection.doc(driverId).update(updateData);
      return { id: driverId, ...updateData };
    } catch (error) {
      console.error("Error updating Driver in DB:", error.message);
      console.error("Error stack trace:", error.stack);
      throw new Error("Error updating customer");
    }
  }

  async deleteDriverById(driverId) {
    await this.collection.doc(driverId).delete();
  }

  async getDriverRides(driverId) {
    const ridesCollection = db.collection("Rides");
    const ridesSnapshot = await ridesCollection
      .where("driverId", "==", driverId)
      .get();
    if (ridesSnapshot.empty) {
      return [];
    }
    const rides = [];
    ridesSnapshot.forEach((doc) => {
      rides.push({ id: doc.id, ...doc.data() });
    });
    return rides;
  }

  async updateDriverAvailability(driverId, availability) {
    const driverDocRef = this.collection.doc(driverId);
    const driverDoc = await driverDocRef.get();
    if (!driverDoc.exists) {
      throw new Error("Driver not found");
    }
    await driverDocRef.update({ availability });
  }
}

module.exports = new DriverModel();
