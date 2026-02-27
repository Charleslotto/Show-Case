import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchTicker } from "../api/stocks";

/**
 * Standalone search bar component (used on Dashboard hero).
 */
export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (value) => {
    setQuery(value);
    if (value.trim().length < 1) {
      setResults([]);
      setOpen(false);
      return;
    }
    setSearching(true);
    try {
      const data = await searchTicker(value.trim());
      setResults(data.results || []);
      setOpen(data.results?.length > 0);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleSelect = (symbol) => {
    setQuery("");
    setResults([]);
    setOpen(false);
    navigate(`/ticker/${symbol}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && query.trim()) {
      handleSelect(query.trim().toUpperCase());
    }
  };

  return (
    <div className="search-bar-wrapper">
      <input
        type="text"
        className="search-bar-input"
        placeholder="Search any stock ticker…"
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
        onFocus={() => results.length > 0 && setOpen(true)}
      />
      {searching && <span className="search-bar-spinner">⏳</span>}
      {open && (
        <div className="search-bar-dropdown">
          {results.map((r) => (
            <div
              key={r.symbol}
              className="search-bar-item"
              onMouseDown={() => handleSelect(r.symbol)}
            >
              <strong>{r.symbol}</strong>
              <span>{r.shortName}</span>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .search-bar-wrapper {
          position: relative;
          max-width: 480px;
          width: 100%;
        }
        .search-bar-input {
          width: 100%;
          padding: 12px 18px;
          border-radius: var(--radius);
          border: 1px solid var(--border);
          background: var(--bg-card);
          color: var(--text-primary);
          font-size: 1rem;
          outline: none;
          transition: border var(--transition);
        }
        .search-bar-input:focus {
          border-color: var(--blue);
        }
        .search-bar-spinner {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 0.9rem;
        }
        .search-bar-dropdown {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          margin-top: 4px;
          z-index: 999;
        }
        .search-bar-item {
          padding: 10px 18px;
          display: flex;
          gap: 12px;
          align-items: center;
          cursor: pointer;
          transition: background var(--transition);
        }
        .search-bar-item:hover {
          background: var(--bg-card-hover);
        }
        .search-bar-item strong {
          color: var(--blue);
          min-width: 60px;
        }
        .search-bar-item span {
          color: var(--text-secondary);
          font-size: 0.85rem;
        }
      `}</style>
    </div>
  );
}
