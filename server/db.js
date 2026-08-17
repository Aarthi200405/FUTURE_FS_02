const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "leads.json");
const USERS_FILE = path.join(__dirname, "users.json");

const initialUsers = [
  {
    email: "admin@leadflow.com",
    password: "admin123",
    name: "Admin User",
    role: "admin"
  },
  {
    email: "sales@leadflow.com",
    password: "sales123",
    name: "Sales Representative",
    role: "sales"
  },
  {
    email: "manager@leadflow.com",
    password: "manager123",
    name: "Sales Manager",
    role: "manager"
  }
];

const initialLeads = [
  {
    id: "1",
    fullName: "Harish Sharma",
    email: "harish@gmail.com",
    phone: "9876543210",
    company: "ABC Pvt Ltd",
    jobTitle: "Founder & CEO",
    source: "Website",
    serviceType: "Digital Marketing",
    budgetRange: "₹50,000 – ₹1,00,000",
    priority: "High",
    status: "New",
    followUpDate: "2026-08-01",
    notes: "Interested in full-suite CRM services for marketing division.",
    createdAt: "2026-07-10T10:00:00.000Z",
    updatedAt: "2026-07-10T10:00:00.000Z"
  },
  {
    id: "2",
    fullName: "Rahul Varma",
    email: "rahul@gmail.com",
    phone: "9123456789",
    company: "XYZ Solutions",
    jobTitle: "Sales Director",
    source: "Referral",
    serviceType: "Website Development",
    budgetRange: "₹1,00,000 – ₹2,00,000",
    priority: "Medium",
    status: "Contacted",
    followUpDate: "2026-07-28",
    notes: "Followed up on email. Wants a demo next Tuesday.",
    createdAt: "2026-07-12T11:30:00.000Z",
    updatedAt: "2026-07-15T09:00:00.000Z"
  },
  {
    id: "3",
    fullName: "Priya Patel",
    email: "priya@gmail.com",
    phone: "9876501111",
    company: "TechSoft Inc",
    jobTitle: "Product Manager",
    source: "Email",
    serviceType: "Mobile App Development",
    budgetRange: "₹50,000 – ₹1,00,000",
    priority: "High",
    status: "Qualified",
    followUpDate: "2026-07-30",
    notes: "Qualified lead. Budget approved. Needs custom quote.",
    createdAt: "2026-07-15T14:20:00.000Z",
    updatedAt: "2026-07-20T16:15:00.000Z"
  },
  {
    id: "4",
    fullName: "David Miller",
    email: "david@millertech.com",
    phone: "9812345678",
    company: "Miller Tech",
    jobTitle: "CTO",
    source: "Website",
    serviceType: "UI/UX Design",
    budgetRange: "₹20,000 – ₹50,000",
    priority: "High",
    status: "Proposal",
    followUpDate: "2026-07-29",
    notes: "Sent technical proposal. Awaiting contract review.",
    createdAt: "2026-06-18T09:00:00.000Z",
    updatedAt: "2026-06-25T11:00:00.000Z"
  },
  {
    id: "5",
    fullName: "Jessica Taylor",
    email: "jessica@growthmedia.com",
    phone: "9988776655",
    company: "Growth Media Group",
    jobTitle: "Marketing Operations",
    source: "Social Media",
    serviceType: "Maintenance Services",
    budgetRange: "₹50,000 – ₹1,00,000",
    priority: "Low",
    status: "Converted",
    followUpDate: "2026-08-15",
    notes: "Converted to client. Onboarding scheduled.",
    createdAt: "2026-05-20T15:00:00.000Z",
    updatedAt: "2026-05-28T10:00:00.000Z"
  },
  {
    id: "6",
    fullName: "Aniket Mehta",
    email: "aniket@mehta-legal.com",
    phone: "9123450987",
    company: "Mehta Legal Associates",
    jobTitle: "Partner",
    source: "Phone",
    serviceType: "Website Development",
    budgetRange: "₹20,000 – ₹50,000",
    priority: "Medium",
    status: "Lost",
    followUpDate: "",
    notes: "Pricing too high for their current size. Keep in touch.",
    createdAt: "2026-07-02T10:30:00.000Z",
    updatedAt: "2026-07-08T15:00:00.000Z"
  },
  {
    id: "7",
    fullName: "Siddharth Sen",
    email: "sid.sen@cloudcorp.com",
    phone: "9834567890",
    company: "CloudCorp Systems",
    jobTitle: "IT Manager",
    source: "Partner",
    serviceType: "Maintenance Services",
    budgetRange: "₹1,00,000 – ₹2,00,000",
    priority: "Medium",
    status: "New",
    followUpDate: "2026-08-03",
    notes: "Partner referral. Needs integration with existing ERP.",
    createdAt: "2026-07-26T08:45:00.000Z",
    updatedAt: "2026-07-26T08:45:00.000Z"
  },
  {
    id: "8",
    fullName: "Elena Rostova",
    email: "elena.r@cybersec.io",
    phone: "9001112222",
    company: "CyberSec Global",
    jobTitle: "VP of Security",
    source: "Website",
    serviceType: "UI/UX Design",
    budgetRange: "₹2,00,000+",
    priority: "High",
    status: "Converted",
    followUpDate: "2026-09-01",
    notes: "Converted! Annual enterprise contract signed.",
    createdAt: "2026-04-10T12:00:00.000Z",
    updatedAt: "2026-04-20T16:00:00.000Z"
  },
  {
    id: "9",
    fullName: "Nisha Kapoor",
    email: "nisha.kapoor@brightlane.in",
    phone: "9898002244",
    company: "BrightLane Logistics",
    jobTitle: "Operations Head",
    source: "LinkedIn",
    serviceType: "CRM Setup",
    budgetRange: "₹1,00,000 – ₹2,00,000",
    priority: "High",
    status: "Meeting Scheduled",
    followUpDate: "2026-08-12",
    notes: "Wants a sales pipeline and automation workflow for dispatch operations.",
    createdAt: "2026-07-18T11:15:00.000Z",
    updatedAt: "2026-07-28T08:40:00.000Z"
  },
  {
    id: "10",
    fullName: "Manav Joshi",
    email: "manav@northstarlabs.com",
    phone: "9765432109",
    company: "NorthStar Labs",
    jobTitle: "Head of Growth",
    source: "Cold Call",
    serviceType: "SEO Services",
    budgetRange: "₹20,000 – ₹50,000",
    priority: "Medium",
    status: "New",
    followUpDate: "2026-08-08",
    notes: "Interested in lead generation and organic growth campaign.",
    createdAt: "2026-07-30T09:20:00.000Z",
    updatedAt: "2026-07-31T16:05:00.000Z"
  },
  {
    id: "11",
    fullName: "Sara Khan",
    email: "sara@vividstudio.co",
    phone: "9811223344",
    company: "Vivid Studio",
    jobTitle: "Creative Director",
    source: "Google Ads",
    serviceType: "Branding",
    budgetRange: "₹50,000 – ₹1,00,000",
    priority: "Low",
    status: "Qualified",
    followUpDate: "2026-08-18",
    notes: "Interested in rebranding and website refresh for product launch.",
    createdAt: "2026-07-14T13:10:00.000Z",
    updatedAt: "2026-07-24T12:00:00.000Z"
  },
  {
    id: "12",
    fullName: "Harish Nair",
    email: "harish@urbanvit.in",
    phone: "9556677888",
    company: "UrbanVit Realty",
    jobTitle: "Business Development Manager",
    source: "Partner",
    serviceType: "Website Development",
    budgetRange: "₹1,00,000 – ₹2,00,000",
    priority: "High",
    status: "Contacted",
    followUpDate: "2026-08-06",
    notes: "Requested an enterprise website and brochure portal for new launches.",
    createdAt: "2026-07-11T10:45:00.000Z",
    updatedAt: "2026-08-01T14:00:00.000Z"
  }
];

