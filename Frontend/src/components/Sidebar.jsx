import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import treeLogo from "../assets/tree-logo.png";

function Sidebar({ activeTab }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState(false);

  const backendUrl = (import.meta.env.BACKEND || "http://localhost:5000").replace(/\/$/, "");

  useEffect(() => {
    let isMounted = true;
    const checkAdmin = async () => {
      try {
        const res = await fetch(`${backendUrl}/api/user/me`, {
          method: "GET",
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setIsAdmin(Boolean(data.user?.isAdmin));
          }
        }
      } catch {
        // Ignore silently
      }
    };
    checkAdmin();
    return () => {
      isMounted = false;
    };
  }, [backendUrl]);

  // Determine current active item based on prop or route pathname
  const currentTab =
    activeTab ||
    (location.pathname === "/revenue"
      ? "revenue"
      : location.pathname === "/settings"
      ? "settings"
      : location.pathname === "/admin"
      ? "admin"
      : "dashboard");

  return (
    <aside className="dashboard-sidebar">
      {/* Sidebar Header / Brand */}
      <div className="sidebar-brand">
        <Link to="/home" className="sidebar-logo-link">
          <img src={treeLogo} alt="Linktree Logo" className="sidebar-logo-img" />
          <span className="sidebar-logo-text">linktree</span>
        </Link>
        <button type="button" className="sidebar-toggle-btn" title="Toggle sidebar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <line x1="9" y1="3" x2="9" y2="21" />
          </svg>
        </button>
      </div>

      {/* Navigation List */}
      <nav className="sidebar-nav">
        {/* Dashboard Item */}
        <div className="nav-group">
          <button
            type="button"
            className={`nav-item ${currentTab === "dashboard" ? "active" : ""}`}
            onClick={() => navigate("/home")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span>Dashboard</span>
          </button>

          {/* Sub-item under Dashboard */}
          {currentTab === "dashboard" && (
            <div className="nav-sub-item">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
              <span>Visits & Scans</span>
            </div>
          )}
        </div>

        {/* Revenue Item */}
        <button
          type="button"
          className={`nav-item ${currentTab === "revenue" ? "active" : ""}`}
          onClick={() => navigate("/revenue")}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="1" x2="12" y2="23" />
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
          <span>Revenue</span>
        </button>

        {/* Settings Item */}
        <button
          type="button"
          className={`nav-item ${currentTab === "settings" ? "active" : ""}`}
          onClick={() => navigate("/settings")}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
          <span>Settings</span>
        </button>

        {/* Admin Panel Item (visible only for admins) */}
        {isAdmin && (
          <button
            type="button"
            className={`nav-item ${currentTab === "admin" ? "active" : ""}`}
            onClick={() => navigate("/admin")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <span>Admin Panel</span>
          </button>
        )}
      </nav>
    </aside>
  );
}

export default Sidebar;
