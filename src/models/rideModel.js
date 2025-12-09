import { db } from "../config/firebaseConfig.js";

export class RideModel {
  constructor() {
    this.collection = db.collection("Rides");
  }

  async getRidesByDriverName(driverName) {
    // Step 3: Log the driver name being queried
    console.log("Querying rides for driverName:", driverName);

    // Step 4: Query Firestore for rides with exact driverName
    const snapshot = await this.collection
      .where("driverName", "==", driverName)
      .get();

    const rides = [];
    snapshot.forEach((doc) => {
      rides.push({ id: doc.id, ...doc.data() });
    });

    if (rides.length === 0) {
    } else {
    }

    return rides;
  }

  // Assuming this is in your RideModel.js or a similar service module
  // Assuming this is in your RideModel.js or a similar service module
  async createRide(rideData) {
    // Create the ride without an id
    const docRef = await this.collection.add(rideData);

    // Retrieve the generated document ID
    const generatedId = docRef.id;

    // Update the document to include the 'id' attribute
    await docRef.update({ id: generatedId });

    // Fetch the updated document data to return
    const newRide = await docRef.get();

    if (!newRide.exists) {
      throw new Error("Failed to retrieve the created ride.");
    }

    return { id: generatedId, ...newRide.data() };
  }

  async getRideById(rideId) {
    const rideDoc = await this.collection.doc(rideId).get();
    if (!rideDoc.exists) {
      throw new Error("Ride not found");
    }
    return { id: rideId, ...rideDoc.data() };
  }

  async updateRideById(rideId, updateData) {
    await this.collection.doc(rideId).update(updateData);
    return { id: rideId, ...updateData };
  }

  async deleteRideById(rideId) {
    await this.collection.doc(rideId).delete();
  }

  async getAllRides() {
    const snapshot = await this.collection.get();
    const rides = [];
    snapshot.forEach((doc) => {
      rides.push({ id: doc.id, ...doc.data() });
    });
    return rides;
  }
}

export default new RideModel();
