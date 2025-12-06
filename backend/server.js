const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config()
const cors = require("cors");

// Import Routes
const histRoutes = require("./routes/histRoutes");
const trendRoutes = require("./routes/trendRoutes");
const recommRoutes = require("./routes/recommRoutes");
const extrasRoutes = require("./routes/extras");



// ✅ Initialize app AFTER requiring modules
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// Routes
app.use("/api/history", histRoutes);
app.use("/api/trends", trendRoutes);
app.use("/api/recommendations", recommRoutes);
app.use("/api/extras", extrasRoutes); // ← this fixes the /extras route

// Default Route
app.get("/", (req, res) => {
  res.send("🌍 Weather Backend API is running...");
});

// Start Server
const PORT = process.env.PORT || 6000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
