import { createContext, useContext, useState, useCallback, useMemo } from "react";
import { clearTokenCache } from "../api/axios";

const AuthContext = createContext(null);

const ADMIN_ROLES = ["superuser", "admin"];
const TASK_MANAGER_ROLES = [...ADMIN_ROLES, "task_manager"];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback((userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    clearTokenCache();
    setUser(null);
  }, []);

  // Memoize permission helpers to prevent unnecessary recalculations
  const can = useMemo(() => ({
    // Inventory
    addInventory: TASK_MANAGER_ROLES.includes(user?.role),
    editInventory: TASK_MANAGER_ROLES.includes(user?.role),
    deleteInventory: ADMIN_ROLES.includes(user?.role),

    // Tasks
    createTask: ADMIN_ROLES.includes(user?.role),
    deleteTask: ADMIN_ROLES.includes(user?.role),
    fullTaskControl: ADMIN_ROLES.includes(user?.role),
    markTaskCompleted: TASK_MANAGER_ROLES.includes(user?.role),

    // Users
    viewUsers: ADMIN_ROLES.includes(user?.role),
    addUser: ADMIN_ROLES.includes(user?.role),
    deleteUser: ADMIN_ROLES.includes(user?.role),

    // Reports
    generateReport: TASK_MANAGER_ROLES.includes(user?.role),
    deleteReport: ADMIN_ROLES.includes(user?.role),
  }), [user?.role]);

  const value = useMemo(() => ({ user, login, logout, can }), [user, login, logout, can]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}