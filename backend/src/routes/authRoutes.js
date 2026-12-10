/**
 * @what Express router for /api/auth endpoints.
 * @why  Exposes public staff registration and login endpoints.
 * @how  Maps POST /register and POST /login to authController.
 */
const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);

module.exports = router;
