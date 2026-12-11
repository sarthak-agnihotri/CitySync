/**
 * @what Controller for citizen grievance submission, public map feed, tracking, upvoting, rating, and reopening.
 * @why  Drives the public redressal workflow, SLA enforcement, and community priority escalation.
 * @how  Calls ML NLP prediction for category/priority, routes to departments, computes SLA deadlines, and notifies both citizens and staff.
 */
const Grievance = require("../models/Grievance");
const CitizenNotification = require("../models/CitizenNotification");
const { predictGrievance } = require("../utils/mlClient");

// Category to default assigned department routing (null routes to City Admin Review)
const DEPT_MAP = {
  broken_road: { code: "PWD", name: "Public Works Department" },
  pothole: { code: "PWD", name: "Public Works Department" },
  traffic_signal: { code: "PWD", name: "Public Works Department" },
  water_leakage: { code: "WSSB", name: "Water Supply & Sewerage Board" },
  sewage_overflow: { code: "WSSB", name: "Water Supply & Sewerage Board" },
  street_light: { code: "DISCOM", name: "Electricity DISCOM" },
  garbage_dumping: { code: "SWM", name: "Solid Waste Management" },
  other: { code: "PWD", name: "Public Works Department" }
};

// SLA durations in hours by issue severity
const SLA_HOURS = {
  water_leakage: 24,
  sewage_overflow: 24,
  traffic_signal: 24,
  garbage_dumping: 24,
  pothole: 48,
  street_light: 48,
  broken_road: 72,
  other: 48
};

// Default coordinates for zones to ensure all grievances appear accurately on the civic map
const ZONE_COORDS = {
  "Zone 1 - Central Ward": { lat: 28.6139, lng: 77.2090 },
  "Zone 2 - North Ridge": { lat: 28.6800, lng: 77.2150 },
  "Zone 3 - West District": { lat: 28.6380, lng: 77.1250 },
  "Zone 4 - South Extension": { lat: 28.5680, lng: 77.2210 },
  "Zone 5 - Eastern Industrial Belt": { lat: 28.6280, lng: 77.2950 }
};

/**
 * Generates a unique human-readable ticket ID (GRV-YYYY-XXXX),
 * retrying recursively if a collision occurs in the database.
 */
const generateTicketId = async () => {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const ticket = `GRV-${year}-${randomNum}`;
  const exists = await Grievance.findOne({ ticketId: ticket });
  if (exists) return generateTicketId();
  return ticket;
};

