import { createContext, useState, useEffect } from "react";
export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState({
    name: "Admin User",
    email: "admin@leadflow.com",
    role: "admin",
    token: "mock-jwt-token"
  });
  const [loading] = useState(false);

  useEffect(() => {
    // Authentication bypassed. User is always logged in.
  }, []);

  const updateProfile = (name, email) => {
    if (user) {
      const updatedUser = { ...user, name, email };
      setUser(updatedUser);
      localStorage.setItem("crm_user", JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{ user, updateProfile, isAuthenticated: !!user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
