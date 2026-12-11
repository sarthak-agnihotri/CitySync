/**
 * @what Express router for /api/projects endpoints.
 * @why  Exposes project CRUD along with timeline and calendar scheduling views.
 * @how  Registers schedule routes before /:id, applies authMiddleware, and enforces staff roles on mutations.
 */
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getTimelineSchedule,
  getCalendarSchedule
} = require("../controllers/projectController");

// All project routes require authentication
router.use(authMiddleware);

// Scheduling / Timeline routes (registered before /:id to avoid route collision)
router.get("/schedule/timeline", getTimelineSchedule);
router.get("/schedule/calendar", getCalendarSchedule);

// Project CRUD (read open to all authenticated users; write restricted to operational roles)
router.get("/", getAllProjects);
router.get("/:id", getProjectById);
router.post("/", roleMiddleware("city_admin", "department_head", "officer"), createProject);
router.put(
  "/:id",
  roleMiddleware("city_admin", "department_head", "officer"),
  updateProject
);

router.delete(
  "/:id",
  roleMiddleware("city_admin", "department_head", "officer"),
  deleteProject
);

module.exports = router;
