const Trend = require("../models/trendModel");

// Update/Insert trend data
exports.updateTrend = async (req, res) => {
  try {
    const { city, avgTemp, dominantCondition } = req.body;

    const trend = await Trend.findOneAndUpdate(
      { city },
      { avgTemp, dominantCondition, updatedAt: Date.now() },
      { new: true, upsert: true }
    );

    res.json(trend);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get trends
exports.getTrends = async (req, res) => {
  try {
    const trends = await Trend.find();
    res.json(trends);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
