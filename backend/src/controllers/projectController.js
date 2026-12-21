/**
 * @what Controller for project CRUD, timeline/calendar schedules, conflict checks, and ML delay prediction.
 * @why  Powers the core municipal planning workflow from project proposal to execution.
 * @how  Validates inputs, persists Project records, runs detectAndRecordConflicts and predictProjectDelay, and writes AuditLog entries.
 */
const Project = require("../models/Project");
const Conflict = require("../models/Conflict");
const { detectAndRecordConflicts } = require("../utils/conflictDetector");
const { logAudit, createNotification } = require("../utils/notifyAudit");
const { predictProjectDelay } = require("../utils/mlClient");
const User = require("../models/User");

// ─── CREATE PROJECT ──────────────────────────────────────────────────────────
// Creates a new project in "proposed" status, runs spatial/temporal conflict
// detection against existing projects, and logs the creation in the audit trail.
const createProject = async (req, res) => {
  try {
    let {
      title,
      description,
      department,
      category,
      zone,
      address,
      coordinates,
      startDate,
      endDate,
      estimatedBudget,
      priority
    } = req.body;

    // RBAC: Department officers can only create projects for their assigned department
    if (req.user.role === "officer") {
      if (!req.user.department) {
        return res.status(403).json({
          message: "You are not assigned to any department"
        });
      }

      department = req.user.department;
    }

    // Department heads can create projects across all departments.
    // City admins retain administrative access.

    // Fallback to the caller's department if none was explicitly provided in body
    if (!department && req.user.department) {
      department = req.user.department;
    }

    if (
      !title ||
      !department ||
      !category ||
      !zone ||
      !address ||
      !startDate ||
      !endDate ||
      !coordinates ||
      coordinates.latitude === undefined ||
      coordinates.longitude === undefined
    ) {
      return res.status(400).json({
        message:
          "title, department, category, zone, address, startDate, endDate and coordinates (latitude, longitude) are required"
      });
    }

    if (new Date(startDate) >= new Date(endDate)) {
      return res.status(400).json({
        message: "endDate must be after startDate"
      });
    }

    const project = await Project.create({
      title,
      description: description || "",
      department,
      createdBy: req.user.userId,
      category,
      zone,
      address,
      coordinates: {
        latitude: Number(coordinates.latitude),
        longitude: Number(coordinates.longitude)
      },
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      estimatedBudget: estimatedBudget || 0,
      priority: priority || "medium",
      status: "proposed"
    });

    // Detect spatial (proximity/zone) and temporal (date overlap) conflicts with other projects
    const detectedConflicts = await detectAndRecordConflicts(project);

    // Predict project delay risk via Python ML service (non-blocking if offline)
    const mlRisk = await predictProjectDelay(project, detectedConflicts.length > 0);
    if (mlRisk) {
      project.mlRisk = {
        delayed: mlRisk.delayed,
        delayProbability: mlRisk.delayProbability,
        delayRiskPercent: mlRisk.delayRiskPercent,
        riskLevel: mlRisk.riskLevel,
        evaluatedAt: new Date()
      };
      await project.save();
    }

    await logAudit({
      action: "PROJECT_CREATED",
      performedBy: req.user.userId,
      targetType: "Project",
      targetId: project._id,
      description: `Project "${title}" created. Detected ${detectedConflicts.length} potential conflict(s).`,
      newState: project.toObject(),
      department,
      ipAddress: req.ip
    });

    return res.status(201).json({
      message: "Project created successfully",
      project,
      conflictsDetected: detectedConflicts.length,
      conflicts: detectedConflicts,
      mlRisk
    });
  } catch (error) {
    console.error("createProject error:", error.message);
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: "Server error while creating project" });
  }
};