// Submit a grievance (Requires registered citizen account)
const submitGrievance = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Registration required. Please sign in or create a citizen account before submitting a complaint."
      });
    }

    let {
      category,
      title,
      description,
      zone,
      landmark,
      latitude,
      longitude
    } = req.body;

    if (!title || !description || !zone) {
      return res.status(400).json({ message: "Title, description, and zone are required." });
    }

    // Query ML NLP service for auto-category & urgency prediction (graceful fallback if offline)
    const mlPrediction = await predictGrievance(title.trim(), description.trim());
    if (!category || category === "auto") {
      category = mlPrediction?.category || "other";
    }

    const name = req.user.name;
    const phone = req.user.phone || "";
    const email = req.user.email;

    // Collect metadata for any uploaded photo attachments
    const images = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        images.push({
          url: `/uploads/${file.filename}`,
          originalName: file.originalname
        });
      });
    }

    const ticketId = await generateTicketId();
    const departmentConfig = DEPT_MAP[category] || DEPT_MAP.other;

    // Look up the active department in the shared departments collection
    let department = null;

    try {
      department = await Grievance.db.collection("departments").findOne({
        $or: [
          { code: departmentConfig.code },
          { name: new RegExp(departmentConfig.name, "i") }
        ],
        isActive: true
      });
    } catch (e) {
      // Non-blocking fallback if departments collection is inaccessible
    }

    const assignedDepartment = department
      ? department.name
      : departmentConfig.name;

    const sla = SLA_HOURS[category] || 48;
    const slaDeadline = new Date(Date.now() + sla * 60 * 60 * 1000);

    let parsedLat = latitude ? parseFloat(latitude) : null;
    let parsedLng = longitude ? parseFloat(longitude) : null;

    // If GPS coordinates weren't supplied, fall back to the zone center with slight jitter so pins don't overlap
    if (!parsedLat || !parsedLng) {
      const fallback = ZONE_COORDS[zone] || ZONE_COORDS["Zone 1 - Central Ward"];
      parsedLat = fallback.lat + (Math.random() - 0.5) * 0.015;
      parsedLng = fallback.lng + (Math.random() - 0.5) * 0.015;
    }

    const defaultPriority = category === "pothole" || category === "water_leakage" ? "high" : "medium";
    const resolvedPriority = mlPrediction?.priority || defaultPriority;

    const grievance = await Grievance.create({
      ticketId,
      citizen: req.user._id,
      citizenName: name,
      citizenPhone: phone,
      citizenEmail: email,
      category,
      title: title.trim(),
      description: description.trim(),
      zone: zone.trim(),
      landmark: landmark ? landmark.trim() : "",
      coordinates: {
        latitude: parsedLat,
        longitude: parsedLng
      },
      images,
      assignedDepartment,
      assignedDepartmentId: department ? department._id : null,
      status: "submitted",
      priority: resolvedPriority,
      slaHours: sla,
      slaDeadline,
      mlPrediction: mlPrediction
        ? {
            predictedCategory: mlPrediction.category,
            categoryConfidence: mlPrediction.categoryConfidence,
            predictedPriority: mlPrediction.priority,
            priorityConfidence: mlPrediction.priorityConfidence
          }
        : undefined
    });

    // Create in-portal notification for the citizen
    await CitizenNotification.create({
      citizen: req.user._id,
      ticketId: grievance.ticketId,
      title: "Grievance Ticket Registered",
      message: `Your grievance "${grievance.title}" (${ticketId}) was successfully logged and routed to ${assignedDepartment}. Expected SLA: ${sla} hours.`,
      type: "submitted"
    }).catch(() => {});

    // Notify the Government Dashboard about the new grievance
    try {
      // Target the assigned department's heads, or city admins for unmapped ("other") categories
      const recipientFilter = department
        ? { role: "department_head", department: department._id }
        : { role: "city_admin" };

      const recipients = await Grievance.db
        .collection("users")
        .find(recipientFilter, { projection: { _id: 1 } })
        .toArray();

      if (recipients.length > 0) {
        const now = new Date();

        await Grievance.db.collection("notifications").insertMany(
          recipients.map((user) => ({
            recipient: user._id,
            recipientDepartment: department ? department._id : null,
            type: "grievance_submitted",
            title: "New Citizen Grievance",
            message: `New grievance ${grievance.ticketId}: ${grievance.title} (${grievance.category}) in ${grievance.zone}.`,
            relatedGrievance: grievance._id,
            isRead: false,
            createdAt: now,
            updatedAt: now
          }))
        );
      }
    } catch (notificationError) {
      console.error("Government notification error:", notificationError.message);
    }

    res.status(201).json({
      message: "Grievance submitted successfully",
      ticketId: grievance.ticketId,
      grievance
    });
  } catch (err) {
    console.error("Grievance submission error:", err);
    res.status(500).json({ message: "Failed to submit grievance. Please try again." });
  }
};

// Safely resolve assigned officer names from the shared users collection
const attachAssignedOfficerNames = async (grievances) => {
  const list = Array.isArray(grievances) ? grievances : [grievances];
  const officerIds = [
    ...new Set(
      list
        .map((g) => (g && g.assignedTo ? String(g.assignedTo) : null))
        .filter(Boolean)
    )
  ];

  const officerMap = new Map();
  if (officerIds.length > 0) {
    try {
      const { ObjectId } = Grievance.db.base.Types;
      const objectIds = officerIds
        .filter((id) => ObjectId.isValid(id))
        .map((id) => new ObjectId(id));
      if (objectIds.length > 0) {
        const users = await Grievance.db
          .collection("users")
          .find({ _id: { $in: objectIds } }, { projection: { name: 1 } })
          .toArray();
        users.forEach((u) => officerMap.set(String(u._id), u.name));
      }
    } catch {
      // Non-blocking fallback if users collection lookup fails
    }
  }

  const enriched = list.map((doc) => {
    const obj = doc && typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
    obj.assignedOfficerName = obj.assignedTo
      ? officerMap.get(String(obj.assignedTo)) || null
      : null;
    return obj;
  });

  return Array.isArray(grievances) ? enriched : enriched[0];
};

