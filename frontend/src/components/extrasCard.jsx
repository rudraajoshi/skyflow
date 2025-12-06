// src/components/ExtrasCard.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

const ExtrasCard = ({ lat, lon }) => {
  const [extras, setExtras] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchExtras = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:6000/api/extras/${lat}/${lon}`);
        setExtras(res.data);
      } catch (err) {
        setError("Failed to load extras data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchExtras();
  }, [lat, lon]);

  if (loading) return <div>Loading extras...</div>;
  if (error) return <div>{error}</div>;
  if (!extras) return null;

  const formatTime = (unix) => {
    if (!unix) return "N/A";
    const date = new Date(unix * 1000);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="extras-card p-4 bg-gray-800 text-white rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-2">Extras</h2>
      <div className="flex flex-col gap-1">
        <p>🌅 Sunrise: {formatTime(extras.sunrise)}</p>
        <p>🌇 Sunset: {formatTime(extras.sunset)}</p>
        <p>🌙 Moonrise: {formatTime(extras.moonrise)}</p>
        <p>🌙 Moonset: {formatTime(extras.moonset)}</p>
        <p>🌔 Moon Phase: {(extras.moon_phase * 100).toFixed(1)}%</p>
      </div>

      <h3 className="text-lg font-semibold mt-3">Tides:</h3>
      <ul className="list-disc list-inside">
        {extras.tides.map((tide, index) => (
          <li key={index}>
            {tide.type} at {formatTime(tide.date)}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ExtrasCard;
