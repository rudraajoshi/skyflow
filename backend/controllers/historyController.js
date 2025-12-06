const History = require("../models/histModel"); // ✅ correct path

// Save a search to history
exports.addHistory = async (req, res) => {
  try {
    const { city, temperature, condition } = req.body;

    const newHistory = new History({ city, temperature, condition });
    await newHistory.save();

    res.status(201).json(newHistory);
  } catch (error) {
    console.error("Error saving history:", error);
    res.status(500).json({ error: "Error saving history" });
  }
};

// Get all history
exports.getHistory = async (req, res) => {
  try {
    const history = await History.find().sort({ searchedAt: -1 });
    res.json(history);
  } catch (error) {
    console.error("Error fetching history:", error);
    res.status(500).json({ error: "Error fetching history" });
  }
};
