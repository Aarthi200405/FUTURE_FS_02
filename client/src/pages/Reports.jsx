import { useMemo, useState } from "react";
import { Doughnut, Bar, Pie, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const SOURCE_COLORS = [
  "#22d3ee",
  "#60a5fa",
  "#a78bfa",
  "#fbbf24",
  "#34d399",
  "#f472b6",
  "#fb7185",
  "#f97316"
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

function getBudgetValue(budgetRange = "") {
  if (!budgetRange) return 0;
  const cleaned = budgetRange.toLowerCase().replace(/,/g, "");
  if (cleaned.includes("2,00,000") || cleaned.includes("200000") || cleaned.includes("2l+")) return 200000;
  if (cleaned.includes("1,00,000") || cleaned.includes("100000") || cleaned.includes("1l")) return 100000;
  if (cleaned.includes("50,000") || cleaned.includes("50000")) return 50000;
  if (cleaned.includes("20,000") || cleaned.includes("20000")) return 20000;
  if (cleaned.includes("10,000") || cleaned.includes("10000")) return 10000;
  return 50000;
}

function parseLeadDate(dateString) {
  if (!dateString) return null;
  const value = new Date(dateString);
  return Number.isNaN(value.getTime()) ? null : value;
}

function getDateRangeFilter(dateString, rangeKey, customStart, customEnd) {
  const date = parseLeadDate(dateString);
  if (!date) return false;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (rangeKey === "today") {
    return date >= today;
  }

  if (rangeKey === "7") {
    const daysAgo = new Date(today);
    daysAgo.setDate(today.getDate() - 6);
    return date >= daysAgo;
  }

  if (rangeKey === "30") {
    const daysAgo = new Date(today);
    daysAgo.setDate(today.getDate() - 29);
    return date >= daysAgo;
  }

  if (rangeKey === "month") {
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }

  if (rangeKey === "custom") {
    if (customStart) {
      const start = new Date(customStart);
      if (date < start) return false;
    }
    if (customEnd) {
      const end = new Date(customEnd);
      end.setHours(23, 59, 59, 999);
      if (date > end) return false;
    }
    return true;
  }

  return true;
}

function Reports({ leads = [] }) {
  const [dateRange, setDateRange] = useState("30");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [serviceFilter, setServiceFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [salesFilter, setSalesFilter] = useState("All");

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const datePass = getDateRangeFilter(lead.createdAt || lead.updatedAt, dateRange, customStart, customEnd);
      const sourcePass = sourceFilter === "All" || (lead.source || "Website") === sourceFilter;
      const servicePass = serviceFilter === "All" || (lead.serviceType || "Website Development") === serviceFilter;
      const statusPass = statusFilter === "All" || (lead.status || "New") === statusFilter;
      const salesPass = salesFilter === "All" || (lead.assignedTo || "Unassigned") === salesFilter;
      return datePass && sourcePass && servicePass && statusPass && salesPass;
    });
  }, [leads, dateRange, customStart, customEnd, sourceFilter, serviceFilter, statusFilter, salesFilter]);

  const totalLeads = filteredLeads.length;
  const newLeads = filteredLeads.filter((lead) => (lead.status || "New") === "New").length;
  const contactedLeads = filteredLeads.filter((lead) => (lead.status || "New") === "Contacted").length;
  const wonClients = filteredLeads.filter((lead) => ["Converted", "Won"].includes(lead.status || "New")).length;
  const lostClients = filteredLeads.filter((lead) => (lead.status || "New") === "Lost").length;
  const revenuePotential = filteredLeads.reduce((sum, lead) => sum + getBudgetValue(lead.budgetRange), 0);
  const conversionRate = totalLeads > 0 ? (wonClients / totalLeads) * 100 : 0;

  const statusCounts = useMemo(() => {
    const map = { New: 0, Contacted: 0, Qualified: 0, Proposal: 0, Converted: 0, Won: 0, Lost: 0 };
    filteredLeads.forEach((lead) => {
      const key = lead.status || "New";
      if (Object.prototype.hasOwnProperty.call(map, key)) {
        map[key] += 1;
      } else {
        map.New += 1;
      }
    });
    return map;
  }, [filteredLeads]);

  const sourceCounts = useMemo(() => {
    const map = {};
    filteredLeads.forEach((lead) => {
      const source = lead.source || "Website";
      map[source] = (map[source] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [filteredLeads]);

  const serviceCounts = useMemo(() => {
    const map = {};
    filteredLeads.forEach((lead) => {
      const service = lead.serviceType || "Website Development";
      map[service] = (map[service] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [filteredLeads]);

  const monthlyData = useMemo(() => {
    const lastSixMonths = [];
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = MONTHS[monthDate.getMonth()];
      lastSixMonths.push({ label, key: `${monthDate.getFullYear()}-${monthDate.getMonth()}` });
    }

    const counts = lastSixMonths.map((item) => {
      const matches = filteredLeads.filter((lead) => {
        const d = parseLeadDate(lead.createdAt || lead.updatedAt);
        if (!d) return false;
        return `${d.getFullYear()}-${d.getMonth()}` === item.key;
      });
      return matches.length;
    });

    return { labels: lastSixMonths.map((item) => item.label), data: counts };
  }, [filteredLeads]);

  const priorityCounts = useMemo(() => {
    const map = { High: 0, Medium: 0, Low: 0 };
    filteredLeads.forEach((lead) => {
      const value = lead.priority || "Medium";
      if (Object.prototype.hasOwnProperty.call(map, value)) {
        map[value] += 1;
      }
    });
    return map;
  }, [filteredLeads]);

  const followUpSummary = useMemo(() => {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const tomorrowStart = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate());

    let todayCount = 0;
    let tomorrowCount = 0;
    let overdueCount = 0;

    filteredLeads.forEach((lead) => {
      const dateValue = parseLeadDate(lead.followUpDate);
      if (!dateValue) return;

      const dateOnly = new Date(dateValue.getFullYear(), dateValue.getMonth(), dateValue.getDate());
      if (dateOnly.getTime() === todayStart.getTime()) {
        todayCount += 1;
      } else if (dateOnly.getTime() === tomorrowStart.getTime()) {
        tomorrowCount += 1;
      } else if (dateOnly < todayStart) {
        overdueCount += 1;
      }
    });

    return { today: todayCount, tomorrow: tomorrowCount, overdue: overdueCount };
  }, [filteredLeads]);

  const salesPerformance = useMemo(() => {
    const map = {};
    filteredLeads.forEach((lead) => {
      const rep = lead.assignedTo || "Unassigned";
      if (!map[rep]) {
        map[rep] = { total: 0, won: 0 };
      }
      map[rep].total += 1;
      if (["Converted", "Won"].includes(lead.status || "New")) {
        map[rep].won += 1;
      }
    });

    return Object.entries(map).map(([name, data]) => ({
      name,
      leads: data.total,
      won: data.won,
      conversion: data.total ? (data.won / data.total) * 100 : 0
    })).sort((a, b) => b.leads - a.leads);
  }, [filteredLeads]);

  const topClients = useMemo(() => {
    return [...filteredLeads]
      .filter((lead) => ["Converted", "Won"].includes(lead.status || "New"))
      .map((lead) => ({
        company: lead.company || "Unnamed Client",
        value: getBudgetValue(lead.budgetRange),
        status: lead.status || "Converted"
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [filteredLeads]);

  const funnelSteps = useMemo(() => {
    const base = {
      New: filteredLeads.filter((lead) => (lead.status || "New") === "New").length,
      Contacted: filteredLeads.filter((lead) => (lead.status || "New") === "Contacted").length,
      "Meeting Scheduled": filteredLeads.filter((lead) => (lead.status || "New") === "Meeting Scheduled").length,
      Proposal: filteredLeads.filter((lead) => (lead.status || "New") === "Proposal").length,
      Won: filteredLeads.filter((lead) => ["Converted", "Won"].includes(lead.status || "New")).length
    };

    return [
      { label: "New Leads", value: base.New },
      { label: "Contacted", value: base.Contacted },
      { label: "Meeting Scheduled", value: base["Meeting Scheduled"] },
      { label: "Proposal Sent", value: base.Proposal },
      { label: "Won", value: base.Won }
    ];
  }, [filteredLeads]);

  const chartConfig = {
    legend: { labels: { color: "#cbd5e1" } },
    scales: { x: { ticks: { color: "#cbd5e1" }, grid: { color: "rgba(148, 163, 184, 0.12)" } }, y: { ticks: { color: "#cbd5e1" }, grid: { color: "rgba(148, 163, 184, 0.12)" } } }
  };

  const statusChartData = {
    labels: Object.keys(statusCounts),
    datasets: [{
      data: Object.values(statusCounts),
      backgroundColor: [
        "#38bdf8",
        "#f59e0b",
        "#10b981",
        "#8b5cf6",
        "#14b8a6",
        "#22c55e",
        "#f87171"
      ],
      borderWidth: 2,
      borderColor: "rgba(15, 23, 42, 0.7)"
    }]
  };

  const serviceChartData = {
    labels: serviceCounts.map(([key]) => key),
    datasets: [{
      label: "Service Interest",
      data: serviceCounts.map(([, value]) => value),
      backgroundColor: ["#38bdf8", "#60a5fa", "#a78bfa", "#34d399", "#fbbf24", "#f472b6"],
      borderRadius: 8
    }]
  };

  const lineChartData = {
    labels: monthlyData.labels,
    datasets: [{
      label: "Leads Added",
      data: monthlyData.data,
      borderColor: "#38bdf8",
      backgroundColor: "rgba(56, 189, 248, 0.18)",
      fill: true,
      tension: 0.4,
      pointBackgroundColor: "#f8fafc",
      pointBorderColor: "#38bdf8",
      pointRadius: 4
    }]
  };

  const availableSources = ["All", ...new Set(leads.map((lead) => lead.source || "Website"))];
  const availableServices = ["All", ...new Set(leads.map((lead) => lead.serviceType || "Website Development"))];
  const availableStatuses = ["All", ...new Set(leads.map((lead) => lead.status || "New"))];
  const availableSales = ["All", ...new Set(leads.map((lead) => lead.assignedTo || "Unassigned"))];

  const exportCsv = () => {
    const rows = [
      ["id", "fullName", "company", "status", "source", "serviceType", "budgetRange", "createdAt"],
      ...filteredLeads.map((lead) => [
        lead.id || "",
        lead.fullName || "",
        lead.company || "",
        lead.status || "",
        lead.source || "",
        lead.serviceType || "",
        lead.budgetRange || "",
        lead.createdAt || ""
      ])
    ];

    const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "crm-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportExcel = () => {
    const rows = [
      ["Lead Name", "Company", "Status", "Source", "Service", "Potential Revenue"],
      ...filteredLeads.map((lead) => [
        lead.fullName || "",
        lead.company || "",
        lead.status || "",
        lead.source || "",
        lead.serviceType || "",
        getBudgetValue(lead.budgetRange)
      ])
    ];

    const csv = rows.map((row) => row.join("\t")).join("\n");
    const blob = new Blob([csv], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "crm-report.xls";
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: "700", color: "var(--text-main)", margin: 0 }}>Reports</h1>
          <p style={{ color: "var(--text-muted)", margin: "6px 0 0" }}>Performance overview, funnel insights, and revenue trends</p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {[
            { key: "today", label: "Today" },
            { key: "7", label: "Last 7 Days" },
            { key: "30", label: "Last 30 Days" },
            { key: "month", label: "This Month" }
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setDateRange(item.key)}
              style={{
                border: dateRange === item.key ? "1px solid rgba(56, 189, 248, 0.6)" : "1px solid rgba(148, 163, 184, 0.2)",
                background: dateRange === item.key ? "rgba(34, 211, 238, 0.12)" : "rgba(15, 23, 42, 0.75)",
                color: "var(--text-main)",
                borderRadius: "999px",
                padding: "8px 14px",
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px" }}>
        {[
          { label: "Total Leads", value: totalLeads, accent: "#38bdf8" },
          { label: "New Leads", value: newLeads, accent: "#22d3ee" },
          { label: "Contacted", value: contactedLeads, accent: "#f59e0b" },
          { label: "Won Clients", value: wonClients, accent: "#10b981" },
          { label: "Lost Clients", value: lostClients, accent: "#f87171" },
          { label: "Revenue Potential", value: formatCurrency(revenuePotential), accent: "#a78bfa" }
        ].map((card) => (
          <div key={card.label} style={{ background: "var(--bg-panel)", border: "1px solid var(--border-light)", borderRadius: "14px", padding: "18px 20px", boxShadow: "0 10px 30px rgba(15, 23, 42, 0.18)" }}>
            <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)" }}>{card.label}</div>
            <div style={{ color: card.accent, fontSize: "28px", fontWeight: 800, marginTop: "10px", lineHeight: 1.2 }}>{card.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gap: "16px", background: "var(--bg-panel)", border: "1px solid var(--border-light)", borderRadius: "14px", padding: "18px", boxShadow: "0 10px 30px rgba(15, 23, 42, 0.12)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <h3 style={{ margin: 0, color: "var(--text-main)" }}>Custom Report Filter</h3>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} style={fieldStyle}>
              {availableSources.map((item) => <option key={item} value={item}>{item === "All" ? "Lead Source" : item}</option>)}
            </select>
            <select value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)} style={fieldStyle}>
              {availableServices.map((item) => <option key={item} value={item}>{item === "All" ? "Service" : item}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={fieldStyle}>
              {availableStatuses.map((item) => <option key={item} value={item}>{item === "All" ? "Status" : item}</option>)}
            </select>
            <select value={salesFilter} onChange={(e) => setSalesFilter(e.target.value)} style={fieldStyle}>
              {availableSales.map((item) => <option key={item} value={item}>{item === "All" ? "Sales Executive" : item}</option>)}
            </select>
          </div>
        </div>

        {dateRange === "custom" && (
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <label style={{ color: "var(--text-muted)" }}>From <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} style={fieldStyle} /></label>
            <label style={{ color: "var(--text-muted)" }}>To <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} style={fieldStyle} /></label>
          </div>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: "24px" }}>
        <div style={panelStyle}>
          <h3 style={panelTitle}>Monthly Lead Report</h3>
          <div style={{ height: "280px" }}>
            <Line data={lineChartData} options={{ ...chartConfig, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>

        <div style={panelStyle}>
          <h3 style={panelTitle}>Lead Status Report</h3>
          <div style={{ height: "280px" }}>
            <Doughnut data={statusChartData} options={{ ...chartConfig, maintainAspectRatio: false, plugins: { legend: { position: "right", labels: { color: "#cbd5e1" } } } }} />
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        <div style={panelStyle}>
          <h3 style={panelTitle}>Lead Source Report</h3>
          <div style={{ height: "280px" }}>
            <Pie data={{ labels: sourceCounts.map(([key]) => key), datasets: [{ data: sourceCounts.map(([, value]) => value), backgroundColor: SOURCE_COLORS, borderWidth: 2, borderColor: "rgba(15, 23, 42, 0.7)" }] }} options={{ ...chartConfig, maintainAspectRatio: false, plugins: { legend: { position: "right", labels: { color: "#cbd5e1" } } } }} />
          </div>
        </div>

        <div style={panelStyle}>
          <h3 style={panelTitle}>Service Interest Report</h3>
          <div style={{ height: "280px" }}>
            <Bar data={serviceChartData} options={{ ...chartConfig, indexAxis: "y", maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        <div style={panelStyle}>
          <h3 style={panelTitle}>Sales Executive Performance</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {salesPerformance.length > 0 ? salesPerformance.map((person) => (
              <div key={person.name} style={{ display: "grid", gridTemplateColumns: "1.3fr 0.8fr 0.9fr", gap: "10px", padding: "12px 14px", borderRadius: "10px", background: "rgba(15, 23, 42, 0.45)", border: "1px solid rgba(148, 163, 184, 0.12)" }}>
                <div style={{ color: "var(--text-main)", fontWeight: 700 }}>{person.name}</div>
                <div style={{ color: "var(--text-muted)" }}>{person.leads} Leads</div>
                <div style={{ color: "#34d399", fontWeight: 700 }}>{person.conversion.toFixed(0)}%</div>
              </div>
            )) : <p style={{ color: "var(--text-muted)", margin: 0 }}>No sales performance data available.</p>}
          </div>
        </div>

        <div style={panelStyle}>
          <h3 style={panelTitle}>Follow-up Report</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
            {[
              { label: "Today's Follow-ups", value: followUpSummary.today, color: "#38bdf8" },
              { label: "Tomorrow's Follow-ups", value: followUpSummary.tomorrow, color: "#a78bfa" },
              { label: "Overdue Follow-ups", value: followUpSummary.overdue, color: "#f87171" }
            ].map((item) => (
              <div key={item.label} style={{ background: "rgba(15, 23, 42, 0.45)", border: "1px solid rgba(148, 163, 184, 0.12)", borderRadius: "12px", padding: "16px 12px", textAlign: "center" }}>
                <div style={{ color: item.color, fontSize: "24px", fontWeight: 800 }}>{item.value}</div>
                <div style={{ color: "var(--text-muted)", fontSize: "12px", marginTop: "8px" }}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "24px" }}>
        <div style={panelStyle}>
          <h3 style={panelTitle}>Priority Report</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {Object.entries(priorityCounts).map(([key, value]) => (
              <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", borderRadius: "10px", background: "rgba(15, 23, 42, 0.45)" }}>
                <span style={{ color: "var(--text-main)", fontWeight: 600 }}>{key} Priority</span>
                <span style={{ color: key === "High" ? "#f87171" : key === "Medium" ? "#fbbf24" : "#34d399", fontWeight: 800 }}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={panelStyle}>
          <h3 style={panelTitle}>Revenue Report</h3>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", height: "100%", gap: "10px" }}>
            <div style={{ color: "var(--text-muted)", fontSize: "14px" }}>Expected Revenue</div>
            <div style={{ fontSize: "34px", fontWeight: 800, color: "#34d399" }}>{formatCurrency(revenuePotential)}</div>
            <div style={{ color: "var(--text-muted)" }}>Based on all active leads in this filter</div>
          </div>
        </div>

        <div style={panelStyle}>
          <h3 style={panelTitle}>Conversion Rate</h3>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", height: "100%", gap: "10px" }}>
            <div style={{ color: "var(--text-muted)", fontSize: "14px" }}>Total Leads</div>
            <div style={{ fontSize: "28px", fontWeight: 800, color: "var(--text-main)" }}>{totalLeads}</div>
            <div style={{ color: "var(--text-muted)", fontSize: "14px" }}>Won Clients</div>
            <div style={{ fontSize: "28px", fontWeight: 800, color: "#34d399" }}>{wonClients}</div>
            <div style={{ color: "#22d3ee", fontSize: "24px", fontWeight: 800 }}>{conversionRate.toFixed(1)}%</div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        <div style={panelStyle}>
          <h3 style={panelTitle}>Top Clients</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {topClients.length > 0 ? topClients.map((client) => (
              <div key={client.company} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", padding: "10px 12px", borderRadius: "10px", background: "rgba(15, 23, 42, 0.45)" }}>
                <div>
                  <div style={{ color: "var(--text-main)", fontWeight: 700 }}>{client.company}</div>
                  <div style={{ color: "var(--text-muted)", fontSize: "12px" }}>{client.status}</div>
                </div>
                <div style={{ color: "#34d399", fontWeight: 800 }}>{formatCurrency(client.value)}</div>
              </div>
            )) : <p style={{ color: "var(--text-muted)", margin: 0 }}>No won clients in this report range.</p>}
          </div>
        </div>

        <div style={panelStyle}>
          <h3 style={panelTitle}>Lead Funnel</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {funnelSteps.map((step, index) => (
              <div key={step.label} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "110px", color: "var(--text-muted)", fontSize: "12px" }}>{step.label}</div>
                <div style={{ flex: 1, height: "14px", borderRadius: "999px", background: "rgba(15, 23, 42, 0.7)", overflow: "hidden" }}>
                  <div style={{ width: `${Math.max((step.value / Math.max(funnelSteps[0].value, 1)) * 100, 8)}%`, height: "100%", background: "linear-gradient(90deg, #38bdf8, #34d399)", borderRadius: "999px" }} />
                </div>
                <strong style={{ color: "var(--text-main)", minWidth: "34px", textAlign: "right" }}>{step.value}</strong>
                {index < funnelSteps.length - 1 && <span style={{ color: "var(--text-muted)", fontSize: "18px" }}>↓</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", background: "var(--bg-panel)", border: "1px solid var(--border-light)", borderRadius: "14px", padding: "18px 20px", boxShadow: "0 10px 30px rgba(15, 23, 42, 0.12)" }}>
        <div style={{ color: "var(--text-main)", fontWeight: 700 }}>Export Reports</div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button onClick={exportCsv} style={exportButtonStyle}>Export CSV</button>
          <button onClick={exportExcel} style={exportButtonStyle}>Export Excel</button>
          <button onClick={exportPdf} style={exportButtonStyle}>Export PDF</button>
        </div>
      </div>
    </div>
  );
}

const panelStyle = {
  background: "var(--bg-panel)",
  border: "1px solid var(--border-light)",
  borderRadius: "14px",
  padding: "22px",
  boxShadow: "0 10px 30px rgba(15, 23, 42, 0.12)"
};

const panelTitle = {
  margin: "0 0 18px",
  color: "var(--text-main)",
  fontSize: "16px",
  fontWeight: "700"
};

const fieldStyle = {
  background: "rgba(15, 23, 42, 0.8)",
  border: "1px solid rgba(148, 163, 184, 0.2)",
  borderRadius: "10px",
  color: "var(--text-main)",
  padding: "8px 10px",
  minWidth: "140px"
};

const exportButtonStyle = {
  border: "1px solid rgba(148, 163, 184, 0.2)",
  borderRadius: "10px",
  padding: "10px 16px",
  background: "rgba(15, 23, 42, 0.75)",
  color: "var(--text-main)",
  fontWeight: 700,
  cursor: "pointer"
};

export default Reports;