// ─── GET ALL PROJECTS ────────────────────────────────────────────────────────
// Lists projects with optional filters (department, status, category, zone,
// text search, and date range overlap), scoped by the user's role.
const getAllProjects = async (req, res) => {
  try {
    const {
      department,
      status,
      category,
      zone,
      search,
      startDate,
      endDate
    } = req.query;

    const filter = {};

    // RBAC: Officers can only view their own department's projects
    if (req.user.role === "officer") {
      if (!req.user.department) {
        return res.status(403).json({
          message: "You are not assigned to any department"
        });
      }

      filter.department = req.user.department;
    }

    // RBAC: Assigned Department Heads can only view their own department's projects
    else if (
      req.user.role === "department_head" &&
      req.user.department
    ) {
      filter.department = req.user.department;
    }

    // City Admin and Central Department Head (department === null) can filter across departments
    else if (department) {
      filter.department = department;
    }
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (zone) filter.zone = zone;

    // Case-insensitive search across title, address, and description
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    // Interval overlap filter: matches projects active at any point in [startDate, endDate]
    if (startDate || endDate) {
      if (startDate && !isNaN(new Date(startDate).getTime())) {
        filter.endDate = { $gte: new Date(startDate) };
      }
      if (endDate && !isNaN(new Date(endDate).getTime())) {
        filter.startDate = { $lte: new Date(endDate) };
      }
    }

    const projects = await Project.find(filter)
      .populate("department", "name code")
      .populate("createdBy", "name email role")
      .sort({ startDate: 1 });

    return res.json({
      count: projects.length,
      projects
    });
  } catch (error) {
    console.error("getAllProjects error:", error.message);
    return res.status(500).json({ message: "Server error while fetching projects" });
  }
};

// ─── GET SINGLE PROJECT ───────────────────────────────────────────────────────
// Retrieves full project details along with all associated spatial/temporal conflicts.
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("department", "name code contactEmail")
      .populate("createdBy", "name email");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // RBAC: Officers and assigned Department Heads can access
    // only projects from their own department.
    const projectDepartmentId =
      project.department?._id?.toString() ||
      project.department?.toString();

    const userDepartmentId = req.user.department?.toString();

    const isDepartmentScopedUser =
      req.user.role === "officer" ||
      (req.user.role === "department_head" && req.user.department);

    if (isDepartmentScopedUser) {
      if (!req.user.department) {
        return res.status(403).json({
          message: "You are not assigned to any department"
        });
      }

      if (projectDepartmentId !== userDepartmentId) {
        return res.status(403).json({
          message: "You do not have permission to access this project's details"
        });
      }
    }

    // Find all conflicts where this project appears on either side of the pair
    const conflicts = await Conflict.find({
      $or: [{ projectA: project._id }, { projectB: project._id }]
    })
      .populate("projectA", "title category status startDate endDate")
      .populate("projectB", "title category status startDate endDate")
      .populate("departmentsInvolved", "name code");

    return res.json({
      project,
      conflictsCount: conflicts.length,
      conflicts
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    console.error("getProjectById error:", error.message);
    return res.status(500).json({
      message: "Server error while fetching project"
    });
  }
};

