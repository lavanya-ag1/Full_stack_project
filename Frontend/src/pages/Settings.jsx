import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";

function Settings() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userDropdown, setUserDropdown] = useState(false);

  // Accordion retractable state for Security & Password
  const [isSecurityOpen, setIsSecurityOpen] = useState(false);

  // Password form states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
    setError("");
    setSuccess("");

    if (newPassword !== confirmNewPassword) {
      setError("New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters long");
      return;
    }

    setSubmitting(true);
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

      setSuccess("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const isGoogleUser = user?.googleId && !user?.hasPassword;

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
          <div style={{ maxWidth: "600px", margin: "0 auto" }}>
            {/* Retractable Security & Password Card */}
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
                      {error && <div className="login-error-badge">{error}</div>}
                      {success && <div className="login-success-badge">{success}</div>}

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
                        disabled={submitting}
                        style={{ marginTop: "10px", width: "100%" }}
                      >
                        {submitting ? "Updating..." : "Update Password"}
                      </button>
                    </form>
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
