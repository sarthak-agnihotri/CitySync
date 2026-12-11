/**
 * @what Controller for citizen registration, login, profile updates, and OTP password reset.
 * @why  Gives citizens self-service account management without administrator intervention.
 * @how  Hashes passwords with bcryptjs, issues 7-day citizen JWTs, and generates/verifies 15-minute 6-digit OTPs.
 */
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const CitizenUser = require("../models/CitizenUser");

/**
 * Registers a new citizen account, hashes the password with bcrypt,
 * and returns a signed JWT along with sanitized user details.
 */
const register = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    // Prevent duplicate accounts for the same normalized email
    const existingUser = await CitizenUser.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await CitizenUser.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone: phone ? phone.trim() : "",
      address: address ? address.trim() : "",
      role: "citizen"
    });

    // Issue a JWT valid for 7 days by default
    const token = jwt.sign(
      { userId: user._id, role: "citizen" },
      process.env.JWT_SECRET || "citysync_public_citizen_jwt_secret_key_2026",
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.status(201).json({
      message: "Citizen registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: "citizen"
      }
    });
  } catch (err) {
    console.error("Citizen registration error:", err);
    res.status(500).json({ message: "Internal server error during registration" });
  }
};

/**
 * Authenticates an existing citizen by email and password, returning a JWT on success.
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await CitizenUser.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user._id, role: "citizen" },
      process.env.JWT_SECRET || "citysync_public_citizen_jwt_secret_key_2026",
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: "citizen"
      }
    });
  } catch (err) {
    console.error("Citizen login error:", err);
    res.status(500).json({ message: "Internal server error during login" });
  }
};

/**
 * Returns the currently authenticated citizen profile attached by citizenAuthMiddleware.
 */
const getMe = async (req, res) => {
  try {
    res.json({
      message: "Authenticated",
      user: req.user
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to retrieve user profile" });
  }
};

/**
 * Updates editable profile fields (name, phone, address) for the signed-in citizen.
 */
const updateProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const user = await CitizenUser.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (address !== undefined) user.address = address.trim();

    await user.save();

    res.json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role
      }
    });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ message: "Failed to update profile" });
  }
};

/**
 * Changes the signed-in citizen's password after verifying their current password.
 */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new password are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const user = await CitizenUser.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password does not match" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    console.error("Change password error:", err);
    res.status(500).json({ message: "Failed to update password" });
  }
};

/**
 * Generates a 6-digit OTP stored on the user document for password recovery.
 */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await CitizenUser.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ message: "No registered citizen account found with this email" });
    }

    // Generate 6-digit OTP code valid for 15 minutes
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetToken = otp;
    user.resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    res.json({
      message: "Password reset OTP generated successfully",
      otp // returned so citizen can proceed directly or test smoothly
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ message: "Failed to process forgot password request" });
  }
};

/**
 * Verifies an unexpired OTP and resets the citizen's password, clearing the token.
 */
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: "Email, OTP, and new password are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    // Match email, OTP, and ensure the token has not expired ($gt current time)
    const user = await CitizenUser.findOne({
      email: email.toLowerCase().trim(),
      resetToken: otp,
      resetTokenExpiry: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired OTP code" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetToken = null;
    user.resetTokenExpiry = null;
    await user.save();

    res.json({ message: "Password reset successfully. You can now sign in." });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ message: "Failed to reset password" });
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword
};
