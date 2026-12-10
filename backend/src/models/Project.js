/**
 * @what Mongoose schema for municipal civil works projects.
 * @why  Serves as the central spatial and temporal record for scheduling, clash detection, and ML delay risk scoring.
 * @how  Stores department, category, zone, GPS coordinates, start/end dates, budget, status, priority, and optional mlRisk.
 */
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: "",
      trim: true
    },

    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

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

    zone: {
      type: String,
      required: true,
      trim: true
    },

    address: {
      type: String,
      required: true,
      trim: true
    },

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

    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      required: true
    },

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
  { timestamps: true }
);

// Indexes for faster lookups & geospatial/date filtering
projectSchema.index({ department: 1, status: 1 });
projectSchema.index({ startDate: 1, endDate: 1 });
projectSchema.index({ "coordinates.latitude": 1, "coordinates.longitude": 1 });
projectSchema.index({ zone: 1 });

module.exports = mongoose.model("Project", projectSchema);
