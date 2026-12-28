/**
 * @what Express router for staff /api/grievances endpoints.
 * @why  Allows staff to view, assign, and resolve citizen complaints.
 * @how  Applies authMiddleware, restricts POST /:id/assign to admins/heads, and delegates update checks to the controller.
 */
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getGrievances,
  assignGrievance,
  updateGrievance,
  submitDelayReason
} = require("../controllers/grievanceController");

// All grievance routes require an authenticated user
router.use(authMiddleware);

// GET /api/grievances — City Admin, Department Head, and Officer can view permitted grievances
router.get("/", getGrievances);

// POST /api/grievances/:id/assign — Only City Admin and Department Heads can assign officers
router.post(
  "/:id/assign",
  roleMiddleware("city_admin", "department_head"),
  assignGrievance
);

// POST /api/grievances/:id/delay-reason — Department Heads (or Admin) submit explanation for 15d/30d escalation
router.post(
  "/:id/delay-reason",
  roleMiddleware("city_admin", "department_head"),
  submitDelayReason
);

// PATCH /api/grievances/:id — Controller verifies that the user is the assigned Officer or City Admin
router.patch("/:id", updateGrievance);

module.exports = router;
