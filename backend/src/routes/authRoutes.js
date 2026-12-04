/**
 * Authentication Routes (/api/auth)
 * ---------------------------------
 * Public endpoints for user registration and JWT-based login.
 * No authMiddleware is applied here since users do not yet have a token.
 */
const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/authController");

// POST /api/auth/register — create a new user account
router.post("/register", register);

// POST /api/auth/login — authenticate credentials and return a JWT
router.post("/login", login);

module.exports = router;
