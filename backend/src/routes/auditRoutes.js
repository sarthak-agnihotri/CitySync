
/**
 * Audit Log Routes (/api/audit)
 * -----------------------------
 * Exposes read-only access to system-wide audit trail logs.
 * Restricted strictly to city_admin users for compliance and oversight.
 */
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { getAuditLogs } = require("../controllers/auditController");

// GET /api/audit — fetch filtered/paginated audit logs (city admins only)
router.get(
  "/",
  authMiddleware,
  roleMiddleware("city_admin"),
  getAuditLogs
);

module.exports = router;
