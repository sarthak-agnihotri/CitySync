/**
 * @what Express router for /api/departments endpoints.
 * @why  Lets all staff view departments while restricting creation/edits to City Admins.
 * @how  Applies authMiddleware globally and roleMiddleware('city_admin') on POST/PUT/PATCH.
 */
const express = require("express");
const router = express.Router();

const {
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deactivateDepartment
} = require("../controllers/departmentController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Every department route requires authentication
router.use(authMiddleware);

// Read endpoints: any authenticated user can view active departments
router.get("/", getDepartments);
router.get("/:id", getDepartmentById);

// Write endpoints: restricted to city_admin role
router.post(
  "/",
  roleMiddleware("city_admin"),
  createDepartment
);

router.put(
  "/:id",
  roleMiddleware("city_admin"),
  updateDepartment
);

// Soft-deactivate a department without deleting historical records
router.patch(
  "/:id/deactivate",
  roleMiddleware("city_admin"),
  deactivateDepartment
);

module.exports = router;
