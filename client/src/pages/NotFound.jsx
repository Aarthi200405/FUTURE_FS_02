import { Link } from "react-router-dom";
import { FaHome, FaExclamationTriangle } from "react-icons/fa";

function NotFound() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "32px",
      background: "linear-gradient(135deg, #f8fafc 0%, #eef4ff 100%)"
    }}>
      <div style={{
        maxWidth: "520px",
        width: "100%",
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "20px",
        boxShadow: "0 20px 60px rgba(15, 23, 42, 0.08)",
        padding: "40px 32px",
        textAlign: "center"
      }}>
        <div style={{
          width: "72px",
          height: "72px",
          borderRadius: "50%",
          background: "rgba(37, 99, 235, 0.12)",
          color: "#2563eb",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "28px",
          marginBottom: "20px"
        }}>
          <FaExclamationTriangle />
        </div>
        <h1 style={{ fontSize: "38px", fontWeight: "800", color: "#0f172a", margin: "0 0 8px" }}>Oops! 404</h1>
        <p style={{ fontSize: "16px", color: "#64748b", margin: "0 0 24px", lineHeight: "1.6" }}>
          The page you are looking for seems to have wandered off the pipeline.
        </p>
        <Link to="/" style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
          color: "#ffffff",
          padding: "12px 20px",
          borderRadius: "10px",
          textDecoration: "none",
          fontWeight: "600"
        }}>
          <FaHome /> Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
