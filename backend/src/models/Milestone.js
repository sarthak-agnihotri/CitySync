/**
 * @what Mongoose schema for project phase milestones.
 * @why  Breaks multi-month civil works into trackable deliverables with target dates.
 * @how  Links each milestone to a Project, tracks status/progress, and supports ordered deliverables.
 */
const mongoose = require("mongoose");

const milestoneSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: "",
      trim: true
    },

    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    startDate: {
      type: Date,
      required: true
    },

    dueDate: {
      type: Date,
      required: true
    },

    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "blocked"],
      default: "pending"
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium"
    }
  },
  { timestamps: true }
);

milestoneSchema.index({ project: 1, status: 1 });
milestoneSchema.index({ department: 1, dueDate: 1 });

module.exports = mongoose.model("Milestone", milestoneSchema);
