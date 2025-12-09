const UserModel = require("../models/userModel.js");
const DriverModel = require("../models/driverModel.js");
const { admin, db } = require("../config/firebaseConfig");

exports.createUser = async (req, res) => {
  try {
    const user = await UserModel.createUser(req.body);
    res.status(201).json({ user });
  } catch (error) {
    console.error("Error adding user:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await UserModel.getAllUsers();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUser = async (req, res) => {
  try {
    const user = await UserModel.getUserById(req.params.id);
    res.status(200).json(user);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

exports.getUserByEmail = async (req, res) => {
  try {
    const email = req.params.email; // Use req.params to get URL parameters
    const user = await UserModel.getUserByEmail(email);
    res.status(200).json(user);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};



exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    await UserModel.deleteUserById(userId);
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting User:", error);
    res.status(500).json({ error: "Failed to delete User" });
  }
};


exports.deleteDriverByEmail = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    // Récupérer l'utilisateur via Firebase Auth
    const userRecord = await admin.auth().getUserByEmail(email);

    // Supprimer l'utilisateur via son UID
    await admin.auth().deleteUser(userRecord.uid);

    return res.status(200).json({ message: `User ${email} deleted from Firebase Auth.` });
  } catch (error) {
    console.error("❌ Error deleting user from Firebase Auth:", error);
    return res.status(500).json({ error: error.message });
  }
};
