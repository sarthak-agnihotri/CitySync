/**
 * citizenAuthRoutes.js
 * Express router for citizen authentication, profile management, and password recovery.
 * Mounted at /api/citizen/auth in app.js.
 */

const express = require("express");
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword
} = require("../controllers/citizenAuthController");
const { citizenAuthMiddleware } = require("../middleware/citizenAuthMiddleware");

// Public authentication & password reset endpoints
router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// Protected endpoints requiring a valid citizen JWT
router.get("/me", citizenAuthMiddleware, getMe);
router.put("/profile", citizenAuthMiddleware, updateProfile);
router.post("/change-password", citizenAuthMiddleware, changePassword);

module.exports = router;
