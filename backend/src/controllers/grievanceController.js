/**
 * @what Staff-side controller for viewing, assigning, and updating citizen grievances.
 * @why  Connects citizen-filed complaints to municipal department heads and field officers for resolution.
 * @how  Filters grievances by role/department, assigns officers (city_admin/department_head), and updates status/resolution details.
 */
const Grievance = require("../models/Grievance");
const Department = require("../models/Department");
const User = require("../models/User");

/**
 * List grievances scoped by the authenticated user's role.
 * - city_admin: sees all grievances
 * - department_head: sees grievances assigned to their department
 * - officer: sees only grievances assigned directly to them
 */
const getGrievances = async (req, res) => {
  try {
    // Build role-scoped query filter
    let filter = {};

    if (req.user.role === "department_head") {
      if (!req.user.department) {
        return res.status(403).json({
          message: "You are not assigned to a department"
        });
      }

      filter.assignedDepartmentId = req.user.department;
    } else if (req.user.role === "officer") {
      filter.assignedTo = req.user.userId;
    } else if (req.user.role !== "city_admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    // Optional status query filter (e.g., open, assigned_to_dept, in_progress, resolved)
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const grievances = await Grievance.find(filter)
      .populate("assignedDepartmentId", "name code")
      .populate("assignedTo", "name email")
      .populate("assignedBy", "name")
      .sort({ createdAt: -1 });

    res.json({ grievances });
  } catch (error) {
    console.error("Get grievances error:", error);
    res.status(500).json({ message: "Failed to fetch grievances" });
  }
};

/**
 * Assign a grievance to an active department and an officer belonging to that department.
 * RBAC: Department Heads may only assign within their own department; City Admins can assign across any.
 */
const assignGrievance = async (req, res) => {
  try {
    const { departmentId, officerId } = req.body;

    if (!departmentId || !officerId) {
      return res.status(400).json({
        message: "Department and officer are required"
      });
    }

    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }

    if (["resolved", "rejected"].includes(grievance.status)) {
      return res.status(400).json({
        message: "Cannot assign an officer to a resolved or rejected grievance"
      });
    }

    if (grievance.assignedTo) {
      return res.status(409).json({
        message: "An officer is already assigned to this grievance"
      });
    }

    // Verify target department exists and is active
    const department = await Department.findOne({
      _id: departmentId,
      isActive: true
    });

    if (!department) {
      return res.status(404).json({ message: "Department not found or inactive" });
    }

    // RBAC: Department Heads can assign only within their own department
    if (
      req.user.role === "department_head" &&
      String(req.user.department) !== String(department._id)
    ) {
      return res.status(403).json({
        message: "You can assign grievances only to your department"
      });
    }

    // Verify the chosen officer belongs to the selected department
    const officer = await User.findOne({
      _id: officerId,
      role: "officer",
      department: department._id
    });

    if (!officer) {
      return res.status(400).json({
        message: "Selected officer does not belong to this department"
      });
    }

    // Update assignment metadata and transition grievance status
    grievance.assignedDepartmentId = department._id;
    grievance.assignedDepartment = department.name;
    grievance.assignedTo = officer._id;
    grievance.assignedBy = req.user.userId;
    grievance.assignedAt = new Date();
    grievance.status = "assigned_to_dept";

    await grievance.save();

    await grievance.populate([
      { path: "assignedDepartmentId", select: "name code" },
      { path: "assignedTo", select: "name email" },
      { path: "assignedBy", select: "name" }
    ]);

    // Notify the assigned Officer and peer Admin/Department Heads via the staff notifications collection
    try {
      const now = new Date();
      const notificationDocs = [
        {
          recipient: officer._id,
          recipientDepartment: department._id,
          type: "grievance_assigned",
          title: "New Grievance Assigned",
          message: `Grievance ${grievance.ticketId} has been assigned to you.`,
          relatedGrievance: grievance._id,
          isRead: false,
          createdAt: now,
          updatedAt: now
        }
      ];

      const overseers = await User.find({
        _id: { $ne: req.user.userId },
        $or: [
          { role: "city_admin" },
          { role: "department_head", department: department._id }
        ]
      }).select("_id department");

      for (const overseer of overseers) {
        notificationDocs.push({
          recipient: overseer._id,
          recipientDepartment: overseer.department || department._id,
          type: "grievance_assigned",
          title: "Grievance Assigned to Officer",
          message: `Grievance ${grievance.ticketId} was assigned to ${officer.name} (${department.name}).`,
          relatedGrievance: grievance._id,
          isRead: false,
          createdAt: now,
          updatedAt: now
        });
      }

      await Grievance.db.collection("notifications").insertMany(notificationDocs);
    } catch (notificationError) {
      console.error("Officer notification error:", notificationError.message);
    }

    // Notify the citizen (if linked) via the citizen portal notifications collection
    if (grievance.citizen) {
      try {
        await Grievance.db.collection("citizennotifications").insertOne({
          citizen: grievance.citizen,
          ticketId: grievance.ticketId,
          title: "Grievance Assigned",
          message: `Your grievance has been assigned to ${department.name} (Officer: ${officer.name}) for action.`,
          type: "status_change",
          read: false,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      } catch (notificationError) {
        console.error("Citizen notification error:", notificationError.message);
      }
    }

    res.json({
      message: "Grievance assigned successfully",
      grievance
    });
  } catch (error) {
    console.error("Assign grievance error:", error);
    res.status(500).json({ message: "Failed to assign grievance" });
  }
};

/**
 * Update grievance progress ("in_progress" or "resolved").
 * RBAC: Only city_admin or the assigned officer can update; resolution requires notes.
 */
const updateGrievance = async (req, res) => {
  try {
    const { status, resolutionNotes } = req.body;

    const allowedStatuses = ["in_progress", "resolved"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid grievance status"
      });
    }

    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }

    // RBAC: Allow only city_admin or the officer currently assigned to this grievance
    const isAdmin = req.user.role === "city_admin";

    const isAssignedOfficer =
      req.user.role === "officer" &&
      String(grievance.assignedTo) === String(req.user.userId);

    if (!isAdmin && !isAssignedOfficer) {
      return res.status(403).json({
        message: "You are not authorized to update this grievance"
      });
    }

    // Enforce resolution notes when closing a grievance
    if (status === "resolved" && !resolutionNotes?.trim()) {
      return res.status(400).json({
        message: "Resolution notes are required"
      });
    }

    // Apply status update and timestamp resolvedAt only when resolved
    grievance.status = status;

    if (resolutionNotes !== undefined) {
      grievance.resolutionNotes = resolutionNotes.trim();
    }

    if (status === "resolved") {
      grievance.resolvedAt = new Date();
    } else {
      grievance.resolvedAt = null;
    }

    await grievance.save();

    await grievance.populate([
      { path: "assignedDepartmentId", select: "name code" },
      { path: "assignedTo", select: "name email" },
      { path: "assignedBy", select: "name" }
    ]);

    
    // Notify the citizen about the latest grievance status
    if (grievance.citizen) {
      try {
        const isResolved = status === "resolved";

        await Grievance.db.collection("citizennotifications").insertOne({
          citizen: grievance.citizen,
          ticketId: grievance.ticketId,
          title: isResolved ? "Grievance Resolved" : "Grievance In Progress",
          message: isResolved
            ? `Your grievance ${grievance.ticketId} has been resolved. ${grievance.resolutionNotes}`
            : `Work has started on your grievance ${grievance.ticketId}.`,
          type: isResolved ? "resolved" : "status_change",
          read: false,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      } catch (notificationError) {
        console.error("Citizen status notification error:", notificationError.message);
      }
    }
res.json({
      message: "Grievance updated successfully",
      grievance
    });
  } catch (error) {
    console.error("Update grievance error:", error);
    res.status(500).json({ message: "Failed to update grievance" });
  }
};

module.exports = {
  getGrievances,
  assignGrievance,
  updateGrievance
};