// Public track by Ticket ID (case-insensitive exact match)
const trackGrievance = async (req, res) => {
  try {
    const { ticketId } = req.params;
    if (!ticketId) {
      return res.status(400).json({ message: "Ticket ID is required" });
    }

    const grievance = await Grievance.findOne({
      ticketId: { $regex: new RegExp(`^${ticketId.trim()}$`, "i") }
    });

    if (!grievance) {
      return res.status(404).json({ message: "No complaint found with this Ticket ID" });
    }

    const enrichedGrievance = await attachAssignedOfficerNames(grievance);
    res.json({ grievance: enrichedGrievance });
  } catch (err) {
    console.error("Tracking error:", err);
    res.status(500).json({ message: "Failed to look up grievance status" });
  }
};

// Logged-in citizen view their own complaints, newest first
const getMyGrievances = async (req, res) => {
  try {
    const grievances = await Grievance.find({ citizen: req.user._id }).sort({ createdAt: -1 });
    const enrichedGrievances = await attachAssignedOfficerNames(grievances);
    res.json({ count: enrichedGrievances.length, grievances: enrichedGrievances });
  } catch (err) {
    res.status(500).json({ message: "Failed to retrieve your complaints" });
  }
};

// Public grievance feed / live city stats (excludes citizen contact info for privacy)
const getPublicStats = async (req, res) => {
  try {
    const total = await Grievance.countDocuments();
    const resolved = await Grievance.countDocuments({ status: "resolved" });
    const inProgress = await Grievance.countDocuments({
      status: { $in: ["under_review", "assigned_to_dept", "in_progress", "reopened"] }
    });
    const recent = await Grievance.find({}).sort({ createdAt: -1 }).limit(6).select("-citizenEmail -citizenPhone");

    res.json({
      stats: {
        totalReported: total,
        resolvedIssues: resolved,
        activeInvestigations: inProgress
      },
      recentComplaints: recent
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch city metrics" });
  }
};

// Rate a resolved grievance (1-5 stars + optional feedback)
const rateGrievance = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { rating, feedback } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5 stars" });
    }

    const grievance = await Grievance.findOne({ ticketId });
    if (!grievance) {
      return res.status(404).json({ message: "Grievance ticket not found" });
    }

    if (grievance.status !== "resolved") {
      return res.status(400).json({ message: "Feedback can only be provided for resolved grievances" });
    }

    grievance.satisfactionRating = rating;
    grievance.satisfactionFeedback = feedback ? feedback.trim() : "";
    grievance.ratedAt = new Date();
    await grievance.save();

    if (grievance.citizen) {
      await CitizenNotification.create({
        citizen: grievance.citizen,
        ticketId: grievance.ticketId,
        title: "Feedback Recorded",
        message: `Thank you! Your ${rating}-star feedback for ticket ${ticketId} has been recorded for the department's quality audit.`,
        type: "general"
      }).catch(() => {});
    }

    res.json({ message: "Satisfaction rating recorded successfully", grievance });
  } catch (err) {
    console.error("Rate error:", err);
    res.status(500).json({ message: "Failed to submit rating" });
  }
};

// Reopen an unsatisfactorily resolved grievance and escalate priority
const reopenGrievance = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({ message: "Please provide a reason for reopening this grievance" });
    }

    const grievance = await Grievance.findOne({ ticketId });
    if (!grievance) {
      return res.status(404).json({ message: "Grievance ticket not found" });
    }

    if (grievance.status !== "resolved") {
      return res.status(400).json({ message: "Only resolved complaints can be reopened" });
    }

    grievance.status = "reopened";
    grievance.reopenReason = reason.trim();
    grievance.reopenedAt = new Date();
    grievance.priority = "critical"; // escalate reopened issue
    await grievance.save();

    if (grievance.citizen) {
      await CitizenNotification.create({
        citizen: grievance.citizen,
        ticketId: grievance.ticketId,
        title: "Grievance Re-opened & Escalated",
        message: `Ticket ${ticketId} has been reopened with priority CRITICAL and assigned for re-inspection by ${grievance.assignedDepartment}.`,
        type: "reopened"
      }).catch(() => {});
    }

    res.json({ message: "Grievance reopened successfully", grievance });
  } catch (err) {
    console.error("Reopen error:", err);
    res.status(500).json({ message: "Failed to reopen grievance" });
  }
};

