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
  FaEyeSlash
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
      navigate("/leads");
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
      navigate("/leads");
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
      <div className="login-card">
        {/* Left Side: Branding and details */}
        <div className="login-left-panel">
          <div style={{
            width: "56px",
            height: "56px",
            borderRadius: "16px",
            background: "rgba(34, 211, 238, 0.18)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "20px",
            boxShadow: "0 0 24px rgba(34, 211, 238, 0.2)"
          }}>
            <FaRocket size={24} style={{ color: "var(--accent-cyan)" }} />
          </div>
          <h1 style={{ fontSize: "30px", fontWeight: "800", margin: "0 0 10px" }}>LeadFlow CRM</h1>
          <p style={{ fontSize: "15px", lineHeight: "1.7", margin: "0 0 28px", color: "rgba(255,255,255,0.8)" }}>
            Welcome back. Manage your opportunities, stay on top of follow-ups, and close deals faster.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", background: "rgba(148, 163, 184, 0.08)", padding: "12px 14px", borderRadius: "12px" }}>
              <FaChartLine style={{ color: "var(--accent-cyan)" }} />
              <span>Real-time sales visibility</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", background: "rgba(148, 163, 184, 0.08)", padding: "12px 14px", borderRadius: "12px" }}>
              <FaShieldAlt style={{ color: "var(--accent-cyan)" }} />
              <span>Secure team workspace</span>
            </div>
          </div>
        </div>

        {/* Right Side: Form inputs */}
        <div className="login-right-panel">
          <div style={{ textAlign: "left", marginBottom: "28px" }}>
            <p style={{ color: "var(--accent-cyan)", fontWeight: "700", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: "0.3em", fontSize: "12px" }}>Sign in</p>
            <h2 style={{ fontSize: "28px", fontWeight: "800", margin: 0, color: "#f8fafc" }}>Welcome back 👋</h2>
            <p style={{ color: "#cbd5e1", margin: "8px 0 0", fontSize: "14px" }}>Access your LeadFlow dashboard and keep deals moving.</p>
          </div>

          <div style={{ display: "flex", gap: "12px", marginBottom: "24px" }}>
            <button
              type="button"
              onClick={handleQuickStart}
              className="save-btn"
              style={{
                flex: 1,
                background: "linear-gradient(135deg, #22d3ee 0%, #3b82f6 100%)",
                boxShadow: "0 8px 20px rgba(34, 211, 238, 0.24)",
                minHeight: "46px"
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
                minHeight: "46px",
                background: "rgba(148, 163, 184, 0.08)",
                border: "1px solid rgba(148, 163, 184, 0.2)",
                color: "#f8fafc"
              }}
            >
              View demo
            </button>
          </div>

          {error && (
            <div style={{
              background: "rgba(239, 68, 68, 0.12)",
              border: "1px solid rgba(239, 68, 68, 0.25)",
              color: "#fca5a5",
              padding: "12px 16px",
              borderRadius: "10px",
              fontSize: "13px",
              marginBottom: "20px"
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <div style={{ position: "relative" }}>
                <FaEnvelope style={{ position: "absolute", left: "16px", top: "18px", color: "#94a3b8" }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  required
                  style={{ paddingLeft: "46px", width: "100%" }}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: "30px" }}>
              <label>Password</label>
              <div style={{ position: "relative" }}>
                <FaLock style={{ position: "absolute", left: "16px", top: "18px", color: "#94a3b8" }} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{ paddingLeft: "46px", paddingRight: "46px", width: "100%" }}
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
                    color: "#94a3b8",
                    cursor: "pointer",
                    padding: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              className="save-btn" 
              style={{ 
                background: "linear-gradient(135deg, #22d3ee 0%, #3b82f6 100%)", 
                boxShadow: "0 8px 20px rgba(34, 211, 238, 0.24)" 
              }}
            >
              Sign In
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: "18px", fontSize: "13px", color: "#94a3b8" }}>
            <span>Demo Credentials: admin@leadflow.com / admin123</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
