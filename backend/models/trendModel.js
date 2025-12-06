const mongoose = require("mongoose");

const trendSchema = new mongoose.Schema({
  city: { type: String, required: true },
  avgTemp: Number,
  dominantCondition: String,
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Trend", trendSchema);
