const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: "https://your-crm.vercel.app",
  credentials: true
}));
app.use(express.json());

// Vercel Serverless Functions can sometimes strip the /api prefix from req.url
app.use((req, res, next) => {
  if (!req.url.startsWith("/api") && req.url !== "/") {
    req.url = "/api" + req.url;
  }
  next();
});

// In-memory activities list (starts with some seed activities)
let activities = [
  { id: "1", text: "Admin logged into the system", time: new Date(Date.now() - 5 * 60 * 1000).toISOString() },
  { id: "2", text: "New lead 'Aarthi Sharma' added from Website", time: new Date(Date.now() - 20 * 60 * 1000).toISOString() },
  { id: "3", text: "Lead 'Rahul Varma' status updated to Contacted", time: new Date(Date.now() - 2 * 3600 * 1000).toISOString() }
];

// Helper to log a new activity
function logActivity(text) {
  activities.unshift({
    id: Date.now().toString(),
    text,
    time: new Date().toISOString()
  });
  // Keep last 30 activities
  if (activities.length > 30) {
    activities = activities.slice(0, 30);
  }
}

// Authentication Endpoint
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const users = db.getUsers ? db.getUsers() : [];
  const foundUser = users.find((u) => u.email === email && u.password === password);

  if (foundUser) {
    logActivity(`${foundUser.name} logged in successfully`);
    return res.json({
      success: true,
      user: {
        name: foundUser.name,
        email: foundUser.email,
        role: foundUser.role,
        token: "mock-jwt-token"
      }
    });
  }
  return res.status(401).json({ error: "Invalid email or password" });
});

// Get all activities
app.get("/api/activities", (req, res) => {
  res.json(activities);
});

