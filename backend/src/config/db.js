/**
 * @what Establishes the MongoDB connection for the Municipal Staff backend.
 * @why  Centralizes database connection and error handling so the server fails fast if MongoDB is unreachable.
 * @how  Loads MONGO_URI from .env (defaulting to local citysync DB) and connects via Mongoose.
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const mongoose = require("mongoose");

/**
 * Connects to MongoDB Atlas and exits the process if the connection fails,
 * preventing the API server from running without a database.
 */
const connectDB = async () => {
  try {
    // Connect using the connection string in .env and target the "test" database
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/citysync";

    await mongoose.connect(mongoUri, {
      dbName: "test"
    });

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);

    // Exit with failure code 1 so process managers / cloud hosts know startup failed
    process.exit(1);
  }
};

module.exports = connectDB;