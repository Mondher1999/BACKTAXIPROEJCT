import express from "express";
import {
  createUser,
  getAllUsers,
  getUser,
} from "../controllers/userController.js";

const router = express.Router();

router.post("/user", createUser);
router.get("/users", getAllUsers);
router.get("/users/:id", getUser);

export default router;
