/**
 * @what Mongoose schema for registered citizen accounts.
 * @why  Manages citizen profiles, authentication credentials, and 6-digit OTP password recovery.
 * @how  Stores name, email, phone, address, hashed password, and resetOtp / resetOtpExpires fields.
 */
const mongoose = require("mongoose");

const citizenUserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    // Unique login identifier, normalized to lowercase
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    // Bcrypt-hashed password (never returned to clients in auth middleware)
    password: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      trim: true,
      default: ""
    },
    address: {
      type: String,
      trim: true,
      default: ""
    },
    // Role is fixed to "citizen" for public portal accounts
    role: {
      type: String,
      default: "citizen",
      enum: ["citizen"]
    },
    // Temporary 6-digit OTP and expiration timestamp for password recovery
    resetToken: {
      type: String,
      default: null
    },
    resetTokenExpiry: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true // Automatically adds createdAt and updatedAt fields
  }
);

module.exports = mongoose.model("CitizenUser", citizenUserSchema);