// "I am also facing this" Upvote (+1) -- deduplicated by user ID, client voterId, or IP
const upvoteGrievance = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const voterId = req.user
      ? req.user._id.toString()
      : (req.body && req.body.voterId) || req.ip || "anonymous_voter";

    const grievance = await Grievance.findOne({ ticketId });
    if (!grievance) {
      return res.status(404).json({ message: "Grievance ticket not found" });
    }

    const isCreator =
      req.user &&
      ((grievance.citizen && String(grievance.citizen) === String(req.user._id)) ||
        (req.user.email &&
          grievance.citizenEmail &&
          grievance.citizenEmail.toLowerCase() === req.user.email.toLowerCase()));

    if (isCreator) {
      return res.status(403).json({
        message: "You cannot upvote a grievance you filed"
      });
    }

    if (grievance.upvoters && grievance.upvoters.includes(voterId)) {
      return res.json({
        message: "You have already upvoted this grievance",
        upvotes: grievance.upvotes,
        alreadyUpvoted: true
      });
    }

    grievance.upvoters.push(voterId);
    grievance.upvotes = (grievance.upvotes || 0) + 1;

    // Escalate priority when multiple citizens confirm the same hazard
    if (grievance.upvotes >= 10) {
      grievance.priority = "critical";
    } else if (grievance.upvotes >= 4 && grievance.priority === "medium") {
      grievance.priority = "high";
    }

    await grievance.save();

    res.json({
      message: "Upvote registered (+1 community impact)",
      upvotes: grievance.upvotes,
      alreadyUpvoted: false
    });
  } catch (err) {
    console.error("Upvote error:", err);
    res.status(500).json({ message: "Failed to record upvote" });
  }
};

// Public Civic Map: list up to 100 recent grievances with coordinates for the map
const getMapGrievances = async (req, res) => {
  try {
    const grievances = await Grievance.find({})
      .select("ticketId title category status zone landmark coordinates upvotes createdAt images assignedDepartment citizen")
      .sort({ createdAt: -1 })
      .limit(100);

    // Ensure valid coordinates
    const mapped = grievances.map((g) => {
      let lat = g.coordinates?.latitude;
      let lng = g.coordinates?.longitude;

      if (!lat || !lng) {
        const fallback = ZONE_COORDS[g.zone] || ZONE_COORDS["Zone 1 - Central Ward"];
        lat = fallback.lat;
        lng = fallback.lng;
      }

      return {
        _id: g._id,
        ticketId: g.ticketId,
        title: g.title,
        category: g.category,
        status: g.status,
        zone: g.zone,
        landmark: g.landmark,
        assignedDepartment: g.assignedDepartment,
        citizen: g.citizen || null,
        upvotes: g.upvotes || 0,
        createdAt: g.createdAt,
        images: g.images,
        lat,
        lng
      };
    });

    res.json({ count: mapped.length, grievances: mapped });
  } catch (err) {
    console.error("Map data error:", err);
    res.status(500).json({ message: "Failed to fetch map data" });
  }
};

// Notifications for current logged-in citizen (latest 30 + unread badge count)
const getNotifications = async (req, res) => {
  try {
    const notifications = await CitizenNotification.find({ citizen: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = await CitizenNotification.countDocuments({
      citizen: req.user._id,
      read: false
    });

    res.json({ notifications, unreadCount });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch notifications" });
  }
};

// Marks a single notification belonging to the signed-in citizen as read
const markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    await CitizenNotification.findOneAndUpdate(
      { _id: id, citizen: req.user._id },
      { read: true }
    );
    res.json({ message: "Notification marked as read" });
  } catch (err) {
    res.status(500).json({ message: "Failed to update notification" });
  }
};

// Marks all unread notifications for the signed-in citizen as read
const markAllNotificationsRead = async (req, res) => {
  try {
    await CitizenNotification.updateMany(
      { citizen: req.user._id, read: false },
      { read: true }
    );
    res.json({ message: "All notifications marked as read" });
  } catch (err) {
    res.status(500).json({ message: "Failed to mark all as read" });
  }
};

module.exports = {
  submitGrievance,
  trackGrievance,
  getMyGrievances,
  getPublicStats,
  rateGrievance,
  reopenGrievance,
  upvoteGrievance,
  getMapGrievances,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead
};
