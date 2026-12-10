/**
 * @what Mongoose schema for municipal agencies (e.g., PWD, WSSB, DISCOM).
 * @why  Organizes staff, projects, machinery, and routed citizen grievances by government department.
 * @how  Defines unique name and code, contactEmail, description, and isActive flag.
 */
const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
  {
    // Full official department name (must be unique)
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    // Short uppercase identifier code (e.g., "PWD", "WSSB", "DISCOM")
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },

    // Brief summary of the department's civic responsibilities
    description: {
      type: String,
      default: ""
    },

    // Official department contact email for inter-agency coordination
    contactEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: ""
    },

    // Physical headquarters or office address
    location: {
      type: String,
      default: ""
    },

    // Soft-delete / active status flag
    isActive: {
      type: Boolean,
      default: true
    }
  },
  // Automatically track createdAt and updatedAt timestamps
  { timestamps: true }
);

module.exports = mongoose.model("Department", departmentSchema);
