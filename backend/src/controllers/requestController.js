
/**
 * Resource Request Controller
 *
 * Implements the full inter-departmental resource borrowing lifecycle:
 * submitting requests (with overlap conflict warnings), scoped listing/viewing,
 * approval (deducting inventory), rejection, return (restoring inventory), and
 * cancellation. All state transitions emit notifications and audit logs.
 */
const ResourceRequest = require("../models/ResourceRequest");
const Resource = require("../models/Resource");
const User = require("../models/User");
const { createNotification, createBulkNotifications, logAudit } = require("../utils/notifyAudit");

// ─── SUBMIT A RESOURCE REQUEST ────────────────────────────────────────────────
// Creates a pending resource request, warns if dates overlap an existing approved
// booking, and notifies city admins + the owning department head.
const submitRequest = async (req, res) => {
  try {
    const {
      resourceId,
      quantityRequested,
      purpose,
      startDate,
      endDate,
      priority,
      notes
    } = req.body;

    if (!resourceId || !quantityRequested || !purpose || !startDate || !endDate) {
      return res.status(400).json({
        message: "resourceId, quantityRequested, purpose, startDate and endDate are required"
      });
    }

    if (new Date(startDate) >= new Date(endDate)) {
      return res.status(400).json({ message: "endDate must be after startDate" });
    }

    const resource = await Resource.findById(resourceId);
    if (!resource || !resource.isActive) {
      return res.status(404).json({ message: "Resource not found" });
    }

    if (resource.availableQuantity < quantityRequested) {
      return res.status(400).json({
        message: `Only ${resource.availableQuantity} ${resource.unit} available, but ${quantityRequested} requested`
      });
    }

    // Check for time-overlap conflicts with already approved requests (warn only; still allow submission)
    const conflict = await ResourceRequest.findOne({
      resource: resourceId,
      status: "approved",
      $or: [
        { startDate: { $lt: new Date(endDate) }, endDate: { $gt: new Date(startDate) } }
      ]
    });

    if (conflict) {
      // Notify the requester about the overlapping booking
      await createNotification({
        recipient: req.user.userId,
        type: "resource_conflict",
        title: "⚡ Resource Conflict Detected",
        message: `There is an existing approved booking for "${resource.name}" that overlaps with your requested dates. Your request has still been submitted for review.`,
        relatedResource: resourceId
      });
    }

    // Use the caller's department, or allow fallback for central roles
    const requestingDepartment =
      req.user.department || req.body.requestingDepartment;

    if (!requestingDepartment) {
      return res.status(400).json({
        message: "User must belong to a department to make a resource request"
      });
    }

    const request = await ResourceRequest.create({
      resource: resourceId,
      requestedBy: req.user.userId,
      requestingDepartment,
      quantityRequested,
      purpose,
      startDate,
      endDate,
      priority: priority || "medium",
      notes
    });

    // Gather city admins and the resource owner's department head (deduplicated)
    const admins = await User.find({ role: "city_admin" }).select("_id");
    const deptHead = await User.findOne({
      department: resource.ownerDepartment,
      role: "department_head"
    }).select("_id");

    const notifyIds = admins.map((a) => a._id.toString());
    if (deptHead && !notifyIds.includes(deptHead._id.toString())) {
      notifyIds.push(deptHead._id);
    }

    await createBulkNotifications(notifyIds, {
      type: "request_submitted",
      title: "📋 New Resource Request",
      message: `A new request for "${resource.name}" (${quantityRequested} ${resource.unit}) has been submitted by ${req.user.name} for the period ${new Date(startDate).toDateString()} – ${new Date(endDate).toDateString()}.`,
      relatedRequest: request._id,
      relatedResource: resourceId,
      recipientDepartment: resource.ownerDepartment
    });

    // Notify the requester as confirmation
    await createNotification({
      recipient: req.user.userId,
      type: "request_submitted",
      title: "✅ Request Submitted",
      message: `Your request for "${resource.name}" has been submitted and is awaiting approval.`,
      relatedRequest: request._id,
      relatedResource: resourceId
    });

    await logAudit({
      action: "REQUEST_SUBMITTED",
      performedBy: req.user.userId,
      targetType: "ResourceRequest",
      targetId: request._id,
      description: `Request submitted for resource "${resource.name}" (${quantityRequested} ${resource.unit})`,
      newState: request.toObject(),
      department: requestingDepartment,
      ipAddress: req.ip
    });

    return res.status(201).json({
      message: "Resource request submitted successfully",
      request
    });
  } catch (error) {
    console.error("submitRequest error:", error.message);
    return res.status(500).json({ message: "Server error while submitting request" });
  }
};

