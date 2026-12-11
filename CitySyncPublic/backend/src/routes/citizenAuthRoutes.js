/**
 * @what Express router for /api/citizen/auth endpoints.
 * @why  Exposes public signup/login/OTP routes and protected profile/password routes.
 * @how  Maps auth endpoints to citizenAuthController using citizenAuthMiddleware where required.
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
