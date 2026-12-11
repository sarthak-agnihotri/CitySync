/**
 * @what Express router for /api/tasks endpoints.
 * @why  Exposes field engineering task routes under project milestones.
 * @how  Applies authMiddleware and maps task CRUD/status endpoints to taskController.
 */
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  createTask,
  getMilestoneTasks,
  getMyTasks,
  updateTask,
  deleteTask
} = require("../controllers/taskController");

// All task routes require authentication
router.use(authMiddleware);

// GET /api/tasks/my — fetch tasks assigned to the logged-in user (registered before /:id)
router.get("/my", getMyTasks);

// GET /api/tasks/milestone/:milestoneId — list all tasks under a specific milestone
router.get(
  "/milestone/:milestoneId",
  getMilestoneTasks
);

// POST /api/tasks/milestone/:milestoneId — assign a new task (City Admin & Dept Heads only)
router.post(
  "/milestone/:milestoneId",
  roleMiddleware("city_admin", "department_head"),
  createTask
);

// PUT /api/tasks/:id — managers and assigned officers can update task status/details
router.put("/:id", updateTask);

// DELETE /api/tasks/:id — remove a task (City Admin & Dept Heads only)
router.delete(
  "/:id",
  roleMiddleware("city_admin", "department_head"),
  deleteTask
);

module.exports = router;