// ─── GET ALL REQUESTS (with filters) ─────────────────────────────────────────
// Returns requests scoped by role: officers see their own, assigned heads see
// both outgoing and incoming requests for their department, admins see all.
const getAllRequests = async (req, res) => {
  try {
    const { status, department, priority, resourceId } = req.query;
    const filter = {};

    // RBAC: Officers only see requests they personally submitted
    if (req.user.role === "officer") {
      filter.requestedBy = req.user.userId;
    }

    // RBAC: Central department head can see all requests.
    // Assigned department heads see requests submitted by their department
    // AND incoming requests targeting resources owned by their department.
    else if (req.user.role === "department_head" && req.user.department) {
      const ownedResourceIds = await Resource.find({
        ownerDepartment: req.user.department
      }).distinct("_id");

      filter.$or = [
        { requestingDepartment: req.user.department },
        { resource: { $in: ownedResourceIds } }
      ];
    }

    if (status) filter.status = status;
    // Only city_admin can filter arbitrarily by requestingDepartment
    if (department && req.user.role === "city_admin") {
      filter.requestingDepartment = department;
    }
    if (priority) filter.priority = priority;
    if (resourceId) filter.resource = resourceId;

    const requests = await ResourceRequest.find(filter)
      .populate({
        path: "resource",
        select: "name category unit ownerDepartment",
        populate: {
          path: "ownerDepartment",
          select: "name code"
        }
      })
      .populate("requestedBy", "name email")
      .populate("requestingDepartment", "name code")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    return res.json({ count: requests.length, requests });
  } catch (error) {
    console.error("getAllRequests error:", error.message);
    return res.status(500).json({ message: "Server error while fetching requests" });
  }
};

// ─── GET SINGLE REQUEST ───────────────────────────────────────────────────────
// Fetches a single request by ID after enforcing officer/department-head RBAC.
const getRequestById = async (req, res) => {
  try {
    const request = await ResourceRequest.findById(req.params.id)
      .populate({
        path: "resource",
        select: "name category unit status ownerDepartment",
        populate: {
          path: "ownerDepartment",
          select: "name code"
        }
      })
      .populate("requestedBy", "name email")
      .populate("requestingDepartment", "name code")
      .populate("reviewedBy", "name email");

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    // RBAC: Officers can only view requests they submitted
    if (req.user.role === "officer") {
      if (request.requestedBy._id.toString() !== req.user.userId) {
        return res.status(403).json({ message: "Access denied" });
      }
    }

    // RBAC: Assigned department heads can view requests where their department is
    // either the requester or the owner of the requested resource
    else if (req.user.role === "department_head" && req.user.department) {
      const requestingDepartmentId =
        request.requestingDepartment?._id?.toString() ||
        request.requestingDepartment?.toString();

      const resourceDepartmentId =
        request.resource?.ownerDepartment?._id?.toString() ||
        request.resource?.ownerDepartment?.toString();

      const userDepartmentId = req.user.department.toString();

      const hasAccess =
        requestingDepartmentId === userDepartmentId ||
        resourceDepartmentId === userDepartmentId;

      if (!hasAccess) {
        return res.status(403).json({ message: "Access denied" });
      }
    }

    return res.json({ request });
  } catch (error) {
    console.error("getRequestById error:", error.message);
    return res.status(500).json({ message: "Server error while fetching request" });
  }
};

