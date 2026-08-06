import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  FaEye, FaEdit, FaTrash, FaPlus, FaSearch, 
  FaFileExport, FaFileImport, FaPhone, FaEnvelope, FaCalendarAlt,
  FaChevronLeft, FaChevronRight, FaStar, FaUserClock
} from "react-icons/fa";
import { deleteLead, createLead, updateLead } from "../services/api";
import { useToast } from "../context/ToastContext";
import ConfirmModal from "../components/ConfirmModal";

function Leads({ leads = [], searchQuery = "", refreshLeads }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  // States for workspace layout
  const [localSearch, setLocalSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedPriority, setSelectedPriority] = useState("All");
  const [selectedService, setSelectedService] = useState("All");
  const [selectedExecutive, setSelectedExecutive] = useState("All");
  const [sortBy, setSortBy] = useState("Latest Added");
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Custom Delete Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState(null);

  // Quick Meeting Schedule Modal State
  const [meetingModalOpen, setMeetingModalOpen] = useState(false);
  const [leadForMeeting, setLeadForMeeting] = useState(null);
  const [meetingData, setMeetingData] = useState({ date: "", time: "", link: "" });

  const handleDeleteTrigger = (lead) => {
    setLeadToDelete(lead);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!leadToDelete) return;
    try {
      await deleteLead(leadToDelete.id);
      showToast("Lead deleted successfully", "success");
      if (refreshLeads) refreshLeads();
    } catch (err) {
      showToast("Failed to delete lead: " + err.message, "error");
    } finally {
      setDeleteModalOpen(false);
      setLeadToDelete(null);
    }
  };

  // Quick Meeting Scheduler
  const handleScheduleMeetingTrigger = (lead) => {
    setLeadForMeeting(lead);
    setMeetingData({
      date: lead.followUpDate || "",
      time: "14:30",
      link: "https://meet.google.com/abc-defg-hij"
    });
    setMeetingModalOpen(true);
  };

  const handleSaveMeeting = async (e) => {
    e.preventDefault();
    if (!leadForMeeting) return;
    try {
      const updatedMeetings = [...(leadForMeeting.meetings || [])];
      updatedMeetings.push({
        id: Date.now().toString(),
        date: meetingData.date,
        time: meetingData.time,
        link: meetingData.link
      });
      await updateLead(leadForMeeting.id, {
        ...leadForMeeting,
        followUpDate: meetingData.date,
        meetings: updatedMeetings
      });
      showToast("Meeting scheduled successfully!", "success");
      if (refreshLeads) refreshLeads();
    } catch (err) {
      showToast("Failed to schedule meeting: " + err.message, "error");
    } finally {
      setMeetingModalOpen(false);
      setLeadForMeeting(null);
    }
  };

  // CSV Export Utility
  const handleExportCSV = () => {
    if (leads.length === 0) {
      showToast("No leads to export", "info");
      return;
    }
    const headers = ["ID", "Client Name", "Company", "Job Title", "Email", "Phone", "Service", "Budget", "Priority", "Status", "Source", "Assigned To", "Lead Score", "Follow-up Date"];
    const rows = filteredLeads.map(l => [
      l.id,
      l.fullName,
      l.company || "",
      l.jobTitle || "",
      l.email || "",
      l.phone || "",
      l.serviceType || "",
      l.budgetRange || "",
      l.priority || "",
      l.status || "",
      l.source || "",
      l.assignedTo || "Unassigned",
      l.leadScore || 0,
      l.followUpDate || ""
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.map(val => `"${val.toString().replace(/"/g, '""')}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `LeadFlow_Leads_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Leads list exported as CSV", "success");
  };

  // CSV Import Parser
  const handleImportCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target.result;
        const lines = text.split("\n").map(l => l.trim()).filter(l => l);
        if (lines.length < 2) {
          showToast("CSV file is empty or invalid", "error");
          return;
        }

        // Parse headers
        const headers = lines[0].split(",").map(h => h.replace(/^["']|["']$/g, "").trim().toLowerCase());

        // Parse rows
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(",").map(c => c.replace(/^["']|["']$/g, "").trim());
          const rowData = {};
          headers.forEach((header, idx) => {
            rowData[header] = cols[idx] || "";
          });

          // Map CSV columns to lead parameters
          const leadPayload = {
            fullName: rowData.fullname || rowData.name || rowData.client || "Imported Lead",
            company: rowData.company || "",
            jobTitle: rowData.jobtitle || rowData.title || "Representative",
            email: rowData.email || "",
            phone: rowData.phone || "",
            serviceType: rowData.servicetype || rowData.service || "Website Development",
            budgetRange: rowData.budgetrange || rowData.budget || "₹50,000 – ₹1,00,000",
            priority: rowData.priority || "Medium",
            status: rowData.status || "New",
            source: rowData.source || rowData.leadsource || "Website",
            assignedTo: rowData.assignedto || rowData.assigned || "Unassigned",
            notes: rowData.notes || "Imported from CSV file."
          };

          await createLead(leadPayload);
        }

        showToast(`Successfully imported leads!`, "success");
        if (refreshLeads) refreshLeads();
      } catch (err) {
        showToast("Error parsing CSV: " + err.message, "error");
      }
    };
    reader.readAsText(file);
    e.target.value = ""; // clear selector
  };

  // Advanced Search & Filter matching
  const filteredLeads = leads.filter(lead => {
    const query = (localSearch || searchQuery).toLowerCase();
    const matchesSearch = 
      !query ||
      (lead.fullName && lead.fullName.toLowerCase().includes(query)) ||
      (lead.company && lead.company.toLowerCase().includes(query)) ||
      (lead.email && lead.email.toLowerCase().includes(query)) ||
      (lead.phone && lead.phone.includes(query)) ||
      (lead.serviceType && lead.serviceType.toLowerCase().includes(query)) ||
      (lead.id && lead.id.includes(query));

    const matchesStatus = selectedStatus === "All" || lead.status === selectedStatus;
    const matchesPriority = selectedPriority === "All" || lead.priority === selectedPriority;
    const matchesService = selectedService === "All" || lead.serviceType === selectedService;
    const matchesExecutive = selectedExecutive === "All" || lead.assignedTo === selectedExecutive;

    return matchesSearch && matchesStatus && matchesPriority && matchesService && matchesExecutive;
  });

  // Sorting
  const sortedLeads = [...filteredLeads].sort((a, b) => {
    if (sortBy === "Latest Added") {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }
    if (sortBy === "Oldest") {
      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    }
    if (sortBy === "Follow-up Date") {
      if (!a.followUpDate) return 1;
      if (!b.followUpDate) return -1;
      return new Date(a.followUpDate) - new Date(b.followUpDate);
    }
    if (sortBy === "Company Name") {
      return (a.company || "").localeCompare(b.company || "");
    }
    if (sortBy === "Priority") {
      const priorityMap = { High: 3, Medium: 2, Low: 1 };
      return (priorityMap[b.priority] || 0) - (priorityMap[a.priority] || 0);
    }
    return 0;
  });

  // Pagination bounds
  const totalLeads = sortedLeads.length;
  const totalPages = Math.ceil(totalLeads / itemsPerPage) || 1;
  const paginatedLeads = sortedLeads.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Constants
  const statuses = ["All", "New", "Contacted", "Meeting Scheduled", "Proposal Sent", "Negotiation", "Won", "Lost"];
  const priorities = ["All", "High", "Medium", "Low"];
  const services = ["All", "Website Development", "Mobile App Development", "UI/UX Design", "Digital Marketing", "SEO", "Maintenance Services", "Cloud Services"];
  const executives = ["All", "Unassigned", "Aarthi", "Rahul", "Priya"];

  const renderStars = (score) => {
    const starsCount = Math.round((score || 0) / 20);
    return (
      <div style={{ display: "flex", gap: "2px", color: "#fbbf24" }}>
        {[...Array(5)].map((_, i) => (
          <FaStar 
            key={i} 
            style={{ 
              opacity: i < starsCount ? 1 : 0.25,
              fontSize: "12px"
            }} 
          />
        ))}
      </div>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Page Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: "700", color: "var(--text-main)", margin: 0 }}>Lead Management</h1>
          <p style={{ color: "var(--text-muted)", marginTop: "4px" }}>Design, track, and optimize your pipeline workspace.</p>
        </div>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          {/* CSV Import Trigger */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImportCSV} 
            accept=".csv" 
            style={{ display: "none" }} 
          />
          <button 
            onClick={() => fileInputRef.current.click()}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid var(--border-light)",
              color: "var(--text-main)",
              padding: "10px 18px",
              borderRadius: "8px",
              fontWeight: "600",
              fontSize: "13px",
              cursor: "pointer",
              transition: "background 0.2s"
            }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
          >
            <FaFileImport /> Import CSV
          </button>
          
          <button 
            onClick={handleExportCSV}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid var(--border-light)",
              color: "var(--text-main)",
              padding: "10px 18px",
              borderRadius: "8px",
              fontWeight: "600",
              fontSize: "13px",
              cursor: "pointer",
              transition: "background 0.2s"
            }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
          >
            <FaFileExport /> Export CSV
          </button>

          <Link to="/leads/add" style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-indigo) 100%)",
            color: "#ffffff",
            padding: "10px 20px",
            borderRadius: "8px",
            fontWeight: "600",
            textDecoration: "none",
            fontSize: "13px",
            boxShadow: "var(--neon-shadow-cyan)"
          }}>
            <FaPlus /> Add Lead
          </Link>
        </div>
      </div>

      {/* Advanced Filter Workspace Toolbar */}
      <div style={{
        background: "var(--bg-panel)",
        border: "1px solid var(--border-light)",
        padding: "20px",
        borderRadius: "12px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)",
        backdropFilter: "var(--glass-blur)"
      }}>
        {/* Row 1: Search & sorting */}
        <div style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "260px" }}>
            <FaSearch style={{ position: "absolute", left: "16px", top: "15px", color: "var(--text-muted)" }} />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by client, company, email, phone, service, ID..."
              style={{
                width: "100%",
                background: "rgba(255, 255, 255, 0.03)",
                border: "1px solid var(--border-light)",
                color: "var(--text-main)",
                padding: "12px 16px 12px 46px",
                borderRadius: "8px",
                fontSize: "14px",
                outline: "none",
                transition: "border-color 0.2s"
              }}
              onFocus={e => e.target.style.borderColor = "var(--accent-cyan)"}
              onBlur={e => e.target.style.borderColor = "var(--border-light)"}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: "220px" }}>
            <span style={{ fontSize: "13px", color: "var(--text-muted)", fontWeight: "600", whiteSpace: "nowrap" }}>Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                width: "100%",
                padding: "11px 14px",
                borderRadius: "8px",
                border: "1px solid var(--border-light)",
                background: "var(--bg-primary)",
                color: "var(--text-main)",
                fontSize: "13px",
                outline: "none",
                cursor: "pointer"
              }}
            >
              <option value="Latest Added">Latest Added</option>
              <option value="Oldest">Oldest</option>
              <option value="Follow-up Date">Follow-up Date</option>
              <option value="Company Name">Company Name</option>
              <option value="Priority">Priority</option>
            </select>
          </div>
        </div>

        {/* Row 2: Filtering select options */}
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: "16px" }}>
          {/* Status */}
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1, minWidth: "140px" }}>
            <span style={{ fontSize: "11px", textTransform: "uppercase", fontWeight: "700", color: "var(--text-muted)", letterSpacing: "0.5px" }}>Pipeline Status</span>
            <select
              value={selectedStatus}
              onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
              style={{
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border-light)",
                background: "var(--bg-primary)",
                color: "var(--text-main)",
                fontSize: "13px",
                outline: "none"
              }}
            >
              {statuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Priority */}
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1, minWidth: "140px" }}>
            <span style={{ fontSize: "11px", textTransform: "uppercase", fontWeight: "700", color: "var(--text-muted)", letterSpacing: "0.5px" }}>Priority Level</span>
            <select
              value={selectedPriority}
              onChange={(e) => { setSelectedPriority(e.target.value); setCurrentPage(1); }}
              style={{
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border-light)",
                background: "var(--bg-primary)",
                color: "var(--text-main)",
                fontSize: "13px",
                outline: "none"
              }}
            >
              {priorities.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          {/* Service */}
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1, minWidth: "160px" }}>
            <span style={{ fontSize: "11px", textTransform: "uppercase", fontWeight: "700", color: "var(--text-muted)", letterSpacing: "0.5px" }}>Service Category</span>
            <select
              value={selectedService}
              onChange={(e) => { setSelectedService(e.target.value); setCurrentPage(1); }}
              style={{
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border-light)",
                background: "var(--bg-primary)",
                color: "var(--text-main)",
                fontSize: "13px",
                outline: "none"
              }}
            >
              {services.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Executive */}
          <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1, minWidth: "140px" }}>
            <span style={{ fontSize: "11px", textTransform: "uppercase", fontWeight: "700", color: "var(--text-muted)", letterSpacing: "0.5px" }}>Sales Executive</span>
            <select
              value={selectedExecutive}
              onChange={(e) => { setSelectedExecutive(e.target.value); setCurrentPage(1); }}
              style={{
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border-light)",
                background: "var(--bg-primary)",
                color: "var(--text-main)",
                fontSize: "13px",
                outline: "none"
              }}
            >
              {executives.map(e => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Main workspace lead table */}
      <div style={{
        background: "var(--bg-panel)",
        border: "1px solid var(--border-light)",
        borderRadius: "16px",
        boxShadow: "0 15px 40px rgba(0, 0, 0, 0.3)",
        backdropFilter: "var(--glass-blur)",
        overflow: "hidden"
      }}>
        {paginatedLeads.length === 0 ? (
          <div style={{ padding: "80px 40px", textAlign: "center", color: "var(--text-muted)" }}>
            <h3 style={{ margin: "0 0 10px 0", color: "var(--text-main)", fontSize: "20px", fontWeight: "700" }}>No Leads Found</h3>
            <p style={{ margin: "0 0 24px 0", fontSize: "14px" }}>Start by adding your first client lead to initialize the workspace pipeline.</p>
            <Link to="/leads/add" style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-indigo) 100%)",
              color: "#ffffff",
              padding: "12px 24px",
              borderRadius: "8px",
              fontWeight: "600",
              textDecoration: "none",
              fontSize: "14px",
              boxShadow: "var(--neon-shadow-cyan)"
            }}>
              <FaPlus /> Add Your First Lead
            </Link>
          </div>
        ) : (
          <>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "rgba(255, 255, 255, 0.02)", borderBottom: "2px solid var(--border-light)" }}>
                    <th style={{ padding: "18px 24px", fontSize: "12px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>Client</th>
                    <th style={{ padding: "18px 20px", fontSize: "12px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>Company</th>
                    <th style={{ padding: "18px 20px", fontSize: "12px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>Service</th>
                    <th style={{ padding: "18px 20px", fontSize: "12px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>Priority</th>
                    <th style={{ padding: "18px 20px", fontSize: "12px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>Status</th>
                    <th style={{ padding: "18px 20px", fontSize: "12px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>Lead Score</th>
                    <th style={{ padding: "18px 20px", fontSize: "12px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>Follow-up</th>
                    <th style={{ padding: "18px 24px", fontSize: "12px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px", textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedLeads.map(lead => (
                    <tr 
                      key={lead.id} 
                      style={{ 
                        borderBottom: "1px solid var(--border-light)", 
                        transition: "background 0.2s" 
                      }}
                      className="table-row-hover"
                    >
                      {/* Client */}
                      <td style={{ padding: "18px 24px" }}>
                        <Link to={`/leads/details/${lead.id}`} style={{ color: "var(--text-main)", textDecoration: "none", fontWeight: "700", fontSize: "14px" }}>
                          {lead.fullName}
                        </Link>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "3px" }}>{lead.jobTitle}</div>
                      </td>

                      {/* Company */}
                      <td style={{ padding: "18px 20px", fontSize: "13px", color: "var(--text-main)", fontWeight: "500" }}>
                        {lead.company || "—"}
                      </td>

                      {/* Service */}
                      <td style={{ padding: "18px 20px", fontSize: "13px", color: "var(--text-muted)" }}>
                        {lead.serviceType || "—"}
                      </td>

                      {/* Priority */}
                      <td style={{ padding: "18px 20px" }}>
                        <span style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          fontSize: "11px",
                          fontWeight: "700",
                          padding: "4px 10px",
                          borderRadius: "6px",
                          background: 
                            lead.priority === "High" ? "rgba(239, 68, 68, 0.15)" :
                            lead.priority === "Medium" ? "rgba(245, 158, 11, 0.15)" :
                            "rgba(16, 185, 129, 0.15)",
                          color:
                            lead.priority === "High" ? "#ef4444" :
                            lead.priority === "Medium" ? "#fbbf24" :
                            "#10b981"
                        }}>
                          <span style={{
                            width: "6px",
                            height: "6px",
                            borderRadius: "50%",
                            background:
                              lead.priority === "High" ? "#ef4444" :
                              lead.priority === "Medium" ? "#fbbf24" :
                              "#10b981"
                          }} />
                          {lead.priority}
                        </span>
                      </td>

                      {/* Status */}
                      <td style={{ padding: "18px 20px" }}>
                        <span style={{
                          display: "inline-block",
                          padding: "5px 12px",
                          borderRadius: "20px",
                          fontSize: "11px",
                          fontWeight: "700",
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                          background:
                            lead.status === "New" ? "rgba(6, 182, 212, 0.15)" :
                            lead.status === "Contacted" ? "rgba(245, 158, 11, 0.15)" :
                            lead.status === "Meeting Scheduled" ? "rgba(59, 130, 246, 0.15)" :
                            lead.status === "Proposal Sent" ? "rgba(139, 92, 246, 0.15)" :
                            lead.status === "Negotiation" ? "rgba(236, 72, 153, 0.15)" :
                            lead.status === "Won" || lead.status === "Converted" ? "rgba(16, 185, 129, 0.15)" :
                            "rgba(239, 68, 68, 0.15)",
                          color:
                            lead.status === "New" ? "#06b6d4" :
                            lead.status === "Contacted" ? "#fbbf24" :
                            lead.status === "Meeting Scheduled" ? "#3b82f6" :
                            lead.status === "Proposal Sent" ? "#a78bfa" :
                            lead.status === "Negotiation" ? "#ec4899" :
                            lead.status === "Won" || lead.status === "Converted" ? "#4ade80" :
                            "#fca5a5"
                        }}>
                          {lead.status}
                        </span>
                      </td>

                      {/* Score */}
                      <td style={{ padding: "18px 20px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                          <span style={{ fontSize: "13px", fontWeight: "700", color: (lead.leadScore || 0) > 75 ? "#10b981" : (lead.leadScore || 0) > 40 ? "#fbbf24" : "#94a3b8" }}>
                            {lead.leadScore || 0}%
                          </span>
                          {renderStars(lead.leadScore)}
                        </div>
                      </td>

                      {/* Follow Up */}
                      <td style={{ padding: "18px 20px", fontSize: "13px", color: lead.followUpDate ? "var(--accent-cyan)" : "var(--text-muted)", fontWeight: "600" }}>
                        {lead.followUpDate ? (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                            <FaCalendarAlt size={12} /> {lead.followUpDate}
                          </span>
                        ) : "Not Scheduled"}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: "18px 24px", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", gap: "14px", alignItems: "center" }}>
                          {/* 👁 View */}
                          <button
                            onClick={() => navigate(`/leads/details/${lead.id}`)}
                            title="View Profile Details"
                            style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "15px", display: "flex" }}
                            onMouseEnter={e => e.currentTarget.style.color = "var(--text-main)"}
                            onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
                          >
                            <FaEye />
                          </button>

                          {/* ✏ Edit */}
                          <button
                            onClick={() => navigate(`/leads/edit/${lead.id}`)}
                            title="Edit Lead Details"
                            style={{ background: "transparent", border: "none", color: "var(--accent-cyan)", cursor: "pointer", fontSize: "14px", display: "flex" }}
                            onMouseEnter={e => e.currentTarget.style.color = "#22d3ee"}
                            onMouseLeave={e => e.currentTarget.style.color = "var(--accent-cyan)"}
                          >
                            <FaEdit />
                          </button>

                          {/* 📞 Call */}
                          {lead.phone ? (
                            <a
                              href={`tel:${lead.phone}`}
                              title={`Call ${lead.fullName}`}
                              style={{ color: "#3b82f6", fontSize: "13px", display: "flex" }}
                              onMouseEnter={e => e.currentTarget.style.color = "#60a5fa"}
                              onMouseLeave={e => e.currentTarget.style.color = "#3b82f6"}
                            >
                              <FaPhone />
                            </a>
                          ) : (
                            <FaPhone style={{ color: "rgba(255,255,255,0.08)", fontSize: "13px" }} title="No phone registered" />
                          )}

                          {/* ✉ Email */}
                          {lead.email ? (
                            <a
                              href={`mailto:${lead.email}`}
                              title={`Email ${lead.fullName}`}
                              style={{ color: "#06b6d4", fontSize: "14px", display: "flex" }}
                              onMouseEnter={e => e.currentTarget.style.color = "#22d3ee"}
                              onMouseLeave={e => e.currentTarget.style.color = "#06b6d4"}
                            >
                              <FaEnvelope />
                            </a>
                          ) : (
                            <FaEnvelope style={{ color: "rgba(255,255,255,0.08)", fontSize: "14px" }} title="No email registered" />
                          )}

                          {/* 📅 Schedule Meeting */}
                          <button
                            onClick={() => handleScheduleMeetingTrigger(lead)}
                            title="Schedule Google Meet Meeting"
                            style={{ background: "transparent", border: "none", color: "#fbbf24", cursor: "pointer", fontSize: "13px", display: "flex" }}
                            onMouseEnter={e => e.currentTarget.style.color = "#f59e0b"}
                            onMouseLeave={e => e.currentTarget.style.color = "#fbbf24"}
                          >
                            <FaUserClock />
                          </button>

                          {/* 🗑 Delete */}
                          <button
                            onClick={() => handleDeleteTrigger(lead)}
                            title="Delete Client Lead"
                            style={{ background: "transparent", border: "none", color: "#ef4444", cursor: "pointer", fontSize: "14px", display: "flex" }}
                            onMouseEnter={e => e.currentTarget.style.color = "#f87171"}
                            onMouseLeave={e => e.currentTarget.style.color = "#ef4444"}
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination workspace bottom bar */}
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "16px 24px",
              borderTop: "1px solid var(--border-light)",
              background: "rgba(255, 255, 255, 0.01)",
              flexWrap: "wrap",
              gap: "12px"
            }}>
              <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                Showing <strong style={{ color: "var(--text-main)" }}>{Math.min(totalLeads, (currentPage - 1) * itemsPerPage + 1)}–{Math.min(totalLeads, currentPage * itemsPerPage)}</strong> of <strong style={{ color: "var(--text-main)" }}>{totalLeads}</strong> Leads
              </span>

              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => prev - 1)}
                  style={{
                    background: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid var(--border-light)",
                    color: currentPage === 1 ? "rgba(255,255,255,0.15)" : "var(--text-main)",
                    borderRadius: "6px",
                    padding: "6px 12px",
                    cursor: currentPage === 1 ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px"
                  }}
                >
                  <FaChevronLeft size={10} /> Prev
                </button>

                {[...Array(totalPages)].map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentPage(idx + 1)}
                    style={{
                      background: currentPage === idx + 1 ? "var(--accent-cyan)" : "transparent",
                      border: currentPage === idx + 1 ? "1px solid var(--accent-cyan)" : "1px solid transparent",
                      color: currentPage === idx + 1 ? "#ffffff" : "var(--text-muted)",
                      borderRadius: "6px",
                      width: "32px",
                      height: "32px",
                      fontSize: "13px",
                      fontWeight: "600",
                      cursor: "pointer",
                      transition: "all 0.15s"
                    }}
                  >
                    {idx + 1}
                  </button>
                ))}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  style={{
                    background: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid var(--border-light)",
                    color: currentPage === totalPages ? "rgba(255,255,255,0.15)" : "var(--text-main)",
                    borderRadius: "6px",
                    padding: "6px 12px",
                    cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px"
                  }}
                >
                  Next <FaChevronRight size={10} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Custom Confirmation Dialog */}
      <ConfirmModal 
        isOpen={deleteModalOpen}
        title="Delete Client Lead"
        message={leadToDelete ? `Are you sure you want to permanently delete the lead record for '${leadToDelete.fullName}' at '${leadToDelete.company || "Unspecified"}'?` : ""}
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setDeleteModalOpen(false); setLeadToDelete(null); }}
      />

      {/* Quick Schedule Meeting Modal overlay */}
      {meetingModalOpen && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(3, 7, 18, 0.75)",
          backdropFilter: "blur(8px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 10000
        }}>
          <div style={{
            background: "var(--bg-panel)",
            border: "1px solid var(--border-light)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
            borderRadius: "16px",
            padding: "30px",
            width: "90%",
            maxWidth: "460px",
            color: "#f8fafc",
            backdropFilter: "var(--glass-blur)"
          }}>
            <h3 style={{ margin: "0 0 10px 0", fontSize: "18px", fontWeight: "700" }}>Schedule Meet Call</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: "0 0 20px 0" }}>
              Schedule a Google Meet session with {leadForMeeting?.fullName}.
            </p>

            <form onSubmit={handleSaveMeeting} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "12px", color: "var(--text-muted)" }}>Meeting Date</label>
                <input 
                  type="date" 
                  value={meetingData.date} 
                  onChange={e => setMeetingData(prev => ({ ...prev, date: e.target.value }))}
                  required
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", color: "var(--text-main)", padding: "10px", borderRadius: "8px", fontSize: "14px" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "12px", color: "var(--text-muted)" }}>Meeting Time</label>
                <input 
                  type="time" 
                  value={meetingData.time} 
                  onChange={e => setMeetingData(prev => ({ ...prev, time: e.target.value }))}
                  required
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", color: "var(--text-main)", padding: "10px", borderRadius: "8px", fontSize: "14px" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "12px", color: "var(--text-muted)" }}>Google Meet Link</label>
                <input 
                  type="url" 
                  value={meetingData.link} 
                  onChange={e => setMeetingData(prev => ({ ...prev, link: e.target.value }))}
                  required
                  placeholder="https://meet.google.com/..."
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", color: "var(--text-main)", padding: "10px", borderRadius: "8px", fontSize: "14px" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "10px" }}>
                <button 
                  type="button" 
                  onClick={() => { setMeetingModalOpen(false); setLeadForMeeting(null); }}
                  style={{ background: "transparent", border: "1px solid var(--border-light)", color: "var(--text-main)", padding: "8px 16px", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  style={{ background: "linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-indigo) 100%)", border: "none", color: "#ffffff", padding: "8px 16px", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "600" }}
                >
                  Schedule Meeting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Styled hovering row enhancements for responsive mobile viewcards */}
      <style>{`
        .table-row-hover:hover {
          background: rgba(255, 255, 255, 0.03) !important;
        }
        @media (max-width: 768px) {
          table, thead, tbody, th, td, tr { 
            display: block; 
          }
          thead tr { 
            position: absolute;
            top: -9999px;
            left: -9999px;
          }
          tr { 
            border: 1px solid var(--border-light); 
            border-radius: 12px;
            margin-bottom: 16px;
            padding: 16px;
            background: rgba(255, 255, 255, 0.01);
          }
          td { 
            border: none;
            border-bottom: 1px solid rgba(255,255,255,0.03); 
            position: relative;
            padding-left: 50% !important; 
            text-align: right !important;
            padding: 10px 0 !important;
          }
          td:last-child {
            border-bottom: none;
          }
          td:before { 
            position: absolute;
            top: 10px;
            left: 6px;
            width: 45%; 
            padding-right: 10px; 
            white-space: nowrap;
            text-align: left;
            font-weight: 700;
            color: var(--text-muted);
            font-size: 11px;
            text-transform: uppercase;
          }
          td:nth-of-type(1):before { content: "Client"; }
          td:nth-of-type(2):before { content: "Company"; }
          td:nth-of-type(3):before { content: "Service"; }
          td:nth-of-type(4):before { content: "Priority"; }
          td:nth-of-type(5):before { content: "Status"; }
          td:nth-of-type(6):before { content: "Lead Score"; }
          td:nth-of-type(7):before { content: "Follow-up"; }
          td:nth-of-type(8):before { content: "Actions"; }
        }
      `}</style>
    </div>
  );
}

export default Leads;
