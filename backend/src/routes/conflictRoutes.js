/**
 * @what Express router for /api/conflicts endpoints.
 * @why  Exposes conflict listing, draft clash simulation, and conflict resolution.
 * @how  Applies authMiddleware to all routes and restricts PUT /:id/resolve to city_admin and department_head.
 */
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getConflicts,
  getConflictById,
  checkDraft,
  resolveConflict
} = require("../controllers/conflictController");

// All conflict routes require authentication
router.use(authMiddleware);

// Check / simulation endpoint (registered before /:id)
router.post("/check", checkDraft);

// Conflict endpoints
router.get("/", getConflicts);
router.get("/:id", getConflictById);
router.put(
  "/:id/resolve",
  roleMiddleware("city_admin", "department_head"),
  resolveConflict
);

module.exports = router;
