
/**
 * Notification & Audit Logging Helper
 * -----------------------------------
 * Provides non-blocking helpers to dispatch user notifications (single or bulk)
 * and record immutable audit trail entries across all CitySync workflows.
 * Errors are caught and logged so side-effects never break primary API responses.
 */
const Notification = require("../models/Notification");
const AuditLog = require("../models/AuditLog");

/**
 * Create a notification for a single user, optionally linked to a related entity.
 */
const createNotification = async ({
  recipient,
  recipientDepartment = null,
  type,
  title,
  message,
  relatedRequest = null,
  relatedResource = null,
  relatedProject = null,
  relatedTask = null,
  relatedGrievance = null
}) => {
  try {
    await Notification.create({
      recipient,
      recipientDepartment,
      type,
      title,
      message,
      relatedRequest,
      relatedResource,
      relatedProject,
      relatedTask,
      relatedGrievance
    });
  } catch (err) {
    // Non-fatal: log failure without interrupting the caller's main operation
    console.error("Failed to create notification:", err.message);
  }
};

/**
 * Create notifications for multiple users in a single batch insert.
 * @param {string[]} recipients - Array of recipient User IDs
 * @param {Object} notificationData - Shared notification payload (type, title, message, etc.)
 */
const createBulkNotifications = async (recipients, notificationData) => {
  try {
    const docs = recipients.map((userId) => ({
      recipient: userId,
      ...notificationData
    }));
    await Notification.insertMany(docs);
  } catch (err) {
    console.error("Failed to create bulk notifications:", err.message);
  }
};

/**
 * Write an audit log entry capturing who did what, on which entity, and state changes.
 */
const logAudit = async ({
  action,
  performedBy,
  targetType,
  targetId,
  description,
  previousState = null,
  newState = null,
  department = null,
  ipAddress = ""
}) => {
  try {
    await AuditLog.create({
      action,
      performedBy,
      targetType,
      targetId,
      description,
      previousState,
      newState,
      department,
      ipAddress
    });
  } catch (err) {
    console.error("Failed to write audit log:", err.message);
  }
};

module.exports = { createNotification, createBulkNotifications, logAudit };

