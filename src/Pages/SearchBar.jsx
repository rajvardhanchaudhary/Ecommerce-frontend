import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/SearchBar.css";

const SearchBar = ({ mobile = false }) => {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const fetchProducts = async () => {
      try {
        const url = `https://localhost:7150/api/Product?searchQuery=${encodeURIComponent(query)}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const result = await res.json();

        let data = [];
        if (Array.isArray(result)) {
          data = result;
        } else if (result && Array.isArray(result.data)) {
          data = result.data;
        }

        setSuggestions(data);
        setShowSuggestions(data.length > 0);
      } catch (error) {
        console.error("Fetch error:", error);
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };

    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (item) => {
    setQuery(item.title || item.Title || "");
    setShowSuggestions(false);
    // ✅ Fix route: use /product (singular) unless your backend uses /products
    navigate(`/product/${item.id || item.Id}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && query.trim()) {
      setShowSuggestions(false);
      // Optional: navigate to search results page
      // navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <div
      className={`searchbar-wrapper ${mobile ? "mobile" : "desktop"}`}
      ref={wrapperRef}
    >
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Search products..."
        className="searchbar-input"
        aria-label="Search products"
      />
      {showSuggestions && (
        <ul className="searchbar-suggestions" role="listbox">
          {suggestions.length > 0 ? (
            suggestions.map((item) => (
              <li
                key={item.id || item.Id || Math.random()}
                className="searchbar-suggestion"
                onClick={() => handleSelect(item)}
                role="option"
                aria-selected="false"
              >
                <img
                  src={item.imageUrl || item.ImageUrl || "https://via.placeholder.com/40"}
                  alt={item.title || item.Title || "Product"}
                  className="suggestion-img"
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/40";
                  }}
                />
                <span className="suggestion-text">
                  {item.title || item.Title || "Untitled Product"}
                </span>
              </li>
            ))
          ) : (
            <li className="searchbar-noresults">
              No results for "{query}"
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

export default SearchBar;