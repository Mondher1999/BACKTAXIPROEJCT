const express = require("express");
const {
  createUser,
  getAllUsers,
  getUser,
  deleteUser,
  getUserByEmail,
  deleteDriverByEmail
} = require("../controllers/userController.js");

const router = express.Router();

router.post("/user", createUser);
router.get("/users", getAllUsers);
router.get("/usersByEmail/:email", getUserByEmail);

router.get("/users/:id", getUser);

router.delete("/users/:id", deleteUser);


router.post("/delete-driver", deleteDriverByEmail); // ✅ Nouvelle route


module.exports = router;
