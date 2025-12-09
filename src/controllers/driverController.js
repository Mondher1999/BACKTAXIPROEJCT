import DriverModel from "../models/driverModel.js";
import { uploadFile } from "../config/fileUpload.js"; // Assuming you have file upload logic

// Create a new driver

export const createDriver = async (req, res) => {
  try {
    // Create the ride and get back the ride data including its Firestore-generated ID
    const driver = await DriverModel.createDriver(req.body);

    // Respond with the newly created ride
    res.status(201).json({ driver });
  } catch (error) {
    console.error("Error adding ride:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get a driver by ID
export const getDriverById = async (req, res) => {
  try {
    const driver = await DriverModel.getDriverById(req.params.id);
    if (!driver) {
      return res.status(404).json({ error: "Driver not found" });
    }
    res.status(200).json(driver);
  } catch (error) {
    console.error("Error fetching driver:", error);
    res.status(500).json({ error: "Failed to fetch driver" });
  }
};

// Get all drivers
export const getAllDrivers = async (req, res) => {
  try {
    const drivers = await DriverModel.getAllDrivers();
    res.status(200).json(drivers);
  } catch (error) {
    console.error("Error fetching drivers:", error);
    res.status(500).json({ error: "Failed to fetch drivers" });
  }
};

// Update a driver by ID
export const updateDriverById = async (req, res) => {
  try {
    const driverId = req.params.id;
    const updateData = req.body;

    if (req.file) {
      const fileUrl = await uploadFile(req.file);
      updateData.fileUrl = fileUrl;
    }

    const updatedDriver = await DriverModel.updateDriverById(
      driverId,
      updateData
    );
    if (!updatedDriver) {
      return res.status(404).json({ error: "Driver not found" });
    }

    res
      .status(200)
      .json({ message: "Driver updated successfully", updatedDriver });
  } catch (error) {
    console.error("Error updating driver:", error);
    res.status(500).json({ error: "Failed to update driver" });
  }
};

// Delete a driver by ID
export const deleteDriverById = async (req, res) => {
  try {
    const driverId = req.params.id;
    await DriverModel.deleteDriverById(driverId);
    res.status(200).json({ message: "Driver deleted successfully" });
  } catch (error) {
    console.error("Error deleting driver:", error);
    res.status(500).json({ error: "Failed to delete driver" });
  }
};

// Get a driver's current rides or scheduled rides (custom feature)
export const getDriverRides = async (req, res) => {
  try {
    const driverId = req.params.id;
    const rides = await DriverModel.getDriverRides(driverId); // You will implement this in the model
    res.status(200).json(rides);
  } catch (error) {
    console.error("Error fetching driver's rides:", error);
    res.status(500).json({ error: "Failed to fetch driver's rides" });
  }
};

// Update driver availability (start/stop shift)
export const updateDriverAvailability = async (req, res) => {
  try {
    const driverId = req.params.id;
    const { availability } = req.body;
    await DriverModel.updateDriverAvailability(driverId, availability);
    res
      .status(200)
      .json({ message: `Driver availability updated to ${availability}` });
  } catch (error) {
    console.error("Error updating driver availability:", error);
    res.status(500).json({ error: "Failed to update driver availability" });
  }
};
