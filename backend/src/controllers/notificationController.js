
/**
 * Notification Controller
 *
 * Manages user-facing in-app notifications: fetching inbox items (with optional
 * unread filtering), marking individual or all notifications as read, and deleting
 * notifications. Every mutating action enforces strict ownership checks.
 */
const Notification = require("../models/Notification");

// ─── GET MY NOTIFICATIONS ─────────────────────────────────────────────────────
// Returns up to 100 recent notifications for the authenticated user along with
// the total unread count. Supports `?unreadOnly=true` to filter unread items.
const getMyNotifications = async (req, res) => {
  try {
    const { unreadOnly } = req.query;
    // Scope query to the logged-in user's notifications
    const filter = { recipient: req.user.userId };

    if (unreadOnly === "true") filter.isRead = false;

    // Populate lightweight summary fields from linked domain entities for UI rendering
    const notifications = await Notification.find(filter)
      .populate("relatedRequest", "status purpose")
      .populate("relatedResource", "name category")
      .populate("relatedProject", "title status")
      .populate("relatedTask", "title status dueDate priority")
      .populate("relatedGrievance", "ticketId title category status zone")
      .sort({ createdAt: -1 })
      .limit(100);

    // Count all unread notifications regardless of the query limit or filter
    const unreadCount = await Notification.countDocuments({
      recipient: req.user.userId,
      isRead: false
    });

    return res.json({ unreadCount, count: notifications.length, notifications });
  } catch (error) {
    console.error("getMyNotifications error:", error.message);
    return res.status(500).json({ message: "Server error while fetching notifications" });
  }
};

// ─── MARK NOTIFICATION AS READ ────────────────────────────────────────────────
// Marks a single notification as read and records the read timestamp.
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    // Ownership check: only the intended recipient can mark this notification as read
    if (notification.recipient.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Access denied" });
    }

    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();

    return res.json({ message: "Notification marked as read", notification });
  } catch (error) {
    console.error("markAsRead error:", error.message);
    return res.status(500).json({ message: "Server error" });
  }
};

// ─── MARK ALL AS READ ─────────────────────────────────────────────────────────
// Bulk-updates all unread notifications belonging to the authenticated user.
const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    return res.json({ message: "All notifications marked as read" });
  } catch (error) {
    console.error("markAllAsRead error:", error.message);
    return res.status(500).json({ message: "Server error" });
  }
};

// ─── DELETE NOTIFICATION ──────────────────────────────────────────────────────
// Permanently removes a notification after verifying recipient ownership.
const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    // Ownership check: prevent users from deleting another user's notification
    if (notification.recipient.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Access denied" });
    }

    await notification.deleteOne();
    return res.json({ message: "Notification deleted" });
  } catch (error) {
    console.error("deleteNotification error:", error.message);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification
};