function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(initialLeads, null, 2), "utf8");
      return initialLeads;
    }
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const data = JSON.parse(raw);
    
    // Auto-migrate old format fields (name -> fullName) if they exist
    let migrated = false;
    const cleanData = data.map(lead => {
      if (lead.name && !lead.fullName) {
        lead.fullName = lead.name;
        delete lead.name;
        migrated = true;
      }
      if (!lead.jobTitle) {
        lead.jobTitle = "Representative";
        migrated = true;
      }
      if (!lead.priority) {
        lead.priority = "Medium";
        migrated = true;
      }
      if (!lead.serviceType) {
        lead.serviceType = "Website Development";
        migrated = true;
      }
      if (!lead.budgetRange) {
        lead.budgetRange = "₹50,000 – ₹1,00,000";
        migrated = true;
      }
      return lead;
    });

    if (migrated) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(cleanData, null, 2), "utf8");
    }

    return cleanData;
  } catch (error) {
    console.error("Error reading JSON file db:", error);
    return [];
  }
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error("Error writing JSON file db:", error);
  }
}

function readUsers() {
  try {
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify(initialUsers, null, 2), "utf8");
      return initialUsers;
    }
    const raw = fs.readFileSync(USERS_FILE, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading JSON file db (users):", error);
    return initialUsers;
  }
}

module.exports = {
  getLeads: () => readData(),
  saveLeads: (leads) => writeData(leads),
  getUsers: () => readUsers()
};
