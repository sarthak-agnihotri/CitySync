
/**
 * Project Milestone Routes (/api/milestones)
 * ----------------------------------------
 * Tracks key project delivery checkpoints. Any authenticated user can view
 * milestones, while creation, updates, and deletion are restricted to admins
 * and department heads.
 */
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  createMilestone,
  getProjectMilestones,
  updateMilestone,
  deleteMilestone
} = require("../controllers/milestoneController");

// All milestone routes require login
router.use(authMiddleware);

// GET /api/milestones/project/:projectId — all authenticated roles can view project milestones
router.get("/project/:projectId", getProjectMilestones);

// POST /api/milestones/project/:projectId — create milestone (City Admin & Dept Heads only)
router.post(
  "/project/:projectId",
  roleMiddleware("city_admin", "department_head"),
  createMilestone
);

// PUT /api/milestones/:id — update milestone details/status (City Admin & Dept Heads only)
router.put(
  "/:id",
  roleMiddleware("city_admin", "department_head"),
  updateMilestone
);

// DELETE /api/milestones/:id — remove milestone (City Admin & Dept Heads only)
router.delete(
  "/:id",
  roleMiddleware("city_admin", "department_head"),
  deleteMilestone
);

module.exports = router;