// ─── APPROVE REQUEST ──────────────────────────────────────────────────────────
// Approves a pending request, deducts requested quantity from resource inventory,
// and notifies the requester.
const approveRequest = async (req, res) => {
  try {
    const request = await ResourceRequest.findById(req.params.id).populate(
      "resource"
    );

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    // State guard: only pending requests can be approved
    if (request.status !== "pending") {
      return res.status(400).json({
        message: `Request is already ${request.status}`
      });
    }

    const resource = request.resource;

    // RBAC: Assigned department heads can only approve requests for resources they own
    if (
      req.user.role === "department_head" &&
      req.user.department &&
      resource.ownerDepartment.toString() !== req.user.department.toString()
    ) {
      return res.status(403).json({
        message: "You can only approve requests for resources owned by your department"
      });
    }

    if (resource.availableQuantity < request.quantityRequested) {
      return res.status(400).json({
        message: `Insufficient quantity. Only ${resource.availableQuantity} available`
      });
    }

    const previousResourceState = resource.toObject();

    // Deduct approved quantity from available resource inventory
    resource.availableQuantity -= request.quantityRequested;
    await resource.save();

    // Transition request state to "approved" and record reviewer metadata
    request.status = "approved";
    request.reviewedBy = req.user.userId;
    request.reviewedAt = new Date();
    await request.save();

    // Notify the requester
    await createNotification({
      recipient: request.requestedBy,
      recipientDepartment: request.requestingDepartment,
      type: "request_approved",
      title: "✅ Request Approved",
      message: `Your request for "${resource.name}" (${request.quantityRequested} ${resource.unit}) has been approved for ${new Date(request.startDate).toDateString()} – ${new Date(request.endDate).toDateString()}.`,
      relatedRequest: request._id,
      relatedResource: resource._id
    });

    await logAudit({
      action: "REQUEST_APPROVED",
      performedBy: req.user.userId,
      targetType: "ResourceRequest",
      targetId: request._id,
      description: `Approved request for "${resource.name}" (${request.quantityRequested} ${resource.unit}). Available quantity reduced from ${previousResourceState.availableQuantity} to ${resource.availableQuantity}.`,
      previousState: { status: "pending" },
      newState: { status: "approved" },
      department: request.requestingDepartment,
      ipAddress: req.ip
    });

    return res.json({ message: "Request approved successfully", request });
  } catch (error) {
    console.error("approveRequest error:", error.message);
    return res.status(500).json({ message: "Server error while approving request" });
  }
};

// ─── REJECT REQUEST ───────────────────────────────────────────────────────────
// Rejects a pending request with an optional reason, without altering inventory.
const rejectRequest = async (req, res) => {
  try {
    const { rejectionReason } = req.body;
    const request = await ResourceRequest.findById(req.params.id).populate(
      "resource",
      "name unit ownerDepartment"
    );

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        message: `Request is already ${request.status}`
      });
    }

    // RBAC: Assigned department heads can only reject requests for their own resources
    if (
      req.user.role === "department_head" &&
      req.user.department &&
      request.resource?.ownerDepartment?.toString() !== req.user.department.toString()
    ) {
      return res.status(403).json({
        message: "You can only reject requests for resources owned by your department"
      });
    }

    request.status = "rejected";
    request.reviewedBy = req.user.userId;
    request.reviewedAt = new Date();
    request.rejectionReason = rejectionReason || "No reason provided";
    await request.save();

    await createNotification({
      recipient: request.requestedBy,
      recipientDepartment: request.requestingDepartment,
      type: "request_rejected",
      title: "❌ Request Rejected",
      message: `Your request for "${request.resource.name}" has been rejected. Reason: ${request.rejectionReason}`,
      relatedRequest: request._id,
      relatedResource: request.resource._id
    });

    await logAudit({
      action: "REQUEST_REJECTED",
      performedBy: req.user.userId,
      targetType: "ResourceRequest",
      targetId: request._id,
      description: `Rejected request for "${request.resource.name}". Reason: ${request.rejectionReason}`,
      previousState: { status: "pending" },
      newState: { status: "rejected", rejectionReason: request.rejectionReason },
      department: request.requestingDepartment,
      ipAddress: req.ip
    });

    return res.json({ message: "Request rejected", request });
  } catch (error) {
    console.error("rejectRequest error:", error.message);
    return res.status(500).json({ message: "Server error while rejecting request" });
  }
};

