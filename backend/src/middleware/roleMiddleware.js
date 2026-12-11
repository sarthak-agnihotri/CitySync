/**
 * @what Enforces Role-Based Access Control (RBAC) for city_admin, department_head, and officer roles.
 * @why  Prevents unauthorized roles from performing privileged actions such as user management or conflict resolution.
 * @how  Returns an Express middleware that checks if req.user.role is included in the allowedRoles list, returning 403 otherwise.
 */
const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    // Reject unauthenticated requests if authMiddleware was not run or failed
    if (!req.user) {
      return res.status(401).json({
        message: "Please log in first"
      });
    }

    // Reject authenticated users whose role lacks permission for this endpoint
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to perform this action"
      });
    }

    next();
  };
};

module.exports = roleMiddleware;