// ─── UPDATE PROJECT ──────────────────────────────────────────────────────────
// Updates whitelisted project fields, re-runs conflict detection if dates or
// location changed, and logs before/after state to the audit trail.
const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // RBAC: Officers and assigned Department Heads can update
    // only projects belonging to their own department.
    const isDepartmentScopedUser =
      req.user.role === "officer" ||
      (req.user.role === "department_head" && req.user.department);

    if (isDepartmentScopedUser) {
      if (!req.user.department) {
        return res.status(403).json({
          message: "You are not assigned to any department"
        });
      }

      if (
        project.department.toString() !==
        req.user.department.toString()
      ) {
        return res.status(403).json({
          message: "You can only update projects belonging to your department"
        });
      }
    }

    const previousState = project.toObject();

    // Whitelist updatable fields to protect department ownership and creator metadata
    const allowedFields = [
      "title",
      "description",
      "category",
      "zone",
      "address",
      "coordinates",
      "startDate",
      "endDate",
      "estimatedBudget",
      "actualCost",
      "status",
      "priority"
    ];

    let datesOrLocationChanged = false;

    // Track whether schedule or spatial fields changed so we know to re-run conflict detection
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === "startDate" || field === "endDate" || field === "coordinates" || field === "zone") {
          datesOrLocationChanged = true;
        }
        project[field] = req.body[field];
      }
    });

    if (new Date(project.startDate) >= new Date(project.endDate)) {
      return res.status(400).json({
        message: "endDate must be after startDate"
      });
    }


    await project.save();

    // Re-evaluate spatial/temporal conflicts only when relevant fields were modified
    let newConflicts = [];
    if (datesOrLocationChanged) {
      newConflicts = await detectAndRecordConflicts(project);
    }

    // Check whether this project has any active conflicts
    const activeConflict = await Conflict.findOne({
      $or: [
        { projectA: project._id },
        { projectB: project._id }
      ],
      status: { $in: ["detected", "under_review"] }
    });

    // Recalculate project delay risk using the Python ML service
    const mlRisk = await predictProjectDelay(
      project,
      Boolean(activeConflict)
    );

    // Save the latest ML prediction
    if (mlRisk) {
      project.mlRisk = {
        delayed: mlRisk.delayed,
        delayProbability: mlRisk.delayProbability,
        delayRiskPercent: mlRisk.delayRiskPercent,
        riskLevel: mlRisk.riskLevel,
        evaluatedAt: new Date()
      };

      await project.save();
    }


    await logAudit({
      action: "PROJECT_UPDATED",
      performedBy: req.user.userId,
      targetType: "Project",
      targetId: project._id,
      description: `Project "${project.title}" updated`,
      previousState,
      newState: project.toObject(),
      department: project.department,
      ipAddress: req.ip
    });

    return res.json({
      message: "Project updated successfully",
      project,
      conflictsDetected: newConflicts.length,
      conflicts: newConflicts,
      mlRisk
    });
  } catch (error) {
    console.error("updateProject error:", error.message);
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: "Server error while updating project" });
  }
};

// ─── CANCEL / DELETE PROJECT ──────────────────────────────────────────────────
// Soft-cancels a project (`status = "cancelled"`), auto-resolves its active
// conflicts, and writes an audit log entry.
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // RBAC: Officers and assigned Department Heads can cancel
    // only projects belonging to their own department.
    const isDepartmentScopedUser =
      req.user.role === "officer" ||
      (req.user.role === "department_head" && req.user.department);

    if (isDepartmentScopedUser) {
      if (!req.user.department) {
        return res.status(403).json({
          message: "You are not assigned to any department"
        });
      }

      if (
        project.department.toString() !==
        req.user.department.toString()
      ) {
        return res.status(403).json({
          message: "You can only cancel projects belonging to your department"
        });
      }
    }

    // Soft delete: preserve project record by setting status to "cancelled"
    project.status = "cancelled";
    await project.save();

    // Auto-resolve any open conflicts involving this cancelled project
    await Conflict.updateMany(
      {
        $or: [{ projectA: project._id }, { projectB: project._id }],
        status: { $in: ["detected", "under_review"] }
      },
      {
        status: "resolved",
        resolutionNotes: `Auto-resolved: Project "${project.title}" was cancelled.`,
        resolvedBy: req.user.userId,
        resolvedAt: new Date()
      }
    );

    await logAudit({
      action: "PROJECT_CANCELLED",
      performedBy: req.user.userId,
      targetType: "Project",
      targetId: project._id,
      description: `Project "${project.title}" was cancelled`,
      department: project.department,
      ipAddress: req.ip
    });

    return res.json({
      message: "Project cancelled and associated conflicts resolved"
    });
  } catch (error) {
    console.error("deleteProject error:", error.message);
    return res.status(500).json({ message: "Server error while cancelling project" });
  }
};

