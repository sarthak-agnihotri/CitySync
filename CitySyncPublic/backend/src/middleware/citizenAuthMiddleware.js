/**
 * @what JWT authentication middleware for citizen accounts (required and optional).
 * @why  Protects citizen-only actions (filing, rating, profile) while allowing optional identity on public routes.
 * @how  Verifies Bearer JWT tokens, loads CitizenUser without password, and attaches req.user (or null for optional auth).
 */
const jwt = require("jsonwebtoken");
const CitizenUser = require("../models/CitizenUser");

/**
 * Strict authentication middleware: verifies the Bearer JWT in Authorization header,
 * loads the citizen account (excluding password), and attaches it to req.user.
 */
const citizenAuthMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Reject requests without a properly formatted Bearer token
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization token missing or invalid" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "citysync_public_citizen_jwt_secret_key_2026");
    const user = await CitizenUser.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Citizen user account not found" });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired session token" });
  }
};

/**
 * Optional authentication middleware: attaches req.user if a valid Bearer token is present,
 * otherwise sets req.user = null and allows the request to continue.
 */
const optionalCitizenAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    req.user = null;
    return next();
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "citysync_public_citizen_jwt_secret_key_2026");
    req.user = await CitizenUser.findById(decoded.userId).select("-password");
  } catch {
    // Treat expired/invalid tokens as unauthenticated on optional routes
    req.user = null;
  }
  next();
};

module.exports = { citizenAuthMiddleware, optionalCitizenAuth };

