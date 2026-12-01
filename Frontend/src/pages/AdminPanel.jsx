import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";

function AdminPanel() {
  const [user, setUser] = useState(null);
  const [redeems, setRedeems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [userDropdown, setUserDropdown] = useState(false);

  const navigate = useNavigate();
  const backendUrl = (import.meta.env.BACKEND || "http://localhost:5000").replace(/\/$/, "");

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError("");

      const [meRes, redeemsRes] = await Promise.all([
        fetch(`${backendUrl}/api/user/me`, {
          method: "GET",
          credentials: "include",
        }),
        fetch(`${backendUrl}/api/user/admin/redeems`, {
          method: "GET",
          credentials: "include",
        }),
      ]);

      if (meRes.ok) {
        const meData = await meRes.json();
        setUser(meData.user);
      }

      if (redeemsRes.status === 403) {
        setAccessDenied(true);
        return;
      }

      if (!redeemsRes.ok) {
        const errData = await redeemsRes.json();
        throw new Error(errData.message || "Failed to load redeem requests");
      }

      const data = await redeemsRes.json();
      setRedeems(data.redeems || []);
    } catch (err) {
      console.error("Admin fetch error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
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

  const handleMarkComplete = async (userId, redeemId) => {
    try {
      setUpdatingId(redeemId);
      setError("");

      const res = await fetch(
        `${backendUrl}/api/user/admin/redeems/${userId}/${redeemId}/complete`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update status");
      }

      setRedeems((prev) =>
        prev.map((item) =>
          item.redeemId === redeemId ? { ...item, status: "Completed" } : item
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCopyUpi = (upiId, redeemId) => {
    navigator.clipboard.writeText(upiId);
    setCopiedId(redeemId);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Summary statistics
  const pendingItems = redeems.filter((r) => r.status !== "Completed");
  const completedItems = redeems.filter((r) => r.status === "Completed");
  const pendingTotal = pendingItems.reduce((acc, r) => acc + Number(r.amount || 0), 0);
  const completedTotal = completedItems.reduce((acc, r) => acc + Number(r.amount || 0), 0);

  // Filtered rows
  const trimmedQuery = searchQuery.trim().toLowerCase();
  const filteredRedeems = redeems.filter((item) => {
    const matchesStatus =
      filterStatus === "All" ||
      (filterStatus === "Pending" ? item.status !== "Completed" : item.status === "Completed");

    const matchesQuery =
      !trimmedQuery ||
      (item.userName || "").toLowerCase().includes(trimmedQuery) ||
      (item.userEmail || "").toLowerCase().includes(trimmedQuery) ||
      (item.upiId || "").toLowerCase().includes(trimmedQuery);

    return matchesStatus && matchesQuery;
  });

  return (
    <div className="dashboard-layout">
      <Sidebar activeTab="admin" />

      <div className="dashboard-main">
        {/* Top Header */}
        <header className="dashboard-header">
          <div className="header-left">
            <h1 className="header-title">Admin Panel — Payout Requests</h1>
          </div>

          <div className="header-actions">
            <Link to="/home" style={{ textDecoration: "none" }}>
              <button type="button" className="btn-filter-dropdown" style={{ cursor: "pointer" }}>
                <span>Back to Dashboard</span>
              </button>
            </Link>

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
                    <strong>{user?.name || "Admin"}</strong>
                    <span>{user?.email || ""}</span>
                  </div>
                  <hr style={{ border: "none", borderTop: "1px solid #e5e7eb", margin: "6px 0" }} />
                  <button type="button" className="dropdown-item" onClick={handleLogout}>
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="dashboard-content">
          {loading ? (
            <div className="dashboard-card">
              <p className="dashboard-card-subtitle">Loading payout requests...</p>
            </div>
          ) : accessDenied ? (
            <div className="dashboard-card">
              <h2 className="dashboard-card-title">Access Denied</h2>
              <p className="dashboard-card-subtitle">
                You do not have admin privileges to view this page.
              </p>
              <div className="dashboard-card-actions">
                <Link to="/home" style={{ textDecoration: "none" }}>
                  <button type="button" className="btn-card-primary">
                    Return to Dashboard
                  </button>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Summary Cards */}
              <div className="revenue-summary-row">
                <div className="revenue-stat-card primary-card">
                  <div className="revenue-card-header">
                    <span className="stat-label">Pending Payouts</span>
                    <span className="rate-pill">{pendingItems.length} Requests</span>
                  </div>
                  <div className="stat-value">${pendingTotal.toFixed(2)}</div>
                  <div className="stat-sub">Awaiting manual UPI transfer</div>
                </div>

                <div className="revenue-stat-card">
                  <div className="revenue-card-header">
                    <span className="stat-label">Completed Payouts</span>
                  </div>
                  <div className="stat-value">${completedTotal.toFixed(2)}</div>
                  <div className="stat-sub">{completedItems.length} settled requests</div>
                </div>

                <div className="revenue-stat-card">
                  <div className="revenue-card-header">
                    <span className="stat-label">Total Requests</span>
                  </div>
                  <div className="stat-value">{redeems.length}</div>
                  <div className="stat-sub">Across all users</div>
                </div>
              </div>

              {error && <div className="login-error-badge" style={{ marginBottom: "16px" }}>{error}</div>}

              {/* Table Card */}
              <div className="revenue-table-card">
                <div className="admin-table-toolbar">
                  <div className="admin-filter-tabs">
                    {["All", "Pending", "Completed"].map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        className={`admin-filter-tab ${filterStatus === tab ? "active" : ""}`}
                        onClick={() => setFilterStatus(tab)}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    className="admin-search-input"
                    placeholder="Search user, email, or UPI ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {filteredRedeems.length === 0 ? (
                  <div className="admin-empty-state">
                    No redeem requests match your filter.
                  </div>
                ) : (
                  <div className="revenue-table-wrapper">
                    <table className="revenue-table">
                      <thead>
                        <tr>
                          <th>User</th>
                          <th>UPI ID</th>
                          <th>Amount</th>
                          <th>Requested At</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRedeems.map((item) => (
                          <tr key={item.redeemId}>
                            <td>
                              <div className="admin-user-cell">
                                <strong>{item.userName}</strong>
                                <span>{item.userEmail}</span>
                              </div>
                            </td>
                            <td>
                              <div className="admin-upi-cell">
                                <code>{item.upiId}</code>
                                <button
                                  type="button"
                                  className="admin-copy-btn"
                                  onClick={() => handleCopyUpi(item.upiId, item.redeemId)}
                                  title="Copy UPI ID"
                                >
                                  {copiedId === item.redeemId ? "Copied" : "Copy"}
                                </button>
                              </div>
                            </td>
                            <td>
                              <strong>${Number(item.amount).toFixed(2)}</strong>
                            </td>
                            <td>{formatDate(item.requestedAt)}</td>
                            <td>
                              <span
                                className={`redeem-status-badge status-${(
                                  item.status || "Pending"
                                ).toLowerCase()}`}
                              >
                                {item.status}
                              </span>
                            </td>
                            <td>
                              {item.status === "Completed" ? (
                                <span className="admin-done-label">Paid ✓</span>
                              ) : (
                                <button
                                  type="button"
                                  className="admin-complete-btn"
                                  disabled={updatingId === item.redeemId}
                                  onClick={() =>
                                    handleMarkComplete(item.userId, item.redeemId)
                                  }
                                >
                                  {updatingId === item.redeemId
                                    ? "Updating..."
                                    : "Mark as Complete"}
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default AdminPanel;
