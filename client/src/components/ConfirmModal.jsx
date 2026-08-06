import React from "react";
import { FaExclamationTriangle, FaTrash, FaTimes } from "react-icons/fa";

export default function ConfirmModal({ isOpen, title, message, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(3, 7, 18, 0.75)",
      backdropFilter: "blur(8px)",
      WebkitBackdropFilter: "blur(8px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 10000,
      animation: "fadeIn 0.2s ease-out"
    }}>
      <div style={{
        background: "rgba(20, 26, 46, 0.95)",
        border: "1px solid rgba(239, 68, 68, 0.3)",
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.5), 0 0 20px rgba(239, 68, 68, 0.1)",
        borderRadius: "16px",
        padding: "30px",
        width: "90%",
        maxWidth: "480px",
        position: "relative",
        animation: "scaleUp 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        color: "#f8fafc"
      }}>
        {/* Close Button */}
        <button 
          onClick={onCancel}
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            background: "transparent",
            border: "none",
            color: "#94a3b8",
            cursor: "pointer",
            display: "flex"
          }}
        >
          <FaTimes size={16} />
        </button>

        {/* Warning Icon & Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px" }}>
          <div style={{
            background: "rgba(239, 68, 68, 0.15)",
            color: "#ef4444",
            width: "50px",
            height: "50px",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "22px",
            flexShrink: 0
          }}>
            <FaExclamationTriangle />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700" }}>{title || "Confirm Action"}</h3>
            <p style={{ margin: "4px 0 0 0", color: "#94a3b8", fontSize: "14px" }}>This action cannot be undone.</p>
          </div>
        </div>

        {/* Body Message */}
        <div style={{ fontSize: "14px", color: "#cbd5e1", lineHeight: "1.6", marginBottom: "28px" }}>
          {message || "Are you sure you want to proceed?"}
        </div>

        {/* Buttons */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
          <button
            onClick={onCancel}
            style={{
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              color: "#cbd5e1",
              padding: "10px 20px",
              borderRadius: "8px",
              fontWeight: "600",
              fontSize: "13px",
              cursor: "pointer",
              transition: "all 0.15s"
            }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)"}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            style={{
              background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
              border: "none",
              color: "#ffffff",
              padding: "10px 20px",
              borderRadius: "8px",
              fontWeight: "600",
              fontSize: "13px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              boxShadow: "0 4px 15px rgba(239, 68, 68, 0.25)",
              transition: "all 0.15s"
            }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
            onMouseLeave={e => e.currentTarget.style.transform = "none"}
          >
            <FaTrash size={12} /> Confirm Delete
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleUp {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
