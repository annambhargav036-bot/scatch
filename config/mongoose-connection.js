const mongoose = require("mongoose");
const config = require("config");
const dbgr = require("debug")("development:mongoose-connection");

const uri = process.env.MONGO_URI || (config.has("MONGO_DB") && config.get("MONGO_DB"));

if (!uri) {
    console.error("Set MONGO_URI in your .env file (see .env.example)");
    process.exit(1);
}

mongoose
    .connect(uri)
    .then(() => dbgr("✅ MongoDB Connected"))
    .catch((err) => console.error("❌ MongoDB Connection Error:", err.message));

module.exports = mongoose.connection;
