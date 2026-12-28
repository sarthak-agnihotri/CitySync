/**
 * @what Mongoose schema for in-app staff notifications.
 * @why  Delivers real-time alerts for project conflicts, machinery requests, and grievance assignments.
 * @how  Stores recipient User reference, notification type, title, message, read status, and optional related references.
 */
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    // Target user who receives this notification
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Optional department context for the recipient
    recipientDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null
    },

    // Event category used by the frontend to render icons/badges
    type: {
      type: String,
      enum: [
        "request_submitted",
        "request_approved",
        "request_rejected",
        "resource_returned",
        "resource_conflict",
        "deadline_reminder",
        "inventory_low",
        "request_cancelled",
        "audit_alert",
        "general",
        "project_created",
        "project_conflict_detected",
        "conflict_resolved",
        "project_updated",
        "task_assigned",
        "grievance_submitted",
        "grievance_assigned",
        "grievance_status_updated",
        "grievance_escalated",
        "grievance_delay_reason"
      ],
      required: true
    },

    // Short notification headline
    title: {
      type: String,
      required: true,
      trim: true
    },

    // Detailed notification body text
    message: {
      type: String,
      required: true,
      trim: true
    },

    // Optional deep-link references to the triggering domain entity
    relatedRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ResourceRequest",
      default: null
    },

    relatedResource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resource",
      default: null
    },

    relatedProject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null
    },

    relatedTask: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      default: null
    },

    relatedGrievance: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Grievance",
      default: null
    },

    // Read/unread tracking for notification bell badge counts
    isRead: {
      type: Boolean,
      default: false
    },

    // Timestamp when the user marked the notification as read
    readAt: {
      type: Date,
      default: null
    }
  },
  // Automatically manage createdAt and updatedAt timestamps
  { timestamps: true }
);

// Index for faster queries per recipient
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);
