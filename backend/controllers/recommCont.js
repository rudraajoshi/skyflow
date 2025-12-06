// Basic AI Stub - Later we can connect to an ML model
exports.getRecommendations = async (req, res) => {
  try {
    const { city, temperature } = req.body;

    // Example: Rule-based "AI"
    let recommendation = "Carry an umbrella!";
    if (temperature > 30) recommendation = "Stay hydrated, it's hot!";
    if (temperature < 10) recommendation = "Wear warm clothes!";

    res.json({ city, recommendation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
