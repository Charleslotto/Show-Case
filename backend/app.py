"""
Stock Ticker Dashboard — Flask Backend
=======================================
Serves the React production build and exposes JSON API endpoints
powered by yfinance for real-time and historical stock data.
"""

import json
import os
import pathlib

import yfinance as yf
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

import cache

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------

BASE_DIR = pathlib.Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
WATCHLIST_FILE = BASE_DIR / "watchlist.json"

app = Flask(__name__, static_folder=str(STATIC_DIR), static_url_path="")
CORS(app)

TRENDING_SYMBOLS = ["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "NVDA", "META", "JPM"]

# Cache TTLs (seconds)
QUOTE_TTL = 30
HISTORY_TTL = 300
INFO_TTL = 3600

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def _load_watchlist() -> list[str]:
    if WATCHLIST_FILE.exists():
        return json.loads(WATCHLIST_FILE.read_text())
    return []


def _save_watchlist(symbols: list[str]) -> None:
    WATCHLIST_FILE.write_text(json.dumps(sorted(set(s.upper() for s in symbols))))


def _get_quote(symbol: str) -> dict | None:
    """Return a compact quote dict for *symbol*, using the cache."""
    key = f"quote:{symbol}"
    cached = cache.get(key)
    if cached is not None:
        return cached

    try:
        tk = yf.Ticker(symbol)
        info = tk.fast_info
        hist = tk.history(period="5d", interval="1d")

        if hist.empty:
            return None

        prev_close = hist["Close"].iloc[-2] if len(hist) >= 2 else hist["Close"].iloc[0]
        last_close = hist["Close"].iloc[-1]
        change = last_close - prev_close
        change_pct = (change / prev_close) * 100 if prev_close else 0

        quote = {
            "symbol": symbol.upper(),
            "price": round(float(last_close), 2),
            "change": round(float(change), 2),
            "changePercent": round(float(change_pct), 2),
            "volume": int(info.last_volume) if hasattr(info, "last_volume") and info.last_volume else 0,
            "marketCap": int(info.market_cap) if hasattr(info, "market_cap") and info.market_cap else 0,
        }
        cache.put(key, quote, QUOTE_TTL)
        return quote
    except Exception:
        return None


# ---------------------------------------------------------------------------
# API Routes
# ---------------------------------------------------------------------------


@app.route("/api/quote/<symbol>")
def api_quote(symbol: str):
    """Current price, change, change %, volume, market cap."""
    quote = _get_quote(symbol.upper())
    if quote is None:
        return jsonify({"error": f"Could not fetch quote for {symbol}"}), 404
    return jsonify(quote)


@app.route("/api/history/<symbol>")
def api_history(symbol: str):
    """Historical OHLCV data.  Query params: period (1d,5d,1mo,3mo,1y,5y), interval (1m,5m,1d,1wk)."""
    period = request.args.get("period", "1mo")
    interval = request.args.get("interval", "1d")

    key = f"history:{symbol}:{period}:{interval}"
    cached = cache.get(key)
    if cached is not None:
        return jsonify(cached)

    try:
        tk = yf.Ticker(symbol.upper())
        hist = tk.history(period=period, interval=interval)
        if hist.empty:
            return jsonify({"error": "No data"}), 404

        data = []
        for ts, row in hist.iterrows():
            data.append({
                "date": ts.isoformat(),
                "open": round(float(row["Open"]), 2),
                "high": round(float(row["High"]), 2),
                "low": round(float(row["Low"]), 2),
                "close": round(float(row["Close"]), 2),
                "volume": int(row["Volume"]),
            })

        result = {"symbol": symbol.upper(), "period": period, "interval": interval, "data": data}
        cache.put(key, result, HISTORY_TTL)
        return jsonify(result)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/api/info/<symbol>")
def api_info(symbol: str):
    """Company profile: sector, industry, description, P/E, 52-week range, dividend yield, etc."""
    key = f"info:{symbol}"
    cached = cache.get(key)
    if cached is not None:
        return jsonify(cached)

    try:
        tk = yf.Ticker(symbol.upper())
        info = tk.info

        result = {
            "symbol": symbol.upper(),
            "shortName": info.get("shortName", symbol.upper()),
            "longName": info.get("longName", ""),
            "sector": info.get("sector", "N/A"),
            "industry": info.get("industry", "N/A"),
            "description": info.get("longBusinessSummary", ""),
            "website": info.get("website", ""),
            "marketCap": info.get("marketCap", 0),
            "trailingPE": info.get("trailingPE", None),
            "forwardPE": info.get("forwardPE", None),
            "eps": info.get("trailingEps", None),
            "dividendYield": info.get("dividendYield", None),
            "fiftyTwoWeekHigh": info.get("fiftyTwoWeekHigh", None),
            "fiftyTwoWeekLow": info.get("fiftyTwoWeekLow", None),
            "avgVolume": info.get("averageVolume", 0),
            "beta": info.get("beta", None),
        }
        cache.put(key, result, INFO_TTL)
        return jsonify(result)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/api/search/<query>")
def api_search(query: str):
    """Validate / search for a ticker symbol."""
    try:
        tk = yf.Ticker(query.upper())
        info = tk.info
        if not info or info.get("regularMarketPrice") is None and info.get("shortName") is None:
            return jsonify({"results": []})
        return jsonify({
            "results": [{
                "symbol": query.upper(),
                "shortName": info.get("shortName", query.upper()),
                "sector": info.get("sector", ""),
            }]
        })
    except Exception:
        return jsonify({"results": []})


@app.route("/api/watchlist", methods=["GET"])
def api_get_watchlist():
    """Return the saved watchlist symbols."""
    return jsonify({"symbols": _load_watchlist()})


@app.route("/api/watchlist", methods=["POST"])
def api_add_watchlist():
    """Add a symbol to the watchlist.  Body: { "symbol": "AAPL" }"""
    data = request.get_json(silent=True) or {}
    symbol = data.get("symbol", "").upper().strip()
    if not symbol:
        return jsonify({"error": "symbol required"}), 400

    wl = _load_watchlist()
    if symbol not in wl:
        wl.append(symbol)
        _save_watchlist(wl)
    return jsonify({"symbols": _load_watchlist()})


@app.route("/api/watchlist/<symbol>", methods=["DELETE"])
def api_remove_watchlist(symbol: str):
    """Remove a symbol from the watchlist."""
    wl = _load_watchlist()
    wl = [s for s in wl if s != symbol.upper()]
    _save_watchlist(wl)
    return jsonify({"symbols": _load_watchlist()})


@app.route("/api/trending")
def api_trending():
    """Return quotes for the curated list of popular tickers."""
    quotes = []
    for sym in TRENDING_SYMBOLS:
        q = _get_quote(sym)
        if q:
            quotes.append(q)
    return jsonify({"stocks": quotes})


# ---------------------------------------------------------------------------
# Serve React App (production build)
# ---------------------------------------------------------------------------


@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_react(path: str):
    """Serve React build — files if they exist, otherwise index.html for client-side routing."""
    file_path = STATIC_DIR / path
    if path and file_path.exists():
        return send_from_directory(str(STATIC_DIR), path)
    index = STATIC_DIR / "index.html"
    if index.exists():
        return send_from_directory(str(STATIC_DIR), "index.html")
    return jsonify({"message": "Stock Ticker Dashboard API. Build the frontend first: cd frontend && npm run build"}), 200


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    app.run(debug=True, port=5000)
