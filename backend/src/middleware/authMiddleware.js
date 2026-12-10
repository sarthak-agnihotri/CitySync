/**
 * @what Verifies JWT Bearer tokens on protected staff API routes and attaches req.user.
 * @why  Ensures only authenticated municipal staff can access internal coordination endpoints.
 * @how  Extracts the Authorization header token, verifies it with JWT_SECRET, fetches the User and Department, and calls next().
 */
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  try {
    // Expect standard "Authorization: Bearer <token>" header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication token is required"
      });
    }

    // Extract the raw JWT string after "Bearer "
    const token = authHeader.split(" ")[1];

    // Verify signature and expiration using the server's JWT secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch fresh user details and department name (excludes password)
    const user = await User.findById(decoded.userId)
      .select("_id name email role department")
      .populate("department", "name");

    if (!user) {
      return res.status(401).json({
        message: "User no longer exists"
      });
    }

    // Attach normalized user context to req.user for controllers & RBAC
    req.user = {
      id: user._id.toString(),
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department?._id?.toString() || null,
      departmentName: user.department?.name || null
    };

    next();
  } catch (error) {
    // Distinguish token validation/expiry errors (401) from unexpected server errors (500)
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        message: "Invalid or expired token"
      });
    }

    console.error("Authentication error:", error.message);

    return res.status(500).json({
      message: "Authentication failed"
    });
  }
};

module.exports = authMiddleware;
