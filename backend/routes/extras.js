// routes/extras.js
const express = require("express");
const axios = require("axios");
const SunCalc = require("suncalc");

const router = express.Router();

// ✅ Use env keys
const OPENWEATHER_KEY = process.env.OPENWEATHER_KEY;
const WORLDTIDES_KEY = process.env.WORLDTIDES_KEY;

// Check env variables immediately
if (!OPENWEATHER_KEY) console.error("❌ OPENWEATHER_KEY is not set");
if (!WORLDTIDES_KEY) console.error("❌ WORLDTIDES_KEY is not set");

// Helper: Moon phase (0 = new moon, 0.5 = full moon)
function getMoonPhase(date = new Date()) {
  const lp = 2551443; // lunar period in seconds
  const now = date.getTime() / 1000;
  const new_moon = new Date("2000-01-06T18:14:00Z").getTime() / 1000;
  return ((now - new_moon) % lp) / lp;
}

// GET /api/extras/:lat/:lon
router.get("/:lat/:lon", async (req, res) => {
  const { lat, lon } = req.params;

  console.log("Extras request received:", lat, lon);

  if (!lat || !lon) {
    return res.status(400).json({ error: "Latitude and longitude are required" });
  }

  try {
    // 🌅 OpenWeather: sunrise/sunset
    if (!OPENWEATHER_KEY) throw new Error("OPENWEATHER_KEY not defined");
    const owRes = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_KEY}`
    );
    const { sunrise, sunset } = owRes.data.sys || {};

    if (!sunrise || !sunset) throw new Error("Invalid response from OpenWeather API");

    // 🌊 WorldTides: get extremes
    if (!WORLDTIDES_KEY) throw new Error("WORLDTIDES_KEY not defined");
    const wtRes = await axios.get(
      `https://www.worldtides.info/api/v3?extremes&lat=${lat}&lon=${lon}&key=${WORLDTIDES_KEY}`
    );
    const tides = (wtRes.data.extremes || []).map((t) => ({
      type: t.type,
      date: Math.floor(new Date(t.date).getTime() / 1000),
    }));

    // 🌙 Moonrise/moonset using SunCalc
    const now = new Date();
    const moonTimes = SunCalc.getMoonTimes(now, parseFloat(lat), parseFloat(lon));
    const moon_phase = getMoonPhase();

    res.json({
      sunrise: Math.floor(sunrise),
      sunset: Math.floor(sunset),
      moonrise: moonTimes.rise ? Math.floor(moonTimes.rise.getTime() / 1000) : null,
      moonset: moonTimes.set ? Math.floor(moonTimes.set.getTime() / 1000) : null,
      moon_phase,
      tides,
    });
  } catch (err) {
    console.error("Extras API error:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to fetch extras", details: err.message });
  }
});

module.exports = router;
