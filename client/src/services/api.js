import axios from "axios";

// Enforce /api in production to bypass any incorrect Vercel environment variables
const API_URL = process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5000/api';
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

// No custom interceptor for now to debug the true error

export const loginUser = async (email, password) => {
  const response = await api.post("/auth/login", { email, password });
  return response.data;
};

export const getLeads = async () => {
  const response = await api.get("/leads");
  return response.data;
};

export const getLead = async (id) => {
  const response = await api.get(`/leads/${id}`);
  return response.data;
};

export const createLead = async (leadData) => {
  const response = await api.post("/leads", leadData);
  return response.data;
};

export const updateLead = async (id, leadData) => {
  const response = await api.put(`/leads/${id}`, leadData);
  return response.data;
};

export const deleteLead = async (id) => {
  const response = await api.delete(`/leads/${id}`);
  return response.data;
};

export const getActivities = async () => {
  const response = await api.get("/activities");
  return response.data;
};

export const getServerStatus = async () => {
  const response = await api.get("/status");
  return response.data;
};
