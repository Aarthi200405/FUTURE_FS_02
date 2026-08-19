import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowRight, FaChartLine, FaShieldAlt, FaRocket, FaUsers, FaBolt, FaArrowUp } from "react-icons/fa";
import ThreeDAnimation from "../components/ThreeDAnimation";
import ThreeDFloatingCards from "../components/ThreeDFloatingCards";

function LandingPage() {
  const navigate = useNavigate();
  const [isLoadingApp, setIsLoadingApp] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [terminalLogs, setTerminalLogs] = useState([]);
  const [heroReveal, setHeroReveal] = useState(false);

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
      const totalDurationMs = 5000;
      const intervalMs = 80;
      const increment = 100 / (totalDurationMs / intervalMs);

      const interval = setInterval(() => {
        currentProgress += increment;
        if (currentProgress >= 100) {
          currentProgress = 100;
          clearInterval(interval);
          setTimeout(() => {
            setIsLoadingApp(false);
            setTimeout(() => setHeroReveal(true), 100);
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
          navigate("/dashboard");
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

        <div style={{ position: "relative", width: "350px", height: "350px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ThreeDAnimation />
          
          <div style={{
            position: "absolute",
            width: "135px",
            height: "135px",
            borderRadius: "50%",
            background: "rgba(8, 12, 24, 0.85)",
            border: "2px solid #a855f7",
            boxShadow: "0 0 30px rgba(168, 85, 247, 0.5), inset 0 0 15px rgba(168, 85, 247, 0.25)",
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
              textShadow: "0 0 10px rgba(168, 85, 247, 0.6)"
            }}>
              {Math.round(progress)}%
            </span>
            <span style={{
              fontSize: "9px",
              fontWeight: "700",
              color: "#a855f7",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              marginTop: "4px"
            }}>
              {isLoadingApp ? `${Math.max(0, Math.ceil((100 - progress) / 20))}s left` : "Connecting"}
            </span>
          </div>
        </div>

        <div style={{ marginTop: "24px", textAlign: "center" }}>
          <p className="loading-status-text" style={{
            fontFamily: "'Courier New', Courier, monospace",
            fontSize: "14px",
            color: "#a855f7",
            textShadow: "0 0 8px rgba(168, 85, 247, 0.3)",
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
              Boot sequence completes in {Math.max(0, Math.ceil((100 - progress) / 20))} seconds...
            </p>
          )}
          <div style={{
            width: "200px",
            height: "3px",
            background: "rgba(168, 85, 247, 0.1)",
            borderRadius: "3px",
            marginTop: "12px",
            marginLeft: "auto",
            marginRight: "auto",
            overflow: "hidden"
          }}>
            <div style={{
              width: `${progress}%`,
              height: "100%",
              background: "linear-gradient(90deg, #a855f7 0%, #ec4899 100%)",
              transition: "width 0.08s linear",
              boxShadow: "0 0 8px rgba(236, 72, 153, 0.5)"
            }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="landing-page-shell" style={{ justifyContent: "flex-start", padding: "0 0 64px" }}>
      <div className="landing-glow landing-glow-one" />
      <div className="landing-glow landing-glow-two" />

      <header className="landing-header" style={{ position: "relative", top: "0", left: "0", right: "0", margin: "0 auto", padding: "26px 7vw" }}>
        <div className="brand-mark">
          <FaRocket />
          <span>Mini CRM</span>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "5px 12px",
            background: "linear-gradient(135deg, rgba(168, 85, 247, 0.18) 0%, rgba(236, 72, 153, 0.14) 100%)",
            border: "1px solid rgba(168, 85, 247, 0.3)",
            borderRadius: "999px",
            fontSize: "10px",
            color: "#a855f7",
            fontWeight: "800",
            letterSpacing: "0.08em",
          }}>
            3D
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button className="landing-login-btn" onClick={handleStartTransition} style={{ padding: "10px 18px", fontSize: "13px" }}>
            Open Dashboard
          </button>
          <button className="primary-action" onClick={handleStartTransition} style={{ minHeight: "42px", padding: "0 20px", fontSize: "13px" }}>
            Book Demo <FaArrowRight style={{ fontSize: "11px" }} />
          </button>
        </div>
      </header>

      <main style={{ position: "relative", zIndex: 2, width: "min(1200px, 100%)", margin: "0 auto", padding: "30px 7vw 0" }}>
        <section style={{
          display: "grid",
          gridTemplateColumns: "1.05fr 0.95fr",
          alignItems: "center",
          gap: "48px",
          opacity: heroReveal ? 1 : 0,
          transform: heroReveal ? "translateY(0)" : "translateY(24px)",
          transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
          minHeight: "560px",
        }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div className="eyebrow" style={{
              zIndex: 3,
              marginBottom: "18px",
              opacity: heroReveal ? 1 : 0,
              transform: heroReveal ? "translateY(0)" : "translateY(8px)",
              transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.1s",
            }}>
              ✦ Powered by 3D interactive visualizations
            </div>
            <h1 style={{
              zIndex: 3,
              marginBottom: "20px",
              fontSize: "clamp(2.6rem, 5vw, 4.6rem)",
              lineHeight: 0.98,
              letterSpacing: "-0.05em",
              margin: 0,
              textAlign: "left",
              background: "linear-gradient(180deg, #f8fafc 0%, #e2e8f0 40%, #94a3b8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: 800,
              opacity: heroReveal ? 1 : 0,
              transform: heroReveal ? "translateY(0)" : "translateY(14px)",
              transition: "all 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.18s",
            }}>
              Turn every lead <br />
              into <span style={{
                background: "linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #7c3aed 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}>momentum.</span>
            </h1>
            <p style={{
              zIndex: 3,
              textAlign: "left",
              color: "#a4a6c2",
              fontSize: "1.04rem",
              lineHeight: 1.75,
              margin: "22px 0 0",
              maxWidth: "520px",
              opacity: heroReveal ? 1 : 0,
              transform: heroReveal ? "translateY(0)" : "translateY(14px)",
              transition: "all 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.26s",
            }}>
              Track conversations, qualify opportunities, and close deals faster with an intelligent 3D-enhanced CRM built for modern revenue teams.
            </p>

            <div className="landing-actions" style={{ zIndex: 3, marginBottom: "0", marginTop: "28px", opacity: heroReveal ? 1 : 0, transform: heroReveal ? "translateY(0)" : "translateY(14px)", transition: "all 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.34s" }}>
              <button className="primary-action" onClick={handleStartTransition} style={{
                minHeight: "56px",
                padding: "0 28px",
                borderRadius: "14px",
                fontSize: "15px",
                fontWeight: 800,
                background: "linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #7c3aed 100%)",
                boxShadow: "0 18px 45px rgba(168, 85, 247, 0.35), 0 0 0 1px rgba(236, 72, 153, 0.25)",
              }}>
                Start Free Trial <FaArrowRight />
              </button>
              <button className="secondary-action" onClick={handleStartTransition} style={{
                minHeight: "56px",
                padding: "0 26px",
                borderRadius: "14px",
                fontSize: "15px",
                fontWeight: 700,
                background: "rgba(15, 23, 42, 0.75)",
                border: "1px solid rgba(148, 163, 184, 0.22)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
              }}>
                Watch 2-min Demo
              </button>
            </div>

            <div className="feature-row" style={{ zIndex: 3, marginTop: "36px", gap: "10px", opacity: heroReveal ? 1 : 0, transform: heroReveal ? "translateY(0)" : "translateY(14px)", transition: "all 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.42s" }}>
              {[
                { icon: FaArrowUp, text: "Live sales insights", color: "#ec4899" },
                { icon: FaShieldAlt, text: "Secure workspace", color: "#8b5cf6" },
                { icon: FaBolt, text: "AI assisted", color: "#a855f7" },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.text} className="feature-pill" style={{
                    gap: "8px",
                    padding: "9px 14px",
                    borderRadius: "999px",
                    background: "rgba(15, 23, 42, 0.7)",
                    border: `1px solid ${f.color}22`,
                    color: "#e2e8f0",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}>
                    <Icon style={{ color: f.color, fontSize: "12px" }} />
                    <span>{f.text}</span>
                  </div>
                );
              })}
            </div>

            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "22px",
              marginTop: "38px",
              paddingTop: "24px",
              borderTop: "1px solid rgba(148, 163, 184, 0.08)",
              opacity: heroReveal ? 1 : 0,
              transform: heroReveal ? "translateY(0)" : "translateY(14px)",
              transition: "all 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.5s",
            }}>
              <div style={{ display: "flex", alignItems: "center" }}>
                {["#ec4899", "#8b5cf6", "#a855f7", "#fbbf24"].map((c, i) => (
                  <div key={c} style={{
                    width: "30px",
                    height: "30px",
                    borderRadius: "50%",
                    background: `linear-gradient(135deg, ${c} 0%, ${c}aa 100%)`,
                    border: "2px solid #070a13",
                    marginLeft: i === 0 ? 0 : "-9px",
                    zIndex: 4 - i,
                    boxShadow: `0 0 10px ${c}44`,
                  }} />
                ))}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "4px", marginBottom: "2px" }}>
                  {[1,2,3,4,5].map((s) => (
                    <span key={s} style={{ color: "#fbbf24", fontSize: "12px" }}>★</span>
                  ))}
                  <span style={{ color: "#e2e8f0", fontSize: "12px", fontWeight: 700, marginLeft: "4px" }}>4.9</span>
                </div>
                <div style={{ color: "#a4a6c2", fontSize: "11px", fontWeight: 500 }}>
                  Loved by <span style={{ color: "#ec4899", fontWeight: 700 }}>2,000+</span> revenue teams
                </div>
              </div>
            </div>
          </div>

          <div style={{
            position: "relative",
            minHeight: "560px",
            opacity: heroReveal ? 1 : 0,
            transform: heroReveal ? "translateY(0) scale(1)" : "translateY(20px) scale(0.98)",
            transition: "all 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.2s",
          }}>
            <div style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "110%",
              height: "110%",
              background: "radial-gradient(ellipse, rgba(34, 211, 238, 0.14) 0%, rgba(96, 165, 250, 0.08) 35%, transparent 70%)",
              filter: "blur(40px)",
              pointerEvents: "none",
            }} />
            <div style={{
              position: "relative",
              zIndex: 2,
              width: "100%",
              height: "100%",
            }}>
              <ThreeDFloatingCards />
            </div>

            <div style={{
              position: "absolute",
              bottom: "4%",
              left: "2%",
              background: "rgba(8, 12, 24, 0.85)",
              border: "1px solid rgba(34, 211, 238, 0.22)",
              borderRadius: "14px",
              padding: "14px 16px",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              zIndex: 5,
              boxShadow: "0 16px 40px rgba(0,0,0,0.4)",
              animation: "floatCard 6s ease-in-out infinite",
            }}>
              <div style={{
                width: "36px", height: "36px", borderRadius: "10px",
                background: "rgba(52, 211, 153, 0.18)",
                display: "inline-flex", alignItems: "center", justifyContent: "center",
              }}>
                <FaChartLine style={{ color: "#34d399", fontSize: "14px" }} />
              </div>
              <div>
                <div style={{ fontSize: "10px", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>Conversion</div>
                <div style={{ fontSize: "16px", fontWeight: 800, color: "#f8fafc", lineHeight: 1 }}>+34.2%</div>
              </div>
            </div>

            <div style={{
              position: "absolute",
              top: "6%",
              right: "0%",
              background: "rgba(8, 12, 24, 0.85)",
              border: "1px solid rgba(167, 139, 250, 0.22)",
              borderRadius: "14px",
              padding: "14px 16px",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              zIndex: 5,
              boxShadow: "0 16px 40px rgba(0,0,0,0.4)",
              animation: "floatCard 6s ease-in-out infinite 1.5s",
            }}>
              <div style={{
                width: "36px", height: "36px", borderRadius: "10px",
                background: "rgba(167, 139, 250, 0.18)",
                display: "inline-flex", alignItems: "center", justifyContent: "center",
              }}>
                <FaUsers style={{ color: "#a78bfa", fontSize: "14px" }} />
              </div>
              <div>
                <div style={{ fontSize: "10px", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>Active Leads</div>
                <div style={{ fontSize: "16px", fontWeight: 800, color: "#f8fafc", lineHeight: 1 }}>1,284</div>
              </div>
            </div>
          </div>
        </section>

        <section style={{
          marginTop: "80px",
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "20px",
          opacity: heroReveal ? 1 : 0,
          transform: heroReveal ? "translateY(0)" : "translateY(20px)",
          transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.6s",
        }}>
          {[
            {
              icon: FaBolt,
              title: "3D Pipeline Maps",
              desc: "Visualize your entire revenue flow in an interactive 3D space — spot bottlenecks instantly.",
              accent: "#ec4899",
              delay: 0,
            },
            {
              icon: FaShieldAlt,
              title: "AI Deal Scoring",
              desc: "Intelligent scoring surfaces the hottest leads automatically, prioritizing reps' time.",
              accent: "#8b5cf6",
              delay: 0.08,
            },
            {
              icon: FaChartLine,
              title: "Realtime Analytics",
              desc: "Comprehensive dashboards with live metrics, forecasts, and exportable reports.",
              accent: "#a855f7",
              delay: 0.16,
            },
          ].map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={f.title} style={{
                position: "relative",
                background: "rgba(15, 23, 42, 0.7)",
                border: "1px solid rgba(148, 163, 184, 0.12)",
                borderRadius: "18px",
                padding: "28px 26px",
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
                overflow: "hidden",
                transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                cursor: "pointer",
              }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.borderColor = `${f.accent}55`;
                  e.currentTarget.style.boxShadow = `0 24px 55px rgba(0,0,0,0.45), 0 0 40px ${f.accent}18`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = "rgba(148, 163, 184, 0.12)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div style={{
                  position: "absolute",
                  top: "-30%",
                  right: "-20%",
                  width: "200px",
                  height: "200px",
                  borderRadius: "50%",
                  background: `radial-gradient(circle, ${f.accent}18 0%, transparent 70%)`,
                  pointerEvents: "none",
                  transition: "transform 0.5s ease",
                }} />
                <div style={{
                  width: "46px",
                  height: "46px",
                  borderRadius: "13px",
                  background: `linear-gradient(135deg, ${f.accent}26 0%, ${f.accent}12 100%)`,
                  border: `1px solid ${f.accent}33`,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "18px",
                  position: "relative",
                }}>
                  <Icon style={{ color: f.accent, fontSize: "18px" }} />
                </div>
                <h3 style={{
                  margin: "0 0 10px",
                  fontSize: "17px",
                  fontWeight: 800,
                  color: "#f8fafc",
                  letterSpacing: "-0.01em",
                  position: "relative",
                }}>{f.title}</h3>
                <p style={{
                  margin: 0,
                  color: "rgba(148, 163, 184, 0.9)",
                  fontSize: "13px",
                  lineHeight: 1.7,
                  position: "relative",
                }}>{f.desc}</p>
                <div style={{
                  marginTop: "18px",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "12px",
                  fontWeight: 700,
                  color: f.accent,
                  position: "relative",
                }}>
                  Learn more <FaArrowRight style={{ fontSize: "10px" }} />
                </div>
              </div>
            );
          })}
        </section>

        <section style={{
          marginTop: "80px",
          textAlign: "center",
          padding: "56px 40px",
          background: "linear-gradient(135deg, rgba(34, 211, 238, 0.1) 0%, rgba(96, 165, 250, 0.08) 50%, rgba(167, 139, 250, 0.08) 100%)",
          border: "1px solid rgba(34, 211, 238, 0.18)",
          borderRadius: "22px",
          position: "relative",
          overflow: "hidden",
        }}>
          <div style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "80%",
            height: "220%",
            background: "radial-gradient(ellipse, rgba(34, 211, 238, 0.08) 0%, transparent 60%)",
            pointerEvents: "none",
          }} />
          <h2 style={{
            margin: "0 auto 12px",
            fontSize: "clamp(1.6rem, 3.2vw, 2.4rem)",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
            maxWidth: "620px",
            background: "linear-gradient(135deg, #f8fafc 0%, #cbd5e1 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            position: "relative",
          }}>
            Ready to transform how your team closes?
          </h2>
          <p style={{
            margin: "0 auto 28px",
            maxWidth: "520px",
            color: "rgba(148, 163, 184, 0.95)",
            fontSize: "14px",
            lineHeight: 1.7,
            position: "relative",
          }}>
            Start your free 14-day trial. No credit card required. Set up in under 2 minutes.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap", position: "relative" }}>
            <button className="primary-action" onClick={handleStartTransition} style={{
              minHeight: "54px",
              padding: "0 30px",
              borderRadius: "14px",
              fontSize: "15px",
              fontWeight: 800,
              background: "linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #7c3aed 100%)",
              boxShadow: "0 18px 45px rgba(168, 85, 247, 0.35)",
            }}>
              Start free trial <FaArrowRight />
            </button>
            <button className="secondary-action" onClick={handleStartTransition} style={{
              minHeight: "54px",
              padding: "0 26px",
              borderRadius: "14px",
              fontSize: "15px",
              fontWeight: 700,
              background: "rgba(15, 23, 42, 0.7)",
              border: "1px solid rgba(148, 163, 184, 0.2)",
            }}>
              Talk to sales
            </button>
          </div>
        </section>
      </main>

      <style>{`
        @keyframes floatCard {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
}

export default LandingPage;
