import { useContext, useState } from "react";
import { FaBell, FaUserCircle, FaSearch, FaMoon, FaSun } from "react-icons/fa";
import { AuthContext } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import "../../styles/Navbar.css";
import TodaysUpdateModal from "../TodaysUpdateModal";
import { FaStar } from "react-icons/fa";

function Navbar({ searchQuery, setSearchQuery }) {
  const { user } = useContext(AuthContext);
  const { theme, toggleTheme } = useTheme();
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  return (
    <nav className="navbar" style={{
      background: "var(--bg-panel)",
      borderBottom: "1px solid var(--border-light)",
      color: "var(--text-main)",
      boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)"
    }}>
      <div className="logo">
        <h2 style={{
          background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          fontWeight: "800",
          fontSize: "20px"
        }}>
          LeadFlow CRM
        </h2>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
        {setSearchQuery && (
          <div style={{
            display: "flex",
            alignItems: "center",
            background: "var(--bg-secondary)",
            borderRadius: "8px",
            padding: "8px 14px",
            border: "1px solid var(--border-light)"
          }}>
            <FaSearch style={{ color: "var(--text-muted)", marginRight: "10px" }} />
            <input
              type="text"
              placeholder="Search leads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: "none",
                outline: "none",
                background: "transparent",
                color: "var(--text-main)",
                fontSize: "14px",
                width: "200px"
              }}
            />
          </div>
        )}

        <div className="navbar-right" style={{ color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "14px" }}>
          <button
            onClick={() => setIsUpdateModalOpen(true)}
            style={{
              background: "linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(236, 72, 153, 0.15) 100%)",
              color: "#a855f7",
              padding: "8px 16px",
              borderRadius: "999px",
              fontSize: "12px",
              fontWeight: "700",
              cursor: "pointer",
              border: "1px solid rgba(168, 85, 247, 0.3)",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "linear-gradient(135deg, rgba(168, 85, 247, 0.25) 0%, rgba(236, 72, 153, 0.25) 100%)";
              e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(236, 72, 153, 0.15) 100%)";
              e.currentTarget.style.transform = "none";
            }}
          >
            <FaStar size={14} />
            Today's Update
          </button>
          
          <button
            onClick={toggleTheme}
            style={{
              border: "none",
              background: "var(--bg-secondary)",
              color: "var(--text-main)",
              cursor: "pointer",
              borderRadius: "999px",
              width: "38px",
              height: "38px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center"
            }}
            aria-label="Toggle theme"
          >
            {theme === "light" ? <FaMoon /> : <FaSun />}
          </button>

          <div style={{ position: "relative", cursor: "pointer" }}>
            <FaBell className="icon" style={{ fontSize: "19px", color: "var(--text-muted)" }} />
            <span style={{
              position: "absolute",
              top: "-5px",
              right: "-5px",
              background: "#ef4444",
              width: "8px",
              height: "8px",
              borderRadius: "50%"
            }}></span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", borderLeft: "1px solid var(--border-light)", paddingLeft: "20px" }}>
            <FaUserCircle className="icon" style={{ fontSize: "24px", color: "#2563eb" }} />
            <span style={{
              fontSize: "14px",
              fontWeight: "600",
              color: "var(--text-main)",
              background: "transparent",
              padding: 0,
              border: "none"
            }}>
              {user?.name || "Admin"}
            </span>
          </div>
        </div>
      </div>
      
      <TodaysUpdateModal 
        isOpen={isUpdateModalOpen} 
        onClose={() => setIsUpdateModalOpen(false)} 
      />
    </nav>
  );
}

export default Navbar;
