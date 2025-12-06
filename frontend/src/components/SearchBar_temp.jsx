import React from "react";

export default function SearchBar({ query, setQuery, onSearch }) {
  function handleKeyPress(e) {
    if (e.key === "Enter") {
      onSearch();
    }
  }

  return (
    <div className="flex items-center gap-2 bg-gray-800 rounded-xl px-3 py-2 w-full max-w-md">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyPress}
        placeholder="Search city..."
        className="flex-grow bg-transparent outline-none text-white placeholder-gray-400"
      />
      <button
        onClick={onSearch}
        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg"
      >
        Search
      </button>
    </div>
  );
}
