/**
 * @what Express router for /api/auth endpoints.
 * @why  Exposes public staff registration and login endpoints.
 * @how  Maps POST /register and POST /login to authController.
 */
const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/authController");

// POST /api/auth/register — create a new user account
router.post("/register", register);

// POST /api/auth/login — authenticate credentials and return a JWT
router.post("/login", login);

module.exports = router;
