import { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const PERIODS = [
  { label: "1D", period: "1d", interval: "5m" },
  { label: "1W", period: "5d", interval: "30m" },
  { label: "1M", period: "1mo", interval: "1d" },
  { label: "3M", period: "3mo", interval: "1d" },
  { label: "1Y", period: "1y", interval: "1wk" },
  { label: "5Y", period: "5y", interval: "1mo" },
];

/**
 * Interactive price chart with period toggles.
 * Props: { data, loading, onPeriodChange, activePeriod, positive }
 */
export default function PriceChart({
  data = [],
  loading = false,
  onPeriodChange,
  activePeriod = "1mo",
  positive = true,
}) {
  const color = positive ? "var(--green)" : "var(--red)";

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    if (activePeriod === "1d" || activePeriod === "5d") {
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    return d.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  const formatPrice = (val) =>
    `$${Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.[0]) return null;
    const d = payload[0].payload;
    return (
      <div className="chart-tooltip">
        <div className="chart-tooltip-date">{formatDate(d.date)}</div>
        <div className="chart-tooltip-price">{formatPrice(d.close)}</div>
        {d.volume > 0 && (
          <div className="chart-tooltip-vol">
            Vol: {Number(d.volume).toLocaleString()}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="price-chart">
      <div className="btn-group" style={{ marginBottom: 16 }}>
        {PERIODS.map((p) => (
          <button
            key={p.period}
            className={`btn btn-sm ${activePeriod === p.period ? "active" : ""}`}
            onClick={() => onPeriodChange?.(p.period, p.interval)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loader">Loading chart data…</div>
      ) : (
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.25} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              stroke="var(--text-muted)"
              tick={{ fontSize: 11 }}
              minTickGap={40}
            />
            <YAxis
              domain={["auto", "auto"]}
              tickFormatter={formatPrice}
              stroke="var(--text-muted)"
              tick={{ fontSize: 11 }}
              width={80}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="close"
              stroke={color}
              strokeWidth={2}
              fill="url(#chartGrad)"
              isAnimationActive={true}
              animationDuration={600}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}

      <style>{`
        .price-chart {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 20px;
        }
        .chart-tooltip {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 10px 14px;
          box-shadow: var(--shadow);
        }
        .chart-tooltip-date {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-bottom: 4px;
        }
        .chart-tooltip-price {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .chart-tooltip-vol {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-top: 2px;
        }
      `}</style>
    </div>
  );
}
