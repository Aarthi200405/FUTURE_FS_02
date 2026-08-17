import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import {
  FaLock,
  FaEnvelope,
  FaRocket,
  FaChartLine,
  FaShieldAlt,
  FaEye,
  FaEyeSlash,
  FaUsers,
  FaBolt
} from "react-icons/fa";
import LoadingScreen from "../components/LoadingScreen";
import "../styles/Form.css";

function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@leadflow.com");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoAccess = async () => {
    setError("");
    setIsLoading(true);

    try {
      await login("admin@leadflow.com", "admin123");
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  const handleQuickStart = async () => {
    setEmail("admin@leadflow.com");
    setPassword("admin123");
    await handleDemoAccess();
  };

  if (isLoading) {
    return <LoadingScreen message="Securing your workspace..." />;
  }

  return (
    <div className="login-wrapper">
      <div className="login-card" style={{
        border: "1px solid rgba(168, 85, 247, 0.2)",
        boxShadow: "0 30px 80px rgba(15, 23, 42, 0.5), 0 0 60px rgba(168, 85, 247, 0.06)",
      }}>
        <div className="login-left-panel" style={{
          position: "relative",
          background: "linear-gradient(155deg, #0b1220 0%, #0f172a 45%, #111827 100%)",
          overflow: "hidden",
        }}>
          <div style={{
            position: "absolute",
            top: "-20%",
            left: "-20%",
            width: "400px",
            height: "400px",
            background: "radial-gradient(circle, rgba(168, 85, 247, 0.18) 0%, transparent 70%)",
            filter: "blur(40px)",
            pointerEvents: "none",
          }} />
          <div style={{
            position: "absolute",
            bottom: "-15%",
            right: "-15%",
            width: "350px",
            height: "350px",
            background: "radial-gradient(circle, rgba(96, 165, 250, 0.15) 0%, transparent 70%)",
            filter: "blur(40px)",
            pointerEvents: "none",
          }} />

          <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "28px" }}>
              <div style={{
                width: "50px",
                height: "50px",
                borderRadius: "14px",
                background: "linear-gradient(135deg, rgba(168, 85, 247, 0.25) 0%, rgba(236, 72, 153, 0.15) 100%)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 30px rgba(168, 85, 247, 0.18), inset 0 0 0 1px rgba(168, 85, 247, 0.3)",
              }}>
                <FaRocket size={22} style={{ color: "#a855f7" }} />
              </div>
              <div>
                <h1 style={{ fontSize: "26px", fontWeight: "800", margin: 0, background: "linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #7c3aed 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.02em" }}>
                  LeadFlow CRM
                </h1>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "2px" }}>
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#34d399", boxShadow: "0 0 8px #34d399" }} />
                  <span style={{ fontSize: "10px", color: "#34d399", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    All Systems Operational
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {[
                { icon: FaChartLine, title: "Real-time pipeline visibility", sub: "Track every lead as it moves through your funnel" },
                { icon: FaUsers, title: "Team collaboration tools", sub: "Assign, track, and sync across your entire org" },
                { icon: FaShieldAlt, title: "Enterprise-grade security", sub: "End-to-end encrypted data & access controls" },
                { icon: FaBolt, title: "Instant AI-powered insights", sub: "Smart recommendations to close more deals" },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "14px",
                      padding: "13px 14px",
                      borderRadius: "12px",
                      background: "rgba(148, 163, 184, 0.06)",
                      border: "1px solid rgba(148, 163, 184, 0.1)",
                      transition: "all 0.25s ease",
                      cursor: "default",
                      opacity: 0,
                      transform: "translateY(10px)",
                      animation: `fadeInFeature 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${0.3 + i * 0.08}s forwards`,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "rgba(168, 85, 247, 0.08)";
                      e.currentTarget.style.borderColor = "rgba(168, 85, 247, 0.25)";
                      e.currentTarget.style.transform = "translateX(4px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "rgba(148, 163, 184, 0.06)";
                      e.currentTarget.style.borderColor = "rgba(148, 163, 184, 0.1)";
                      e.currentTarget.style.transform = "translateY(10px)";
                      e.currentTarget.style.animation = "none";
                      e.currentTarget.style.opacity = "1";
                      e.currentTarget.style.transform = "translateX(0)";
                    }}
                  >
                    <div style={{
                      flexShrink: 0,
                      width: "34px",
                      height: "34px",
                      borderRadius: "10px",
                      background: "linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(236, 72, 153, 0.1) 100%)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}>
                      <Icon style={{ color: "#a855f7", fontSize: "15px" }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ color: "#f8fafc", fontSize: "13px", fontWeight: "700", marginBottom: "2px" }}>{item.title}</div>
                      <div style={{ color: "rgba(148, 163, 184, 0.85)", fontSize: "11px", lineHeight: "1.5" }}>{item.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="login-right-panel">
          <div style={{ textAlign: "left", marginBottom: "28px" }}>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 12px",
              background: "rgba(168, 85, 247, 0.1)",
              border: "1px solid rgba(168, 85, 247, 0.25)",
              borderRadius: "999px",
              marginBottom: "16px",
            }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#a855f7", boxShadow: "0 0 8px #a855f7" }} />
              <p style={{ color: "var(--accent-cyan)", fontWeight: "700", margin: 0, textTransform: "uppercase", letterSpacing: "0.22em", fontSize: "11px" }}>Sign in</p>
            </div>
            <h2 style={{ fontSize: "30px", fontWeight: "800", margin: 0, color: "#f8fafc", letterSpacing: "-0.03em", lineHeight: 1.1 }}>
            </h2>
            <p style={{ color: "#a4a6c2", margin: "10px 0 0", fontSize: "14px", lineHeight: "1.6" }}>
              Access your <span style={{ color: "#a855f7", fontWeight: "600" }}>LeadFlow dashboard</span> and keep deals moving.
            </p>
          </div>

          <div style={{ display: "flex", gap: "12px", marginBottom: "24px" }}>
            <button
              type="button"
              onClick={handleQuickStart}
              className="save-btn"
              style={{
                flex: 1,
                background: "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)",
                boxShadow: "0 10px 28px rgba(168, 85, 247, 0.28)",
                minHeight: "48px",
                borderRadius: "12px",
                fontSize: "14px",
                fontWeight: "700",
                letterSpacing: "0.01em",
              }}
            >
              Get started
            </button>
            <button
              type="button"
              onClick={handleDemoAccess}
              className="save-btn"
              style={{
                flex: 1,
                minHeight: "48px",
                borderRadius: "12px",
                background: "rgba(148, 163, 184, 0.08)",
                border: "1px solid rgba(148, 163, 184, 0.18)",
                color: "#f8fafc",
                fontSize: "14px",
                fontWeight: "700",
              }}
            >
              View demo
            </button>
          </div>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            marginBottom: "24px",
          }}>
            <div style={{ flex: 1, height: "1px", background: "linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.2), transparent)" }} />
            <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.12em" }}>or use email</span>
            <div style={{ flex: 1, height: "1px", background: "linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.2), transparent)" }} />
          </div>

          {error && (
            <div style={{
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.28)",
              color: "#fca5a5",
              padding: "12px 16px",
              borderRadius: "12px",
              fontSize: "13px",
              marginBottom: "20px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontWeight: "500",
            }}>
              <span style={{
                width: "20px", height: "20px", borderRadius: "50%",
                background: "rgba(239, 68, 68, 0.2)",
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                fontSize: "11px", fontWeight: "800", flexShrink: 0,
              }}>!</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.06em" }}>Email Address</label>
              <div style={{ position: "relative" }}>
                <FaEnvelope style={{ position: "absolute", left: "16px", top: "18px", color: "#64748b", fontSize: "14px" }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  required
                  style={{
                    paddingLeft: "46px",
                    width: "100%",
                    background: "rgba(15, 23, 42, 0.7)",
                    border: "1px solid rgba(148, 163, 184, 0.15)",
                    borderRadius: "12px",
                    fontSize: "14px",
                    transition: "all 0.2s ease",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "rgba(168, 85, 247, 0.5)";
                    e.target.style.boxShadow = "0 0 0 4px rgba(168, 85, 247, 0.08)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "rgba(148, 163, 184, 0.15)";
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: "28px" }}>
              <label style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.06em" }}>Password</label>
              <div style={{ position: "relative" }}>
                <FaLock style={{ position: "absolute", left: "16px", top: "18px", color: "#64748b", fontSize: "14px" }} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{
                    paddingLeft: "46px",
                    paddingRight: "46px",
                    width: "100%",
                    background: "rgba(15, 23, 42, 0.7)",
                    border: "1px solid rgba(148, 163, 184, 0.15)",
                    borderRadius: "12px",
                    fontSize: "14px",
                    transition: "all 0.2s ease",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "rgba(168, 85, 247, 0.5)";
                    e.target.style.boxShadow = "0 0 0 4px rgba(168, 85, 247, 0.08)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "rgba(148, 163, 184, 0.15)";
                    e.target.style.boxShadow = "none";
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "16px",
                    top: "15px",
                    background: "transparent",
                    border: "none",
                    color: "#64748b",
                    cursor: "pointer",
                    padding: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "color 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#a855f7")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#64748b")}
                >
                  {showPassword ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="save-btn"
              style={{
                background: "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)",
                boxShadow: "0 10px 28px rgba(168, 85, 247, 0.28)",
                minHeight: "52px",
                borderRadius: "12px",
                fontSize: "15px",
                fontWeight: "800",
                letterSpacing: "0.02em",
                position: "relative",
                overflow: "hidden",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 14px 36px rgba(168, 85, 247, 0.38)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 10px 28px rgba(168, 85, 247, 0.28)";
              }}
            >
              <span style={{ position: "relative", zIndex: 1 }}>Sign In to Dashboard</span>
            </button>
          </form>

          <div style={{
            marginTop: "24px",
            padding: "14px 16px",
            background: "linear-gradient(135deg, rgba(168, 85, 247, 0.06) 0%, rgba(236, 72, 153, 0.04) 100%)",
            border: "1px solid rgba(168, 85, 247, 0.15)",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.08em" }}>Demo credentials</span>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "#cbd5e1", fontWeight: "500" }}>
                <span>admin@leadflow.com</span>
                <span style={{ color: "#475569" }}>/</span>
                <span>admin123</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleQuickStart}
              style={{
                padding: "6px 12px",
                fontSize: "11px",
                fontWeight: "800",
                background: "rgba(168, 85, 247, 0.15)",
                border: "1px solid rgba(168, 85, 247, 0.3)",
                color: "#a855f7",
                borderRadius: "999px",
                cursor: "pointer",
                transition: "all 0.2s",
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(168, 85, 247, 0.25)";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(168, 85, 247, 0.15)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              Autofill & Go →
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeInFeature {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default Login;
