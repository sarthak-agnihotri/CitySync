/**
 * @what Express router for /api/audit endpoints.
 * @why  Restricts audit trail inspection strictly to City Administrators.
 * @how  Applies authMiddleware and roleMiddleware('city_admin') before getAuditLogs.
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