// ─── MARK AS RETURNED ─────────────────────────────────────────────────────────
// Marks an approved request as returned and restores borrowed quantity back to
// the resource's available pool (capped at total quantity).
const returnResource = async (req, res) => {
  try {
    const request = await ResourceRequest.findById(req.params.id).populate(
      "resource"
    );

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "approved") {
      return res.status(400).json({
        message: "Only approved requests can be marked as returned"
      });
    }

    const resource = request.resource;

    // RBAC: Assigned department heads can only confirm returns for their own resources
    if (
      req.user.role === "department_head" &&
      req.user.department &&
      resource.ownerDepartment.toString() !== req.user.department.toString()
    ) {
      return res.status(403).json({
        message: "You can only mark resources returned for your department"
      });
    }

    // Restore borrowed quantity, clamping to total resource capacity as a safeguard
    resource.availableQuantity += request.quantityRequested;
    if (resource.availableQuantity > resource.quantity) {
      resource.availableQuantity = resource.quantity;
    }
    await resource.save();

    request.status = "returned";
    await request.save();

    await createNotification({
      recipient: request.requestedBy,
      recipientDepartment: request.requestingDepartment,
      type: "resource_returned",
      title: "🔄 Resource Returned",
      message: `The resource "${resource.name}" (${request.quantityRequested} ${resource.unit}) has been marked as returned. Thank you!`,
      relatedRequest: request._id,
      relatedResource: resource._id
    });

    await logAudit({
      action: "RESOURCE_RETURNED",
      performedBy: req.user.userId,
      targetType: "ResourceRequest",
      targetId: request._id,
      description: `Resource "${resource.name}" returned. Available quantity restored to ${resource.availableQuantity}.`,
      previousState: { status: "approved" },
      newState: { status: "returned" },
      department: request.requestingDepartment,
      ipAddress: req.ip
    });

    return res.json({ message: "Resource marked as returned", request });
  } catch (error) {
    console.error("returnResource error:", error.message);
    return res.status(500).json({ message: "Server error while returning resource" });
  }
};

// ─── CANCEL REQUEST ───────────────────────────────────────────────────────────
// Allows the original requester or a city admin to cancel a pending request.
const cancelRequest = async (req, res) => {
  try {
    const request = await ResourceRequest.findById(req.params.id).populate(
      "resource",
      "name unit"
    );

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    // RBAC: Only the requester or a city admin can cancel
    if (
      req.user.role !== "city_admin" &&
      request.requestedBy.toString() !== req.user.userId
    ) {
      return res.status(403).json({ message: "You can only cancel your own requests" });
    }

    if (!["pending"].includes(request.status)) {
      return res.status(400).json({
        message: "Only pending requests can be cancelled"
      });
    }

    request.status = "cancelled";
    await request.save();

    await createNotification({
      recipient: request.requestedBy,
      type: "request_cancelled",
      title: "🚫 Request Cancelled",
      message: `Your request for "${request.resource.name}" has been cancelled.`,
      relatedRequest: request._id
    });

    await logAudit({
      action: "REQUEST_CANCELLED",
      performedBy: req.user.userId,
      targetType: "ResourceRequest",
      targetId: request._id,
      description: `Request for "${request.resource.name}" was cancelled`,
      previousState: { status: "pending" },
      newState: { status: "cancelled" },
      ipAddress: req.ip
    });

    return res.json({ message: "Request cancelled", request });
  } catch (error) {
    console.error("cancelRequest error:", error.message);
    return res.status(500).json({ message: "Server error while cancelling request" });
  }
};

module.exports = {
  submitRequest,
  getAllRequests,
  getRequestById,
  approveRequest,
  rejectRequest,
  returnResource,
  cancelRequest
};
