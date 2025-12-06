import React from "react";
import { useNavigate } from "react-router-dom";

export default function FavoritesSidebar({ favorites = [], onSelect, onRemove }) {
  const navigate = useNavigate();

  return (
    <div className="bg-gray-900/90 backdrop-blur-xl rounded-2xl p-5 shadow-xl sticky top-6 h-[500px] flex flex-col justify-between border border-gray-700">
      <div>
        <h3 className="text-xl font-bold text-yellow-400 mb-5 tracking-wide">★ Favorites</h3>

        {favorites.length > 0 && (
          <ul className="space-y-3 mb-6 overflow-y-auto max-h-[350px] pr-2">
            {favorites.map((city) => (
              <li
                key={city}
                className="flex justify-between items-center bg-gray-800/70 hover:bg-gray-700/80 px-4 py-2 rounded-xl cursor-pointer transition-all shadow-sm"
              >
                <span
                  onClick={() => onSelect(city)}
                  className="text-white font-medium hover:text-blue-400 transition"
                >
                  {city}
                </span>
                <button
                  onClick={() => onRemove(city)}
                  className="text-red-400 hover:text-red-500 font-bold text-lg px-2"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Button */}
      <button
        onClick={() => navigate("/favorites")}
        className="w-full px-5 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-400 hover:to-indigo-500 transition shadow-md"
      >
        Explore Favorites
      </button>
    </div>
  );
}
