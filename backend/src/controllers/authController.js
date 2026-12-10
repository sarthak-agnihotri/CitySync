/**
 * @what Controller for staff registration and login.
 * @why  Authenticates municipal staff and issues signed JWT tokens containing user ID and role.
 * @how  Validates credentials with bcryptjs, signs a JWT using JWT_SECRET, and returns user profile + token.
 */
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

/**
 * Register a new user account.
 * Validates input, enforces unique email, hashes the password, and assigns the default "officer" role.
 */
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required registration fields and minimum password length
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters"
      });
    }

    // Normalize email before checking for duplicate accounts
    const existingUser = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    // Hash password with bcrypt (10 salt rounds) before persisting
    const hashedPassword = await bcrypt.hash(password, 10);

    // Public sign-ups are always scoped to the least-privileged "officer" role
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: "officer"
    });

    res.status(201).json({
      message: "Registration successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    // Handle MongoDB unique index race condition on email
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    console.error("Registration error:", error.message);
    res.status(500).json({ message: "Server error during registration" });
  }
};

/**
 * Authenticate an existing user and issue a signed JWT.
 * Verifies credentials against the stored bcrypt hash and returns user profile + token.
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    // Password field has select: false in schema, so explicitly include it for verification
    const user = await User.findOne({
      email: email.toLowerCase().trim()
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    // Verify plaintext password against stored bcrypt hash
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    // Sign JWT containing userId and role for downstream RBAC middleware
    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department
      }
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Server error during login" });
  }
};

module.exports = { register, login };
