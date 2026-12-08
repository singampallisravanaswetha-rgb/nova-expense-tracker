
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getProfile,
  updateProfile,
  changePassword,
} = require("../controllers/profileController");

// Get Profile
router.get("/", protect, getProfile);

// Update Name and Email
router.put("/", protect, updateProfile);

// Change Password
router.put("/change-password", protect, changePassword);

module.exports = router;
