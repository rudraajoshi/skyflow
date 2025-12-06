import React, { useEffect, useState } from "react";
import axios from "axios"; 
import SearchBar from "../components/SearchBar_temp";
import WeatherCard from "../components/WeatherCardd";
import ForecastCard from "../components/ForecastCard";
import SunCalc from "suncalc";
import ExtrasCard from "../components/extrasCard";

// SkyFlow Logo Component
const SkyFlowLogo = ({ size = 40 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width={size} height={size}>
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{stopColor:"#3b82f6", stopOpacity:1}} />
        <stop offset="50%" style={{stopColor:"#60a5fa", stopOpacity:1}} />
        <stop offset="100%" style={{stopColor:"#93c5fd", stopOpacity:1}} />
      </linearGradient>
      
      <linearGradient id="sunGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{stopColor:"#fbbf24", stopOpacity:1}} />
        <stop offset="100%" style={{stopColor:"#f59e0b", stopOpacity:1}} />
      </linearGradient>
      
      <linearGradient id="moonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{stopColor:"#e0e7ff", stopOpacity:1}} />
        <stop offset="100%" style={{stopColor:"#c7d2fe", stopOpacity:1}} />
      </linearGradient>
    </defs>
    
    <circle cx="100" cy="100" r="95" fill="url(#bgGrad)"/>
    
    <circle cx="130" cy="70" r="22" fill="url(#sunGrad)"/>
    <g stroke="url(#sunGrad)" strokeWidth="3" strokeLinecap="round">
      <line x1="130" y1="40" x2="130" y2="48"/>
      <line x1="156" y1="56" x2="150" y2="62"/>
      <line x1="160" y1="70" x2="152" y2="70"/>
      <line x1="156" y1="84" x2="150" y2="78"/>
      <line x1="130" y1="92" x2="130" y2="100"/>
      <line x1="104" y1="84" x2="110" y2="78"/>
      <line x1="100" y1="70" x2="108" y2="70"/>
      <line x1="104" y1="56" x2="110" y2="62"/>
    </g>
    
    <circle cx="70" cy="130" r="20" fill="url(#moonGrad)"/>
    <circle cx="76" cy="126" r="20" fill="url(#bgGrad)"/>
    
    <path d="M 50 100 Q 75 85, 100 100 T 150 100" 
          stroke="white" 
          strokeWidth="6" 
          fill="none" 
          strokeLinecap="round"
          opacity="0.9"/>
    
    <path d="M 50 115 Q 75 100, 100 115 T 150 115" 
          stroke="white" 
          strokeWidth="5" 
          fill="none" 
          strokeLinecap="round"
          opacity="0.7"/>
    
    <path d="M 60 130 Q 80 118, 100 130 T 140 130" 
          stroke="white" 
          strokeWidth="4" 
          fill="none" 
          strokeLinecap="round"
          opacity="0.5"/>
  </svg>
);

// API setup
const API_KEY = import.meta.env.VITE_OPENWEATHER_KEY;

const CURRENT_URL = (q) =>
  `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
    q
  )}&units=metric&appid=${API_KEY}`;
const FORECAST_URL = (q) =>
  `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
    q
  )}&units=metric&appid=${API_KEY}`;

// Group forecast list (3h buckets) into daily summary
function groupForecastToDays(list) {
  const days = {};
  list.forEach((item) => {
    const date = new Date(item.dt * 1000);
    const key = date.toISOString().slice(0, 10);
    if (!days[key]) days[key] = { temps: [], icons: [], date };
    days[key].temps.push(item.main.temp);
    days[key].icons.push(item.weather[0].icon);
  });
  return Object.keys(days)
    .slice(0, 5)
    .map((k, idx) => {
      const obj = days[k];
      return {
        label:
          idx === 0
            ? "Today"
            : new Date(obj.date).toLocaleDateString(undefined, {
                weekday: "short",
              }),
        temp_min: Math.min(...obj.temps),
        temp_max: Math.max(...obj.temps),
        icon: obj.icons[0],
        desc: "",
      };
    });
}

// Convert moon phase number to readable text
function moonPhaseName(phase) {
  if (phase === 0) return "New Moon";
  if (phase > 0 && phase < 0.25) return "Waxing Crescent";
  if (phase === 0.25) return "First Quarter";
  if (phase > 0.25 && phase < 0.5) return "Waxing Gibbous";
  if (phase === 0.5) return "Full Moon";
  if (phase > 0.5 && phase < 0.75) return "Waning Gibbous";
  if (phase === 0.75) return "Last Quarter";
  if (phase > 0.75 && phase < 1) return "Waning Crescent";
  return "New Moon";
}

