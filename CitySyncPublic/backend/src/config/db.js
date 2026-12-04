/**
 * db.js
 * Database connection helper using Mongoose to connect to MongoDB.
 */

const mongoose = require("mongoose");

/**
 * Establishes a connection to MongoDB using MONGO_URI or a local fallback.
 * Exits the process with a failure code if the database cannot be reached.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/citysync");
    console.log(`[CitySyncPublic DB] Connected to MongoDB: ${conn.connection.host}`);
  } catch (err) {
    console.error("[CitySyncPublic DB] Connection error:", err.message);
    process.exit(1); // Stop the server if DB connection fails on startup
  }
};

module.exports = connectDB;

