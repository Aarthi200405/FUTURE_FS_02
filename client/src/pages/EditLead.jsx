import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getLead, updateLead } from "../services/api";
import { useToast } from "../context/ToastContext";
import { FaArrowLeft } from "react-icons/fa";
import "../styles/Form.css";

function EditLead({ onSuccess }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    company: "",
    jobTitle: "",
    source: "Website",
    serviceType: "Website Development",
    budgetRange: "₹50,000 – ₹1,00,000",
    priority: "Medium",
    status: "New",
    followUpDate: "",
    notes: "",
    assignedTo: "Unassigned"
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchLeadData = async () => {
      try {
        setLoading(true);
        const data = await getLead(id);
        setFormData({
          fullName: data.fullName || "",
          email: data.email || "",
          phone: data.phone || "",
          company: data.company || "",
          jobTitle: data.jobTitle || "",
          source: data.source || "Website",
          serviceType: data.serviceType || "Website Development",
          budgetRange: data.budgetRange || "₹50,000 – ₹1,00,000",
          priority: data.priority || "Medium",
          status: data.status || "New",
          followUpDate: data.followUpDate ? data.followUpDate.split("T")[0] : "",
          notes: data.notes || "",
          assignedTo: data.assignedTo || "Unassigned"
        });
      } catch (err) {
        console.error(err);
        setError("Failed to load lead details.");
        showToast("Error loading lead", "error");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchLeadData();
    }
  }, [id, showToast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim()) {
      setError("Full name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await updateLead(id, formData);
      showToast("Lead Updated successfully!", "success");
      if (onSuccess) onSuccess();
      navigate(`/leads/details/${id}`);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message || "Failed to update lead.");
      showToast("Failed to update lead", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading lead data...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto" }}>
      <button
        onClick={() => navigate(`/leads/details/${id}`)}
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
        <FaArrowLeft /> Cancel and Back
      </button>

      <div className="form-container" style={{ 
        background: "var(--bg-panel)", 
        border: "1px solid var(--border-light)", 
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.25)",
        backdropFilter: "var(--glass-blur)",
        padding: "40px",
        borderRadius: "16px"
      }}>
        <h2 style={{ color: "var(--text-main)", marginBottom: "30px", borderBottom: "1px solid var(--border-light)", paddingBottom: "15px", fontWeight: "700" }}>Edit Lead Details</h2>

        {error && (
          <div style={{
            background: "rgba(239, 68, 68, 0.12)",
            border: "1px solid rgba(239, 68, 68, 0.25)",
            color: "#fca5a5",
            padding: "12px 16px",
            borderRadius: "8px",
            marginBottom: "24px",
            fontSize: "14px"
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
            <div className="form-group">
              <label style={{ color: "var(--text-muted)" }}>Full Name *</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                required
                style={{ color: "var(--text-main)", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", borderRadius: "8px", padding: "12px 16px" }}
              />
            </div>

            <div className="form-group">
              <label style={{ color: "var(--text-muted)" }}>Company</label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="ABC Corp"
                style={{ color: "var(--text-main)", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", borderRadius: "8px", padding: "12px 16px" }}
              />
            </div>

            <div className="form-group">
              <label style={{ color: "var(--text-muted)" }}>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                style={{ color: "var(--text-main)", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", borderRadius: "8px", padding: "12px 16px" }}
              />
            </div>

            <div className="form-group">
              <label style={{ color: "var(--text-muted)" }}>Phone Number</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="9876543210"
                style={{ color: "var(--text-main)", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", borderRadius: "8px", padding: "12px 16px" }}
              />
            </div>

            <div className="form-group">
              <label style={{ color: "var(--text-muted)" }}>Job Title</label>
              <input
                type="text"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
                placeholder="Operations Manager"
                style={{ color: "var(--text-main)", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", borderRadius: "8px", padding: "12px 16px" }}
              />
            </div>

            <div className="form-group">
              <label style={{ color: "var(--text-muted)" }}>Lead Source</label>
              <select
                name="source"
                value={formData.source}
                onChange={handleChange}
                style={{ color: "var(--text-main)", background: "var(--bg-primary)", border: "1px solid var(--border-light)", borderRadius: "8px", padding: "12px 16px" }}
              >
                <option value="Website">Website</option>
                <option value="Instagram">Instagram</option>
                <option value="Facebook">Facebook</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Referral">Referral</option>
                <option value="Google Ads">Google Ads</option>
                <option value="Walk-in">Walk-in</option>
              </select>
            </div>

            <div className="form-group">
              <label style={{ color: "var(--text-muted)" }}>Service Interested</label>
              <select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                style={{ color: "var(--text-main)", background: "var(--bg-primary)", border: "1px solid var(--border-light)", borderRadius: "8px", padding: "12px 16px" }}
              >
                <option value="Website Development">Website Development</option>
                <option value="Mobile App Development">Mobile App Development</option>
                <option value="UI/UX Design">UI/UX Design</option>
                <option value="Digital Marketing">Digital Marketing</option>
                <option value="SEO">SEO</option>
                <option value="Maintenance Services">Maintenance Services</option>
                <option value="Cloud Services">Cloud Services</option>
              </select>
            </div>

            <div className="form-group">
              <label style={{ color: "var(--text-muted)" }}>Budget Range</label>
              <select
                name="budgetRange"
                value={formData.budgetRange}
                onChange={handleChange}
                style={{ color: "var(--text-main)", background: "var(--bg-primary)", border: "1px solid var(--border-light)", borderRadius: "8px", padding: "12px 16px" }}
              >
                <option value="₹10k–25k">₹10k–25k</option>
                <option value="₹25k–50k">₹25k–50k</option>
                <option value="₹50k–1L">₹50k–1L</option>
                <option value="₹1L+">₹1L+</option>
              </select>
            </div>

            <div className="form-group">
              <label style={{ color: "var(--text-muted)" }}>Priority</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                style={{ color: "var(--text-main)", background: "var(--bg-primary)", border: "1px solid var(--border-light)", borderRadius: "8px", padding: "12px 16px" }}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="form-group">
              <label style={{ color: "var(--text-muted)" }}>Pipeline Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                style={{ color: "var(--text-main)", background: "var(--bg-primary)", border: "1px solid var(--border-light)", borderRadius: "8px", padding: "12px 16px" }}
              >
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Meeting Scheduled">Meeting Scheduled</option>
                <option value="Proposal Sent">Proposal Sent</option>
                <option value="Negotiation">Negotiation</option>
                <option value="Won">Won</option>
                <option value="Lost">Lost</option>
              </select>
            </div>

            <div className="form-group">
              <label style={{ color: "var(--text-muted)" }}>Assign Sales Executive</label>
              <select
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleChange}
                style={{ color: "var(--text-main)", background: "var(--bg-primary)", border: "1px solid var(--border-light)", borderRadius: "8px", padding: "12px 16px" }}
              >
                <option value="Unassigned">Unassigned</option>
                <option value="Aarthi">Aarthi</option>
                <option value="Rahul">Rahul</option>
                <option value="Priya">Priya</option>
              </select>
            </div>

            <div className="form-group">
              <label style={{ color: "var(--text-muted)" }}>Follow-up Date</label>
              <input
                type="date"
                name="followUpDate"
                value={formData.followUpDate}
                onChange={handleChange}
                style={{ color: "var(--text-main)", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", borderRadius: "8px", padding: "12px 16px" }}
              />
            </div>

            <div className="form-group" style={{ gridColumn: "span 2" }}>
              <label style={{ color: "var(--text-muted)" }}>Internal Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="4"
                placeholder="Conversation records..."
                style={{ color: "var(--text-main)", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", borderRadius: "8px", padding: "12px 16px" }}
              />
            </div>
          </div>

          <button
            type="submit"
            className="save-btn"
            disabled={saving}
            style={{
              marginTop: "30px",
              background: "linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-indigo) 100%)",
              boxShadow: "var(--neon-shadow-cyan)",
              padding: "12px 30px",
              fontWeight: "600",
              borderRadius: "8px"
            }}
          >
            {saving ? "Saving Changes..." : "Save Lead Details"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditLead;
