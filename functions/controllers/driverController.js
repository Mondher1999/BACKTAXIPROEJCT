const DriverModel = require("../models/driverModel.js");
const { uploadFile } = require("../config/fileUpload.js");

exports.createDriver = async (req, res) => {
  try {
    const driver = await DriverModel.createDriver(req.body);
    res.status(201).json({ driver });
  } catch (error) {
    console.error("Error adding driver:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getDriverById = async (req, res) => {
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

exports.getAllDrivers = async (req, res) => {
  try {
    const drivers = await DriverModel.getAllDrivers();
    res.status(200).json(drivers);
  } catch (error) {
    console.error("Error fetching drivers:", error);
    res.status(500).json({ error: "Failed to fetch drivers" });
  }
};

exports.updateDriver = async (req, res) => {
  try {
    const driver = await DriverModel.updateDriverById(req.params.id, req.body);
    res.status(200).json({ message: "driver updated successfully", driver });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteDriverById = async (req, res) => {
  try {
    const driverId = req.params.id;
    await DriverModel.deleteDriverById(driverId);
    res.status(200).json({ message: "Driver deleted successfully" });
  } catch (error) {
    console.error("Error deleting driver:", error);
    res.status(500).json({ error: "Failed to delete driver" });
  }
};

exports.getDriverRides = async (req, res) => {
  try {
    const driverId = req.params.id;
    const rides = await DriverModel.getDriverRides(driverId);
    res.status(200).json(rides);
  } catch (error) {
    console.error("Error fetching driver's rides:", error);
    res.status(500).json({ error: "Failed to fetch driver's rides" });
  }
};

exports.updateDriverAvailability = async (req, res) => {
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
