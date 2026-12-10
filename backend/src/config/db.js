/**
 * @what Establishes the MongoDB connection for the Municipal Staff backend.
 * @why  Centralizes database connection and error handling so the server fails fast if MongoDB is unreachable.
 * @how  Loads MONGO_URI from .env (defaulting to local citysync DB) and connects via Mongoose.
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/citysync";
    await mongoose.connect(mongoUri);

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
