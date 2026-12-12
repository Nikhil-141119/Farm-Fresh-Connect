const mongoose = require('mongoose');

async function connectDB() {
    try {
        if (!process.env.MONGODB_URI) {
            console.error("⚠️ MONGODB_URI is not defined in your environment variables (.env)!");
            return;
        }

        console.log("Connecting to MongoDB database...");
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("✅ MongoDB connected successfully!");
    } catch (err) {
        console.error("❌ MongoDB connection error:", err.message);
        console.error("👉 Please verify your MONGODB_URI in backend/.env (ensure the cluster name and credentials in Atlas are active and your IP is whitelisted).");
    }
}

module.exports = connectDB;