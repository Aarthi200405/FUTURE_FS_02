import React, { useEffect } from "react";
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from "react-icons/fa";

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const getIcon = () => {
    switch (type) {
      case "success": return <FaCheckCircle style={{ color: "#10b981", fontSize: "18px" }} />;
      case "error": return <FaExclamationCircle style={{ color: "#ef4444", fontSize: "18px" }} />;
      default: return <FaInfoCircle style={{ color: "#06b6d4", fontSize: "18px" }} />;
    }
  };

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: "12px",
      background: "rgba(15, 23, 42, 0.85)",
      border: `1px solid ${type === "success" ? "rgba(16, 185, 129, 0.3)" : type === "error" ? "rgba(239, 68, 68, 0.3)" : "rgba(6, 182, 212, 0.3)"}`,
      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.35)",
      backdropFilter: "blur(12px)",
      padding: "14px 20px",
      borderRadius: "10px",
      color: "#f8fafc",
      fontSize: "14px",
      fontWeight: "500",
      pointerEvents: "auto",
      animation: "slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      minWidth: "280px",
      justifyContent: "space-between"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {getIcon()}
        <span>{message}</span>
      </div>
      <button 
        onClick={onClose} 
        style={{
          background: "transparent",
          border: "none",
          color: "#94a3b8",
          cursor: "pointer",
          display: "flex",
          padding: "2px",
          marginLeft: "10px"
        }}
      >
        <FaTimes size={14} />
      </button>
    </div>
  );
}
