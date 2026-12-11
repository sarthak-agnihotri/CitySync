/**
 * @what Controller for querying system audit logs.
 * @why  Allows City Administrators to inspect who changed what and when across the platform.
 * @how  Filters AuditLog records by targetType, action, performer, department, or date range and returns populated JSON.
 */
const AuditLog = require("../models/AuditLog");

/**
 * Fetch filtered audit log entries (admin only).
 * Supports filtering by targetType, performedBy, action, department, and date range.
 */
const getAuditLogs = async (req, res) => {
  try {
    const { targetType, performedBy, action, department, startDate, endDate } =
      req.query;

    // Build dynamic Mongoose query filter from optional query parameters
    const filter = {};

    if (targetType) filter.targetType = targetType;
    if (performedBy) filter.performedBy = performedBy;
    if (action) filter.action = action;
    if (department) filter.department = department;

    // Apply inclusive date range bounds on createdAt when provided
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Return newest 200 matching logs with actor and department details populated
    const logs = await AuditLog.find(filter)
      .populate("performedBy", "name email role")
      .populate("department", "name code")
      .sort({ createdAt: -1 })
      .limit(200);

    return res.json({ count: logs.length, logs });
  } catch (error) {
    console.error("getAuditLogs error:", error.message);
    return res.status(500).json({ message: "Server error while fetching audit logs" });
  }
};

module.exports = { getAuditLogs };
