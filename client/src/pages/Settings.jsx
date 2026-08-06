import { useState, useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { getServerStatus } from "../services/api";
import { 
  FaServer, 
  FaDatabase, 
  FaSyncAlt, 
  FaTerminal, 
  FaExclamationTriangle, 
  FaClock,
  FaNetworkWired,
  FaCode,
  FaUser
} from "react-icons/fa";
import "../styles/Form.css";

function Settings() {
  const { user, updateProfile } = useContext(AuthContext);
  
  // Tab control
  const [activeTab, setActiveTab] = useState("profile");

  // Profile fields state
  const [name, setName] = useState(user?.name || "Admin User");
  const [email, setEmail] = useState(user?.email || "admin@leadflow.com");
  const [password, setPassword] = useState("••••••••");
  const [success, setSuccess] = useState("");

  // Backend details state
  const [serverDetails, setServerDetails] = useState(null);
  const [serverLoading, setServerLoading] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [latency, setLatency] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStatus = async () => {
    setServerLoading(true);
    setServerError(null);
    const start = Date.now();
    try {
      const data = await getServerStatus();
      const end = Date.now();
      setLatency(end - start);
      setServerDetails(data);
    } catch (err) {
      console.error("Failed to fetch server status:", err);
      setServerError(err.message || "Failed to reach API server");
      setServerDetails(null);
      setLatency(null);
    } finally {
      setServerLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateProfile(name, email);
    setSuccess("Profile settings updated successfully!");
    setTimeout(() => setSuccess(""), 3000);
  };

  const handleRefreshDiagnostics = () => {
    setIsRefreshing(true);
    fetchStatus();
  };

  // Helper to format uptime (seconds -> readable)
  const formatUptime = (seconds) => {
    if (seconds === undefined || seconds === null) return "N/A";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    
    const parts = [];
    if (h > 0) parts.push(`${h}h`);
    if (m > 0) parts.push(`${m}m`);
    parts.push(`${s}s`);
    
    return parts.join(" ");
  };

  const getLatencyLabel = (ms) => {
    if (ms === null || ms === undefined) return { text: "Unknown", color: "var(--text-muted)" };
    if (ms < 40) return { text: `${ms}ms (Excellent)`, color: "#10b981" };
    if (ms < 120) return { text: `${ms}ms (Good)`, color: "#3b82f6" };
    return { text: `${ms}ms (Slow)`, color: "#f59e0b" };
  };

  // API Route documentation array
  const apiRoutes = [
    { method: "POST", path: "/api/auth/login", desc: "Verifies administrator credentials and issues access session" },
    { method: "GET", path: "/api/status", desc: "Exposes diagnostic statistics, DB metrics, and system uptime status" },
    { method: "GET", path: "/api/leads", desc: "Fetches collection of current pipeline sales leads" },
    { method: "POST", path: "/api/leads", desc: "Creates a new customer lead entry into database" },
    { method: "PUT", path: "/api/leads/:id", desc: "Updates values, status, notes, or history of a specific lead" },
    { method: "DELETE", path: "/api/leads/:id", desc: "Permanently deletes a sales lead from active records" },
    { method: "GET", path: "/api/activities", desc: "Fetches system-wide administrative activity logs" }
  ];

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Title Header */}
      <div>
        <h1 style={{ fontSize: "28px", fontWeight: "700", color: "var(--text-main)", margin: 0 }}>System Settings</h1>
        <p style={{ color: "var(--text-muted)", marginTop: "4px" }}>Manage account information and inspect backend environment diagnostics.</p>
      </div>

      {/* Tabs Menu */}
      <div style={{ 
        display: "flex", 
        gap: "12px", 
        borderBottom: "1px solid var(--border-light)", 
        paddingBottom: "4px" 
      }}>
        <button 
          onClick={() => setActiveTab("profile")} 
          style={{
            padding: "12px 24px",
            borderRadius: "8px",
            border: activeTab === "profile" ? "1px solid var(--accent-cyan)" : "1px solid transparent",
            background: activeTab === "profile" ? "rgba(6, 182, 212, 0.08)" : "transparent",
            color: activeTab === "profile" ? "var(--accent-cyan)" : "var(--text-muted)",
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            transition: "all 0.2s ease"
          }}
        >
          <FaUser style={{ fontSize: "14px" }} /> Account Profile
        </button>
        <button 
          onClick={() => setActiveTab("backend")} 
          style={{
            padding: "12px 24px",
            borderRadius: "8px",
            border: activeTab === "backend" ? "1px solid var(--accent-cyan)" : "1px solid transparent",
            background: activeTab === "backend" ? "rgba(6, 182, 212, 0.08)" : "transparent",
            color: activeTab === "backend" ? "var(--accent-cyan)" : "var(--text-muted)",
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            transition: "all 0.2s ease"
          }}
        >
          <FaServer style={{ fontSize: "14px" }} /> Backend Diagnostics
        </button>
      </div>

      {/* Profile Settings Content */}
      {activeTab === "profile" && (
        <div className="form-container" style={{ 
          background: "var(--bg-panel)", 
          border: "1px solid var(--border-light)", 
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)", 
          backdropFilter: "var(--glass-blur)",
          marginTop: "0px",
          width: "100%",
          maxWidth: "100%"
        }}>
          <h2 style={{ color: "var(--text-main)", marginBottom: "30px", borderBottom: "1px solid var(--border-light)", paddingBottom: "15px", display: "flex", alignItems: "center", gap: "10px" }}>
            <FaUser style={{ color: "var(--accent-cyan)" }} /> Profile Credentials
          </h2>
          
          {success && (
            <div style={{
              background: "rgba(16, 185, 129, 0.15)",
              border: "1px solid rgba(16, 185, 129, 0.3)",
              color: "#4ade80",
              padding: "12px 16px",
              borderRadius: "8px",
              marginBottom: "24px",
              fontSize: "14px"
            }}>
              {success}
            </div>
          )}

          <form onSubmit={handleProfileSave}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  style={{ color: "var(--text-main)", background: "var(--bg-primary)" }}
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{ color: "var(--text-main)", background: "var(--bg-primary)" }}
                />
              </div>

              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label>Current Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ color: "var(--text-main)", background: "var(--bg-primary)" }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="save-btn"
              style={{
                marginTop: "24px",
                background: "linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-indigo) 100%)",
                boxShadow: "var(--neon-shadow-cyan)",
                width: "auto",
                padding: "12px 30px"
              }}
            >
              Update Settings
            </button>
          </form>
        </div>
      )}

      {/* Backend Diagnostics Content */}
      {activeTab === "backend" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          
          {/* Main Status Banner Card */}
          <div style={{
            background: "var(--bg-panel)",
            border: "1px solid var(--border-light)",
            borderRadius: "16px",
            padding: "24px",
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
            backdropFilter: "var(--glass-blur)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "16px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div style={{
                width: "48px",
                height: "48px",
                borderRadius: "10px",
                background: "rgba(6, 182, 212, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid rgba(6, 182, 212, 0.2)"
              }}>
                <FaServer style={{ fontSize: "20px", color: "var(--accent-cyan)" }} />
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700" }}>REST Server Connection</h3>
                  {serverDetails ? (
                    <span style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      background: "rgba(16, 185, 129, 0.12)",
                      border: "1px solid rgba(16, 185, 129, 0.3)",
                      color: "#4ade80",
                      fontSize: "12px",
                      fontWeight: "600",
                      padding: "3px 10px",
                      borderRadius: "999px"
                    }}>
                      <span style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        background: "#10b981",
                        boxShadow: "0 0 10px #10b981",
                        animation: "glowPulse 1.5s infinite"
                      }} />
                      Operational
                    </span>
                  ) : serverLoading ? (
                    <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>Checking status...</span>
                  ) : (
                    <span style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      background: "rgba(239, 68, 68, 0.12)",
                      border: "1px solid rgba(239, 68, 68, 0.3)",
                      color: "#fca5a5",
                      fontSize: "12px",
                      fontWeight: "600",
                      padding: "3px 10px",
                      borderRadius: "999px"
                    }}>
                      <span style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        background: "#ef4444",
                        boxShadow: "0 0 10px #ef4444"
                      }} />
                      Offline
                    </span>
                  )}
                </div>
                <p style={{ margin: "4px 0 0 0", color: "var(--text-muted)", fontSize: "13px" }}>
                  Base API Address: <code style={{ color: "#22d3ee" }}>http://localhost:5000/api</code>
                </p>
              </div>
            </div>

            <button 
              onClick={handleRefreshDiagnostics}
              disabled={serverLoading || isRefreshing}
              style={{
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid var(--border-light)",
                borderRadius: "8px",
                padding: "10px 16px",
                color: "var(--text-main)",
                fontWeight: "600",
                fontSize: "13px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
                transition: "all 0.2s"
              }}
            >
              <FaSyncAlt style={{ 
                animation: (serverLoading || isRefreshing) ? "spin 1s linear infinite" : "none"
              }} />
              Test Diagnostics
            </button>
          </div>

          {serverError && (
            <div style={{
              background: "rgba(239, 68, 68, 0.08)",
              border: "1px solid rgba(239, 68, 68, 0.25)",
              borderRadius: "12px",
              padding: "16px 20px",
              color: "#fca5a5",
              display: "flex",
              alignItems: "flex-start",
              gap: "12px"
            }}>
              <FaExclamationTriangle style={{ marginTop: "3px", flexShrink: 0 }} />
              <div>
                <h4 style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: "700" }}>API Network Connection Error</h4>
                <p style={{ margin: 0, fontSize: "13px", lineHeight: "1.5", color: "rgba(248, 250, 252, 0.8)" }}>
                  Unable to establish contact with the Express server. Verify the server is running locally on port 5000:
                  <code style={{ display: "block", background: "rgba(0, 0, 0, 0.3)", padding: "8px", borderRadius: "6px", marginTop: "8px", fontFamily: "monospace", color: "#67e8f9" }}>
                    cd server && npm install && npm start
                  </code>
                </p>
              </div>
            </div>
          )}

          {/* Stats Metrics Grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "16px"
          }}>
            {/* Uptime */}
            <div style={{
              background: "var(--bg-panel)",
              border: "1px solid var(--border-light)",
              borderRadius: "12px",
              padding: "20px",
              backdropFilter: "var(--glass-blur)",
              display: "flex",
              flexDirection: "column",
              gap: "8px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "12px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>Server Uptime</span>
                <FaClock style={{ color: "var(--accent-indigo)" }} />
              </div>
              <span style={{ fontSize: "20px", fontWeight: "700", color: "var(--text-main)" }}>
                {serverDetails ? formatUptime(serverDetails.uptime) : "N/A"}
              </span>
            </div>

            {/* Connection Latency */}
            <div style={{
              background: "var(--bg-panel)",
              border: "1px solid var(--border-light)",
              borderRadius: "12px",
              padding: "20px",
              backdropFilter: "var(--glass-blur)",
              display: "flex",
              flexDirection: "column",
              gap: "8px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "12px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>Response Latency</span>
                <FaNetworkWired style={{ color: "var(--accent-cyan)" }} />
              </div>
              <span style={{ 
                fontSize: "20px", 
                fontWeight: "700", 
                color: getLatencyLabel(latency).color 
              }}>
                {getLatencyLabel(latency).text}
              </span>
            </div>

            {/* Port & Env */}
            <div style={{
              background: "var(--bg-panel)",
              border: "1px solid var(--border-light)",
              borderRadius: "12px",
              padding: "20px",
              backdropFilter: "var(--glass-blur)",
              display: "flex",
              flexDirection: "column",
              gap: "8px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "12px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>Config / Environment</span>
                <FaTerminal style={{ color: "var(--accent-indigo)" }} />
              </div>
              <span style={{ fontSize: "18px", fontWeight: "700", color: "var(--text-main)", textTransform: "capitalize" }}>
                {serverDetails ? `Port ${serverDetails.port} (${serverDetails.environment})` : "N/A"}
              </span>
            </div>

            {/* Node Engine */}
            <div style={{
              background: "var(--bg-panel)",
              border: "1px solid var(--border-light)",
              borderRadius: "12px",
              padding: "20px",
              backdropFilter: "var(--glass-blur)",
              display: "flex",
              flexDirection: "column",
              gap: "8px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "12px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>Node Runtime</span>
                <FaCode style={{ color: "var(--accent-cyan)" }} />
              </div>
              <span style={{ fontSize: "20px", fontWeight: "700", color: "var(--text-main)" }}>
                {serverDetails ? serverDetails.nodeVersion : "N/A"}
              </span>
            </div>
          </div>

          {/* Database Diagnostics Box */}
          <div style={{
            background: "var(--bg-panel)",
            border: "1px solid var(--border-light)",
            borderRadius: "16px",
            padding: "24px",
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
            backdropFilter: "var(--glass-blur)"
          }}>
            <h3 style={{ margin: "0 0 20px 0", fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", gap: "10px" }}>
              <FaDatabase style={{ color: "var(--accent-indigo)" }} /> Lead Database Storage
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", flexWrap: "wrap" }}>
              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: "4px" }}>Database Technology</span>
                <span style={{ fontSize: "15px", fontWeight: "600", color: "var(--text-main)" }}>
                  {serverDetails ? serverDetails.dbType : "Local JSON File Store"}
                </span>
              </div>
              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: "4px" }}>Active Lead Records</span>
                <span style={{ fontSize: "15px", fontWeight: "600", color: "var(--accent-cyan)" }}>
                  {serverDetails ? `${serverDetails.dbSize} registered leads` : "N/A"}
                </span>
              </div>
              <div style={{ gridColumn: "span 2" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: "4px" }}>JSON DB File Location</span>
                <code style={{ fontSize: "13px", color: "#a5f3fc", background: "rgba(0, 0, 0, 0.3)", padding: "6px 10px", borderRadius: "6px", display: "inline-block", fontFamily: "monospace" }}>
                  {serverDetails ? serverDetails.dbPath : "./server/leads.json"}
                </code>
              </div>
            </div>
          </div>

          {/* API Endpoints Catalog */}
          <div style={{
            background: "var(--bg-panel)",
            border: "1px solid var(--border-light)",
            borderRadius: "16px",
            padding: "24px",
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
            backdropFilter: "var(--glass-blur)"
          }}>
            <h3 style={{ margin: "0 0 16px 0", fontSize: "18px", fontWeight: "700", display: "flex", alignItems: "center", gap: "10px" }}>
              <FaTerminal style={{ color: "var(--accent-cyan)" }} /> API Endpoints Catalog
            </h3>
            <p style={{ margin: "0 0 20px 0", color: "var(--text-muted)", fontSize: "14px" }}>
              Exposed REST routes available for client integration.
            </p>

            <div style={{ 
              display: "flex", 
              flexDirection: "column", 
              gap: "12px", 
              maxHeight: "360px", 
              overflowY: "auto",
              paddingRight: "6px"
            }}>
              {apiRoutes.map((route, idx) => {
                let badgeColor = "#06b6d4";
                let badgeBg = "rgba(6, 182, 212, 0.12)";
                
                if (route.method === "POST") {
                  badgeColor = "#10b981";
                  badgeBg = "rgba(16, 185, 129, 0.12)";
                } else if (route.method === "PUT") {
                  badgeColor = "#f59e0b";
                  badgeBg = "rgba(245, 158, 11, 0.12)";
                } else if (route.method === "DELETE") {
                  badgeColor = "#ef4444";
                  badgeBg = "rgba(239, 68, 68, 0.12)";
                }

                return (
                  <div key={idx} style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                    padding: "12px 16px",
                    background: "rgba(15, 23, 42, 0.3)",
                    border: "1px solid var(--border-light)",
                    borderRadius: "8px",
                    justifyContent: "space-between",
                    flexWrap: "wrap"
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                      <span style={{
                        display: "inline-block",
                        width: "70px",
                        textAlign: "center",
                        padding: "4px 8px",
                        fontSize: "11px",
                        fontWeight: "800",
                        borderRadius: "6px",
                        color: badgeColor,
                        background: badgeBg,
                        border: `1px solid ${badgeColor}35`
                      }}>
                        {route.method}
                      </span>
                      <code style={{ fontSize: "13px", color: "var(--text-main)", fontWeight: "600", fontFamily: "monospace" }}>
                        {route.path}
                      </code>
                    </div>
                    <span style={{ fontSize: "13px", color: "var(--text-muted)", maxWidth: "420px", textAlign: "right" }}>
                      {route.desc}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;
