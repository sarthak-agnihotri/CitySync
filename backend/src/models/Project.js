/**
 * @what Mongoose schema for municipal civil works projects.
 * @why  Serves as the central spatial and temporal record for scheduling, clash detection, and ML delay risk scoring.
 * @how  Stores department, category, zone, GPS coordinates, start/end dates, budget, status, priority, and optional mlRisk.
 */
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    // Project name displayed on dashboards and maps
    title: {
      type: String,
      required: true,
      trim: true
    },

    // Scope of work and engineering details
    description: {
      type: String,
      default: "",
      trim: true
    },

    // Lead municipal department executing the project
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true
    },

    // Staff member who registered the project
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Infrastructure sector used for categorization and filtering
    category: {
      type: String,
      enum: [
        "roadwork",
        "water_sewage",
        "electricity",
        "telecom",
        "metro_transit",
        "other"
      ],
      required: true
    },

    // Administrative city zone (used in zone-overlap conflict checks)
    zone: {
      type: String,
      required: true,
      trim: true
    },

    // Street-level site address
    address: {
      type: String,
      required: true,
      trim: true
    },

    // Validated GPS coordinates used to compute spatial proximity between projects
    coordinates: {
      latitude: {
        type: Number,
        required: true,
        min: -90,
        max: 90
      },
      longitude: {
        type: Number,
        required: true,
        min: -180,
        max: 180
      }
    },

    // Planned execution window (checked for date-overlap conflicts)
    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      required: true
    },

    // Financial tracking: planned estimate vs. actual expenditure
    estimatedBudget: {
      type: Number,
      default: 0,
      min: 0
    },

    actualCost: {
      type: Number,
      default: 0,
      min: 0
    },

    // Current approval/execution state of the project
    status: {
      type: String,
      enum: [
        "proposed",
        "approved",
        "in_progress",
        "delayed",
        "completed",
        "cancelled"
      ],
      default: "proposed"
    },

    // Urgency level for scheduling and resource allocation
    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium"
    },

    mlRisk: {
      delayed: { type: Boolean, default: null },
      delayProbability: { type: Number, default: null },
      delayRiskPercent: { type: Number, default: null },
      riskLevel: { type: String, enum: ["low", "medium", "high", null], default: null },
      evaluatedAt: { type: Date, default: null }
    }
  },
  // Automatically manage createdAt and updatedAt timestamps
  { timestamps: true }
);

// Indexes for faster lookups & geospatial/date filtering
projectSchema.index({ department: 1, status: 1 });
projectSchema.index({ startDate: 1, endDate: 1 });
projectSchema.index({ "coordinates.latitude": 1, "coordinates.longitude": 1 });
projectSchema.index({ zone: 1 });

module.exports = mongoose.model("Project", projectSchema);
