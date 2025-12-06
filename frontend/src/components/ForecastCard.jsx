import React from "react";

export default function ForecastCard({ day }) {
  if (!day) return null;

  return (
    <div className="bg-[#1c1c1e] rounded-2xl p-4 text-center min-w-[140px] shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105">
      {/* Day Label */}
      <div className="text-sm font-medium text-gray-300">{day.label}</div>

      {/* Weather Icon */}
      <div className="py-3">
        <img
          src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`}
          alt={day.desc}
          className="w-16 h-16 mx-auto drop-shadow-md"
        />
      </div>

      {/* Temp Range */}
      <div className="text-lg font-semibold text-white">
        {Math.round(day.temp_min)}° / {Math.round(day.temp_max)}°
      </div>

      {/* Weather Description */}
      <div className="text-xs text-gray-400 mt-1 capitalize">{day.desc}</div>
    </div>
  );
}

