/**
 * @what Mongoose schema for the immutable system audit trail.
 * @why  Provides accountability and tamper-evident tracking of project, conflict, resource, and user changes.
 * @how  Stores action type, performer, targetType/targetId, previousState/newState snapshots, IP address, and timestamps.
 */
const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    // Action identifier describing the event
    action: {
      type: String,
      required: true,
      trim: true
      // e.g. "RESOURCE_CREATED", "REQUEST_APPROVED", "REQUEST_REJECTED", etc.
    },

    // User who triggered the action
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Model/entity category affected by the action
    targetType: {
      type: String,
      enum: ["Resource", "ResourceRequest", "Notification", "User", "Department", "Project", "Conflict", "Grievance"],
      required: true
    },

    // Primary key of the affected document
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },

    // Human-readable summary of what happened
    description: {
      type: String,
      required: true
    },

    // Snapshot of the document before the change (null for creations)
    previousState: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },

    // Snapshot of the document after the change (null for deletions)
    newState: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },

    // Client IP address recorded from the request
    ipAddress: {
      type: String,
      default: ""
    },

    // Optional department context associated with the action
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null
    }
  },
  // Automatically record createdAt and updatedAt timestamps
  { timestamps: true }
);

// Index by performedBy and createdAt for fast audit lookups
auditLogSchema.index({ performedBy: 1, createdAt: -1 });
// Compound index for retrieving the full history of a specific target entity
auditLogSchema.index({ targetType: 1, targetId: 1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);
