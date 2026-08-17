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
import { FaUsers, FaUserPlus, FaPhoneAlt, FaCheckCircle, FaCalendarAlt, FaHistory, FaProjectDiagram, FaArrowUp } from "react-icons/fa";
import { getActivities } from "../services/api";
import ThreeDPipeline from "../components/ThreeDPipeline";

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
  const [cardReveal, setCardReveal] = useState(false);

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
    const t = setTimeout(() => setCardReveal(true), 100);
    return () => clearTimeout(t);
  }, [refreshLeads]);

  const totalLeads = leads.length;
  const newLeads = leads.filter(l => l.status === "New").length;
  const contactedLeads = leads.filter(l => l.status === "Contacted").length;
  const convertedLeads = leads.filter(l => l.status === "Converted").length;
  const conversionRate = totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(1) : "0.0";

  const upcomingFollowUps = leads
    .filter(l => l.followUpDate && new Date(l.followUpDate) >= new Date())
    .sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate))
    .slice(0, 5);

  const todayStr = new Date().toLocaleDateString('en-CA');
  const todayFollowUps = leads.filter(l => l.followUpDate === todayStr);

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const chartLabels = [];
  const chartDataValues = [];

  const today = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    chartLabels.push(months[d.getMonth()]);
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
        backgroundColor: "rgba(168, 85, 247, 0.12)",
        borderColor: "#a855f7",
        borderWidth: 2.5,
        tension: 0.45,
        pointBackgroundColor: "#a855f7",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointHoverRadius: 7,
        pointRadius: 4,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        mode: "index",
        intersect: false,
        backgroundColor: "rgba(15, 23, 42, 0.95)",
        borderColor: "rgba(168, 85, 247, 0.3)",
        borderWidth: 1,
        titleColor: "#f8fafc",
        bodyColor: "#e2e8f0",
        padding: 12,
        cornerRadius: 10,
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: "#94a3b8", font: { weight: "600", size: 11 } }
      },
      y: {
        grid: { color: "rgba(148, 163, 184, 0.08)" },
        ticks: { color: "#94a3b8", stepSize: 1, font: { weight: "600", size: 11 } }
      }
    }
  };

  const kpiConfig = [
    { icon: FaUsers, label: "Total Leads", value: totalLeads, accent: "#ec4899", bg: "rgba(236, 72, 153, 0.12)", glow: "0 0 40px rgba(236, 72, 153, 0.12)", trend: "+12.4%" },
    { icon: FaUserPlus, label: "New Leads", value: newLeads, accent: "#8b5cf6", bg: "rgba(139, 92, 246, 0.12)", glow: "0 0 40px rgba(139, 92, 246, 0.12)", trend: "+8.7%" },
    { icon: FaPhoneAlt, label: "Contacted", value: contactedLeads, accent: "#fbbf24", bg: "rgba(251, 191, 36, 0.12)", glow: "0 0 40px rgba(251, 191, 36, 0.1)", trend: "+15.2%" },
    { icon: FaCheckCircle, label: "Converted", value: convertedLeads, accent: "#34d399", bg: "rgba(52, 211, 153, 0.12)", glow: "0 0 40px rgba(52, 211, 153, 0.12)", trend: "+6.3%" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        flexWrap: "wrap",
        gap: "16px",
      }}>
        <div style={{ opacity: cardReveal ? 1 : 0, transform: cardReveal ? "translateY(0)" : "translateY(12px)", transition: "all 0.5s cubic-bezier(0.16, 1, 0.3, 1)" }}>
          <h1 style={{ fontSize: "28px", fontWeight: "800", margin: "0 0 6px 0", background: "linear-gradient(135deg, #f8fafc 0%, #94a3b8 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", color: "transparent" }}>
          </h1>
          <p style={{ color: "var(--text-muted)", margin: 0, fontSize: "14px" }}>
            Here's what is happening with your sales pipeline today.
          </p>
        </div>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          padding: "10px 16px",
          background: "var(--bg-panel)",
          border: "1px solid var(--border-light)",
          borderRadius: "12px",
          backdropFilter: "var(--glass-blur)",
          opacity: cardReveal ? 1 : 0,
          transform: cardReveal ? "translateY(0)" : "translateY(12px)",
          transition: "all 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.08s",
        }}>
          <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#34d399", boxShadow: "0 0 10px #34d399", animation: "pulseDot 2s ease-in-out infinite" }} />
          <span style={{ fontSize: "13px", color: "var(--text-muted)", fontWeight: "500" }}>Live Data</span>
          <span style={{ fontSize: "13px", color: "var(--accent-cyan)", fontWeight: "700" }}>{conversionRate}%</span>
          <span style={{ fontSize: "11px", color: "#34d399", fontWeight: "600" }}>▲ Conversion</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" }}>
        {kpiConfig.map((k, i) => {
          const Icon = k.icon;
          const delay = i * 0.08;
          return (
            <div
              key={k.label}
              style={{
                position: "relative",
                background: "var(--bg-panel)",
                border: "1px solid var(--border-light)",
                padding: "22px 20px",
                borderRadius: "16px",
                display: "flex",
                alignItems: "center",
                gap: "18px",
                backdropFilter: "var(--glass-blur)",
                overflow: "hidden",
                cursor: "pointer",
                transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                opacity: cardReveal ? 1 : 0,
                transform: cardReveal ? "translateY(0) scale(1)" : "translateY(18px) scale(0.98)",
                transitionDelay: `${delay}s`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px) scale(1.01)";
                e.currentTarget.style.borderColor = `${k.accent}55`;
                e.currentTarget.style.boxShadow = `${k.glow}, 0 18px 40px rgba(0,0,0,0.2)`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0) scale(1)";
                e.currentTarget.style.borderColor = "var(--border-light)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div style={{
                position: "absolute",
                top: "-20%",
                right: "-15%",
                width: "140px",
                height: "140px",
                borderRadius: "50%",
                background: `radial-gradient(circle, ${k.accent}22 0%, transparent 70%)`,
                filter: "blur(8px)",
                pointerEvents: "none",
                transition: "transform 0.5s ease",
              }} />
              <div style={{
                position: "relative",
                background: k.bg,
                color: k.accent,
                padding: "14px",
                borderRadius: "12px",
                fontSize: "22px",
                display: "flex",
                boxShadow: `inset 0 0 0 1px ${k.accent}22`,
              }}>
                <Icon />
              </div>
              <div style={{ position: "relative", flex: 1 }}>
                <div style={{ margin: 0, color: "var(--text-muted)", fontSize: "12px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.04em" }}>{k.label}</div>
                <div style={{
                  margin: "4px 0 0 0",
                  color: "var(--text-main)",
                  fontSize: "30px",
                  fontWeight: "800",
                  letterSpacing: "-0.02em",
                  lineHeight: 1,
                }}>{k.value}</div>
                <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "8px" }}>
                  <FaArrowUp style={{ fontSize: "10px", color: "#34d399" }} />
                  <span style={{ fontSize: "11px", color: "#34d399", fontWeight: "700" }}>{k.trend}</span>
                  <span style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: "500", marginLeft: "2px" }}>this week</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "1.8fr 1.2fr",
        gap: "24px",
        alignItems: "start",
      }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div style={{
            background: "var(--bg-panel)",
            border: "1px solid var(--border-light)",
            padding: "24px",
            borderRadius: "16px",
            backdropFilter: "var(--glass-blur)",
            display: "flex",
            flexDirection: "column",
            minHeight: "360px",
            position: "relative",
            overflow: "hidden",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px", zIndex: 1 }}>
              <h3 style={{ margin: 0, color: "var(--text-main)", fontSize: "16px", fontWeight: "700" }}>Monthly Growth 📈</h3>
              <div style={{ display: "flex", gap: "6px" }}>
                {["1M", "3M", "6M"].map((t, i) => (
                  <button key={t} style={{
                    padding: "6px 12px",
                    fontSize: "11px",
                    fontWeight: "700",
                    borderRadius: "999px",
                    border: `1px solid ${i === 2 ? "rgba(34, 211, 238, 0.5)" : "rgba(148, 163, 184, 0.15)"}`,
                    background: i === 2 ? "rgba(34, 211, 238, 0.1)" : "transparent",
                    color: i === 2 ? "var(--accent-cyan)" : "var(--text-muted)",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}>{t}</button>
                ))}
              </div>
            </div>
            <div style={{ flex: 1, minHeight: "260px", position: "relative", zIndex: 1 }}>
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>

          <div style={{
            background: "var(--bg-panel)",
            border: "1px solid var(--border-light)",
            padding: "24px",
            borderRadius: "16px",
            backdropFilter: "var(--glass-blur)",
            position: "relative",
            overflow: "hidden",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
              <FaProjectDiagram style={{ color: "var(--accent-cyan)", fontSize: "18px" }} />
              <h3 style={{ margin: 0, color: "var(--text-main)", fontSize: "16px", fontWeight: "700" }}>
                Sales Pipeline Visualizer
              </h3>
              <div style={{
                marginLeft: "auto",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 12px",
                background: "rgba(168, 85, 247, 0.1)",
                border: "1px solid rgba(168, 85, 247, 0.25)",
                borderRadius: "999px",
              }}>
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#a855f7", boxShadow: "0 0 8px #a855f7" }} />
                <span style={{ fontSize: "11px", fontWeight: "700", color: "var(--accent-cyan)" }}>ACTIVE</span>
              </div>
            </div>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "12px",
              marginBottom: "18px",
            }}>
              {[
                { label: "New", count: newLeads, color: "#ec4899" },
                { label: "Contacted", count: contactedLeads, color: "#fbbf24" },
                { label: "Qualified", count: Math.floor(contactedLeads * 0.6), color: "#a855f7" },
                { label: "Won", count: convertedLeads, color: "#34d399" },
              ].map((stage, i) => (
                <div key={stage.label} style={{
                  background: "rgba(15, 23, 42, 0.5)",
                  border: "1px solid rgba(148, 163, 184, 0.1)",
                  borderRadius: "12px",
                  padding: "12px 14px",
                  textAlign: "center",
                }}>
                  <div style={{ fontSize: "22px", fontWeight: "800", color: stage.color }}>{stage.count}</div>
                  <div style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: "600", marginTop: "2px", textTransform: "uppercase", letterSpacing: "0.06em" }}>{stage.label}</div>
                  {i < 3 && <div style={{ color: "var(--text-muted)", fontSize: "10px", marginTop: "4px" }}>→</div>}
                </div>
              ))}
            </div>
            <div style={{ minHeight: "300px", borderRadius: "12px", overflow: "hidden", background: "rgba(15, 23, 42, 0.35)", border: "1px solid rgba(34, 211, 238, 0.08)" }}>
              <ThreeDPipeline stats={{ newLeads, contactedLeads, convertedLeads }} />
            </div>
            <p style={{
              textAlign: "center",
              fontSize: "12px",
              color: "var(--text-muted)",
              marginTop: "14px",
              marginBottom: 0,
            }}>
              🖱️ Hover to interact with pipeline rotation
            </p>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div style={{
            background: "var(--bg-panel)",
            border: "1px solid var(--border-light)",
            padding: "22px",
            borderRadius: "16px",
            backdropFilter: "var(--glass-blur)",
            position: "relative",
            overflow: "hidden",
          }}>
            <div style={{
              position: "absolute",
              top: "0",
              right: "0",
              width: "180px",
              height: "180px",
              background: "radial-gradient(circle at top right, rgba(251, 191, 36, 0.12), transparent 70%)",
              pointerEvents: "none",
            }} />
            <h3 style={{ margin: "0 0 18px 0", color: "var(--text-main)", fontSize: "15px", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
              <FaCalendarAlt style={{ color: "#fbbf24" }} /> Today's Follow-ups
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {todayFollowUps.length === 0 ? (
                <div style={{
                  textAlign: "center",
                  padding: "32px 20px",
                  color: "var(--text-muted)",
                  fontSize: "13px",
                  background: "rgba(15, 23, 42, 0.4)",
                  borderRadius: "12px",
                  border: "1px dashed rgba(148, 163, 184, 0.15)",
                }}>
                  No follow-ups scheduled for today.
                </div>
              ) : (
                todayFollowUps.map(lead => {
                  const todayMeet = (lead.meetings || []).find(m => m.date === todayStr);
                  const timeStr = todayMeet ? todayMeet.time : "All Day";
                  return (
                    <div
                      key={lead.id}
                      onClick={() => navigate(`/leads/details/${lead.id}`)}
                      style={{
                        position: "relative",
                        padding: "12px 14px",
                        background: "rgba(251, 191, 36, 0.06)",
                        borderRadius: "12px",
                        border: "1px solid rgba(251, 191, 36, 0.18)",
                        cursor: "pointer",
                        transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px) translateX(2px)";
                        e.currentTarget.style.borderColor = "rgba(251, 191, 36, 0.5)";
                        e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.15)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0) translateX(0)";
                        e.currentTarget.style.borderColor = "rgba(251, 191, 36, 0.18)";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontWeight: "700", fontSize: "13px", color: "var(--text-main)" }}>{lead.fullName}</span>
                        <span style={{
                          fontSize: "10px",
                          padding: "3px 10px",
                          borderRadius: "999px",
                          background: "rgba(251, 191, 36, 0.15)",
                          color: "#fbbf24",
                          fontWeight: "700",
                        }}>
                          {timeStr}
                        </span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "var(--text-muted)", marginTop: "6px" }}>
                        <span>{lead.company || "No Company"}</span>
                        <span style={{ color: "var(--accent-cyan)", fontWeight: "600" }}>{lead.serviceType}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div style={{
            background: "var(--bg-panel)",
            border: "1px solid var(--border-light)",
            padding: "22px",
            borderRadius: "16px",
            backdropFilter: "var(--glass-blur)",
            position: "relative",
            overflow: "hidden",
          }}>
            <div style={{
              position: "absolute",
              bottom: "0",
              left: "0",
              width: "180px",
              height: "180px",
              background: "radial-gradient(circle at bottom left, rgba(34, 211, 238, 0.1), transparent 70%)",
              pointerEvents: "none",
            }} />
            <h3 style={{ margin: "0 0 18px 0", color: "var(--text-main)", fontSize: "15px", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
              <FaCalendarAlt style={{ color: "var(--accent-cyan)" }} /> Upcoming Follow-ups
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {upcomingFollowUps.length === 0 ? (
                <div style={{
                  textAlign: "center",
                  padding: "32px 20px",
                  color: "var(--text-muted)",
                  fontSize: "13px",
                  background: "rgba(15, 23, 42, 0.4)",
                  borderRadius: "12px",
                  border: "1px dashed rgba(148, 163, 184, 0.15)",
                }}>
                  📅 No upcoming follow-ups scheduled.
                </div>
              ) : (
                upcomingFollowUps.map(lead => (
                  <div
                    key={lead.id}
                    onClick={() => navigate(`/leads/details/${lead.id}`)}
                    style={{
                      padding: "11px 13px",
                      background: "var(--bg-secondary)",
                      borderRadius: "11px",
                      border: "1px solid var(--border-light)",
                      cursor: "pointer",
                      transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px) translateX(2px)";
                      e.currentTarget.style.borderColor = "rgba(34, 211, 238, 0.5)";
                      e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.12)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0) translateX(0)";
                      e.currentTarget.style.borderColor = "var(--border-light)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: "600", fontSize: "13px", color: "var(--text-main)" }}>{lead.fullName}</span>
                      <span style={{
                        fontSize: "10px",
                        padding: "3px 10px",
                        borderRadius: "999px",
                        background: lead.priority === "High" ? "rgba(239, 68, 68, 0.18)" : lead.priority === "Medium" ? "rgba(251, 191, 36, 0.18)" : "rgba(255, 255, 255, 0.08)",
                        color: lead.priority === "High" ? "#fca5a5" : lead.priority === "Medium" ? "#fcd34d" : "var(--text-muted)",
                        fontWeight: "700",
                      }}>
                        {lead.priority}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "var(--text-muted)", marginTop: "6px" }}>
                      <span>{lead.company}</span>
                      <span style={{ color: "var(--accent-cyan)", fontWeight: "600" }}>{lead.followUpDate}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div style={{
        background: "var(--bg-panel)",
        border: "1px solid var(--border-light)",
        padding: "22px 24px",
        borderRadius: "16px",
        backdropFilter: "var(--glass-blur)",
      }}>
        <h3 style={{ margin: "0 0 18px 0", color: "var(--text-main)", fontSize: "15px", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
          <FaHistory style={{ color: "var(--accent-cyan)" }} /> Recent Activities
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {activities.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "14px", textAlign: "center", padding: "20px 0", margin: 0 }}>No recent activities recorded.</p>
          ) : (
            activities.slice(0, 5).map((act, i) => (
              <div
                key={act.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "12px 14px",
                  borderRadius: "10px",
                  background: i === 0 ? "rgba(34, 211, 238, 0.06)" : "transparent",
                  borderLeft: `3px solid ${i === 0 ? "var(--accent-cyan)" : "transparent"}`,
                  transition: "background 0.2s",
                }}
              >
                <span style={{ fontSize: "13px", color: "var(--text-main)", fontWeight: i === 0 ? "600" : "500" }}>{act.text}</span>
                <span style={{
                  fontSize: "11px",
                  color: "var(--text-muted)",
                  padding: "4px 10px",
                  background: "rgba(15, 23, 42, 0.6)",
                  borderRadius: "999px",
                  fontWeight: "600",
                }}>
                  {new Date(act.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <style>{`
        @keyframes pulseDot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
}

export default Dashboard;
