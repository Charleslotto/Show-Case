import { useState, useEffect } from "react";
import { getTrending, getHistory } from "../api/stocks";
import StockCard from "../components/StockCard";
import WatchlistPanel from "../components/WatchlistPanel";
import SearchBar from "../components/SearchBar";

export default function Dashboard() {
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrending();
  }, []);

  const loadTrending = async () => {
    setLoading(true);
    try {
      const { stocks } = await getTrending();

      // Fetch small sparkline for each stock
      const enriched = await Promise.all(
        stocks.map(async (stock) => {
          try {
            const hist = await getHistory(stock.symbol, "5d", "1d");
            return { ...stock, sparklineData: hist.data || [] };
          } catch {
            return { ...stock, sparklineData: [] };
          }
        })
      );
      setTrending(enriched);
    } catch {
      setTrending([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      {/* Hero section */}
      <div className="dashboard-hero">
        <h1 className="dashboard-hero-title">Stock Ticker Dashboard</h1>
        <p className="dashboard-hero-sub">
          Track real-time prices, view charts, and manage your watchlist.
        </p>
        <SearchBar />
      </div>

      {/* Market overview */}
      <section className="dashboard-section">
        <h2 className="section-title">📊 Market Overview</h2>
        {loading ? (
          <div className="loader">Loading market data…</div>
        ) : (
          <div className="card-grid">
            {trending.map((stock) => (
              <StockCard key={stock.symbol} {...stock} />
            ))}
          </div>
        )}
      </section>

      {/* Watchlist */}
      <section className="dashboard-section">
        <h2 className="section-title">⭐ Your Watchlist</h2>
        <WatchlistPanel />
      </section>

      <style>{`
        .dashboard-hero {
          margin-bottom: 36px;
          padding: 32px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
        }
        .dashboard-hero-title {
          font-size: 1.75rem;
          font-weight: 800;
          margin-bottom: 8px;
          color: var(--text-primary);
        }
        .dashboard-hero-sub {
          color: var(--text-secondary);
          margin-bottom: 20px;
          font-size: 0.95rem;
        }
        .dashboard-section {
          margin-bottom: 36px;
        }
      `}</style>
    </div>
  );
}
