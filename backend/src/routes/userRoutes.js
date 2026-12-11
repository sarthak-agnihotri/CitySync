/**
 * @what Express router for /api/users endpoints.
 * @why  Centralizes staff account creation and department assignment routes.
 * @how  Restricts user management to city_admin while allowing department_head to list their department's officers.
 */
const express = require("express");
const router = express.Router();

const {
  assignDepartment,
  getUsers,
  getDepartmentOfficers,
  createOfficer,
  createDepartmentHead,
  updateUser
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Every user route requires login
router.use(authMiddleware);

// GET /api/users — only City Admin can view all users
router.get("/", roleMiddleware("city_admin"), getUsers);

// GET /api/users/department/:departmentId/officers — City Admin and Department Heads can list department officers
router.get(
  "/department/:departmentId/officers",
  roleMiddleware("city_admin", "department_head"),
  getDepartmentOfficers
);

// POST /api/users/officers — only City Admin can create officer accounts
router.post(
  "/officers",
  roleMiddleware("city_admin"),
  createOfficer
);

// POST /api/users/department-head — only City Admin can create the central department head
router.post(
  "/department-head",
  roleMiddleware("city_admin"),
  createDepartmentHead
);

// PATCH /api/users/:userId/department — only City Admin can assign/reassign user departments
router.patch(
  "/:userId/department",
  roleMiddleware("city_admin"),
  assignDepartment
);

// PATCH /api/users/:userId — City Admin can update user details
router.patch(
  "/:userId",
  roleMiddleware("city_admin"),
  updateUser
);
module.exports = router;