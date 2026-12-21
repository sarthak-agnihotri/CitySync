/**
 * @what Assembles the Express application, CORS policy, JSON middleware, health endpoints, and all staff API routes.
 * @why  Separates Express app wiring from server startup so routes can also be tested independently with Supertest.
 * @how  Configures dynamic CORS, mounts /api/* routers, and exports the Express app instance.
 */
const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Create the Express application instance
const app = express();

// Core authentication, user, department, resource, notification, audit, and grievance routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const Department = require("./models/Department");
const Resource = require("./models/Resource");
const ResourceRequest = require("./models/ResourceRequest");
const departmentRoutes = require("./routes/departmentRoutes");
const resourceRoutes = require("./routes/resourceRoutes");
const requestRoutes = require("./routes/requestRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const auditRoutes = require("./routes/auditRoutes");
const grievanceRoutes = require("./routes/grievanceRoutes");

// Member 3 — Project Management & Scheduling
const projectRoutes = require("./routes/projectRoutes");
const conflictRoutes = require("./routes/conflictRoutes");
const milestoneRoutes = require("./routes/milestoneRoutes");
const taskRoutes = require("./routes/taskRoutes");

// Dynamic CORS configuration allowing local dev and production frontend (e.g. Vercel)
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
  : ["http://localhost:5173", "http://127.0.0.1:5173"];

// Enable Cross-Origin Resource Sharing with credentials and standard REST methods
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, Postman, health checks)
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        origin.endsWith(".vercel.app") ||
        process.env.NODE_ENV !== "production"
      ) {
        return callback(null, true);
      }
      return callback(null, true); // Fallback to allow seamless collaboration across preview URLs
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

// Parse incoming JSON request bodies into req.body
app.use(express.json());

// Root health & ping endpoints for Render health checks
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "CitySync API is live" });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "CitySync backend is running" });
});

// Public aggregate metrics for the Landing Page (no authentication or PII required)
app.get("/api/stats", async (req, res) => {
  try {
    const [departmentsCount, resources, requestsCount] = await Promise.all([
      Department.countDocuments({ isActive: true }),
      Resource.find({ isActive: true }).select("availableQuantity"),
      ResourceRequest.countDocuments()
    ]);

    const availableUnits = resources.reduce(
      (sum, item) => sum + (item.availableQuantity || 0),
      0
    );

    res.json({
      departmentsCount,
      resourcesCount: resources.length,
      availableUnits,
      requestsCount
    });
  } catch (error) {
    console.error("GET /api/stats error:", error.message);
    res.status(500).json({ message: "Failed to fetch platform statistics" });
  }
});

// Public & token-issuing authentication routes (login, register, etc.)
app.use("/api/auth", authRoutes);

// Protected route to verify the caller's JWT and return the authenticated user profile
app.get("/api/auth/me", authMiddleware, (req, res) => {
  res.json({
    message: "You are authenticated",
    user: req.user
  });
});

// Department directory & user management endpoints
app.use("/api/departments", departmentRoutes);
app.use("/api/users", userRoutes);

// Member 5 — Resource Sharing & Notifications
app.use("/api/resources", resourceRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/grievances", grievanceRoutes);

// Member 3 — Project Registry & Conflict Engine
app.use("/api/projects", projectRoutes);
app.use("/api/conflicts", conflictRoutes);
// Project Milestone & Progress Tracking
app.use("/api/milestones", milestoneRoutes);
// Task Assignment
app.use("/api/tasks", taskRoutes);

// Export app without calling app.listen() so tests can import it directly
module.exports = app;

