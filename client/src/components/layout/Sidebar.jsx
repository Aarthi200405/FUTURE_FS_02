import { NavLink } from "react-router-dom";
import {
  FaTachometerAlt,
  FaUserPlus,
  FaUsers,
  FaChartBar,
  FaCog,
  FaSignOutAlt
} from "react-icons/fa";
import "../../styles/Sidebar.css";

function Sidebar({ onLogout }) {
  return (
    <aside className="sidebar" style={{
      width: "250px",
      background: "var(--bg-secondary)",
      borderRight: "1px solid var(--border-light)",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "24px 0"
    }}>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        <li>
          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "14px 24px",
              color: isActive ? "#3b82f6" : "var(--text-muted)",
              textDecoration: "none",
              fontWeight: isActive ? "600" : "500",
              fontSize: "14px",
              borderLeft: isActive ? "4px solid #3b82f6" : "4px solid transparent",
              background: isActive ? "rgba(59, 130, 246, 0.12)" : "transparent",
              transition: "all 0.2s"
            })}
          >
            <FaTachometerAlt />
            <span>Dashboard</span>
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/leads"
            end
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "14px 24px",
              color: isActive ? "#3b82f6" : "var(--text-muted)",
              textDecoration: "none",
              fontWeight: isActive ? "600" : "500",
              fontSize: "14px",
              borderLeft: isActive ? "4px solid #3b82f6" : "4px solid transparent",
              background: isActive ? "rgba(59, 130, 246, 0.12)" : "transparent",
              transition: "all 0.2s"
            })}
          >
            <FaUsers />
            <span>Leads</span>
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/leads/add"
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "14px 24px",
              color: isActive ? "#3b82f6" : "var(--text-muted)",
              textDecoration: "none",
              fontWeight: isActive ? "600" : "500",
              fontSize: "14px",
              borderLeft: isActive ? "4px solid #3b82f6" : "4px solid transparent",
              background: isActive ? "rgba(59, 130, 246, 0.12)" : "transparent",
              transition: "all 0.2s"
            })}
          >
            <FaUserPlus />
            <span>Add Lead</span>
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/reports"
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "14px 24px",
              color: isActive ? "#3b82f6" : "var(--text-muted)",
              textDecoration: "none",
              fontWeight: isActive ? "600" : "500",
              fontSize: "14px",
              borderLeft: isActive ? "4px solid #3b82f6" : "4px solid transparent",
              background: isActive ? "rgba(59, 130, 246, 0.12)" : "transparent",
              transition: "all 0.2s"
            })}
          >
            <FaChartBar />
            <span>Reports</span>
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/settings"
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "14px 24px",
              color: isActive ? "#3b82f6" : "var(--text-muted)",
              textDecoration: "none",
              fontWeight: isActive ? "600" : "500",
              fontSize: "14px",
              borderLeft: isActive ? "4px solid #3b82f6" : "4px solid transparent",
              background: isActive ? "rgba(59, 130, 246, 0.12)" : "transparent",
              transition: "all 0.2s"
            })}
          >
            <FaCog />
            <span>Settings</span>
          </NavLink>
        </li>
      </ul>

      <div style={{ padding: "0 24px" }}>
        <button
          onClick={onLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            width: "100%",
            background: "transparent",
            border: "none",
            color: "#ef4444",
            cursor: "pointer",
            padding: "12px 0",
            fontSize: "14px",
            fontWeight: "600",
            transition: "opacity 0.2s"
          }}
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
