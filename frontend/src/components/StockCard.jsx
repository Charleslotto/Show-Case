import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  YAxis,
} from "recharts";

/**
 * Compact stock card with live price, change badge, and sparkline.
 * Props: { symbol, price, change, changePercent, sparklineData? }
 */
export default function StockCard({
  symbol,
  price,
  change,
  changePercent,
  sparklineData = [],
}) {
  const navigate = useNavigate();
  const positive = change >= 0;
  const color = positive ? "var(--green)" : "var(--red)";
  const badgeClass = positive ? "badge-green" : "badge-red";

  return (
    <div className="stock-card" onClick={() => navigate(`/ticker/${symbol}`)}>
      <div className="stock-card-header">
        <span className="stock-card-symbol">{symbol}</span>
        <span className={badgeClass}>
          {positive ? "+" : ""}
          {changePercent?.toFixed(2)}%
        </span>
      </div>

      <div className="stock-card-price">${price?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>

      <div className="stock-card-change" style={{ color }}>
        {positive ? "▲" : "▼"} {Math.abs(change)?.toFixed(2)}
      </div>

      {sparklineData.length > 0 && (
        <div className="stock-card-sparkline">
          <ResponsiveContainer width="100%" height={40}>
            <AreaChart data={sparklineData}>
              <defs>
                <linearGradient id={`grad-${symbol}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <YAxis domain={["dataMin", "dataMax"]} hide />
              <Area
                type="monotone"
                dataKey="close"
                stroke={color}
                strokeWidth={1.5}
                fill={`url(#grad-${symbol})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <style>{`
        .stock-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 16px;
          cursor: pointer;
          transition: background var(--transition), border-color var(--transition);
        }
        .stock-card:hover {
          background: var(--bg-card-hover);
          border-color: var(--blue);
        }
        .stock-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        .stock-card-symbol {
          font-weight: 700;
          font-size: 1rem;
          color: var(--text-primary);
        }
        .stock-card-price {
          font-size: 1.35rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 2px;
        }
        .stock-card-change {
          font-size: 0.85rem;
          font-weight: 600;
          margin-bottom: 8px;
        }
        .stock-card-sparkline {
          margin-top: 4px;
        }
      `}</style>
    </div>
  );
}
