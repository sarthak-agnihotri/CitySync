/**
 * @what Evaluates open citizen grievances for 15-day unassigned and 30-day incomplete escalations.
 * @why  Automatically escalates overdue complaints to City Admin and requires a delay explanation from the Department Admin/Head.
 * @how  Queries unresolved grievances past 30 days or unassigned past 15 days, updates escalation fields, sends notifications, and writes AuditLog entries.
 */
const Grievance = require("../models/Grievance");
const User = require("../models/User");
const { logAudit } = require("./notifyAudit");

const DAY_MS = 24 * 60 * 60 * 1000;
const FIFTEEN_DAYS_MS = 15 * DAY_MS;
const THIRTY_DAYS_MS = 30 * DAY_MS;

/**
 * Notify City Admins, Department Heads, and the Citizen when a grievance escalates.
 */
const notifyEscalationStakeholders = async (grievance, stage, ageDays, now) => {
  const isThirtyDay = stage === "30_day_incomplete";
  const deptName = grievance.assignedDepartment || "Assigned Department";

  const [cityAdmins, deptHeads] = await Promise.all([
    User.find({ role: "city_admin" }).select("_id department"),
    grievance.assignedDepartmentId
      ? User.find({
          role: "department_head",
          department: grievance.assignedDepartmentId
        }).select("_id department")
      : Promise.resolve([])
  ]);

  const notificationDocs = [];

  for (const admin of cityAdmins) {
    notificationDocs.push({
      recipient: admin._id,
      recipientDepartment: admin.department || null,
      type: "grievance_escalated",
      title: isThirtyDay
        ? "30-Day Incomplete Escalation"
        : "15-Day Unassigned Escalation",
      message: isThirtyDay
        ? `Grievance ${grievance.ticketId} (${deptName}) has remained incomplete for ${ageDays} days. Department explanation requested.`
        : `Grievance ${grievance.ticketId} (${deptName}) has been pending without an assigned officer for ${ageDays} days. Escalated to City Admin.`,
      relatedGrievance: grievance._id,
      isRead: false,
      createdAt: now,
      updatedAt: now
    });
  }

  for (const head of deptHeads) {
    notificationDocs.push({
      recipient: head._id,
      recipientDepartment: head.department || grievance.assignedDepartmentId,
      type: "grievance_escalated",
      title: isThirtyDay
        ? "Action Required: 30-Day Delay Reason"
        : "Action Required: 15-Day Delay Reason",
      message: isThirtyDay
        ? `Grievance ${grievance.ticketId} is still unresolved after ${ageDays} days and was escalated to City Admin. Please submit the delay reason.`
        : `Grievance ${grievance.ticketId} has had no officer assigned for ${ageDays} days and was escalated to City Admin. Please submit the delay reason.`,
      relatedGrievance: grievance._id,
      isRead: false,
      createdAt: now,
      updatedAt: now
    });
  }

  if (notificationDocs.length > 0) {
    try {
      await Grievance.db.collection("notifications").insertMany(notificationDocs);
    } catch (err) {
      console.error("Escalation staff notification error:", err.message);
    }
  }

  if (grievance.citizen) {
    try {
      await Grievance.db.collection("citizennotifications").insertOne({
        citizen: grievance.citizen,
        ticketId: grievance.ticketId,
        title: "Grievance Escalated to City Admin",
        message: isThirtyDay
          ? `Your grievance ${grievance.ticketId} has been pending for over 30 days and has been escalated to the City Admin for review.`
          : `Your grievance ${grievance.ticketId} has been pending assignment for over 15 days and has been escalated to the City Admin.`,
        type: "status_change",
        read: false,
        createdAt: now,
        updatedAt: now
      });
    } catch (err) {
      console.error("Escalation citizen notification error:", err.message);
    }
  }

  if (cityAdmins.length > 0) {
    await logAudit({
      action: isThirtyDay ? "GRIEVANCE_ESCALATED_30D" : "GRIEVANCE_ESCALATED_15D",
      performedBy: cityAdmins[0]._id,
      targetType: "Grievance",
      targetId: grievance._id,
      description: isThirtyDay
        ? `Grievance ${grievance.ticketId} escalated to City Admin after ${ageDays} days without completion.`
        : `Grievance ${grievance.ticketId} escalated to City Admin after ${ageDays} days without officer assignment.`,
      department: grievance.assignedDepartmentId || null
    });
  }
};

/**
 * Evaluate all open grievances for >15 days unassigned and >30 days incomplete escalations.
 * Returns { escalated15d, escalated30d }.
 */
const evaluateGrievanceEscalations = async (now = new Date()) => {
  const thirtyDaysCutoff = new Date(now.getTime() - THIRTY_DAYS_MS);
  const fifteenDaysCutoff = new Date(now.getTime() - FIFTEEN_DAYS_MS);

  let escalated30d = 0;
  let escalated15d = 0;

  // 1. 30+ days incomplete escalation (triggers even if previously escalated at 15 days)
  const overdue30Candidates = await Grievance.find({
    status: { $nin: ["resolved", "rejected"] },
    createdAt: { $lt: thirtyDaysCutoff },
    escalationLevel: { $ne: "30_day_incomplete" }
  });

  for (const candidate of overdue30Candidates) {
    const updated = await Grievance.findOneAndUpdate(
      {
        _id: candidate._id,
        status: { $nin: ["resolved", "rejected"] },
        escalationLevel: { $ne: "30_day_incomplete" }
      },
      {
        $set: {
          escalatedToCityAdmin: true,
          escalationLevel: "30_day_incomplete",
          escalatedAt: now,
          delayReasonRequired: true,
          priority: "critical"
        }
      },
      { new: true }
    );

    if (updated) {
      const ageDays = Math.floor((now.getTime() - new Date(updated.createdAt).getTime()) / DAY_MS);
      await notifyEscalationStakeholders(updated, "30_day_incomplete", ageDays, now);
      escalated30d += 1;
    }
  }

  // 2. 15+ days pending & unassigned escalation
  const overdue15Candidates = await Grievance.find({
    status: { $nin: ["resolved", "rejected"] },
    assignedTo: null,
    createdAt: { $lt: fifteenDaysCutoff },
    escalationLevel: { $nin: ["15_day_unassigned", "30_day_incomplete"] }
  });

  for (const candidate of overdue15Candidates) {
    const nextPriority = candidate.priority === "critical" ? "critical" : "high";
    const updated = await Grievance.findOneAndUpdate(
      {
        _id: candidate._id,
        status: { $nin: ["resolved", "rejected"] },
        assignedTo: null,
        escalationLevel: { $nin: ["15_day_unassigned", "30_day_incomplete"] }
      },
      {
        $set: {
          escalatedToCityAdmin: true,
          escalationLevel: "15_day_unassigned",
          escalatedAt: now,
          delayReasonRequired: true,
          priority: nextPriority
        }
      },
      { new: true }
    );

    if (updated) {
      const ageDays = Math.floor((now.getTime() - new Date(updated.createdAt).getTime()) / DAY_MS);
      await notifyEscalationStakeholders(updated, "15_day_unassigned", ageDays, now);
      escalated15d += 1;
    }
  }

  return { escalated15d, escalated30d };
};

module.exports = {
  FIFTEEN_DAYS_MS,
  THIRTY_DAYS_MS,
  evaluateGrievanceEscalations
};
