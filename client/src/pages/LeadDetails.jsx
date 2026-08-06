import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { getLead, deleteLead, updateLead } from "../services/api";
import { useToast } from "../context/ToastContext";
import ConfirmModal from "../components/ConfirmModal";
import { 
  FaArrowLeft, FaEdit, FaTrash, FaBuilding, FaEnvelope, FaPhone, 
  FaCalendarAlt, FaInfoCircle, FaClock, FaHistory, FaLink, FaPaperclip, FaFileAlt, FaUser, FaStar
} from "react-icons/fa";

function LeadDetails({ refreshLeads }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showToast } = useToast();
  
  const [lead, setLead] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");

  // Custom Delete Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // New Note State
  const [newNoteText, setNewNoteText] = useState("");

  // New Meeting Form State
  const [newMeeting, setNewMeeting] = useState({ date: "", time: "", link: "https://meet.google.com/abc-defg-hij" });

  // Mock File Drag Over State
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    const fetchLeadData = async () => {
      try {
        setLoading(true);
        const data = await getLead(id);
        setLead(data);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch lead details.");
        showToast("Error loading lead", "error");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchLeadData();
  }, [id, showToast]);

  const handleDeleteTrigger = () => {
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteLead(id);
      showToast("Lead deleted successfully", "success");
      if (refreshLeads) refreshLeads();
      navigate("/leads");
    } catch (err) {
      showToast("Failed to delete lead: " + err.message, "error");
    } finally {
      setDeleteModalOpen(false);
    }
  };

  const handleUpdateLeadField = async (updatedFields) => {
    try {
      const updated = { ...lead, ...updatedFields };
      const response = await updateLead(id, updated);
      setLead(response);
      if (refreshLeads) refreshLeads();
      return true;
    } catch (err) {
      showToast("Failed to update lead: " + err.message, "error");
      return false;
    }
  };

  // 1. Add Note comment
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;

    // Append to existing notes
    const formattedDate = new Date().toLocaleString();
    const newNotesBlock = lead.notes 
      ? `${lead.notes}\n\n[Comment added ${formattedDate}]\n${newNoteText}`
      : `[Comment added ${formattedDate}]\n${newNoteText}`;

    const success = await handleUpdateLeadField({ notes: newNotesBlock });
    if (success) {
      setNewNoteText("");
      showToast("Comment added successfully!", "success");
    }
  };

  // 2. Add Meeting schedule
  const handleAddMeeting = async (e) => {
    e.preventDefault();
    if (!newMeeting.date || !newMeeting.time) return;

    const meetingsList = [...(lead.meetings || [])];
    meetingsList.push({
      id: Date.now().toString(),
      date: newMeeting.date,
      time: newMeeting.time,
      link: newMeeting.link
    });

    const success = await handleUpdateLeadField({
      meetings: meetingsList,
      followUpDate: newMeeting.date // Set next follow up automatically
    });

    if (success) {
      setNewMeeting({ date: "", time: "", link: "https://meet.google.com/abc-defg-hij" });
      showToast("Meeting scheduled successfully!", "success");
    }
  };

  // 3. Mock Attachment Addition
  const handleFileUpload = async (fileName, fileSize = "1.2 MB") => {
    const attachmentsList = [...(lead.attachments || [])];
    attachmentsList.push({
      id: Date.now().toString(),
      name: fileName,
      size: fileSize,
      url: "#",
      uploadedAt: new Date().toLocaleDateString()
    });

    const success = await handleUpdateLeadField({ attachments: attachmentsList });
    if (success) {
      showToast(`Uploaded: ${fileName}`, "success");
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const onDragLeave = () => {
    setDragOver(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      handleFileUpload(file.name, `${(file.size / (1024 * 1024)).toFixed(1)} MB`);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading lead details...</p>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <p style={{ color: "var(--border-neon)", fontWeight: "600" }}>{error || "Lead not found."}</p>
        <button onClick={() => navigate("/leads")} className="retry-btn" style={{ marginTop: "20px" }}>Back to Leads</button>
      </div>
    );
  }

  const renderStars = (score) => {
    const starsCount = Math.round((score || 0) / 20);
    return (
      <div style={{ display: "flex", gap: "4px", color: "#fbbf24", margin: "6px 0" }}>
        {[...Array(5)].map((_, i) => (
          <FaStar key={i} style={{ opacity: i < starsCount ? 1 : 0.2 }} />
        ))}
      </div>
    );
  };

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto" }}>
      <button
        onClick={() => navigate("/leads")}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          background: "transparent",
          border: "none",
          color: "var(--text-muted)",
          cursor: "pointer",
          fontSize: "14px",
          fontWeight: "600",
          marginBottom: "20px",
          transition: "color 0.2s"
        }}
        onMouseEnter={e => e.currentTarget.style.color = "var(--accent-cyan)"}
        onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
      >
        <FaArrowLeft /> Back to Leads
      </button>

      {/* Details Card Workspace */}
      <div style={{
        background: "var(--bg-panel)",
        border: "1px solid var(--border-light)",
        borderRadius: "16px",
        boxShadow: "0 15px 40px rgba(0, 0, 0, 0.35)",
        backdropFilter: "var(--glass-blur)",
        overflow: "hidden"
      }}>
        {/* Workspace Detail Header */}
        <div style={{
          padding: "30px 40px",
          background: "rgba(255, 255, 255, 0.01)",
          borderBottom: "1px solid var(--border-light)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "16px"
        }}>
          <div>
            <h1 style={{ fontSize: "26px", fontWeight: "800", color: "var(--text-main)", margin: 0 }}>{lead.fullName}</h1>
            <p style={{ color: "var(--text-muted)", margin: "6px 0 0 0", fontSize: "14px", fontWeight: "500" }}>
              {lead.jobTitle} {lead.company ? `at ${lead.company}` : ""}
            </p>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <Link to={`/leads/edit/${lead.id}`} style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid var(--border-light)",
              color: "var(--text-main)",
              padding: "8px 16px",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: "600",
              textDecoration: "none",
              cursor: "pointer",
              transition: "background 0.2s"
            }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)"}
            >
              <FaEdit /> Edit Lead
            </Link>
            <button
              onClick={handleDeleteTrigger}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(239, 68, 68, 0.12)",
                border: "1px solid rgba(239, 68, 68, 0.25)",
                color: "#ef4444",
                padding: "8px 16px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "background 0.2s"
              }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(239, 68, 68, 0.2)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(239, 68, 68, 0.12)"}
            >
              <FaTrash /> Delete
            </button>
          </div>
        </div>

        {/* Tab Controls Menu */}
        <div style={{
          display: "flex",
          background: "rgba(0, 0, 0, 0.15)",
          borderBottom: "1px solid var(--border-light)",
          padding: "4px 20px 0",
          gap: "10px",
          overflowX: "auto"
        }}>
          {[
            { id: "profile", label: "Client Profile", icon: <FaUser /> },
            { id: "timeline", label: "Activity History", icon: <FaHistory /> },
            { id: "meetings", label: "Meetings / Follow-ups", icon: <FaCalendarAlt /> },
            { id: "notes", label: "Comments & Notes", icon: <FaFileAlt /> },
            { id: "attachments", label: "Attachments", icon: <FaPaperclip /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "12px 18px",
                background: activeTab === tab.id ? "var(--bg-panel)" : "transparent",
                border: "none",
                borderBottom: activeTab === tab.id ? "3px solid var(--accent-cyan)" : "3px solid transparent",
                color: activeTab === tab.id ? "var(--text-main)" : "var(--text-muted)",
                fontSize: "13px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content Panels */}
        <div style={{ padding: "40px" }}>
          
          {/* Tab 1: Client Profile Details */}
          {activeTab === "profile" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "36px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <FaBuilding style={{ color: "var(--accent-cyan)", fontSize: "16px" }} />
                  <div>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)", display: "block", textTransform: "uppercase" }}>Company Name</span>
                    <span style={{ fontSize: "15px", color: "var(--text-main)", fontWeight: "600" }}>{lead.company || "—"}</span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <FaEnvelope style={{ color: "var(--accent-cyan)", fontSize: "16px" }} />
                  <div>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)", display: "block", textTransform: "uppercase" }}>Email Address</span>
                    <a href={`mailto:${lead.email}`} style={{ fontSize: "15px", color: "var(--accent-indigo)", fontWeight: "600", textDecoration: "none" }}>{lead.email || "—"}</a>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <FaPhone style={{ color: "var(--accent-cyan)", fontSize: "16px" }} />
                  <div>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)", display: "block", textTransform: "uppercase" }}>Phone Number</span>
                    <a href={`tel:${lead.phone}`} style={{ fontSize: "15px", color: "var(--accent-indigo)", fontWeight: "600", textDecoration: "none" }}>{lead.phone || "—"}</a>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <FaInfoCircle style={{ color: "var(--accent-cyan)", fontSize: "16px" }} />
                  <div>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)", display: "block", textTransform: "uppercase" }}>Service Interested</span>
                    <span style={{ fontSize: "15px", color: "var(--text-main)", fontWeight: "600" }}>{lead.serviceType || "—"}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <FaInfoCircle style={{ color: "var(--accent-cyan)", fontSize: "16px" }} />
                  <div>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)", display: "block", textTransform: "uppercase" }}>Lead Pipeline Status</span>
                    <span style={{
                      display: "inline-block",
                      padding: "4px 10px",
                      borderRadius: "12px",
                      fontSize: "11px",
                      fontWeight: "700",
                      marginTop: "4px",
                      textTransform: "uppercase",
                      background: "rgba(34, 211, 238, 0.15)",
                      color: "var(--accent-cyan)"
                    }}>{lead.status}</span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <FaInfoCircle style={{ color: "var(--accent-cyan)", fontSize: "16px" }} />
                  <div>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)", display: "block", textTransform: "uppercase" }}>Priority Level</span>
                    <span style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "6px",
                      fontSize: "11px",
                      fontWeight: "700",
                      marginTop: "4px",
                      background: lead.priority === "High" ? "rgba(239, 68, 68, 0.15)" : lead.priority === "Medium" ? "rgba(245, 158, 11, 0.15)" : "rgba(16, 185, 129, 0.15)",
                      color: lead.priority === "High" ? "#ef4444" : lead.priority === "Medium" ? "#fbbf24" : "#10b981"
                    }}>{lead.priority}</span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <FaInfoCircle style={{ color: "var(--accent-cyan)", fontSize: "16px" }} />
                  <div>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)", display: "block", textTransform: "uppercase" }}>Budget Segment</span>
                    <span style={{ fontSize: "15px", color: "var(--text-main)", fontWeight: "600" }}>{lead.budgetRange || "—"}</span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <FaUser style={{ color: "var(--accent-cyan)", fontSize: "16px" }} />
                  <div>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)", display: "block", textTransform: "uppercase" }}>Assigned Executive</span>
                    <span style={{ fontSize: "15px", color: "var(--text-main)", fontWeight: "600" }}>{lead.assignedTo || "Unassigned"}</span>
                  </div>
                </div>
              </div>

              {/* Lead Score Indicator */}
              <div style={{
                gridColumn: "span 2",
                background: "rgba(255,255,255,0.02)",
                border: "1px solid var(--border-light)",
                borderRadius: "12px",
                padding: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: "16px"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                  <div style={{
                    width: "56px",
                    height: "56px",
                    borderRadius: "50%",
                    border: "3px solid var(--accent-cyan)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "800",
                    fontSize: "15px",
                    color: "var(--accent-cyan)",
                    boxShadow: "0 0 10px rgba(6,182,212,0.15)"
                  }}>
                    {lead.leadScore || 0}%
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontSize: "15px", fontWeight: "700" }}>Lead Health Score</h4>
                    <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "var(--text-muted)" }}>Auto-assessed on contact profiles, values, and meetings.</p>
                  </div>
                </div>
                <div>
                  {renderStars(lead.leadScore)}
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Activity Log Timeline */}
          {activeTab === "timeline" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px", position: "relative" }}>
              <div style={{
                position: "absolute",
                top: "0",
                bottom: "0",
                left: "17px",
                width: "2px",
                background: "var(--border-light)",
                zIndex: 1
              }} />

              {(!lead.activities || lead.activities.length === 0) ? (
                <div style={{ display: "flex", alignItems: "center", gap: "16px", paddingLeft: "10px" }}>
                  <div style={{
                    width: "16px",
                    height: "16px",
                    borderRadius: "50%",
                    background: "var(--accent-cyan)",
                    zIndex: 2
                  }} />
                  <div style={{ background: "rgba(255,255,255,0.02)", padding: "14px 20px", borderRadius: "10px", border: "1px solid var(--border-light)" }}>
                    <span style={{ fontSize: "14px" }}>Lead pipeline started</span>
                    <span style={{ display: "block", fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>{new Date(lead.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              ) : (
                lead.activities.map((act) => (
                  <div key={act.id} style={{ display: "flex", alignItems: "flex-start", gap: "20px", position: "relative", zIndex: 2 }}>
                    <div style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      background: "var(--bg-primary)",
                      border: "2px solid var(--accent-cyan)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--accent-cyan)",
                      fontSize: "12px",
                      flexShrink: 0
                    }}>
                      <FaHistory size={12} />
                    </div>
                    <div style={{
                      background: "rgba(255,255,255,0.02)",
                      padding: "16px 20px",
                      borderRadius: "12px",
                      border: "1px solid var(--border-light)",
                      flex: 1
                    }}>
                      <span style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-main)" }}>{act.text}</span>
                      <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", color: "var(--text-muted)", marginTop: "6px" }}>
                        <FaClock size={10} /> {new Date(act.time).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab 3: Meetings & Reminders scheduler */}
          {activeTab === "meetings" && (
            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "36px", flexWrap: "wrap" }}>
              {/* Left Column: Scheduled Meetings */}
              <div>
                <h3 style={{ margin: "0 0 20px 0", fontSize: "16px", fontWeight: "700" }}>Scheduled Meetings</h3>
                {(!lead.meetings || lead.meetings.length === 0) ? (
                  <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>No calls or video appointments scheduled.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    {lead.meetings.map(meet => (
                      <div key={meet.id} style={{
                        background: "rgba(255,255,255,0.02)",
                        border: "1px solid var(--border-light)",
                        padding: "16px",
                        borderRadius: "10px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontWeight: "700", fontSize: "14px", color: "var(--text-main)" }}>Meet Appointment</span>
                          <span style={{ fontSize: "11px", color: "var(--accent-cyan)", background: "rgba(6,182,212,0.1)", padding: "2px 8px", borderRadius: "20px", fontWeight: "600" }}>Upcoming</span>
                        </div>
                        <div style={{ display: "flex", gap: "16px", fontSize: "13px", color: "var(--text-muted)" }}>
                          <span>Date: {meet.date}</span>
                          <span>Time: {meet.time}</span>
                        </div>
                        {meet.link && (
                          <a 
                            href={meet.link} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            style={{ 
                              display: "inline-flex", 
                              alignItems: "center", 
                              gap: "6px", 
                              color: "var(--accent-indigo)", 
                              textDecoration: "none", 
                              fontSize: "13px",
                              fontWeight: "600",
                              marginTop: "4px"
                            }}
                          >
                            <FaLink size={12} /> Click here to Join Google Meet
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Add Meeting Schedule */}
              <div style={{
                background: "rgba(255,255,255,0.01)",
                border: "1px solid var(--border-light)",
                padding: "24px",
                borderRadius: "12px"
              }}>
                <h4 style={{ margin: "0 0 16px 0", fontSize: "14px", fontWeight: "700" }}>Schedule New Meeting</h4>
                <form onSubmit={handleAddMeeting} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <label style={{ fontSize: "11px", color: "var(--text-muted)" }}>Date</label>
                    <input 
                      type="date"
                      value={newMeeting.date}
                      onChange={e => setNewMeeting(prev => ({ ...prev, date: e.target.value }))}
                      required
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", color: "var(--text-main)", padding: "8px 12px", borderRadius: "8px", fontSize: "13px" }}
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <label style={{ fontSize: "11px", color: "var(--text-muted)" }}>Time</label>
                    <input 
                      type="time"
                      value={newMeeting.time}
                      onChange={e => setNewMeeting(prev => ({ ...prev, time: e.target.value }))}
                      required
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", color: "var(--text-main)", padding: "8px 12px", borderRadius: "8px", fontSize: "13px" }}
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <label style={{ fontSize: "11px", color: "var(--text-muted)" }}>Google Meet Link</label>
                    <input 
                      type="url"
                      value={newMeeting.link}
                      onChange={e => setNewMeeting(prev => ({ ...prev, link: e.target.value }))}
                      placeholder="https://meet.google.com/..."
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", color: "var(--text-main)", padding: "8px 12px", borderRadius: "8px", fontSize: "13px" }}
                    />
                  </div>

                  <button 
                    type="submit"
                    style={{
                      marginTop: "10px",
                      background: "linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-indigo) 100%)",
                      border: "none",
                      color: "#ffffff",
                      padding: "10px",
                      borderRadius: "8px",
                      fontWeight: "600",
                      cursor: "pointer",
                      fontSize: "13px"
                    }}
                  >
                    Schedule Meeting
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Tab 4: Internal Comments Section */}
          {activeTab === "notes" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
              {/* Display Notes history */}
              <div>
                <h3 style={{ margin: "0 0 16px 0", fontSize: "16px", fontWeight: "700" }}>Lead Internal Notes</h3>
                <div style={{
                  background: "rgba(255, 255, 255, 0.02)",
                  border: "1px solid var(--border-light)",
                  padding: "24px",
                  borderRadius: "12px",
                  color: "#cbd5e1",
                  fontSize: "14px",
                  lineHeight: "1.7",
                  whiteSpace: "pre-wrap"
                }}>
                  {lead.notes || "No notes registered for this client lead."}
                </div>
              </div>

              {/* Add Comment input */}
              <div style={{ borderTop: "1px solid var(--border-light)", paddingTop: "24px" }}>
                <h4 style={{ margin: "0 0 14px 0", fontSize: "14px", fontWeight: "700" }}>Add Comment / Log Interaction</h4>
                <form onSubmit={handleAddNote} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <textarea
                    value={newNoteText}
                    onChange={e => setNewNoteText(e.target.value)}
                    rows="3"
                    placeholder="Enter discussion details, pricing notes, next actions..."
                    style={{
                      background: "rgba(255, 255, 255, 0.03)",
                      border: "1px solid var(--border-light)",
                      borderRadius: "8px",
                      color: "var(--text-main)",
                      padding: "12px",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  />
                  <button
                    type="submit"
                    style={{
                      alignSelf: "flex-end",
                      background: "linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-indigo) 100%)",
                      border: "none",
                      color: "#ffffff",
                      padding: "10px 20px",
                      borderRadius: "8px",
                      fontWeight: "600",
                      fontSize: "13px",
                      cursor: "pointer"
                    }}
                  >
                    Save Comment
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Tab 5: Attachments (Upload files/Mock upload) */}
          {activeTab === "attachments" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
              {/* Dropzone Container */}
              <div 
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                style={{
                  background: dragOver ? "rgba(6, 182, 212, 0.08)" : "rgba(255, 255, 255, 0.01)",
                  border: `2px dashed ${dragOver ? "var(--accent-cyan)" : "var(--border-light)"}`,
                  padding: "40px",
                  borderRadius: "12px",
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "12px",
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}
                onClick={() => {
                  const input = document.createElement("input");
                  input.type = "file";
                  input.onchange = (e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      const file = e.target.files[0];
                      handleFileUpload(file.name, `${(file.size / (1024 * 1024)).toFixed(1)} MB`);
                    }
                  };
                  input.click();
                }}
              >
                <FaPaperclip style={{ fontSize: "32px", color: dragOver ? "var(--accent-cyan)" : "var(--text-muted)" }} />
                <div>
                  <h4 style={{ margin: "0 0 4px 0", fontSize: "14px", fontWeight: "700" }}>Drag & Drop Files Here</h4>
                  <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)" }}>Supports Proposal PDFs, Quotations, and requirements docs (simulated upload)</p>
                </div>
              </div>

              {/* Attachments list */}
              <div>
                <h3 style={{ margin: "0 0 16px 0", fontSize: "15px", fontWeight: "700" }}>Attachments ({lead.attachments ? lead.attachments.length : 0})</h3>
                {(!lead.attachments || lead.attachments.length === 0) ? (
                  <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>No attachments uploaded yet.</p>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    {lead.attachments.map(file => (
                      <div key={file.id} style={{
                        background: "rgba(255,255,255,0.02)",
                        border: "1px solid var(--border-light)",
                        padding: "16px",
                        borderRadius: "8px",
                        display: "flex",
                        alignItems: "center",
                        gap: "14px"
                      }}>
                        <div style={{ fontSize: "24px", color: "var(--accent-cyan)", display: "flex" }}>
                          <FaFileAlt />
                        </div>
                        <div style={{ flex: 1, overflow: "hidden" }}>
                          <span style={{ display: "block", fontSize: "13px", fontWeight: "700", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }} title={file.name}>
                            {file.name}
                          </span>
                          <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{file.size} • Uploaded {file.uploadedAt}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Footer Metadata */}
          <div style={{
            borderTop: "1px solid var(--border-light)",
            paddingTop: "24px",
            marginTop: "30px",
            display: "flex",
            justifyContent: "space-between",
            fontSize: "11px",
            color: "var(--text-muted)",
            flexWrap: "wrap",
            gap: "10px"
          }}>
            <span>Created on: {new Date(lead.createdAt).toLocaleString()}</span>
            {lead.updatedAt && <span>Last Updated: {new Date(lead.updatedAt).toLocaleString()}</span>}
            <span>Acquisition Source: {lead.source || "Website"}</span>
          </div>

        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Client Lead"
        message={`Are you sure you want to permanently delete the lead record for '${lead.fullName}'? This action cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}

export default LeadDetails;
