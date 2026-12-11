/**
 * @what Mongoose schema for municipal staff accounts.
 * @why  Stores staff credentials, RBAC role (city_admin, department_head, officer), and department affiliation.
 * @how  Defines email, hashed password, role enum, department ObjectId reference, and account metadata.
 */
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // Full display name of the municipal user
    name: {
      type: String,
      required: true,
      trim: true
    },

    // Unique login email (normalized to lowercase)
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    // Bcrypt-hashed password; excluded from default query results for security
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false
    },

    // Role controlling platform permissions: city-wide admin, department head, or field officer
    role: {
      type: String,
      enum: ["city_admin", "department_head", "officer"],
      default: "officer"
    },

    // Reference to the user's assigned municipal department (null if unassigned)
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null
    }
  },
  // Automatically manage createdAt and updatedAt timestamps
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
