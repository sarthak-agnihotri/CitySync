/**
 * server.js
 * Entry point for the CitySyncPublic Citizen Grievance Portal backend.
 * Loads environment variables, connects to MongoDB, and starts the HTTP server.
 */

require("dotenv").config(); // Load .env configuration into process.env
const app = require("./src/app");
const connectDB = require("./src/config/db");

// Use configured PORT from environment or default to 5001
const PORT = process.env.PORT || 5001;

/**
 * Connects to the database first, then starts listening for incoming HTTP requests.
 */
const startServer = async () => {
  await connectDB();
  // Bind to 0.0.0.0 so the server is reachable on localhost and local network interfaces
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[CitySyncPublic] Citizen Grievance Backend running on http://127.0.0.1:${PORT}`);
  });
};

startServer();

