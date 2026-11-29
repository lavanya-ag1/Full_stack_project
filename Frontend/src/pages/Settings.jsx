import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";

function Settings() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userDropdown, setUserDropdown] = useState(false);

  // Accordion retractable states
  const [isSecurityOpen, setIsSecurityOpen] = useState(false);
  const [isRedeemOpen, setIsRedeemOpen] = useState(false);

  // Password form states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [submittingPassword, setSubmittingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  // Redeem form states
  const [upiId, setUpiId] = useState("");
  const [amount, setAmount] = useState("");
  const [submittingRedeem, setSubmittingRedeem] = useState(false);
  const [redeemError, setRedeemError] = useState("");
  const [redeemSuccess, setRedeemSuccess] = useState("");

  const navigate = useNavigate();
  const backendUrl = (import.meta.env.BACKEND || "http://localhost:5000").replace(/\/$/, "");

  // Fetch logged in user
  const fetchUser = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${backendUrl}/api/user/me`, {
        method: "GET",
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error("Failed to load user:", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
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

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword !== confirmNewPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long");
      return;
    }

    setSubmittingPassword(true);
    try {
      const res = await fetch(`${backendUrl}/api/user/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmNewPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to change password");
      }

      setPasswordSuccess("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setSubmittingPassword(false);
    }
  };

  const handleRedeem = async (e) => {
    e.preventDefault();
    setRedeemError("");
    setRedeemSuccess("");

    const val = Number(amount);
    if (!val || val <= 0) {
      setRedeemError("Please enter a valid amount to redeem");
      return;
    }

    if (val > (user?.earnings || 0)) {
      setRedeemError(`Insufficient balance. Current earnings: $${(user?.earnings || 0).toFixed(2)}`);
      return;
    }

    setSubmittingRedeem(true);
    try {
      const res = await fetch(`${backendUrl}/api/user/redeem`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          upiId,
          amount: val,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to process redemption");
      }

      setRedeemSuccess(data.message || "Redemption request processed successfully!");
      setAmount("");
      setUpiId("");

      // Update local state with latest user details
      setUser((prev) => ({
        ...prev,
        earnings: data.earnings,
        redeemHistory: data.redeemHistory,
      }));
    } catch (err) {
      setRedeemError(err.message);
    } finally {
      setSubmittingRedeem(false);
    }
  };

  const isGoogleUser = user?.googleId && !user?.hasPassword;

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar with activeTab="settings" */}
      <Sidebar activeTab="settings" />

      {/* Main Content Area */}
      <div className="dashboard-main">
        {/* Top Header */}
        <header className="dashboard-header">
          <div className="header-left">
            <h1 className="header-title">Settings</h1>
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

        {/* Settings Body */}
        <main className="dashboard-content">
          <div style={{ maxWidth: "620px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "20px" }}>
            
            {/* 1. Retractable Security & Password Card */}
            <div className="revenue-table-card" style={{ padding: "20px 24px" }}>
              {/* Clickable Accordion Header */}
              <div
                onClick={() => setIsSecurityOpen(!isSecurityOpen)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  userSelect: "none",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div
                    style={{
                      width: "38px",
                      height: "38px",
                      borderRadius: "8px",
                      backgroundColor: "#e5efe9",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#233c3a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>
                  <div>
                    <h2 style={{ fontSize: "16px", fontWeight: "700", color: "#111827", margin: 0 }}>
                      Security & Password
                    </h2>
                    <p style={{ fontSize: "13px", color: "#6b7280", margin: "2px 0 0" }}>
                      Manage credentials and account password
                    </p>
                  </div>
                </div>

                {/* Arrow Icon Indicator */}
                <div
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "6px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#6b7280",
                    transition: "transform 0.2s ease",
                    transform: isSecurityOpen ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>
              </div>

              {/* Retractable Collapsible Content */}
              {isSecurityOpen && (
                <div style={{ marginTop: "18px", paddingTop: "18px", borderTop: "1px solid #e5e7eb" }}>
                  {loading ? (
                    <p style={{ color: "#6b7280", fontSize: "14px" }}>Loading account settings...</p>
                  ) : !user ? (
                    <div style={{ textAlign: "center", padding: "16px 0" }}>
                      <p style={{ color: "#6b7280", fontSize: "14px", marginBottom: "12px" }}>
                        You need to be logged in to view and change security settings.
                      </p>
                      <Link to="/login">
                        <button type="button" className="btn-card-primary" style={{ margin: "0 auto" }}>
                          Log In to Your Account
                        </button>
                      </Link>
                    </div>
                  ) : isGoogleUser ? (
                    /* Google OAuth User Note */
                    <div
                      style={{
                        backgroundColor: "#eef9ff",
                        border: "1px solid #b8daff",
                        borderRadius: "10px",
                        padding: "16px",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "12px",
                      }}
                    >
                      <img
                        src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                        alt="Google"
                        style={{ width: "22px", height: "22px", marginTop: "2px", flexShrink: 0 }}
                      />
                      <div>
                        <h4 style={{ fontSize: "14px", fontWeight: "600", color: "#004085", marginBottom: "3px" }}>
                          Google Authentication
                        </h4>
                        <p style={{ fontSize: "13px", color: "#0056b3", lineHeight: 1.4, margin: 0 }}>
                          Signed in via Google. Password change is not required.
                        </p>
                        <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "6px", margin: 0 }}>
                          Connected Account: <strong>{user.email}</strong>
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* Standard Email/Password Change Form */
                    <form onSubmit={handlePasswordChange}>
                      {passwordError && <div className="login-error-badge">{passwordError}</div>}
                      {passwordSuccess && <div className="login-success-badge">{passwordSuccess}</div>}

                      {/* Current Password */}
                      <div className="form-field">
                        <label htmlFor="currentPassword">Current Password</label>
                        <input
                          id="currentPassword"
                          type="password"
                          placeholder="Enter your current password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          required
                        />
                      </div>

                      {/* New Password */}
                      <div className="form-field">
                        <label htmlFor="newPassword">New Password</label>
                        <input
                          id="newPassword"
                          type="password"
                          placeholder="At least 6 characters"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                        />
                      </div>

                      {/* Confirm New Password */}
                      <div className="form-field">
                        <label htmlFor="confirmNewPassword">Confirm New Password</label>
                        <input
                          id="confirmNewPassword"
                          type="password"
                          placeholder="Confirm your new password"
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          required
                        />
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        className="login-submit-btn"
                        disabled={submittingPassword}
                        style={{ marginTop: "10px", width: "100%" }}
                      >
                        {submittingPassword ? "Updating..." : "Update Password"}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* 2. Retractable Redeem Payments Card */}
            <div className="revenue-table-card" style={{ padding: "20px 24px" }}>
              {/* Clickable Accordion Header */}
              <div
                onClick={() => setIsRedeemOpen(!isRedeemOpen)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  userSelect: "none",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div
                    style={{
                      width: "38px",
                      height: "38px",
                      borderRadius: "8px",
                      backgroundColor: "#e5efe9",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#233c3a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="1" x2="12" y2="23" />
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                    </svg>
                  </div>
                  <div>
                    <h2 style={{ fontSize: "16px", fontWeight: "700", color: "#111827", margin: 0 }}>
                      Redeem Payments
                    </h2>
                    <p style={{ fontSize: "13px", color: "#6b7280", margin: "2px 0 0" }}>
                      Withdraw your earnings directly to your UPI ID
                    </p>
                  </div>
                </div>

                {/* Arrow Icon Indicator */}
                <div
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "6px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#6b7280",
                    transition: "transform 0.2s ease",
                    transform: isRedeemOpen ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>
              </div>

              {/* Retractable Collapsible Content */}
              {isRedeemOpen && (
                <div style={{ marginTop: "18px", paddingTop: "18px", borderTop: "1px solid #e5e7eb" }}>
                  {loading ? (
                    <p style={{ color: "#6b7280", fontSize: "14px" }}>Loading account details...</p>
                  ) : !user ? (
                    <div style={{ textAlign: "center", padding: "16px 0" }}>
                      <p style={{ color: "#6b7280", fontSize: "14px", marginBottom: "12px" }}>
                        You need to be logged in to redeem earnings.
                      </p>
                      <Link to="/login">
                        <button type="button" className="btn-card-primary" style={{ margin: "0 auto" }}>
                          Log In to Your Account
                        </button>
                      </Link>
                    </div>
                  ) : (
                    <div>
                      {/* Current Balance Banner */}
                      <div
                        style={{
                          backgroundColor: "#f0fdf4",
                          border: "1px solid #bbf7d0",
                          borderRadius: "10px",
                          padding: "14px 18px",
                          marginBottom: "18px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <div>
                          <span style={{ fontSize: "12px", color: "#166534", fontWeight: "600", textTransform: "uppercase" }}>
                            Available Balance
                          </span>
                          <h3 style={{ fontSize: "22px", fontWeight: "800", color: "#14532d", margin: "2px 0 0" }}>
                            ${Number(user.earnings || 0).toFixed(2)}
                          </h3>
                        </div>
                        <span style={{ fontSize: "12px", color: "#15803d", backgroundColor: "#dcfce7", padding: "4px 10px", borderRadius: "12px", fontWeight: "600" }}>
                          Rate: $0.01 / Monetized click
                        </span>
                      </div>

                      {/* Redeem Form */}
                      <form onSubmit={handleRedeem}>
                        {redeemError && <div className="login-error-badge">{redeemError}</div>}
                        {redeemSuccess && <div className="login-success-badge">{redeemSuccess}</div>}

                        {/* UPI ID Input */}
                        <div className="form-field">
                          <label htmlFor="upiId">UPI ID</label>
                          <input
                            id="upiId"
                            type="text"
                            placeholder="e.g. yourname@okhdfcbank or 9876543210@paytm"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            required
                          />
                        </div>

                        {/* Amount Input */}
                        <div className="form-field">
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <label htmlFor="redeemAmount">Redeem Amount ($)</label>
                            {Number(user.earnings || 0) > 0 && (
                              <button
                                type="button"
                                onClick={() => setAmount(String(Number(user.earnings || 0).toFixed(2)))}
                                style={{
                                  background: "none",
                                  border: "none",
                                  color: "#0d7b74",
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  cursor: "pointer",
                                  padding: 0,
                                }}
                              >
                                Max (${Number(user.earnings || 0).toFixed(2)})
                              </button>
                            )}
                          </div>
                          <input
                            id="redeemAmount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            max={Number(user.earnings || 0)}
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                          />
                        </div>

                        {/* Submit Button */}
                        <button
                          type="submit"
                          className="login-submit-btn"
                          disabled={submittingRedeem || Number(user.earnings || 0) <= 0}
                          style={{ marginTop: "8px", width: "100%" }}
                        >
                          {submittingRedeem ? "Processing Redemption..." : "Request Redemption"}
                        </button>
                      </form>

                      {/* Previous Redemption History */}
                      <div style={{ marginTop: "26px", paddingTop: "18px", borderTop: "1px solid #e5e7eb" }}>
                        <h4 style={{ fontSize: "14px", fontWeight: "700", color: "#111827", marginBottom: "12px" }}>
                          Redemption History
                        </h4>

                        {!user.redeemHistory || user.redeemHistory.length === 0 ? (
                          <div style={{ textAlign: "center", padding: "18px 0", color: "#9ca3af", fontSize: "13px" }}>
                            No redemptions yet. Your payout requests will appear here.
                          </div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            {user.redeemHistory.map((item, index) => (
                              <div
                                key={item._id || index}
                                style={{
                                  backgroundColor: "#f9fafb",
                                  border: "1px solid #e5e7eb",
                                  borderRadius: "8px",
                                  padding: "10px 14px",
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                }}
                              >
                                <div>
                                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <span style={{ fontSize: "14px", fontWeight: "700", color: "#111827" }}>
                                      ${Number(item.amount || 0).toFixed(2)}
                                    </span>
                                    <span
                                      style={{
                                        fontSize: "10px",
                                        fontWeight: "700",
                                        padding: "2px 6px",
                                        borderRadius: "6px",
                                        backgroundColor:
                                          item.status === "Completed"
                                            ? "#e6f4ea"
                                            : item.status === "Pending"
                                            ? "#fef7e0"
                                            : "#e8eaed",
                                        color:
                                          item.status === "Completed"
                                            ? "#137333"
                                            : item.status === "Pending"
                                            ? "#b06000"
                                            : "#3c4043",
                                      }}
                                    >
                                      {item.status || "Completed"}
                                    </span>
                                  </div>
                                  <span style={{ fontSize: "12px", color: "#6b7280" }}>
                                    UPI: {item.upiId}
                                  </span>
                                </div>
                                <span style={{ fontSize: "12px", color: "#9ca3af" }}>
                                  {formatDate(item.requestedAt)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}

export default Settings;
