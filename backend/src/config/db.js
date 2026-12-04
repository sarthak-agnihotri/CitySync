/**
 * db.js — MongoDB Connection Configuration
 * Establishes the Mongoose connection to MongoDB Atlas using MONGO_URI.
 */

const mongoose = require("mongoose");

/**
 * Connects to MongoDB Atlas and exits the process if the connection fails,
 * preventing the API server from running without a database.
 */
const connectDB = async () => {
  try {
    // Connect using the connection string in .env and target the "test" database
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "test"
    });

    console.log("MongoDB Atlas connected successfully (Database: test)");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    // Exit with failure code 1 so process managers / cloud hosts know startup failed
    process.exit(1);
  }
};

module.exports = connectDB;
