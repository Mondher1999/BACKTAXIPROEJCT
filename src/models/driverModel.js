import { db } from "../config/firebaseConfig.js";
import admin from "firebase-admin";

export class DriverModel {
  constructor() {
    this.collection = db.collection("Drivers");
  }

  async createDriver(driverData) {
    // Create the ride without an id
    const docRef = await this.collection.add(driverData);

    // Retrieve the generated document ID
    const generatedId = docRef.id;

    // Update the document to include the 'id' attribute
    await docRef.update({ id: generatedId });

    // Fetch the updated document data to return
    const newDriver = await docRef.get();

    if (!newDriver.exists) {
      throw new Error("Failed to retrieve the created ride.");
    }

    return { id: generatedId, ...newDriver.data() };
  }

  // Get a driver by ID
  async getDriverById(driverId) {
    const driverDoc = await this.collection.doc(driverId).get();

    // If the driver doesn't exist, return null instead of throwing an error
    if (!driverDoc.exists) {
      return null;
    }

    return driverDoc.data();
  }

  // Get all drivers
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

  // Update a driver by ID
  async updateDriverById(driverId, updateData) {
    const driverDocRef = this.collection.doc(driverId);
    const driverDoc = await driverDocRef.get();
    if (!driverDoc.exists) {
      throw new Error("Driver not found");
    }
    await driverDocRef.update(updateData);
    return { id: driverId, ...updateData };
  }

  async deleteDriverById(driverId) {
    await this.collection.doc(driverId).delete();
  }

  // Get a driver's rides (you'll need to implement rides collection)
  async getDriverRides(driverId) {
    const ridesCollection = db.collection("Rides"); // Assuming you have a "Rides" collection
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

  // Update driver availability
  async updateDriverAvailability(driverId, availability) {
    const driverDocRef = this.collection.doc(driverId);
    const driverDoc = await driverDocRef.get();
    if (!driverDoc.exists) {
      throw new Error("Driver not found");
    }
    await driverDocRef.update({ availability });
  }
}

export default new DriverModel();
