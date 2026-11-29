import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";

function Revenue() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [userDropdown, setUserDropdown] = useState(false);

  const navigate = useNavigate();
  const backendUrl = (import.meta.env.BACKEND || "http://localhost:5000").replace(/\/$/, "");

  // Fetch current user
  const fetchCurrentUser = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/user/me`, {
        method: "GET",
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      }
    } catch (e) {
      console.error("Failed to load user:", e);
    }
  };

  // Fetch all user links to calculate revenue
  const fetchUserLinks = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${backendUrl}/api/url/my-links`, {
        method: "GET",
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setLinks(data.links || []);
      }
    } catch (e) {
      console.error("Failed to load links:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
    fetchUserLinks();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${backendUrl}/api/user/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (e) {
      console.error("Logout error:", e);
    } finally {
      setUser(null);
      navigate("/login");
    }
  };

  // Filter links that have revenue enabled
  const monetizedLinks = links.filter((link) => link.enableRevenue);

  // Calculate totals across all user links
  const totalMonetizedClicks = links.reduce(
    (acc, link) => acc + (link.analytics?.monetizedClicks || 0),
    0
  );
  const totalRevenue = (totalMonetizedClicks * 0.01).toFixed(2);

  const totalRegularClicks = links.reduce(
    (acc, link) => acc + (link.analytics?.clicks || 0),
    0
  );

  return (
    <div className="dashboard-layout">
      {/* Sidebar with activeTab="revenue" */}
      <Sidebar activeTab="revenue" />

      {/* Main Content Area */}
      <div className="dashboard-main">
        {/* Top Header Bar */}
        <header className="dashboard-header">
          <div className="header-left">
            <h1 className="header-title">Revenue & Earnings</h1>
          </div>

          <div className="header-actions">
            {/* Quick Link to Dashboard */}
            <Link to="/home" style={{ textDecoration: "none" }}>
              <button type="button" className="btn-filter-dropdown" style={{ cursor: "pointer" }}>
                <span>Back to Dashboard</span>
              </button>
            </Link>

            {/* Profile Avatar & Dropdown */}
            <div className="user-profile-menu">
              <button
                type="button"
                className="header-avatar-btn"
                onClick={() => setUserDropdown(!userDropdown)}
                title="Account menu"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </button>

              {userDropdown && (
                <div className="profile-dropdown">
                  <div className="dropdown-user-info">
                    <strong>{user?.name || "Guest User"}</strong>
                    <span>{user?.email || "Not signed in"}</span>
                  </div>
                  <hr style={{ border: "none", borderTop: "1px solid #e5e7eb", margin: "6px 0" }} />
                  {user ? (
                    <button type="button" className="dropdown-item" onClick={handleLogout}>
                      Sign out
                    </button>
                  ) : (
                    <>
                      <Link to="/login" className="dropdown-item">Log in</Link>
                      <Link to="/signup" className="dropdown-item">Sign up</Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Revenue Content */}
        <main className="dashboard-content">
          {/* Top Summary Cards Row */}
          <div className="revenue-summary-row">
            {/* 1. Total Revenue Card */}
            <div className="revenue-stat-card primary-card">
              <div className="revenue-card-header">
                <span className="stat-label">Total Earnings</span>
                <span className="rate-pill">$0.01 / Click</span>
              </div>
              <h2 className="stat-big-value">${totalRevenue}</h2>
              <p className="stat-desc">Calculated from total monetized ad clicks</p>
            </div>

            {/* 2. Total Monetized Clicks */}
            <div className="revenue-stat-card">
              <div className="revenue-card-header">
                <span className="stat-label">Monetized Clicks</span>
                <div className="stat-icon-badge">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#233c3a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="1" x2="12" y2="23" />
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                </div>
              </div>
              <h2 className="stat-big-value">{totalMonetizedClicks}</h2>
              <p className="stat-desc">Completed 10s interstitial views</p>
            </div>

            {/* 3. Total Links Monetized */}
            <div className="revenue-stat-card">
              <div className="revenue-card-header">
                <span className="stat-label">Active Monetized Links</span>
                <div className="stat-icon-badge">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#233c3a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                </div>
              </div>
              <h2 className="stat-big-value">{monetizedLinks.length}</h2>
              <p className="stat-desc">Out of {links.length} total created links</p>
            </div>
          </div>

          {/* Monetized Links Breakdown Table / List */}
          <div className="revenue-table-card">
            <div className="table-header-title">
              <div>
                <h3 style={{ fontSize: "17px", fontWeight: "700", color: "#111827" }}>
                  Links Revenue Breakdown
                </h3>
                <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px" }}>
                  Detailed earnings and monetized clicks for each link
                </p>
              </div>
            </div>

            {loading ? (
              <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>
                Loading earnings data...
              </div>
            ) : links.length === 0 ? (
              <div style={{ padding: "50px 20px", textAlign: "center" }}>
                <div style={{ fontSize: "36px", marginBottom: "10px" }}>💸</div>
                <h4 style={{ fontSize: "16px", color: "#111827", marginBottom: "6px" }}>
                  No links created yet
                </h4>
                <p style={{ fontSize: "13px", color: "#6b7280", marginBottom: "18px" }}>
                  Create short links with Revenue Mode enabled to start generating earnings.
                </p>
                <Link to="/home">
                  <button type="button" className="btn-create-link" style={{ margin: "0 auto" }}>
                    Go to Dashboard to Create Links
                  </button>
                </Link>
              </div>
            ) : (
              <div className="revenue-table-wrapper">
                <table className="revenue-table">
                  <thead>
                    <tr>
                      <th>Short Link</th>
                      <th>Original Destination</th>
                      <th>Mode</th>
                      <th style={{ textAlign: "center" }}>Total Visits</th>
                      <th style={{ textAlign: "center" }}>Monetized Clicks</th>
                      <th style={{ textAlign: "right" }}>Link Earnings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {links.map((link) => {
                      const mClicks = link.analytics?.monetizedClicks || 0;
                      const earnings = (mClicks * 0.01).toFixed(2);
                      const displayShortUrl = (link.shortUrl || `${window.location.origin}/${link.shortCode}`).replace(/^https?:\/\//, "");

                      return (
                        <tr key={link._id || link.shortCode}>
                          <td>
                            <a
                              href={link.shortUrl || `${window.location.origin}/${link.shortCode}`}
                              target="_blank"
                              rel="noreferrer"
                              className="table-link-title"
                            >
                              {displayShortUrl}
                            </a>
                          </td>
                          <td>
                            <span className="table-link-dest" title={link.originalUrl}>
                              {link.originalUrl}
                            </span>
                          </td>
                          <td>
                            {link.enableRevenue ? (
                              <span className="badge-revenue-on">Monetized</span>
                            ) : (
                              <span className="badge-revenue-off">Standard</span>
                            )}
                          </td>
                          <td style={{ textAlign: "center", fontWeight: "600" }}>
                            {link.analytics?.clicks || 0}
                          </td>
                          <td style={{ textAlign: "center", fontWeight: "700", color: "#0d7b74" }}>
                            {mClicks}
                          </td>
                          <td style={{ textAlign: "right", fontWeight: "700", color: link.enableRevenue ? "#137333" : "#6b7280" }}>
                            ${earnings}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Revenue;
