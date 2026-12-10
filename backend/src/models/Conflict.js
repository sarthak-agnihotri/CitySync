/**
 * @what Mongoose schema representing a detected spatial or temporal clash between two projects.
 * @why  Tracks inter-departmental collisions from detection through administrative resolution.
 * @how  References projectA, projectB, departmentsInvolved, conflictType, severity, distanceMeters, status, and resolutionNotes.
 */
const mongoose = require("mongoose");

const conflictSchema = new mongoose.Schema(
  {
    // First project involved in the overlap
    projectA: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    // Second project involved in the overlap
    projectB: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    // List of municipal departments affected by this conflict
    departmentsInvolved: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department"
      }
    ],

    // Classification of how the two projects collide
    conflictType: {
      type: String,
      enum: [
        "location_and_date_overlap",
        "date_overlap",
        "zone_overlap"
      ],
      required: true
    },

    // Impact level used to prioritize conflict resolution
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium"
    },

    // Calculated physical distance in meters between project coordinates (if available)
    distanceMeters: {
      type: Number,
      default: null
    },

    // Current lifecycle state of the conflict
    status: {
      type: String,
      enum: [
        "detected",
        "under_review",
        "resolved",
        "ignored"
      ],
      default: "detected"
    },

    // Explanation of how the conflict was mitigated or why it was ignored
    resolutionNotes: {
      type: String,
      default: "",
      trim: true
    },

    // User who resolved or closed the conflict
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    // Timestamp when the conflict was marked resolved
    resolvedAt: {
      type: Date,
      default: null
    }
  },
  // Automatically manage createdAt and updatedAt timestamps
  { timestamps: true }
);

// Compound index to quickly find conflicts involving either project
conflictSchema.index({ projectA: 1, projectB: 1 });
// Single-field indexes for filtering conflict dashboards by status or severity
conflictSchema.index({ status: 1 });
conflictSchema.index({ severity: 1 });

module.exports = mongoose.model("Conflict", conflictSchema);
