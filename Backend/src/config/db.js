// src/config/db.js
const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/chatapp";
  try {
    await mongoose.connect(uri, {
      // mongoose v8 defaults are usually fine; keep options minimal
    });
    if (process.env.NODE_ENV !== "production") {
      console.log(`[${new Date().toISOString()}] Connected to MongoDB`);
    }
  } catch (err) {
    console.error("MongoDB connection error", err);
    process.exit(1);
  }
}

module.exports = { connectDB };
