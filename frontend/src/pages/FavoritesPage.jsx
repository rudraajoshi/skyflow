import React from "react";
import FavoritesSidebar from "../components/FavoritesSidebar";

export default function FavoritesPage() {
  const favorites = JSON.parse(localStorage.getItem("wx_favs") || "[]");

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-950 text-white p-6">
      <h1 className="text-2xl font-bold text-yellow-400 mb-6">⭐ Your Favorites</h1>

      {favorites.length === 0 ? (
        <p className="text-gray-400">No favorites saved yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((city, idx) => (
            <div
              key={idx}
              className="bg-gray-800/70 p-6 rounded-2xl shadow-lg hover:bg-gray-700/70 transition"
            >
              <h2 className="text-xl font-semibold text-white mb-2">{city}</h2>
              <p className="text-gray-400">Quick link to {city}’s weather</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
