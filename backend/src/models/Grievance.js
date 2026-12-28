/**
 * @what Mongoose schema mirroring citizen grievances for the Staff Portal.
 * @why  Allows municipal staff to query, assign, and update citizen complaints stored in the shared MongoDB database.
 * @how  Defines ticketId, category, coordinates, images, assignedDepartment/assignedTo, status, priority, and SLA fields.
 */
const mongoose = require("mongoose");

const grievanceSchema = new mongoose.Schema(
  {
    // Human-readable ticket number shown to citizens and staff
    ticketId: String,
    // Reference to the citizen account that submitted the complaint
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CitizenUser"
    },
    // Citizen contact details captured at submission time
    citizenName: String,
    citizenPhone: String,
    citizenEmail: String,
    // Issue category, headline, and detailed complaint description
    category: String,
    title: String,
    description: String,
    // City zone and nearby landmark for field teams
    zone: String,
    landmark: String,

    // Exact GPS coordinates of the reported issue
    coordinates: {
      latitude: Number,
      longitude: Number
    },

    // Evidence photos uploaded by the citizen
    images: [
      {
        url: String,
        originalName: String
      }
    ],

    // Current ticket status and legacy department name string
    status: String,
    assignedDepartment: String,

    // Reference to the assigned Department document
    assignedDepartmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null
    },

    // Field officer or staff member responsible for resolving the ticket
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    // Admin or department head who assigned the ticket
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    // Timestamp when the ticket was assigned
    assignedAt: {
      type: Date,
      default: null
    },

    // Urgency level and resolution/reopen tracking fields
    priority: String,
    resolutionNotes: String,
    resolutionImage: String,
    resolvedAt: Date,
    reopenReason: String,
    reopenedAt: Date,
    // Service-level agreement (SLA) target hours and computed deadline
    slaHours: Number,
    slaDeadline: Date,

    // Automatic escalation tracking (15+ days unassigned / 30+ days incomplete)
    escalatedToCityAdmin: {
      type: Boolean,
      default: false
    },
    escalationLevel: {
      type: String,
      enum: [null, "15_day_unassigned", "30_day_incomplete"],
      default: null
    },
    escalatedAt: {
      type: Date,
      default: null
    },
    delayReasonRequired: {
      type: Boolean,
      default: false
    },
    delayReason: {
      type: String,
      default: ""
    },
    delayReasonSubmittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    delayReasonSubmittedAt: {
      type: Date,
      default: null
    },
    delayHistory: [
      {
        stage: String,
        reason: String,
        submittedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        },
        submittedByName: String,
        submittedAt: Date
      }
    ]
  },
  {
    timestamps: true,
    // Allow extra fields written by the external citizen portal without stripping them
    strict: false
  }
);

// Explicitly use the citizen portal's existing collection.
module.exports =
  mongoose.models.Grievance ||
  mongoose.model("Grievance", grievanceSchema, "grievances");
