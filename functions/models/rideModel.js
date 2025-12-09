const { db } = require("../config/firebaseConfig.js");

class RideModel {
  constructor() {
    this.collection = db.collection("Rides");
  }

  async createRide(rideData) {
    const docRef = await this.collection.add(rideData);
    const generatedId = docRef.id;
    await docRef.update({ id: generatedId });
    const newRide = await docRef.get();
    if (!newRide.exists) {
      throw new Error("Failed to retrieve the created ride.");
    }
    return { id: generatedId, ...newRide.data() };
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

  async getRideById(rideId) {
    const rideDoc = await this.collection.doc(rideId).get();
    if (!rideDoc.exists) {
      throw new Error("Ride not found");
    }
    return { id: rideId, ...rideDoc.data() };
  }

  async updateRide(rideId, updatedRideData) {
    const docRef = this.collection.doc(rideId); // Get the reference to the document by ID

    const ride = await docRef.get();
    if (!ride.exists) {
      throw new Error("Ride not found");
    }

    // Update the ride document with the new data
    await docRef.update(updatedRideData);

    const updatedRide = await docRef.get(); // Fetch the updated document
    if (!updatedRide.exists) {
      throw new Error("Failed to retrieve the updated ride.");
    }

    return { id: rideId, ...updatedRide.data() }; // Return the updated ride
  }
  async validateRide(rideId) {
    console.log("[Model] Received rideId:", rideId);
    console.log("[Model] Collection name:", this.collection.path); // Should log "Rides"

    // Validate rideId
    if (
      !rideId ||
      typeof rideId !== "string" ||
      rideId.trim() === "" ||
      rideId.includes("/") ||
      rideId.includes(".")
    ) {
      throw new Error(`Invalid Ride ID: ${rideId}`);
    }

    const docRef = this.collection.doc(rideId);
    console.log("[Model] Document path:", docRef.path); // Should log "Rides/aIE9Uj9I7ZyNRPk4N2Au"

    const ride = await docRef.get();
    if (!ride.exists) {
      throw new Error("Ride not found.");
    }

    await docRef.update({ statut: "valide" });
    return { id: rideId, ...(await docRef.get()).data() };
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

module.exports = new RideModel();
