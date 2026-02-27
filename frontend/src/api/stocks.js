/**
 * API layer — thin wrappers around fetch() for all /api/* endpoints.
 */

const BASE = "";

async function request(url) {
  const res = await fetch(`${BASE}${url}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

async function post(url, body) {
  const res = await fetch(`${BASE}${url}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

async function del(url) {
  const res = await fetch(`${BASE}${url}`, { method: "DELETE" });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

// ---- Endpoints ----

export function getQuote(symbol) {
  return request(`/api/quote/${encodeURIComponent(symbol)}`);
}

export function getHistory(symbol, period = "1mo", interval = "1d") {
  return request(
    `/api/history/${encodeURIComponent(symbol)}?period=${period}&interval=${interval}`
  );
}

export function getInfo(symbol) {
  return request(`/api/info/${encodeURIComponent(symbol)}`);
}

export function searchTicker(query) {
  return request(`/api/search/${encodeURIComponent(query)}`);
}

export function getTrending() {
  return request("/api/trending");
}

export function getWatchlist() {
  return request("/api/watchlist");
}

export function addToWatchlist(symbol) {
  return post("/api/watchlist", { symbol });
}

export function removeFromWatchlist(symbol) {
  return del(`/api/watchlist/${encodeURIComponent(symbol)}`);
}
