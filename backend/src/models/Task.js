/**
 * @what Mongoose schema for field-level engineering tasks under a milestone.
 * @why  Lets department heads assign granular site work to field officers and monitor completion.
 * @how  References Project, Milestone, assigned officer, status, priority, and due date.
 */
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    description: {
      type: String,
      default: "",
      trim: true
    },

    milestone: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Milestone",
      required: true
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

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    dueDate: {
      type: Date,
      required: true
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium"
    },

    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "blocked"],
      default: "pending"
    }
  },
  { timestamps: true }
);

taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ milestone: 1, status: 1 });
taskSchema.index({ department: 1, dueDate: 1 });

module.exports = mongoose.model("Task", taskSchema);
