import React from "react";

export default function WeatherCard({ data }) {
  if (!data) return null;

  const {
    name,
    sys: { country } = {},
    weather = [],
    main = {},
    wind = {},
  } = data;

  const w = weather[0] || {};
  const temp = Math.round(main.temp);

  return (
    <div className="bg-gray-900/70 backdrop-blur-md border border-gray-700 rounded-2xl p-6 shadow-lg hover:shadow-xl transition">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">
            {name} <span className="text-gray-400 text-sm">({country})</span>
          </h2>
          <p className="text-gray-300 mt-1 capitalize">
            {w.main} — {w.description}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-5xl font-extrabold text-blue-400">
              {temp}°C
            </div>
            <div className="text-sm text-gray-400">
              Feels like {Math.round(main.feels_like)}°C
            </div>
          </div>
          <div className="w-20 h-20 flex items-center justify-center">
            {w.icon && (
              <img
                alt={w.description}
                src={`https://openweathermap.org/img/wn/${w.icon}@2x.png`}
                className="w-full h-full"
              />
            )}
          </div>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-4 text-sm">
        <div className="bg-gray-800/70 rounded-xl p-3 text-center">
          <div className="text-xs text-gray-400">Humidity</div>
          <div className="font-semibold text-white">{main.humidity}%</div>
        </div>
        <div className="bg-gray-800/70 rounded-xl p-3 text-center">
          <div className="text-xs text-gray-400">Wind</div>
          <div className="font-semibold text-white">{wind.speed} m/s</div>
        </div>
        <div className="bg-gray-800/70 rounded-xl p-3 text-center">
          <div className="text-xs text-gray-400">Pressure</div>
          <div className="font-semibold text-white">{main.pressure} hPa</div>
        </div>
      </div>
    </div>
  );
}
