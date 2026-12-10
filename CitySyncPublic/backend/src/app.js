/**
 * @what Assembles the Citizen Portal Express app, CORS, static /uploads serving, and error handler.
 * @why  Provides the public HTTP API for citizen accounts, photo uploads, and grievance tracking.
 * @how  Configures CORS and JSON/urlencoded parsers, serves /uploads statically, mounts /api/citizen/* routes, and handles Multer errors.
 */
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const citizenAuthRoutes = require("./routes/citizenAuthRoutes");
const grievanceRoutes = require("./routes/grievanceRoutes");

const app = express();

// Build list of allowed frontend origins from environment or local Vite dev defaults
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
  : ["http://localhost:5174", "http://127.0.0.1:5174", "http://localhost:5173", "http://127.0.0.1:5173"];

// Enable Cross-Origin Resource Sharing for frontend clients and credentialed requests
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // Allow non-browser clients (e.g., curl, Postman)
      if (
        allowedOrigins.includes(origin) ||
        origin.endsWith(".vercel.app") ||
        process.env.NODE_ENV !== "production"
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

// Parse incoming JSON and URL-encoded request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded grievance photos statically
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Health Checks (used for uptime monitoring and quick backend verification)
app.get("/", (req, res) => {
  res.json({ status: "ok", service: "CitySync Citizen Grievance Portal API", port: 5001 });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "CitySyncPublic backend is live" });
});

// Citizen Portal API Routes
app.use("/api/citizen/auth", citizenAuthRoutes);
app.use("/api/citizen/grievances", grievanceRoutes);

// Central error handler for upload and API errors
app.use((err, req, res, next) => {
  console.error("API Error:", err.message);

  // Handle Multer-specific file upload errors (e.g., file > 5 MB)
  if (err instanceof require("multer").MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "Each image must be 5 MB or smaller."
      });
    }

    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  // Handle custom 400 validation errors (e.g., invalid image file type)
  if (err.statusCode === 400) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  // Fallback for unhandled server errors
  return res.status(500).json({
    success: false,
    message: "Something went wrong on the server."
  });
});

module.exports = app;

