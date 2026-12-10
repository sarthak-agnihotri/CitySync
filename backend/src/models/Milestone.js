/**
 * @what Mongoose schema for project phase milestones.
 * @why  Breaks multi-month civil works into trackable deliverables with target dates.
 * @how  Links each milestone to a Project, tracks status/progress, and supports ordered deliverables.
 */
const mongoose = require("mongoose");

const milestoneSchema = new mongoose.Schema(
  {
    // Short title for the milestone phase
    title: {
      type: String,
      required: true,
      trim: true
    },

    // Optional details about deliverables or acceptance criteria
    description: {
      type: String,
      default: "",
      trim: true
    },

    // Parent project this milestone belongs to
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    // Owning department responsible for delivering this milestone
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true
    },

    // User who created the milestone
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Planned start and target completion dates
    startDate: {
      type: Date,
      required: true
    },

    dueDate: {
      type: Date,
      required: true
    },

    // Execution state of the milestone
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "blocked"],
      default: "pending"
    },

    // Relative urgency of this milestone
    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium"
    }
  },
  // Automatically manage createdAt and updatedAt timestamps
  { timestamps: true }
);

// Compound indexes for filtering milestones by project status or department deadlines
milestoneSchema.index({ project: 1, status: 1 });
milestoneSchema.index({ department: 1, dueDate: 1 });

module.exports = mongoose.model("Milestone", milestoneSchema);
