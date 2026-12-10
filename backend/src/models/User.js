/**
 * @what Mongoose schema for municipal staff accounts.
 * @why  Stores staff credentials, RBAC role (city_admin, department_head, officer), and department affiliation.
 * @how  Defines email, hashed password, role enum, department ObjectId reference, and account metadata.
 */
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false
    },

    role: {
      type: String,
      enum: ["city_admin", "department_head", "officer"],
      default: "officer"
    },

    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
