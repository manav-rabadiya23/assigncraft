import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useNavigate } from "react-router-dom";

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkAuth = () => {
      const loggedIn = localStorage.getItem("admin_logged_in") === "true";
      const loggedInAt = localStorage.getItem("admin_logged_in_at");
      const email = localStorage.getItem("admin_email");

      if (loggedIn && loggedInAt) {
        const loginTime = parseInt(loggedInAt, 10);
        const sessionDuration = Date.now() - loginTime;
        const maxSessionDuration = 24 * 60 * 60 * 1000; // 24 hours

        if (sessionDuration > maxSessionDuration) {
          logout();
          return;
        }

        setIsAuthenticated(true);
        setUser({ email: email || "admin@assigncraft.com", loginTime });
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    // In production, this would call an API
    // For now, we use a simple check
    await new Promise(resolve => setTimeout(resolve, 800));

    if (password === "admin123" && email === "rabadiyamanav23@gmail.com") {
      const now = Date.now();
      localStorage.setItem("admin_logged_in", "true");
      localStorage.setItem("admin_logged_in_at", now.toString());
      localStorage.setItem("admin_email", email);
      setIsAuthenticated(true);
      setUser({ email, loginTime: now });
      return { success: true };
    }

    return { success: false, error: "Invalid email or password" };
  };

  const logout = () => {
    localStorage.removeItem("admin_logged_in");
    localStorage.removeItem("admin_logged_in_at");
    localStorage.removeItem("admin_email");
    setIsAuthenticated(false);
    setUser(null);
    navigate("/admin/login");
  };

  const requireAuth = () => {
    if (!isAuthenticated && !loading) {
      navigate("/admin/login");
      return false;
    }
    return true;
  };

  return (
    <AdminAuthContext.Provider value={{ isAuthenticated, loading, user, login, logout, requireAuth }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
}