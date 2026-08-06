import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from "chart.js";
import { FaUsers, FaUserPlus, FaPhoneAlt, FaCheckCircle, FaCalendarAlt, FaHistory } from "react-icons/fa";
import { getActivities } from "../services/api";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function Dashboard({ leads = [], refreshLeads }) {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const data = await getActivities();
        setActivities(data);
      } catch (err) {
        console.error("Failed to fetch activities:", err);
      }
    };
    fetchActivities();
    if (refreshLeads) refreshLeads();
  }, [refreshLeads]);

  // Compute stats
  const totalLeads = leads.length;
  const newLeads = leads.filter(l => l.status === "New").length;
  const contactedLeads = leads.filter(l => l.status === "Contacted").length;
  const convertedLeads = leads.filter(l => l.status === "Converted").length;

  // Filter upcoming follow-ups
  const upcomingFollowUps = leads
    .filter(l => l.followUpDate && new Date(l.followUpDate) >= new Date())
    .sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate))
    .slice(0, 5);

  // Filter Today's Follow-ups
  const todayStr = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
  const todayFollowUps = leads.filter(l => l.followUpDate === todayStr);

  // Group leads by month for the line chart
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // Initialize counts for past 6 months
  const chartLabels = [];
  const chartDataValues = [];

  const today = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    chartLabels.push(months[d.getMonth()]);

    // Count leads created in this month
    const count = leads.filter(l => {
      if (!l.createdAt) return false;
      const createdDate = new Date(l.createdAt);
      return createdDate.getMonth() === d.getMonth() && createdDate.getFullYear() === d.getFullYear();
    }).length;

    chartDataValues.push(count);
  }

  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        label: "Leads Acquired",
        data: chartDataValues,
        fill: true,
        backgroundColor: "rgba(6, 182, 212, 0.15)",
        borderColor: "#06b6d4",
        borderWidth: 3,
        tension: 0.4,
        pointBackgroundColor: "#06b6d4",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointHoverRadius: 6
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        mode: "index",
        intersect: false
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: "#94a3b8"
        }
      },
      y: {
        grid: {
          color: "rgba(255, 255, 255, 0.08)"
        },
        ticks: {
          color: "#94a3b8",
          stepSize: 1
        }
      }
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
      <div>
        <h1 style={{ fontSize: "28px", fontWeight: "700", color: "var(--text-main)", margin: 0 }}>Welcome, Admin 👋</h1>
        <p style={{ color: "var(--text-muted)", marginTop: "4px" }}>Here's what is happening with your sales pipeline today.</p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "24px" }}>
        <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border-light)", padding: "24px", borderRadius: "12px", display: "flex", alignItems: "center", gap: "20px", boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)", backdropFilter: "var(--glass-blur)" }}>
          <div style={{ background: "rgba(6, 182, 212, 0.15)", color: "var(--accent-cyan)", padding: "16px", borderRadius: "10px", fontSize: "24px", display: "flex" }}>
            <FaUsers />
          </div>
          <div>
            <h4 style={{ margin: 0, color: "var(--text-muted)", fontSize: "14px", fontWeight: "500" }}>Total Leads</h4>
            <h2 style={{ margin: "4px 0 0 0", color: "var(--text-main)", fontSize: "28px", fontWeight: "700" }}>{totalLeads}</h2>
          </div>
        </div>

        <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border-light)", padding: "24px", borderRadius: "12px", display: "flex", alignItems: "center", gap: "20px", boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)", backdropFilter: "var(--glass-blur)" }}>
          <div style={{ background: "rgba(59, 130, 246, 0.15)", color: "var(--accent-indigo)", padding: "16px", borderRadius: "10px", fontSize: "24px", display: "flex" }}>
            <FaUserPlus />
          </div>
          <div>
            <h4 style={{ margin: 0, color: "var(--text-muted)", fontSize: "14px", fontWeight: "500" }}>New Leads</h4>
            <h2 style={{ margin: "4px 0 0 0", color: "var(--text-main)", fontSize: "28px", fontWeight: "700" }}>{newLeads}</h2>
          </div>
        </div>

        <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border-light)", padding: "24px", borderRadius: "12px", display: "flex", alignItems: "center", gap: "20px", boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)", backdropFilter: "var(--glass-blur)" }}>
          <div style={{ background: "rgba(245, 158, 11, 0.15)", color: "#fbbf24", padding: "16px", borderRadius: "10px", fontSize: "24px", display: "flex" }}>
            <FaPhoneAlt />
          </div>
          <div>
            <h4 style={{ margin: 0, color: "var(--text-muted)", fontSize: "14px", fontWeight: "500" }}>Contacted</h4>
            <h2 style={{ margin: "4px 0 0 0", color: "var(--text-main)", fontSize: "28px", fontWeight: "700" }}>{contactedLeads}</h2>
          </div>
        </div>

        <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border-light)", padding: "24px", borderRadius: "12px", display: "flex", alignItems: "center", gap: "20px", boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)", backdropFilter: "var(--glass-blur)" }}>
          <div style={{ background: "rgba(16, 185, 129, 0.15)", color: "#4ade80", padding: "16px", borderRadius: "10px", fontSize: "24px", display: "flex" }}>
            <FaCheckCircle />
          </div>
          <div>
            <h4 style={{ margin: 0, color: "var(--text-muted)", fontSize: "14px", fontWeight: "500" }}>Converted</h4>
            <h2 style={{ margin: "4px 0 0 0", color: "var(--text-main)", fontSize: "28px", fontWeight: "700" }}>{convertedLeads}</h2>
          </div>
        </div>
      </div>

      {/* Main Charts & Side Panels */}
      <div style={{ display: "grid", gridTemplateColumns: "1.8fr 1.2fr", gap: "24px", alignItems: "start" }}>
        {/* Growth Chart */}
        <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border-light)", padding: "24px", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)", display: "flex", flexDirection: "column", backdropFilter: "var(--glass-blur)", minHeight: "360px" }}>
          <h3 style={{ margin: "0 0 20px 0", color: "var(--text-main)", fontSize: "16px", fontWeight: "600" }}>Monthly Growth 📈</h3>
          <div style={{ flex: 1, minHeight: "260px", position: "relative" }}>
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>

        {/* Side Panel: Today's Follow-ups and Upcoming Follow-ups */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Today's Follow-ups */}
          <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border-light)", padding: "24px", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)", backdropFilter: "var(--glass-blur)" }}>
            <h3 style={{ margin: "0 0 20px 0", color: "var(--text-main)", fontSize: "16px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px" }}>
              <FaCalendarAlt style={{ color: "#fbbf24" }} /> Today's Follow-ups ⏰
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {todayFollowUps.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: "13px", textAlign: "center", padding: "10px 0" }}>No follow-ups scheduled for today.</p>
              ) : (
                todayFollowUps.map(lead => {
                  const todayMeet = (lead.meetings || []).find(m => m.date === todayStr);
                  const timeStr = todayMeet ? todayMeet.time : "All Day";
                  return (
                    <div
                      key={lead.id}
                      onClick={() => navigate(`/leads/details/${lead.id}`)}
                      style={{
                        padding: "12px",
                        background: "rgba(251, 191, 36, 0.06)",
                        borderRadius: "8px",
                        border: "1px solid rgba(251, 191, 36, 0.2)",
                        cursor: "pointer",
                        transition: "transform 0.15s, border-color 0.15s"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-1px)";
                        e.currentTarget.style.borderColor = "#fbbf24";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "none";
                        e.currentTarget.style.borderColor = "rgba(251, 191, 36, 0.2)";
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontWeight: "700", fontSize: "13px", color: "var(--text-main)" }}>{lead.fullName}</span>
                        <span style={{
                          fontSize: "10px",
                          padding: "2px 8px",
                          borderRadius: "12px",
                          background: "rgba(251, 191, 36, 0.15)",
                          color: "#fbbf24",
                          fontWeight: "700"
                        }}>
                          {timeStr}
                        </span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "var(--text-muted)", marginTop: "6px" }}>
                        <span>{lead.company || "No Company"}</span>
                        <span style={{ color: "var(--accent-cyan)" }}>{lead.serviceType}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Upcoming Follow-ups */}
          <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border-light)", padding: "24px", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)", backdropFilter: "var(--glass-blur)" }}>
            <h3 style={{ margin: "0 0 20px 0", color: "var(--text-main)", fontSize: "16px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px" }}>
              <FaCalendarAlt style={{ color: "var(--accent-cyan)" }} /> Upcoming Follow-ups
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {upcomingFollowUps.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: "13px", textAlign: "center", padding: "20px 0" }}>No upcoming follow-ups scheduled.</p>
              ) : (
                upcomingFollowUps.map(lead => (
                  <div
                    key={lead.id}
                    onClick={() => navigate(`/leads/details/${lead.id}`)}
                    style={{
                      padding: "12px",
                      background: "var(--bg-secondary)",
                      borderRadius: "8px",
                      border: "1px solid var(--border-light)",
                      cursor: "pointer",
                      transition: "transform 0.15s, border-color 0.15s"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-1px)";
                      e.currentTarget.style.borderColor = "var(--accent-cyan)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "none";
                      e.currentTarget.style.borderColor = "var(--border-light)";
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: "600", fontSize: "13px", color: "var(--text-main)" }}>{lead.fullName}</span>
                      <span style={{
                        fontSize: "11px",
                        padding: "2px 8px",
                        borderRadius: "12px",
                        background: lead.priority === "High" ? "rgba(239, 68, 68, 0.2)" : lead.priority === "Medium" ? "rgba(245, 158, 11, 0.2)" : "rgba(255, 255, 255, 0.08)",
                        color: lead.priority === "High" ? "#ef4444" : lead.priority === "Medium" ? "#fbbf24" : "var(--text-muted)",
                        fontWeight: "600"
                      }}>
                        {lead.priority}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "var(--text-muted)", marginTop: "6px" }}>
                      <span>{lead.company}</span>
                      <span style={{ color: "var(--accent-cyan)", fontWeight: "500" }}>{lead.followUpDate}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div style={{ background: "var(--bg-panel)", border: "1px solid var(--border-light)", padding: "24px", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)", backdropFilter: "var(--glass-blur)" }}>
        <h3 style={{ margin: "0 0 20px 0", color: "var(--text-main)", fontSize: "16px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px" }}>
          <FaHistory style={{ color: "var(--accent-cyan)" }} /> Recent Activities
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {activities.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>No recent activities recorded.</p>
          ) : (
            activities.slice(0, 5).map(act => (
              <div key={act.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "12px", borderBottom: "1px solid var(--border-light)" }}>
                <span style={{ fontSize: "14px", color: "var(--text-main)" }}>{act.text}</span>
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                  {new Date(act.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;