// Format unix seconds to HH:MM in the city's local time using timezone offset (seconds)
function formatUnixToLocal(unixSeconds, timezoneOffsetSeconds) {
  if (!unixSeconds && unixSeconds !== 0) return "N/A";
  
  const date = new Date(unixSeconds * 1000);
  const utcHours = date.getUTCHours();
  const utcMinutes = date.getUTCMinutes();
  const offsetHours = timezoneOffsetSeconds / 3600;
  
  let localHours = utcHours + offsetHours;
  let localMinutes = utcMinutes;
  
  if (localHours >= 24) {
    localHours -= 24;
  } else if (localHours < 0) {
    localHours += 24;
  }
  
  const period = localHours >= 12 ? 'PM' : 'AM';
  const displayHours = localHours === 0 ? 12 : (localHours > 12 ? localHours - 12 : localHours);
  const displayMinutes = localMinutes.toString().padStart(2, '0');
  
  return `${displayHours}:${displayMinutes} ${period}`;
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [hourly, setHourly] = useState([]);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("wx_favs") || "[]");
    } catch {
      return [];
    }
  });
  const [history, setHistory] = useState([]);
  const [extras, setExtras] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isDay, setIsDay] = useState(true);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');

  // Fetch history from backend
  const fetchHistory = async () => {
    try {
      const res = await axios.get("http://localhost:6000/api/history");
      setHistory(res.data);
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  };

  // Add to history (frontend + backend)
  const addToHistory = async (cityName, temperature, condition, icon) => {
    try {
      const entry = {
        _id: Date.now(),
        city: cityName,
        temperature,
        condition,
        icon,
        date: new Date().toISOString(),
      };

      setHistory((prev) => {
        if (prev.some((h) => h.city.toLowerCase() === cityName.toLowerCase()))
          return prev;
        return [entry, ...prev];
      });

      await axios.post("http://localhost:6000/api/history", entry);
      fetchHistory();
    } catch (err) {
      console.error("Error saving to history:", err);
    }
  };

  // Remove single history entry
  const removeHistory = async (id) => {
    try {
      setHistory((prev) => prev.filter((h) => h._id !== id));
      await axios.delete(`http://localhost:6000/api/history/${id}`);
    } catch (err) {
      console.error("Error removing history:", err);
    }
  };

  useEffect(() => {
    fetchCity(city);
    fetchHistory();
  }, []);

  // MAIN fetch - current + forecast + extras with REAL-TIME data
  async function fetchCity(q) {
    if (!q) return;
    setLoading(true);
    setError("");
    try {
      const [curRes, forRes] = await Promise.all([
        fetch(CURRENT_URL(q)),
        fetch(FORECAST_URL(q)),
      ]);

      if (!curRes.ok) throw new Error("City not found");
      const curData = await curRes.json();
      setWeather(curData);

      addToHistory(
        curData.name,
        Math.round(curData.main.temp),
        curData.weather[0].main,
        curData.weather[0].icon
      );

      if (curData.sys && curData.dt) {
        const { sunrise, sunset } = curData.sys;
        const nowUtc = curData.dt;
        setIsDay(nowUtc >= sunrise && nowUtc < sunset);
      }

      if (forRes.ok) {
        const forData = await forRes.json();
        const grouped = groupForecastToDays(forData.list || []);
        setForecast(grouped);
        setHourly(forData.list || []);
      } else {
        setForecast([]);
        setHourly([]);
      }

      if (curData.coord) {
        try {
          const { lat, lon } = curData.coord;
          
          // Calculate real-time moon data using SunCalc
          const now = new Date();
          const moonTimes = SunCalc.getMoonTimes(now, lat, lon);
          const moonIllumination = SunCalc.getMoonIllumination(now);
          
          setExtras({
            sunrise: curData.sys.sunrise,
            sunset: curData.sys.sunset,
            moon_phase: moonIllumination.phase,
            moonrise: moonTimes.rise ? Math.floor(moonTimes.rise.getTime() / 1000) : null,
            moonset: moonTimes.set ? Math.floor(moonTimes.set.getTime() / 1000) : null,
          });

        } catch (err) {
          console.error("Error fetching extras:", err);
          
          // Fallback: Calculate real-time moon data
          const { lat, lon } = curData.coord;
          const now = new Date();
          const moonTimes = SunCalc.getMoonTimes(now, lat, lon);
          const moonIllumination = SunCalc.getMoonIllumination(now);
          
          setExtras({
            sunrise: curData.sys.sunrise,
            sunset: curData.sys.sunset,
            moon_phase: moonIllumination.phase,
            moonrise: moonTimes.rise ? Math.floor(moonTimes.rise.getTime() / 1000) : null,
            moonset: moonTimes.set ? Math.floor(moonTimes.set.getTime() / 1000) : null,
          });
        }
      } else {
        setExtras(null);
      }

      setCity(q);
      setQuery("");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to fetch");
    } finally {
      setLoading(false);
    }
  }

  function handleSearch() {
    if (!query.trim()) return;
    fetchCity(query.trim());
  }

  function addFavorite(cityName) {
    if (!cityName) return;
    const unique = Array.from(new Set([cityName, ...favorites]));
    setFavorites(unique);
    localStorage.setItem("wx_favs", JSON.stringify(unique));
  }

  function removeFavorite(cityName) {
    const next = favorites.filter((f) => f !== cityName);
    setFavorites(next);
    localStorage.setItem("wx_favs", JSON.stringify(next));
  }

  // Navigation handlers
  const handleNavigateToSun = () => {
    setCurrentPage('sun');
  };

  const handleNavigateToMoon = () => {
    setCurrentPage('moon');
  };

  const handleBackToHome = () => {
    setCurrentPage('home');
  };

  // Render different pages based on currentPage state
  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'sun':
        return <SunSchedulePage extras={extras} weather={weather} onBack={handleBackToHome} />;
      case 'moon':
        return <MoonSchedulePage extras={extras} weather={weather} onBack={handleBackToHome} />;
      default:
        return renderHomePage();
    }
  };

  const renderHomePage = () => (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar - Favorites & History */}
        <div className="lg:col-span-2">
          <div className="bg-gray-800/70 backdrop-blur-md rounded-2xl p-5 shadow-lg h-full flex flex-col gap-6">
            {/* Favorites */}
            <div>
              <h2 className="text-xl font-semibold mb-3 text-blue-400">Favorites</h2>
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                {favorites.length === 0 ? (
                  <div className="text-gray-400 text-sm p-3 text-center">No favorites yet</div>
                ) : (
                  favorites.map((cityName) => {
                    const favWeather = history.find(
                      (h) => h.city.toLowerCase() === cityName.toLowerCase()
                    );
                    return (
                      <div
                        key={cityName}
                        className="flex items-center justify-between bg-gray-700/60 hover:bg-gray-700/80 transition-colors rounded-xl p-3 cursor-pointer shadow-md"
                      >
                        <div
                          className="flex items-center gap-2 flex-1"
                          onClick={() => fetchCity(cityName)}
                        >
                          <img
                            src={`https://openweathermap.org/img/wn/${favWeather?.icon || "01d"}.png`}
                            alt={favWeather?.condition || ""}
                            className="w-7 h-7"
                          />
                          <div className="flex flex-col">
                            <span className="font-semibold text-white text-sm">{cityName}</span>
                            {favWeather && (
                              <span className="text-gray-300 text-xs">
                                {favWeather.temperature}°C
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFavorite(cityName);
                          }}
                          className="text-red-400 hover:text-red-500 text-sm font-bold ml-2"
                          title="Remove from favorites"
                        >
                          ✖
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* History */}
            <div>
              <h3 className="text-xl font-semibold text-yellow-400 mb-3">History</h3>
              <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
                {history.length === 0 ? (
                  <div className="text-gray-400 text-sm p-3 text-center">No history yet</div>
                ) : (
                  history.map((h) => (
                    <div
                      key={h._id}
                      className="flex items-center justify-between bg-gray-700/60 hover:bg-gray-700/80 transition-colors rounded-xl p-3 cursor-pointer shadow-md"
                    >
                      <div
                        className="flex items-center gap-2 flex-1"
                        onClick={() => fetchCity(h.city)}
                      >
                        <img
                          src={`https://openweathermap.org/img/wn/${h.icon || "01d"}.png`}
                          alt={h.condition}
                          className="w-7 h-7"
                        />
                        <div className="flex flex-col">
                          <span className="font-semibold text-white text-sm">{h.city}</span>
                          <span className="text-gray-300 text-xs capitalize">
                            {h.condition} • {h.temperature}°C
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {h.date && (
                          <span className="text-gray-400 text-xs">
                            {new Date(h.date).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeHistory(h._id);
                          }}
                          className="text-red-400 hover:text-red-500 text-sm font-bold"
                          title="Remove from history"
                        >
                          ✖
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Weather Section */}
        <div className="lg:col-span-7 space-y-6">
          {error && (
            <div className="bg-red-500/20 border border-red-400 rounded-lg p-3 text-red-300">
              {error}
            </div>
          )}
          {loading && <div className="text-gray-400 animate-pulse">Loading...</div>}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Current Weather */}
            <div className="bg-gray-800/70 backdrop-blur-md rounded-2xl shadow-lg p-6 space-y-4">
              <WeatherCard data={weather} />

              {/* Add to favorites button */}
              {weather && (
                <button
                  onClick={() => addFavorite(weather.name)}
                  className="w-full px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2 shadow-md"
                >
                  ⭐ Add to Favorites
                </button>
              )}
            </div>

            {/* Weekly Forecast */}
            <div className="bg-gray-800/70 backdrop-blur-md rounded-2xl shadow-lg p-6">
              <h4 className="text-yellow-400 font-semibold mb-4 text-lg">5-Day Forecast</h4>
              <div className="flex flex-col divide-y divide-gray-700">
                {forecast.length ? (
                  forecast.map((d, idx) => (
                    <div key={idx} className="flex items-center justify-between py-3 first:pt-0">
                      <div className="flex items-center gap-3">
                        <img
                          src={`https://openweathermap.org/img/wn/${d.icon}.png`}
                          alt={d.desc}
                          className="w-8 h-8"
                        />
                        <span className="text-white font-medium">{d.label}</span>
                      </div>
                      <span className="font-semibold text-gray-100">
                        {Math.round(d.temp_max)}° / {Math.round(d.temp_min)}°
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-gray-400 py-2 text-center">No forecast data</div>
                )}
              </div>
            </div>
          </div>

          {/* Hourly Forecast & Extra Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-gray-800/70 backdrop-blur-md rounded-2xl p-5 shadow-lg lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-blue-400 font-semibold text-lg">Hourly Forecast</h4>
                <button
                  onClick={() => fetchCity(city)}
                  className="w-9 h-9 rounded-lg bg-gray-900/70 flex items-center justify-center hover:bg-gray-700 transition-colors"
                  title="Refresh Hourly Data"
                >
                  🔄
                </button>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {hourly.slice(0, 12).map((h, idx) => {
                  const date = new Date(h.dt * 1000);
                  const hour = date.toLocaleTimeString(undefined, {
                    hour: "2-digit",
                    minute: "2-digit",
                  });
                  const icon = h.weather?.[0]?.icon;
                  const desc = h.weather?.[0]?.description || "";
                  const temp = Math.round(h.main?.temp ?? 0);
                  return (
                    <div
                      key={idx}
                      className="min-w-[90px] bg-gray-900/60 rounded-2xl p-3 text-center shadow-md hover:bg-gray-900/80 transition-colors"
                    >
                      <div className="text-xs text-gray-400 mb-1">{hour}</div>
                      <div className="py-2">
                        {icon && (
                          <img
                            src={`https://openweathermap.org/img/wn/${icon}.png`}
                            alt={desc}
                            className="w-8 h-8 mx-auto"
                          />
                        )}
                      </div>
                      <div className="text-white font-semibold">{temp}°</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Extra small cards */}
            <div className="space-y-4">
              <div className="bg-gray-800/70 backdrop-blur-md rounded-2xl p-5 shadow-lg">
                <h4 className="text-green-400 font-semibold mb-2">UV Index</h4>
                <p className="text-white text-2xl font-bold">7</p>
                <p className="text-gray-400 text-sm">High</p>
              </div>
              <div className="bg-gray-800/70 backdrop-blur-md rounded-2xl p-5 shadow-lg">
                <h4 className="text-cyan-400 font-semibold mb-2">Wind</h4>
                <p className="text-white text-2xl font-bold">{weather?.wind?.speed ?? "--"}</p>
                <p className="text-gray-400 text-sm">km/h</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Sun & Moon Navigation */}
        <div className="lg:col-span-3">
          <div className="bg-gray-800/70 backdrop-blur-md rounded-2xl p-6 shadow-lg">
            <h2 className="text-2xl font-semibold text-purple-400 mb-5 flex items-center gap-2">
              🌞 Celestial Events
            </h2>
            
            {extras && weather ? (
              <div className="space-y-4">
                {/* Sun Card */}
                <div 
                  onClick={handleNavigateToSun}
                  className="bg-gradient-to-br from-orange-500/20 to-yellow-500/20 rounded-xl p-5 border border-orange-400/30 cursor-pointer hover:from-orange-500/30 hover:to-yellow-500/30 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold text-orange-300 flex items-center gap-2">
                      ☀️ Sun Times
                    </h3>
                    <div className="text-orange-300 text-xl">→</div>
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center bg-gray-900/30 rounded-lg p-3">
                      <span className="text-gray-300 flex items-center gap-2">
                        🌅 Sunrise
                      </span>
                      <span className="font-bold text-white text-base">
                        {formatUnixToLocal(extras.sunrise, weather.timezone)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center bg-gray-900/30 rounded-lg p-3">
                      <span className="text-gray-300 flex items-center gap-2">
                        🌇 Sunset
                      </span>
                      <span className="font-bold text-white text-base">
                        {formatUnixToLocal(extras.sunset, weather.timezone)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 text-xs text-orange-200 text-center">
                    Click to see detailed schedule
                  </div>
                </div>

                {/* Moon Card */}
                <div 
                  onClick={handleNavigateToMoon}
                  className="bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-xl p-5 border border-purple-400/30 cursor-pointer hover:from-purple-500/30 hover:to-blue-500/30 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold text-purple-300 flex items-center gap-2">
                      🌙 Moon Times
                    </h3>
                    <div className="text-purple-300 text-xl">→</div>
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center bg-gray-900/30 rounded-lg p-3">
                      <span className="text-gray-300">Phase</span>
                      <span className="font-bold text-white text-base">
                        {extras.moon_phase !== undefined ? moonPhaseName(extras.moon_phase) : "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center bg-gray-900/30 rounded-lg p-3">
                      <span className="text-gray-300 flex items-center gap-2">
                        🌜 Moonrise
                      </span>
                      <span className="font-bold text-white text-base">
                        {extras.moonrise ? formatUnixToLocal(extras.moonrise, weather.timezone) : "N/A"}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 text-xs text-purple-200 text-center">
                    Click to see detailed schedule
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-gray-400 text-center py-12">
                <div className="text-6xl mb-3">🔍</div>
                <p className="text-sm">Search for a city to see celestial info</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="relative min-h-screen overflow-hidden text-white">
      {/* Animated Background */}
      <div
        className={`absolute top-0 left-0 w-full h-full z-0 transition-colors duration-1000 ${
          isDay
            ? "bg-gradient-to-br from-blue-300 via-blue-400 to-blue-600"
            : "bg-gradient-to-br from-gray-950 via-gray-900 to-black"
        }`}
      >
        {isDay && (
          <>
            <div className="absolute w-40 h-20 bg-white/70 rounded-full animate-cloud float-cloud-1"></div>
            <div className="absolute w-32 h-16 bg-white/60 rounded-full animate-cloud float-cloud-2"></div>
            <div className="absolute w-48 h-24 bg-white/50 rounded-full animate-cloud float-cloud-3"></div>
          </>
        )}
        {!isDay && (
          <>
            {[...Array(40)].map((_, i) => (
              <div
                key={i}
                className="absolute bg-white rounded-full animate-twinkle"
                style={{
                  width: `${Math.random() * 2 + 1}px`,
                  height: `${Math.random() * 2 + 1}px`,
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  opacity: Math.random(),
                }}
              ></div>
            ))}
          </>
        )}
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto p-6 space-y-6">
        {/* Header with Logo and Brand */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3 bg-gray-900/80 backdrop-blur-md rounded-2xl p-4 shadow-lg">
            <SkyFlowLogo size={50} />
            <div>
              <h1 className="text-3xl font-bold text-white drop-shadow-lg">
                SkyFlow
              </h1>
              <p className="text-xs text-gray-300">Powered by OpenWeatherMap</p>
            </div>
          </div>
        </div>

        {/* Top Search Bar */}
        <div className="flex items-center justify-between gap-4 bg-gray-900/70 backdrop-blur-md rounded-2xl p-4 shadow-lg">
          <SearchBar query={query} setQuery={setQuery} onSearch={handleSearch} />
          <div className="flex items-center gap-4 relative">
            {/* Navigation breadcrumb */}
            {currentPage !== 'home' && (
              <button
                onClick={handleBackToHome}
                className="flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors"
                title="Back to Home"
              >
                ← Back to Home
              </button>
            )}

            {/* Full Page Refresh */}
            <button
              onClick={() => window.location.reload()}
              className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center hover:bg-gray-700 transition-colors"
              title="Refresh Page"
            >
              🔄
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu((prev) => !prev)}
                className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center relative hover:bg-gray-700 transition-colors"
                title="Notifications"
              >
                🔔
                {notifEnabled && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-lg border border-gray-700 z-20">
                  <button
                    onClick={() => {
                      setNotifEnabled(!notifEnabled);
                      setShowNotifMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-white hover:bg-gray-700 rounded-lg"
                  >
                    {notifEnabled ? "Turn Off Notifications" : "Turn On Notifications"}
                  </button>
                </div>
              )}
            </div>

            {/* Profile */}
            <img
              src="https://i.pravatar.cc/40"
              alt="profile"
              className="w-10 h-10 rounded-full border-2 border-gray-700"
            />
          </div>
        </div>

        {/* Render Current Page */}
        {renderCurrentPage()}
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes floatCloud {
          0% { transform: translateX(-200px); }
          100% { transform: translateX(100vw); }
        }
        .animate-cloud {
          animation: floatCloud linear infinite;
        }
        .float-cloud-1 { top: 10%; animation-duration: 50s; }
        .float-cloud-2 { top: 25%; animation-duration: 70s; }
        .float-cloud-3 { top: 40%; animation-duration: 90s; }

        @keyframes twinkle {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 1; }
        }
        .animate-twinkle {
          animation: twinkle infinite;
          animation-duration: ${Math.random() * 2 + 1}s;
        }
      `}</style>
    </div>
  );
}

// Sun Schedule Page Component
const SunSchedulePage = ({ extras, weather, onBack }) => (
  <div className="space-y-6">
    <div className="bg-gradient-to-br from-orange-500/20 to-yellow-500/20 rounded-2xl p-6 border border-orange-400/30">
      <h1 className="text-3xl font-bold text-orange-300 mb-6 flex items-center gap-3">
        ☀️ Sun Schedule for {weather?.name}
      </h1>
      
      {extras && weather ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Today's Sun Times */}
          <div className="bg-gray-800/50 rounded-xl p-5">
            <h2 className="text-xl font-semibold text-orange-200 mb-4">Today's Sun Times</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700/70 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🌄</span>
                  <span className="text-gray-300 font-medium">Sunrise</span>
                </div>
                <span className="text-2xl font-bold text-white">
                  {formatUnixToLocal(extras.sunrise, weather.timezone)}
                </span>
              </div>
              
              <div className="flex justify-between items-center p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700/70 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🌇</span>
                  <span className="text-gray-300 font-medium">Sunset</span>
                </div>
                <span className="text-2xl font-bold text-white">
                  {formatUnixToLocal(extras.sunset, weather.timezone)}
                </span>
              </div>

              <div className="flex justify-between items-center p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700/70 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">⏰</span>
                  <span className="text-gray-300 font-medium">Daylight Duration</span>
                </div>
                <span className="text-2xl font-bold text-white">
                  {Math.round((extras.sunset - extras.sunrise) / 3600)}h {Math.round(((extras.sunset - extras.sunrise) % 3600) / 60)}m
                </span>
              </div>
            </div>
          </div>

          {/* Sun Position Info */}
          <div className="bg-gray-800/50 rounded-xl p-5">
            <h2 className="text-xl font-semibold text-orange-200 mb-4">Sun Information</h2>
            <div className="space-y-3">
              <div className="p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700/70 transition-colors">
                <div className="text-gray-300 mb-2 text-sm">Current Status</div>
                <div className="text-2xl font-bold text-white">
                  {weather.dt >= extras.sunrise && weather.dt < extras.sunset ? "☀️ Day Time" : "🌙 Night Time"}
                </div>
              </div>
              
              <div className="p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700/70 transition-colors">
                <div className="text-gray-300 mb-2 text-sm">Solar Noon (approx.)</div>
                <div className="text-xl font-bold text-white">
                  {formatUnixToLocal(Math.round((extras.sunrise + extras.sunset) / 2), weather.timezone)}
                </div>
              </div>

              <div className="p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700/70 transition-colors">
                <div className="text-gray-300 mb-2 text-sm">Golden Hour</div>
                <div className="text-sm text-orange-200 space-y-1">
                  <div>🌅 Morning: {formatUnixToLocal(extras.sunrise - 3600, weather.timezone)} - {formatUnixToLocal(extras.sunrise, weather.timezone)}</div>
                  <div>🌆 Evening: {formatUnixToLocal(extras.sunset, weather.timezone)} - {formatUnixToLocal(extras.sunset + 3600, weather.timezone)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-16 text-gray-400">
          <div className="text-8xl mb-4">☀️</div>
          <p className="text-lg">No sun data available</p>
        </div>
      )}
    </div>
  </div>
);

// Moon Schedule Page Component
const MoonSchedulePage = ({ extras, weather, onBack }) => (
  <div className="space-y-6">
    <div className="bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-2xl p-6 border border-purple-400/30">
      <h1 className="text-3xl font-bold text-purple-300 mb-6 flex items-center gap-3">
        🌙 Moon Schedule for {weather?.name}
      </h1>
      
      {extras && weather ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Today's Moon Times */}
          <div className="bg-gray-800/50 rounded-xl p-5">
            <h2 className="text-xl font-semibold text-purple-200 mb-4">Today's Moon Times</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700/70 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🌙</span>
                  <span className="text-gray-300 font-medium">Moonrise</span>
                </div>
                <span className="text-2xl font-bold text-white">
                  {extras.moonrise ? formatUnixToLocal(extras.moonrise, weather.timezone) : "N/A"}
                </span>
              </div>
              
              <div className="flex justify-between items-center p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700/70 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🌘</span>
                  <span className="text-gray-300 font-medium">Moonset</span>
                </div>
                <span className="text-2xl font-bold text-white">
                  {extras.moonset ? formatUnixToLocal(extras.moonset, weather.timezone) : "N/A"}
                </span>
              </div>

              <div className="flex justify-between items-center p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700/70 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🌗</span>
                  <span className="text-gray-300 font-medium">Moon Phase</span>
                </div>
                <span className="text-xl font-bold text-white">
                  {moonPhaseName(extras.moon_phase)}
                </span>
              </div>
            </div>
          </div>

          {/* Moon Phase Calendar */}
          <div className="bg-gray-800/50 rounded-xl p-5">
            <h2 className="text-xl font-semibold text-purple-200 mb-4">Moon Phase Info</h2>
            <div className="text-center mb-6 p-6 bg-gray-700/30 rounded-xl">
              <div className="text-7xl mb-3">
                {extras.moon_phase === 0 ? "🌑" :
                 extras.moon_phase < 0.25 ? "🌒" :
                 extras.moon_phase === 0.25 ? "🌓" :
                 extras.moon_phase < 0.5 ? "🌔" :
                 extras.moon_phase === 0.5 ? "🌕" :
                 extras.moon_phase < 0.75 ? "🌖" :
                 extras.moon_phase === 0.75 ? "🌗" : "🌘"}
              </div>
              <div className="text-2xl text-white font-bold mb-1">
                {moonPhaseName(extras.moon_phase)}
              </div>
              <div className="text-sm text-gray-400">
                {Math.round(extras.moon_phase * 100)}% illuminated
              </div>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="p-3 bg-gray-700/50 rounded-lg flex justify-between hover:bg-gray-700/70 transition-colors">
                <span className="text-gray-300">Next New Moon:</span>
                <span className="text-white font-semibold">~{Math.round((1 - extras.moon_phase) * 29)} days</span>
              </div>
              <div className="p-3 bg-gray-700/50 rounded-lg flex justify-between hover:bg-gray-700/70 transition-colors">
                <span className="text-gray-300">Next Full Moon:</span>
                <span className="text-white font-semibold">~{Math.round(Math.abs(0.5 - (extras.moon_phase % 1)) * 29)} days</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-16 text-gray-400">
          <div className="text-8xl mb-4">🌙</div>
          <p className="text-lg">No moon data available</p>
        </div>
      )}
    </div>
  </div>
);