import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowRight, FaChartLine, FaShieldAlt, FaRocket } from "react-icons/fa";
import ThreeDAnimation from "../components/ThreeDAnimation";

function LandingPage() {
  const navigate = useNavigate();
  const [isLoadingApp, setIsLoadingApp] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [terminalLogs, setTerminalLogs] = useState([]);

  // Terminal boot-up splash sequence
  useEffect(() => {
    if (isLoadingApp && !isTransitioning) {
      const logs = [
        "BOOT SEQUENCE INITIALIZED...",
        "LOADING CUSTOMER RELATIONSHIP MANAGEMENT...",
        "ESTABLISHING DATABASE PIPELINES & DATA TABLES...",
        "OPTIMIZING LEAD VISUALIZATION SCHEMATIC...",
        "PROCESSING COMPLETE. REDIRECTING PORTAL..."
      ];
      setTerminalLogs([logs[0]]);
      
            let currentProgress = 0;
      const totalDurationMs = 8000;
      const intervalMs = 80;
      const increment = 100 / (totalDurationMs / intervalMs);

      const interval = setInterval(() => {
        currentProgress += increment;
        if (currentProgress >= 100) {
          currentProgress = 100;
          clearInterval(interval);
          setTimeout(() => {
            setIsLoadingApp(false);
          }, 250);
        }

        setProgress(currentProgress);

        const logIndex = Math.min(
          logs.length - 1,
          Math.floor((currentProgress / 100) * logs.length)
        );
        setTerminalLogs(prev => {
          const next = [...prev];
          for (let i = 0; i <= logIndex; i++) {
            if (!next.includes(logs[i])) {
              next.push(logs[i]);
            }
          }
          return next;
        });
      }, intervalMs);
      
      return () => clearInterval(interval);
    }
  }, [isLoadingApp, isTransitioning]);

  // Terminal redirect to login sequence
  const handleStartTransition = () => {
    setIsTransitioning(true);
    setProgress(0);
    const logs = [
      "REQUESTING SECURE PASS...",
      "SYNCHRONIZING CRYPTO KEYCHAINS...",
      "VERIFYING SESSION DECRYPTORS...",
      "LAUNCHING GATEWAY SHELL..."
    ];
    setTerminalLogs([logs[0]]);
    
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 9) + 5;
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        setTimeout(() => {
          navigate("/login");
        }, 350);
      }
      
      setProgress(currentProgress);
      
      const logIndex = Math.min(
        logs.length - 1,
        Math.floor((currentProgress / 100) * logs.length)
      );
      setTerminalLogs(prev => {
        const next = [...prev];
        for (let i = 0; i <= logIndex; i++) {
          if (!next.includes(logs[i])) {
            next.push(logs[i]);
          }
        }
        return next;
      });
    }, 70);
  };

  if (isLoadingApp || isTransitioning) {
    return (
      <div className="terminal-loader-shell" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {/* Title above 3D animation */}
        <div style={{ marginBottom: "20px", textAlign: "center", zIndex: 10 }}>
          <h2 style={{
            fontSize: "22px",
            fontWeight: "800",
            color: "#ffffff",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            margin: "0 0 8px",
            textShadow: "0 0 15px rgba(34, 211, 238, 0.4)"
          }}>
            Customer Relationship Management
          </h2>
          <p style={{
            fontSize: "12px",
            color: "rgba(148, 163, 184, 0.8)",
            margin: 0,
            fontWeight: "600",
            letterSpacing: "0.08em",
            textTransform: "uppercase"
          }}>
            {isLoadingApp ? "System is Loading..." : "Establishing Secure Handshake..."}
          </p>
        </div>

        {/* Centered 3D Canvas container */}
        <div style={{ position: "relative", width: "350px", height: "350px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ThreeDAnimation />
          
          {/* Centered Percentage Overlay */}
          <div style={{
            position: "absolute",
            width: "135px",
            height: "135px",
            borderRadius: "50%",
            background: "rgba(8, 12, 24, 0.85)",
            border: "2px solid #22d3ee",
            boxShadow: "0 0 30px rgba(34, 211, 238, 0.5), inset 0 0 15px rgba(34, 211, 238, 0.25)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10,
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)"
          }}>
            <span style={{
              fontSize: "30px",
              fontWeight: "800",
              color: "#ffffff",
              textShadow: "0 0 10px rgba(34, 211, 238, 0.6)"
            }}>
              {progress}%
            </span>
            <span style={{
              fontSize: "9px",
              fontWeight: "700",
              color: "#22d3ee",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              marginTop: "4px"
            }}>
              {isLoadingApp ? `${8 - Math.ceil((progress / 100) * 8)}s left` : "Connecting"}
            </span>
          </div>
        </div>

        {/* Status Text under 3D Loader */}
        <div style={{ marginTop: "24px", textAlign: "center" }}>
          <p className="loading-status-text" style={{
            fontFamily: "'Courier New', Courier, monospace",
            fontSize: "14px",
            color: "#22d3ee",
            textShadow: "0 0 8px rgba(34, 211, 238, 0.3)",
            margin: 0,
            letterSpacing: "0.08em",
            fontWeight: "600",
            minHeight: "20px"
          }}>
            {terminalLogs[terminalLogs.length - 1] || "INITIALIZING..."}
          </p>
          {isLoadingApp && (
            <p style={{
              fontFamily: "'Courier New', Courier, monospace",
              fontSize: "11px",
              color: "rgba(148, 163, 184, 0.8)",
              margin: "6px 0 0 0",
              letterSpacing: "0.05em",
              fontWeight: "500"
            }}>
              Boot sequence completes in 8 seconds...
            </p>
          )}
          <div style={{
            width: "200px",
            height: "3px",
            background: "rgba(34, 211, 238, 0.1)",
            borderRadius: "3px",
            marginTop: "12px",
            marginLeft: "auto",
            marginRight: "auto",
            overflow: "hidden"
          }}>
            <div style={{
              width: `${progress}%`,
              height: "100%",
              background: "linear-gradient(90deg, #22d3ee 0%, #6366f1 100%)",
              transition: "width 0.08s linear",
              boxShadow: "0 0 8px rgba(34, 211, 238, 0.5)"
            }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="landing-page-shell" style={{ justifyContent: "center" }}>
      <div className="landing-glow landing-glow-one" />
      <div className="landing-glow landing-glow-two" />

      <header className="landing-header" style={{ position: "absolute", top: "32px", left: "7vw", right: "7vw", margin: 0 }}>
        <div className="brand-mark">
          <FaRocket />
          <span>LeadFlow</span>
        </div>
        <button className="landing-login-btn" onClick={handleStartTransition}>
          Login
        </button>
      </header>

      <main className="landing-hero-centered">
        {/* 3D sphere animation placed exactly in the center background of our hero section */}
        <div className="threed-background-container">
          <ThreeDAnimation />
        </div>

        <div className="landing-card-glass">
          <span className="eyebrow" style={{ zIndex: 3 }}>3D visibility for your pipeline</span>
          <h1 style={{ zIndex: 3, maxWidth: "720px", marginBottom: "24px" }}>
            Turn every lead into momentum.
          </h1>
          <p style={{ zIndex: 3, maxWidth: "580px", marginBottom: "16px" }}>
            Track conversations, qualify opportunities, and close deals with a smarter CRM designed for fast-moving sales teams.
          </p>

          <div className="landing-actions" style={{ zIndex: 3, marginBottom: "32px" }}>
            <button className="primary-action" onClick={handleStartTransition}>
              Get started <FaArrowRight />
            </button>
            <button className="secondary-action" onClick={handleStartTransition}>
              View demo
            </button>
          </div>

          <div className="feature-row" style={{ zIndex: 3 }}>
            <div className="feature-pill">
              <FaChartLine />
              <span>Live sales insights</span>
            </div>
            <div className="feature-pill">
              <FaShieldAlt />
              <span>Secure workspace</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default LandingPage;
