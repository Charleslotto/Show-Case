import { useState, useEffect } from "react";
import { getWatchlist, getQuote, getHistory, removeFromWatchlist } from "../api/stocks";
import StockCard from "./StockCard";

/**
 * Watchlist panel — shows all watchlisted tickers with live data.
 * Allows removing from watchlist.
 */
export default function WatchlistPanel({ refreshKey = 0 }) {
  const [symbols, setSymbols] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWatchlist();
  }, [refreshKey]);

  const loadWatchlist = async () => {
    setLoading(true);
    try {
      const { symbols: syms } = await getWatchlist();
      setSymbols(syms);

      const results = await Promise.all(
        syms.map(async (sym) => {
          try {
            const [quote, hist] = await Promise.all([
              getQuote(sym),
              getHistory(sym, "5d", "1d"),
            ]);
            return { ...quote, sparklineData: hist.data || [] };
          } catch {
            return null;
          }
        })
      );
      setStocks(results.filter(Boolean));
    } catch {
      setStocks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (e, symbol) => {
    e.stopPropagation();
    try {
      await removeFromWatchlist(symbol);
      setStocks((prev) => prev.filter((s) => s.symbol !== symbol));
      setSymbols((prev) => prev.filter((s) => s !== symbol));
    } catch {
      /* ignore */
    }
  };

  if (loading) return <div className="loader">Loading watchlist…</div>;
  if (stocks.length === 0) {
    return (
      <div className="watchlist-empty">
        <p>Your watchlist is empty.</p>
        <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
          Search for a ticker and add it to your watchlist.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="card-grid">
        {stocks.map((stock) => (
          <div key={stock.symbol} style={{ position: "relative" }}>
            <StockCard {...stock} />
            <button
              className="watchlist-remove-btn"
              onClick={(e) => handleRemove(e, stock.symbol)}
              title="Remove from watchlist"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <style>{`
        .watchlist-empty {
          text-align: center;
          padding: 40px;
          color: var(--text-secondary);
        }
        .watchlist-remove-btn {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: none;
          background: var(--red-bg);
          color: var(--red);
          font-size: 0.7rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity var(--transition);
          z-index: 10;
        }
        .stock-card:hover + .watchlist-remove-btn,
        div:hover > .watchlist-remove-btn {
          opacity: 1;
        }
        .watchlist-remove-btn:hover {
          background: var(--red);
          color: #fff;
        }
      `}</style>
    </div>
  );
}
