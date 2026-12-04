
/**
 * Role-Based Access Control (RBAC) Middleware
 * -------------------------------------------
 * Factory that returns an Express middleware restricting route access
 * to users whose `req.user.role` is in the `allowedRoles` list.
 * Must be mounted after `authMiddleware` so `req.user` is populated.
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
