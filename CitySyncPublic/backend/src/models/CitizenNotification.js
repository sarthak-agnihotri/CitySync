/**
 * @what Mongoose schema for in-portal citizen notifications.
 * @why  Notifies residents when their complaint is registered, updated, or resolved.
 * @how  Stores citizen reference, ticketId, title, message, type, and isRead flag.
 */
const mongoose = require("mongoose");

const citizenNotificationSchema = new mongoose.Schema(
  {
    // Reference to the citizen who owns this notification (indexed for fast inbox queries)
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CitizenUser",
      required: true,
      index: true
    },
    // Associated grievance ticket ID for quick navigation in the UI
    ticketId: {
      type: String,
      default: ""
    },
    // Short notification headline
    title: {
      type: String,
      required: true
    },
    // Detailed notification body text
    message: {
      type: String,
      required: true
    },
    // Category of notification used for UI icons/badges
    type: {
      type: String,
      enum: ["submitted", "status_change", "resolved", "reopened", "upvoted", "general"],
      default: "general"
    },
    // Tracks whether the citizen has viewed/dismissed this notification
    read: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true // Automatically adds createdAt and updatedAt fields
  }
);

module.exports = mongoose.model("CitizenNotification", citizenNotificationSchema);
