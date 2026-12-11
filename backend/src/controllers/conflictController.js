/**
 * @what Controller for listing, simulating, and resolving project conflicts.
 * @why  Gives officials visibility into overlapping roadworks and a formal workflow to resolve or ignore clashes.
 * @how  Handles GET conflicts (scoped by department for officers), POST draft simulation via checkConflictsDraft, and PUT resolve with notifications + audit logs.
 */
const Conflict = require("../models/Conflict");
const Project = require("../models/Project");
const { checkConflictsDraft } = require("../utils/conflictDetector");
const { logAudit, createNotification } = require("../utils/notifyAudit");
const User = require("../models/User");

/**
 * List conflicts with optional filters (status, severity, conflictType, department).
 * RBAC: Officers only see conflicts involving their own department; heads/admins can filter freely.
 */
const getConflicts = async (req, res) => {
  try {
    const { status, severity, conflictType, department } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (conflictType) filter.conflictType = conflictType;

    // RBAC: Restrict officers to conflicts involving their assigned department
    if (req.user.role === "officer") {
      if (!req.user.department) {
        return res.status(403).json({
          message: "You are not assigned to any department"
        });
      }

      filter.departmentsInvolved = req.user.department;
    } else if (department) {
      filter.departmentsInvolved = department;
    }

    // Populate both conflicting projects, involved departments, and resolver metadata
    const conflicts = await Conflict.find(filter)
      .populate("projectA", "title category status startDate endDate coordinates zone address")
      .populate("projectB", "title category status startDate endDate coordinates zone address")
      .populate("departmentsInvolved", "name code")
      .populate("resolvedBy", "name email role")
      .sort({ createdAt: -1 });

    return res.json({
      count: conflicts.length,
      conflicts
    });
  } catch (error) {
    console.error("getConflicts error:", error.message);
    return res.status(500).json({
      message: "Server error while fetching conflicts"
    });
  }
};

/**
 * Fetch a single conflict by ID with nested project department contact details.
 * RBAC: Officers can only view conflicts where their department is involved.
 */
const getConflictById = async (req, res) => {
  try {
    // Nested populate fetches each project's owning department and contact email
    const conflict = await Conflict.findById(req.params.id)
      .populate({
        path: "projectA",
        populate: { path: "department", select: "name code contactEmail" }
      })
      .populate({
        path: "projectB",
        populate: { path: "department", select: "name code contactEmail" }
      })
      .populate("departmentsInvolved", "name code contactEmail")
      .populate("resolvedBy", "name email role");

    if (!conflict) {
      return res.status(404).json({ message: "Conflict not found" });
    }

    // RBAC: Ensure officers cannot inspect conflicts outside their department
    if (req.user.role === "officer") {
      if (!req.user.department) {
        return res.status(403).json({
          message: "You are not assigned to any department"
        });
      }

      const isInvolved = conflict.departmentsInvolved.some(
  (dept) =>
    dept._id.toString() === req.user.department.toString()
);

      if (!isInvolved) {
        return res.status(403).json({
          message: "You do not have permission to access this conflict"
        });
      }
    }

    return res.json({ conflict });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid conflict ID" });
    }

    console.error("getConflictById error:", error.message);
    return res.status(500).json({
      message: "Server error while fetching conflict"
    });
  }
};

/**
 * Simulate potential spatial/temporal conflicts for a draft project before saving it.
 * Passes the officer's department when applicable so simulation respects department scope.
 */
const checkDraft = async (req, res) => {
  try {
    const { startDate, endDate, coordinates, zone, excludeProjectId } = req.body;

    if (!startDate || !endDate) {
      return res.status(400).json({
        message: "startDate and endDate are required for conflict simulation"
      });
    }

    // Run dry-run conflict detection without persisting any Conflict documents
    const potentialConflicts = await checkConflictsDraft(
  { startDate, endDate, coordinates, zone },
  excludeProjectId,
  req.user.role === "officer" ? req.user.department : null
);

    return res.json({
      count: potentialConflicts.length,
      hasConflicts: potentialConflicts.length > 0,
      potentialConflicts
    });
  } catch (error) {
    console.error("checkDraft error:", error.message);
    return res.status(500).json({ message: "Server error while checking draft conflicts" });
  }
};

/**
 * Mark a conflict as "resolved" or "ignored", notify all department heads,
 * and record the state transition in the audit log.
 */
const resolveConflict = async (req, res) => {
  try {
    const { resolutionNotes, status } = req.body;

    const allowedStatuses = ["resolved", "ignored"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid conflict status"
      });
    }

    const conflict = await Conflict.findById(req.params.id)
      .populate("projectA", "title department")
      .populate("projectB", "title department");

    if (!conflict) {
      return res.status(404).json({
        message: "Conflict not found"
      });
    }

    // Snapshot prior state for before/after audit diffing
    const previousState = conflict.toObject();

    // Update conflict resolution fields and attribution
    conflict.status = status || "resolved";
    conflict.resolutionNotes =
      resolutionNotes || "Resolved via inter-departmental consensus";

    conflict.resolvedBy = req.user.userId;
    conflict.resolvedAt = new Date();

    await conflict.save();

    // Notify all department heads (including central head) without failing the request on notification error
    try {
      const deptHeads = await User.find({
        role: "department_head"
      }).select("_id");

      for (const head of deptHeads) {
        await createNotification({
          recipient: head._id,
          type: "conflict_resolved",
          title: "Conflict Resolved",
          message: `The conflict between "${conflict.projectA?.title}" and "${conflict.projectB?.title}" has been marked as ${conflict.status}. Notes: ${conflict.resolutionNotes}`,
          relatedProject: conflict.projectA?._id
        });
      }
    } catch (notifErr) {
      console.error(
        "resolveConflict notification error:",
        notifErr.message
      );
    }

    // Persist audit trail entry with previous and new conflict snapshots
    await logAudit({
      action: "CONFLICT_RESOLVED",
      performedBy: req.user.userId,
      targetType: "Conflict",
      targetId: conflict._id,
      description: `Conflict resolved with status "${conflict.status}". Notes: ${conflict.resolutionNotes}`,
      previousState,
      newState: conflict.toObject(),
      ipAddress: req.ip
    });

    return res.json({
      message: "Conflict resolved successfully",
      conflict
    });

  } catch (error) {
    console.error("resolveConflict error:", error.message);

    return res.status(500).json({
      message: "Server error while resolving conflict"
    });
  }
};

module.exports = {
  getConflicts,
  getConflictById,
  checkDraft,
  resolveConflict
};
