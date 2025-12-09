import express from "express";
import {
  addRide,
  getRide,
  updateRide,
  deleteRide,
  getAllRides,
  getRidesByDriverName,
} from "../controllers/rideController.js";

const router = express.Router();

router.post("/rides", addRide);
router.get("/rides", getAllRides);
router.get("/rides/:id", getRide);
router.patch("/rides/:id", updateRide);
router.delete("/rides/:id", deleteRide);
router.get("/rides/driver/:driverName", getRidesByDriverName);

export default router;
