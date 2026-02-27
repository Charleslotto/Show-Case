import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getQuote,
  getHistory,
  getInfo,
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
} from "../api/stocks";
import PriceChart from "../components/PriceChart";
import StatsPanel from "../components/StatsPanel";

function formatLargeNumber(num) {
  if (!num) return "—";
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toLocaleString()}`;
}

export default function TickerDetail() {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const sym = symbol.toUpperCase();

  const [quote, setQuote] = useState(null);
  const [info, setInfo] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [chartLoading, setChartLoading] = useState(true);
  const [activePeriod, setActivePeriod] = useState("1mo");
  const [inWatchlist, setInWatchlist] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch quote + info + watchlist status on mount
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [q, inf, wl] = await Promise.all([
          getQuote(sym),
          getInfo(sym),
          getWatchlist(),
        ]);
        setQuote(q);
        setInfo(inf);
        setInWatchlist(wl.symbols.includes(sym));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [sym]);

  // Fetch chart data when period changes
  const loadChart = useCallback(
    async (period, interval) => {
      setChartLoading(true);
      try {
        const hist = await getHistory(sym, period, interval);
        setChartData(hist.data || []);
      } catch {
        setChartData([]);
      } finally {
        setChartLoading(false);
      }
    },
    [sym]
  );

  useEffect(() => {
    loadChart("1mo", "1d");
  }, [loadChart]);

  const handlePeriodChange = (period, interval) => {
    setActivePeriod(period);
    loadChart(period, interval);
  };

  const toggleWatchlist = async () => {
    try {
      if (inWatchlist) {
        await removeFromWatchlist(sym);
        setInWatchlist(false);
      } else {
        await addToWatchlist(sym);
        setInWatchlist(true);
      }
    } catch {
      /* ignore */
    }
  };

  if (loading) return <div className="loader">Loading {sym}…</div>;
  if (error) {
    return (
      <div className="ticker-error">
        <h2>Could not load {sym}</h2>
        <p>{error}</p>
        <button className="btn" onClick={() => navigate("/")}>
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  const positive = (quote?.change ?? 0) >= 0;
  const color = positive ? "var(--green)" : "var(--red)";

  const stats = [
    { label: "Market Cap", value: formatLargeNumber(info?.marketCap) },
    {
      label: "P/E Ratio",
      value: info?.trailingPE ? info.trailingPE.toFixed(2) : "—",
    },
    {
      label: "Forward P/E",
      value: info?.forwardPE ? info.forwardPE.toFixed(2) : "—",
    },
    { label: "EPS", value: info?.eps ? `$${info.eps.toFixed(2)}` : "—" },
    {
      label: "52-Week High",
      value: info?.fiftyTwoWeekHigh
        ? `$${info.fiftyTwoWeekHigh.toFixed(2)}`
        : "—",
    },
    {
      label: "52-Week Low",
      value: info?.fiftyTwoWeekLow
        ? `$${info.fiftyTwoWeekLow.toFixed(2)}`
        : "—",
    },
    {
      label: "Avg Volume",
      value: info?.avgVolume ? Number(info.avgVolume).toLocaleString() : "—",
    },
    {
      label: "Dividend Yield",
      value: info?.dividendYield
        ? `${(info.dividendYield * 100).toFixed(2)}%`
        : "—",
    },
    { label: "Beta", value: info?.beta ? info.beta.toFixed(2) : "—" },
  ];

  return (
    <div className="ticker-detail">
      {/* Back nav */}
      <button
        className="btn btn-sm"
        onClick={() => navigate("/")}
        style={{ marginBottom: 16 }}
      >
        ← Dashboard
      </button>

      {/* Header */}
      <div className="ticker-header">
        <div className="ticker-header-left">
          <h1 className="ticker-name">
            {info?.shortName || sym}
            <span className="ticker-symbol">{sym}</span>
          </h1>
          {info?.sector && info.sector !== "N/A" && (
            <div className="ticker-tags">
              <span className="ticker-tag">{info.sector}</span>
              {info.industry && info.industry !== "N/A" && (
                <span className="ticker-tag">{info.industry}</span>
              )}
            </div>
          )}
        </div>
        <div className="ticker-header-right">
          <div className="ticker-price">
            ${quote?.price?.toFixed(2)}
          </div>
          <div className="ticker-change" style={{ color }}>
            {positive ? "▲" : "▼"} {Math.abs(quote?.change)?.toFixed(2)} (
            {positive ? "+" : ""}
            {quote?.changePercent?.toFixed(2)}%)
          </div>
          <button
            className={`btn btn-sm ${inWatchlist ? "btn-danger" : "btn-primary"}`}
            onClick={toggleWatchlist}
            style={{ marginTop: 8 }}
          >
            {inWatchlist ? "✕ Remove from Watchlist" : "⭐ Add to Watchlist"}
          </button>
        </div>
      </div>

      {/* Chart */}
      <section style={{ marginBottom: 28 }}>
        <PriceChart
          data={chartData}
          loading={chartLoading}
          onPeriodChange={handlePeriodChange}
          activePeriod={activePeriod}
          positive={positive}
        />
      </section>

      {/* Stats */}
      <section style={{ marginBottom: 28 }}>
        <h2 className="section-title">Key Statistics</h2>
        <StatsPanel stats={stats} />
      </section>

      {/* Company description */}
      {info?.description && (
        <section className="ticker-description">
          <h2 className="section-title">About {info.shortName || sym}</h2>
          <p>{info.description}</p>
          {info.website && (
            <a
              href={info.website}
              target="_blank"
              rel="noopener noreferrer"
              style={{ marginTop: 8, display: "inline-block" }}
            >
              {info.website}
            </a>
          )}
        </section>
      )}

      <style>{`
        .ticker-detail {
          max-width: 960px;
        }
        .ticker-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 24px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }
        .ticker-name {
          font-size: 1.6rem;
          font-weight: 800;
        }
        .ticker-symbol {
          margin-left: 10px;
          font-size: 0.95rem;
          color: var(--text-muted);
          font-weight: 400;
        }
        .ticker-tags {
          display: flex;
          gap: 8px;
          margin-top: 8px;
          flex-wrap: wrap;
        }
        .ticker-tag {
          background: var(--blue-bg);
          color: var(--blue);
          padding: 3px 10px;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        .ticker-header-right {
          text-align: right;
        }
        .ticker-price {
          font-size: 2rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        .ticker-change {
          font-size: 1rem;
          font-weight: 600;
        }
        .ticker-description {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 20px;
          margin-bottom: 28px;
        }
        .ticker-description p {
          color: var(--text-secondary);
          font-size: 0.9rem;
          line-height: 1.7;
        }
        .ticker-error {
          text-align: center;
          padding: 60px 20px;
          color: var(--text-secondary);
        }
        .ticker-error h2 {
          color: var(--red);
          margin-bottom: 8px;
        }
        .ticker-error .btn {
          margin-top: 20px;
        }
      `}</style>
    </div>
  );
}