// Get server status details
app.get("/api/status", (req, res) => {
  try {
    const leads = db.getLeads();
    res.json({
      status: "online",
      uptime: Math.floor(process.uptime()),
      nodeVersion: process.version,
      port: PORT,
      dbType: "Local JSON File Storage",
      dbPath: "./server/leads.json",
      dbSize: leads.length,
      environment: process.env.NODE_ENV || "development"
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Get all leads
app.get("/api/leads", (req, res) => {
  const leads = db.getLeads();
  res.json(leads);
});

// Get a single lead
app.get("/api/leads/:id", (req, res) => {
  const leads = db.getLeads();
  const lead = leads.find((l) => l.id === req.params.id);
  if (!lead) {
    return res.status(404).json({ error: "Lead not found" });
  }
  res.json(lead);
});

// Helper to calculate lead score
function calculateLeadScore(lead) {
  let score = 0;
  
  // 1. Budget check
  const budget = lead.budgetRange || "";
  if (budget.includes("₹1L+") || budget.includes("₹1,00,000") || budget.includes("₹2,00,000") || budget.includes("1L+")) {
    score += 35;
  } else if (budget.includes("₹50,000") || budget.includes("50k–1L") || budget.includes("50,000")) {
    score += 20;
  } else if (budget.includes("₹20,000") || budget.includes("25k–50k") || budget.includes("20,000")) {
    score += 10;
  }

  // 2. Status check
  const status = lead.status || "";
  if (status === "Converted" || status === "Won") {
    score += 35;
  } else if (status === "Proposal" || status === "Negotiation" || status === "Meeting Scheduled" || status === "Qualified") {
    score += 25;
  } else if (status === "Contacted") {
    score += 15;
  } else if (status === "New") {
    score += 5;
  }
  if (status === "Lost") {
    score = Math.max(5, score - 20);
  }

  // 3. Priority check
  const priority = lead.priority || "";
  if (priority === "High") {
    score += 20;
  } else if (priority === "Medium") {
    score += 10;
  } else if (priority === "Low") {
    score += 5;
  }

  // 4. Contact completeness
  if (lead.email && lead.phone) {
    score += 10;
  } else if (lead.email || lead.phone) {
    score += 5;
  }

  return Math.min(100, score);
}

// Create a new lead
app.post("/api/leads", (req, res) => {
  const { fullName, name, email, phone, company, jobTitle, source, serviceType, budgetRange, priority, status, followUpDate, notes, assignedTo } = req.body;
  
  const finalName = fullName || name;
  if (!finalName) {
    return res.status(400).json({ error: "Full Name is required" });
  }

  const leads = db.getLeads();
  const newLead = {
    id: Date.now().toString(),
    fullName: finalName,
    email: email || "",
    phone: phone || "",
    company: company || "",
    jobTitle: jobTitle || "Representative",
    source: source || "Website",
    serviceType: serviceType || "Website Development",
    budgetRange: budgetRange || "₹50,000 – ₹1,00,000",
    priority: priority || "Medium",
    status: status || "New",
    followUpDate: followUpDate || "",
    notes: notes || "",
    assignedTo: assignedTo || "Unassigned",
    meetings: req.body.meetings || [],
    attachments: req.body.attachments || [],
    activities: [
      { id: Date.now().toString(), text: "Lead Created", time: new Date().toISOString() }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  newLead.leadScore = calculateLeadScore(newLead);
  leads.push(newLead);
  db.saveLeads(leads);

  logActivity(`New lead '${newLead.fullName}' created (${newLead.company})`);
  res.status(201).json(newLead);
});

// Update a lead
app.put("/api/leads/:id", (req, res) => {
  const { fullName, name, email, phone, company, jobTitle, source, serviceType, budgetRange, priority, status, followUpDate, notes, assignedTo } = req.body;
  const leads = db.getLeads();
  const leadIndex = leads.findIndex((l) => l.id === req.params.id);

  if (leadIndex === -1) {
    return res.status(404).json({ error: "Lead not found" });
  }

  const oldLead = leads[leadIndex];
  const finalName = fullName !== undefined ? fullName : (name !== undefined ? name : oldLead.fullName);

  const updatedLead = {
    ...oldLead,
    fullName: finalName,
    email: email !== undefined ? email : oldLead.email,
    phone: phone !== undefined ? phone : oldLead.phone,
    company: company !== undefined ? company : oldLead.company,
    jobTitle: jobTitle !== undefined ? jobTitle : oldLead.jobTitle,
    source: source !== undefined ? source : oldLead.source,
    serviceType: serviceType !== undefined ? serviceType : oldLead.serviceType,
    budgetRange: budgetRange !== undefined ? budgetRange : oldLead.budgetRange,
    priority: priority !== undefined ? priority : oldLead.priority,
    status: status !== undefined ? status : oldLead.status,
    followUpDate: followUpDate !== undefined ? followUpDate : oldLead.followUpDate,
    notes: notes !== undefined ? notes : oldLead.notes,
    assignedTo: assignedTo !== undefined ? assignedTo : oldLead.assignedTo || "Unassigned",
    meetings: req.body.meetings !== undefined ? req.body.meetings : oldLead.meetings || [],
    attachments: req.body.attachments !== undefined ? req.body.attachments : oldLead.attachments || [],
    activities: oldLead.activities || [],
    updatedAt: new Date().toISOString()
  };

  // Activity tracking
  if (updatedLead.activities.length === 0) {
    updatedLead.activities.push({ id: Date.now().toString() + "-init", text: "Lead Created", time: oldLead.createdAt || new Date().toISOString() });
  }

  if (oldLead.status !== updatedLead.status) {
    updatedLead.activities.unshift({
      id: Date.now().toString() + "-status",
      text: `Status changed from '${oldLead.status}' to '${updatedLead.status}'`,
      time: new Date().toISOString()
    });
  }

  if (notes !== undefined && notes !== oldLead.notes) {
    updatedLead.activities.unshift({
      id: Date.now().toString() + "-notes",
      text: notes ? `Note added/updated` : `Notes cleared`,
      time: new Date().toISOString()
    });
  }

  if (req.body.meetings !== undefined && Array.isArray(req.body.meetings) && req.body.meetings.length > (oldLead.meetings || []).length) {
    const newMeet = req.body.meetings[req.body.meetings.length - 1];
    updatedLead.activities.unshift({
      id: Date.now().toString() + "-meet",
      text: `Meeting scheduled: ${newMeet.date} at ${newMeet.time}`,
      time: new Date().toISOString()
    });
  }

  if (req.body.attachments !== undefined && Array.isArray(req.body.attachments) && req.body.attachments.length > (oldLead.attachments || []).length) {
    const newAttach = req.body.attachments[req.body.attachments.length - 1];
    updatedLead.activities.unshift({
      id: Date.now().toString() + "-attach",
      text: `Attachment uploaded: ${newAttach.name}`,
      time: new Date().toISOString()
    });
  }

  updatedLead.leadScore = calculateLeadScore(updatedLead);
  leads[leadIndex] = updatedLead;
  db.saveLeads(leads);

  // Check for status changes to log globally
  if (oldLead.status !== updatedLead.status) {
    logActivity(`Lead '${updatedLead.fullName}' status changed from '${oldLead.status}' to '${updatedLead.status}'`);
  } else {
    logActivity(`Lead '${updatedLead.fullName}' details updated`);
  }

  res.json(updatedLead);
});

// Delete a lead
app.delete("/api/leads/:id", (req, res) => {
  const leads = db.getLeads();
  const leadToDelete = leads.find((l) => l.id === req.params.id);
  const filteredLeads = leads.filter((l) => l.id !== req.params.id);

  if (leads.length === filteredLeads.length) {
    return res.status(404).json({ error: "Lead not found" });
  }

  db.saveLeads(filteredLeads);
  if (leadToDelete) {
    logActivity(`Lead '${leadToDelete.fullName}' was deleted`);
  }
  res.json({ message: "Lead deleted successfully", id: req.params.id });
});

// API 404 handler for unmatched routes
app.all("/api/*", (req, res) => {
  res.status(404).json({ error: `Cannot ${req.method} ${req.originalUrl || req.url}` });
});

const path = require("path");

// Serve static assets in production
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../client/build")));
  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "../client", "build", "index.html"));
  });
}

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;
