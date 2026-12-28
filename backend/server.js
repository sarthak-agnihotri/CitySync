
/**
 * server.js — Application Entry Point
 * Loads environment variables, connects to MongoDB, and starts the Express HTTP server.
 */

// Load environment variables from the backend .env file
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = require("./src/app"); // Configured Express application with middleware and routes
const connectDB = require("./src/config/db"); // MongoDB connection helper
const { evaluateGrievanceEscalations } = require("./src/utils/grievanceEscalator");

// Use hosting-provided port (e.g., Render) or default to 5000 for local development
const PORT = process.env.PORT || 5000;

/**
 * Connects to the database first, then starts listening for incoming HTTP requests.
 */
const startServer = async () => {
  await connectDB();

  // Initial escalation sweep + periodic 15-minute scheduler for 15d unassigned / 30d incomplete complaints
  evaluateGrievanceEscalations().catch((err) =>
    console.error("Initial grievance escalation sweep error:", err.message)
  );
  const escalationInterval = setInterval(() => {
    evaluateGrievanceEscalations().catch((err) =>
      console.error("Scheduled grievance escalation sweep error:", err.message)
    );
  }, 15 * 60 * 1000);
  if (typeof escalationInterval.unref === "function") {
    escalationInterval.unref();
  }

  // Bind to 0.0.0.0 so the server is reachable both locally and in container/cloud environments
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CitySync server running on http://127.0.0.1:${PORT}`);
  });
};

// Boot the server
startServer();
