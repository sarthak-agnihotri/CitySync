/**
 * @what Mongoose schema for municipal agencies (e.g., PWD, WSSB, DISCOM).
 * @why  Organizes staff, projects, machinery, and routed citizen grievances by government department.
 * @how  Defines unique name and code, contactEmail, description, and isActive flag.
 */
const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },

    description: {
      type: String,
      default: ""
    },

    contactEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: ""
    },

    location: {
      type: String,
      default: ""
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Department", departmentSchema);
