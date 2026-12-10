/**
 * @what Connects the Citizen Portal backend to MongoDB.
 * @why  Keeps database initialization isolated and consistent with the shared CitySync database.
 * @how  Loads MONGO_URI from .env and connects via Mongoose, exiting on connection failure.
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/Citysync";
    const conn = await mongoose.connect(mongoUri);
    console.log(`[CitySyncPublic DB] Connected to MongoDB: ${conn.connection.host}`);
  } catch (err) {
    console.error("[CitySyncPublic DB] Connection error:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;

