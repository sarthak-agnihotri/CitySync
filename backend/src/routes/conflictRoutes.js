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

// All conflict routes require a valid JWT
router.use(authMiddleware);

// POST /api/conflicts/check — dry-run conflict simulation (registered before /:id)
router.post("/check", checkDraft);

// GET /api/conflicts — list conflicts (filtered by role/status/severity)
router.get("/", getConflicts);

// GET /api/conflicts/:id — fetch full details of a single conflict
router.get("/:id", getConflictById);

// PUT /api/conflicts/:id/resolve — mark conflict resolved/reviewed (admins & dept heads)
router.put(
  "/:id/resolve",
  roleMiddleware("city_admin", "department_head"),
  resolveConflict
);

module.exports = router;
