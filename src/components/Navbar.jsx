import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Notifications from "./Notifications";

export default function Navbar() {
  const { user, logout, can } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { label: "Dashboard", path: "/dashboard", show: true },
    { label: "Inventory", path: "/inventory", show: true },
    { label: "Tasks", path: "/tasks", show: true },
    { label: "Reports", path: "/reports", show: true },
    { label: "Users", path: "/users", show: can.viewUsers },
    { label: "Upload", path: "/upload", show: can.addInventory },
    { label: "Out of Stock", path: "/out-of-stock", show: true },
  ].filter(item => item.show);

  const roleColors = {
    superuser: "#22c55e",
    admin: "#60a5fa",
    task_manager: "#fb923c",
    staff: "#a78bfa",
  };

  const linkStyle = (path) => ({
    color: location.pathname === path ? "#22c55e" : "#6b8a74",
    textDecoration: "none",
    fontSize: 13,
    padding: "8px 14px",
    borderRadius: 6,
    background: location.pathname === path ? "#0d2218" : "transparent",
    transition: "all 0.15s",
    display: "block",
  });

  return (
    <nav style={{
      background: "#060d08",
      borderBottom: "1px solid #0f1f14",
      padding: "14px 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      fontFamily: "'DM Mono', monospace",
      position: "sticky",
      top: 0,
      zIndex: 50,
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{
          width: 28, height: 28, background: "#22c55e",
          borderRadius: 6, display: "flex", alignItems: "center",
          justifyContent: "center", fontSize: 14, fontWeight: 800,
          color: "#000", fontFamily: "Syne, sans-serif"
        }}>N</div>
        <span style={{ color: "#e2e8f0", fontWeight: 700, fontSize: 15, letterSpacing: 1, fontFamily: "Syne, sans-serif" }}>
          INVENTORY
        </span>
      </div>

      {/* Desktop Nav */}
      <div className="desktop-nav" style={{ display: "flex", gap: 4, alignItems: "center" }}>
        {navItems.map(item => (
          <Link key={item.path} to={item.path} style={linkStyle(item.path)}>
            {item.label}
          </Link>
        ))}
      </div>

      {/* Right side */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Notifications />

        <div style={{ textAlign: "right" }} className="desktop-nav">
          <div style={{ fontSize: 12, color: "#e2e8f0" }}>{user?.name}</div>
          <div style={{ fontSize: 10, color: roleColors[user?.role] || "#22c55e", textTransform: "uppercase", letterSpacing: 1 }}>
            {user?.role?.replace("_", " ")}
          </div>
        </div>

        <button onClick={handleLogout} className="desktop-nav" style={{
          background: "#0d1a10", border: "1px solid #1a2e1f",
          color: "#f87171", padding: "6px 14px",
          borderRadius: 6, cursor: "pointer",
          fontSize: 12, fontFamily: "inherit"
        }}>
          Logout
        </button>

        {/* Mobile menu button */}
        <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Nav */}
      <div className={`desktop-nav ${menuOpen ? "open" : ""}`}>
        {navItems.map(item => (
          <Link key={item.path} to={item.path} style={linkStyle(item.path)} onClick={() => setMenuOpen(false)}>
            {item.label}
          </Link>
        ))}
        <div style={{ borderTop: "1px solid #0f1f14", paddingTop: 10, marginTop: 6, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 12, color: roleColors[user?.role] || "#22c55e" }}>
            {user?.name} · {user?.role?.replace("_", " ")}
          </span>
          <button onClick={handleLogout} style={{
            background: "#2a1010", border: "1px solid #3a1515",
            color: "#f87171", padding: "6px 12px",
            borderRadius: 6, cursor: "pointer",
            fontSize: 11, fontFamily: "inherit"
          }}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}