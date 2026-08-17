import React from "react";
import { FaChartLine, FaUsers, FaShieldAlt, FaBolt, FaTimes, FaStar } from "react-icons/fa";

function TodaysUpdateModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: "fixed",
      top: 0, left: 0, right: 0, bottom: 0,
      background: "rgba(15, 23, 42, 0.6)",
      backdropFilter: "blur(4px)",
      WebkitBackdropFilter: "blur(4px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 9999,
      animation: "fadeInModal 0.2s ease-out"
    }}>
      <style>
        {`
          @keyframes fadeInModal {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes slideUpModal {
            from { opacity: 0; transform: translateY(20px) scale(0.95); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
          @keyframes popFeature {
            from { opacity: 0; transform: translateX(-10px); }
            to { opacity: 1; transform: translateX(0); }
          }
        `}
      </style>
      <div style={{
        background: "var(--bg-panel)",
        width: "90%",
        maxWidth: "520px",
        borderRadius: "20px",
        border: "1px solid var(--border-light)",
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
        overflow: "hidden",
        animation: "slideUpModal 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards"
      }}>
        {/* Header */}
        <div style={{
          position: "relative",
          background: "linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #7c3aed 100%)",
          padding: "30px",
          color: "white",
          textAlign: "center"
        }}>
          <button 
            onClick={onClose}
            style={{
              position: "absolute",
              top: "16px", right: "16px",
              background: "rgba(0,0,0,0.2)",
              border: "none",
              color: "white",
              width: "32px", height: "32px",
              borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer",
              transition: "background 0.2s"
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = "rgba(0,0,0,0.4)"}
            onMouseLeave={(e) => e.currentTarget.style.background = "rgba(0,0,0,0.2)"}
          >
            <FaTimes />
          </button>
          
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "56px", height: "56px",
            background: "rgba(255,255,255,0.2)",
            borderRadius: "16px",
            marginBottom: "16px",
            backdropFilter: "blur(10px)"
          }}>
            <FaStar size={26} color="#fff" />
          </div>
          <h2 style={{ margin: 0, fontSize: "24px", fontWeight: "800", letterSpacing: "-0.02em" }}>
            Today's Update
          </h2>
          <p style={{ margin: "8px 0 0", color: "rgba(255,255,255,0.9)", fontSize: "14px" }}>
            See what's new in LeadFlow CRM version 1.1
          </p>
        </div>

        {/* Content */}
        <div style={{ padding: "24px 30px 30px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {[
            { icon: FaChartLine, title: "Real-time Pipeline Visibility", sub: "Track every lead as it moves through your funnel instantly.", color: "#3b82f6" },
            { icon: FaUsers, title: "Team Collaboration Tools", sub: "Assign, track, and sync across your entire organization seamlessly.", color: "#10b981" },
            { icon: FaShieldAlt, title: "Enterprise-grade Security", sub: "End-to-end encrypted data & access controls for peace of mind.", color: "#f59e0b" },
            { icon: FaBolt, title: "Instant AI-powered Insights", sub: "Smart recommendations to help you close more deals.", color: "#8b5cf6" },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  padding: "16px",
                  background: "var(--bg-secondary)",
                  borderRadius: "12px",
                  border: "1px solid var(--border-light)",
                  opacity: 0,
                  animation: `popFeature 0.4s cubic-bezier(0.16, 1, 0.3, 1) ${0.1 + i * 0.08}s forwards`
                }}
              >
                <div style={{
                  width: "44px", height: "44px",
                  borderRadius: "10px",
                  background: `${item.color}15`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0
                }}>
                  <Icon size={20} color={item.color} />
                </div>
                <div>
                  <h4 style={{ margin: "0 0 4px", fontSize: "15px", color: "var(--text-main)", fontWeight: "600" }}>{item.title}</h4>
                  <p style={{ margin: 0, fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.4 }}>{item.sub}</p>
                </div>
              </div>
            );
          })}

          <button 
            onClick={onClose}
            style={{
              marginTop: "16px",
              width: "100%",
              padding: "14px",
              background: "linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #7c3aed 100%)",
              color: "white",
              border: "none",
              borderRadius: "12px",
              fontSize: "15px",
              fontWeight: "700",
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(168, 85, 247, 0.3)"
            }}
          >
            Got it, thanks!
          </button>
        </div>
      </div>
    </div>
  );
}

export default TodaysUpdateModal;
