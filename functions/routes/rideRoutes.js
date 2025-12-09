const express = require("express");
const {
  addRide,
  getRide,
  updateRide,
  deleteRide,
  getAllRides,
  getRidesByDriverName,
  validateRide,
} = require("../controllers/rideController.js");

const router = express.Router();

router.post("/rides", addRide);
router.get("/rides", getAllRides);
router.get("/rides/:id", getRide);
router.patch("/rides/:id", updateRide);
router.patch("/validate/:id", validateRide);
router.delete("/rides/:id", deleteRide);
router.get("/rides/driver/:driverName", getRidesByDriverName);

module.exports = router;
