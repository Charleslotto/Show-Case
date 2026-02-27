import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchTicker } from "../api/stocks";

export default function Navbar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (value) => {
    setQuery(value);
    if (value.trim().length < 1) {
      setResults([]);
      setOpen(false);
      return;
    }
    try {
      const data = await searchTicker(value.trim());
      setResults(data.results || []);
      setOpen(data.results?.length > 0);
    } catch {
      setResults([]);
      setOpen(false);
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
    <nav className="navbar">
      <div className="navbar-brand" onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
        <span className="navbar-logo">📈</span>
        <span className="navbar-title">StockDash</span>
      </div>

      <div className="navbar-search">
        <input
          type="text"
          placeholder="Search ticker (e.g. AAPL)…"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          onFocus={() => results.length > 0 && setOpen(true)}
        />
        {open && (
          <div className="search-dropdown">
            {results.map((r) => (
              <div
                key={r.symbol}
                className="search-item"
                onMouseDown={() => handleSelect(r.symbol)}
              >
                <strong>{r.symbol}</strong>
                <span>{r.shortName}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .navbar {
          position: fixed;
          top: 0;
          left: var(--sidebar-width);
          right: 0;
          height: var(--navbar-height);
          background: var(--bg-secondary);
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          padding: 0 24px;
          gap: 24px;
          z-index: 100;
        }
        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .navbar-logo { font-size: 1.5rem; }
        .navbar-title {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .navbar-search {
          position: relative;
          flex: 1;
          max-width: 420px;
        }
        .navbar-search input {
          width: 100%;
          padding: 8px 14px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border);
          background: var(--bg-input);
          color: var(--text-primary);
          font-size: 0.9rem;
          outline: none;
          transition: border var(--transition);
        }
        .navbar-search input:focus {
          border-color: var(--blue);
        }
        .search-dropdown {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          margin-top: 4px;
          max-height: 200px;
          overflow-y: auto;
          z-index: 999;
        }
        .search-item {
          padding: 10px 14px;
          display: flex;
          gap: 12px;
          align-items: center;
          cursor: pointer;
          transition: background var(--transition);
        }
        .search-item:hover {
          background: var(--bg-card-hover);
        }
        .search-item strong {
          color: var(--blue);
          min-width: 60px;
        }
        .search-item span {
          color: var(--text-secondary);
          font-size: 0.85rem;
        }
      `}</style>
    </nav>
  );
}
