import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App";
import Dashboard from "./pages/Dashboard";
import TickerDetail from "./pages/TickerDetail";
import "./theme.css";

// Watchlist page — reuses WatchlistPanel as a full page
import WatchlistPanel from "./components/WatchlistPanel";

function WatchlistPage() {
  return (
    <div>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 20 }}>
        ⭐ Your Watchlist
      </h1>
      <WatchlistPanel />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="/ticker/:symbol" element={<TickerDetail />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
