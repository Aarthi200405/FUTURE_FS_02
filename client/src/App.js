import { useContext, useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import Navbar from "./components/layout/Navbar";
import Sidebar from "./components/layout/Sidebar";
import Dashboard from "./pages/Dashboard";
import Leads from "./pages/Leads";
import AddLead from "./pages/AddLead";
import EditLead from "./pages/EditLead";
import LeadDetails from "./pages/LeadDetails";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import { getLeads } from "./services/api";
import "./App.css";

// Layout wrapper to group authenticated pages
function AppLayout() {
  const { logout } = useContext(AuthContext);
  const [leads, setLeads] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchLeads = async () => {
    try {
      const data = await getLeads();
      setLeads(data);
    } catch (err) {
      console.error("Error fetching leads:", err);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  return (
    <div className="app-wrapper" style={{ color: "var(--text-main)", minHeight: "100vh" }}>
      <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      <div className="dashboard-container" style={{ display: "flex", minHeight: "calc(100vh - 70px)" }}>
        <Sidebar onLogout={logout} />
        <main className="dashboard-content" style={{ flex: 1, padding: "30px" }}>
          <Routes>
            <Route path="/dashboard" element={<Dashboard leads={leads} refreshLeads={fetchLeads} />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/leads" element={<Leads leads={leads} searchQuery={searchQuery} refreshLeads={fetchLeads} />} />
            <Route path="/leads/add" element={<AddLead onSuccess={fetchLeads} />} />
            <Route path="/leads/edit/:id" element={<EditLead onSuccess={fetchLeads} />} />
            <Route path="/leads/details/:id" element={<LeadDetails refreshLeads={fetchLeads} />} />
            <Route path="/reports" element={<Reports leads={leads} />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/*" element={<AppLayout />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;