import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", icon: "🏠" },
  { to: "/watchlist", label: "Watchlist", icon: "⭐" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/"}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span>Stock Ticker Dashboard</span>
        <span className="sidebar-version">v1.0</span>
      </div>

      <style>{`
        .sidebar {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: var(--sidebar-width);
          background: var(--bg-secondary);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          z-index: 200;
        }
        .sidebar-nav {
          padding: 72px 12px 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          font-size: 0.9rem;
          font-weight: 500;
          text-decoration: none;
          transition: background var(--transition), color var(--transition);
        }
        .sidebar-link:hover {
          background: var(--bg-card);
          color: var(--text-primary);
          text-decoration: none;
        }
        .sidebar-link.active {
          background: var(--blue-bg);
          color: var(--blue);
        }
        .sidebar-icon { font-size: 1.1rem; }
        .sidebar-footer {
          padding: 16px;
          border-top: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 2px;
          font-size: 0.75rem;
          color: var(--text-muted);
        }
        .sidebar-version { color: var(--text-muted); }
      `}</style>
    </aside>
  );
}
