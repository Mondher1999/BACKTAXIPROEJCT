import express from "express";
import {
  createDriver,
  getAllDrivers,
  getDriverById,
  updateDriverById,
  deleteDriverById,
} from "../controllers/driverController.js";
import upload from "../middlewares/upload.js"; // Assuming you adjusted the middleware file name and export

const router = express.Router();

router.post("/drivers", upload.single("file"), createDriver);
router.get("/drivers/:id", getDriverById);
router.get("/drivers", getAllDrivers);

router.patch("/drivers/:id", upload.single("file"), updateDriverById);
router.delete("/drivers/:id", deleteDriverById);

export default router;