// ─── MASTER CITY TIMELINE (GANTT VIEW) ────────────────────────────────────────
// Builds a Gantt-ready timeline of non-cancelled projects, annotated with the
// count of active conflicts per project.
const getTimelineSchedule = async (req, res) => {
  try {
    const { department, category, status } = req.query;
    // Exclude cancelled projects from the active schedule
    const filter = { status: { $ne: "cancelled" } };

    // RBAC: Officers can see only their own department's timeline
    if (req.user.role === "officer") {
      if (!req.user.department) {
        return res.status(403).json({
          message: "You are not assigned to any department"
        });
      }

      filter.department = req.user.department;
    }

    // RBAC: Assigned Department Heads can see only their own department's timeline
    else if (
      req.user.role === "department_head" &&
      req.user.department
    ) {
      filter.department = req.user.department;
    }

    // City Admin and Central Department Head can filter across departments
    else if (department) {
      filter.department = department;
    }
    if (category) filter.category = category;
    if (status) filter.status = status;

    const projects = await Project.find(filter)
      .populate("department", "name code")
      .sort({ startDate: 1 });

    // Build a lookup map of projectId -> active conflict count
    const activeConflicts = await Conflict.find({
      status: { $in: ["detected", "under_review"] }
    });

    const conflictCountMap = {};
    activeConflicts.forEach((c) => {
      const pA = c.projectA.toString();
      const pB = c.projectB.toString();
      conflictCountMap[pA] = (conflictCountMap[pA] || 0) + 1;
      conflictCountMap[pB] = (conflictCountMap[pB] || 0) + 1;
    });

    // Shape response objects for the frontend Gantt chart component
    const timeline = projects.map((p) => ({
      id: p._id,
      title: p.title,
      department: p.department,
      category: p.category,
      zone: p.zone,
      address: p.address,
      startDate: p.startDate,
      endDate: p.endDate,
      status: p.status,
      priority: p.priority,
      activeConflicts: conflictCountMap[p._id.toString()] || 0
    }));

    return res.json({
      count: timeline.length,
      timeline
    });
  } catch (error) {
    console.error("getTimelineSchedule error:", error.message);
    return res.status(500).json({ message: "Server error while generating timeline" });
  }
};

// ─── CALENDAR VIEW ────────────────────────────────────────────────────────────
// Returns non-cancelled projects overlapping a given year/month for calendar display.
const getCalendarSchedule = async (req, res) => {
  try {
    const { year, month } = req.query;
    const filter = { status: { $ne: "cancelled" } };

    // RBAC: Officers can see only their own department's calendar
    if (req.user.role === "officer") {
      if (!req.user.department) {
        return res.status(403).json({
          message: "You are not assigned to any department"
        });
      }

      filter.department = req.user.department;
    }

    // RBAC: Assigned Department Heads can see only their own department's calendar
    else if (
      req.user.role === "department_head" &&
      req.user.department
    ) {
      filter.department = req.user.department;
    }

    // City Admin and Central Department Head can filter across departments
    else if (req.query.department) {
      filter.department = req.query.department;
    }

    // Match any project whose [startDate, endDate] overlaps the requested calendar month
    if (year && month) {
      const startOfMonth = new Date(year, month - 1, 1);
      const endOfMonth = new Date(year, month, 0, 23, 59, 59);

      filter.startDate = { $lte: endOfMonth };
      filter.endDate = { $gte: startOfMonth };
    }

    const projects = await Project.find(filter)
      .populate("department", "name code")
      .sort({ startDate: 1 });

    return res.json({
      count: projects.length,
      projects
    });
  } catch (error) {
    console.error("getCalendarSchedule error:", error.message);
    return res.status(500).json({ message: "Server error while fetching calendar schedule" });
  }
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getTimelineSchedule,
  getCalendarSchedule
};
