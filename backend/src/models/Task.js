/**
 * @what Mongoose schema for field-level engineering tasks under a milestone.
 * @why  Lets department heads assign granular site work to field officers and monitor completion.
 * @how  References Project, Milestone, assigned officer, status, priority, and due date.
 */
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    // Concise task title (capped at 150 characters for clean UI cards)
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    // Optional instructions or execution notes
    description: {
      type: String,
      default: "",
      trim: true
    },

    // Parent milestone this task contributes to
    milestone: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Milestone",
      required: true
    },

    // Top-level project reference for direct project-wide task queries
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    // Department responsible for completing the task
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true
    },

    // Staff member responsible for executing the task
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Supervisor or manager who created/assigned the task
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Target completion deadline
    dueDate: {
      type: Date,
      required: true
    },

    // Task urgency level
    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium"
    },

    // Current execution state
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "blocked"],
      default: "pending"
    }
  },
  // Automatically manage createdAt and updatedAt timestamps
  { timestamps: true }
);

// Indexes for "My Tasks", milestone progress rollups, and department deadline views
taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ milestone: 1, status: 1 });
taskSchema.index({ department: 1, dueDate: 1 });

module.exports = mongoose.model("Task", taskSchema);
