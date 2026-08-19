import axios from "axios";

// Use REACT_APP_API_URL environment variable since this is a Create React App
const API_URL = process.env.REACT_APP_API_URL || (process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5000/api');
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

// Intercept network/server errors and provide helpful advice
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      // Network/connection error
      return Promise.reject(new Error("Network Error: Cannot connect to the backend server. Please verify that your backend server is running on port 5000 (e.g. by running 'npm run start' or 'npm run server' in the root directory)."));
    }
    return Promise.reject(error);
  }
);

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
