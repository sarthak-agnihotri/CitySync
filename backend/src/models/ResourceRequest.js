/**
 * @what Mongoose schema for inter-departmental machinery borrowing requests.
 * @why  Manages the requisition lifecycle from request submission to approval, usage, and return.
 * @how  Links requested Resource, requesting/owning departments, quantity, dates, and approval state.
 */
const mongoose = require("mongoose");

const resourceRequestSchema = new mongoose.Schema(
  {
    // Resource being requested
    resource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resource",
      required: true
    },

    // Staff member who submitted the requisition
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Department requesting to borrow the resource
    requestingDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true
    },

    // Number of units requested (must be at least 1)
    quantityRequested: {
      type: Number,
      required: true,
      min: 1
    },

    // Justification / work description explaining why the resource is needed
    purpose: {
      type: String,
      required: true,
      trim: true
    },

    // Requested borrowing start and return dates
    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      required: true
    },

    // Urgency level for prioritizing approvals
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium"
    },

    // Approval and lifecycle state of the requisition
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "returned", "cancelled"],
      default: "pending"
    },

    // Admin or owning department head who approved/rejected the request
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    // Timestamp of the approval/rejection decision
    reviewedAt: {
      type: Date,
      default: null
    },

    // Explanation provided if the request was rejected
    rejectionReason: {
      type: String,
      default: ""
    },

    // Additional logistics or handover notes
    notes: {
      type: String,
      default: ""
    }
  },
  // Automatically manage createdAt and updatedAt timestamps
  { timestamps: true }
);

module.exports = mongoose.model("ResourceRequest", resourceRequestSchema);
