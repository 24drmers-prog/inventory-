import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function Dashboard() {
  const { user, can } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    inventory: 0,
    tasks: 0,
    reports: 0,
    users: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [inv, tasks, reports] = await Promise.all([
          api.get("/inventory"),
          api.get("/tasks"),
          api.get("/reports"),
        ]);
        setStats(prev => ({
          ...prev,
          inventory: inv.data.length,
          tasks: tasks.data.length,
          reports: reports.data.length,
        }));

        if (can.viewUsers) {
          const users = await api.get("/users");
          setStats(prev => ({ ...prev, users: users.data.length }));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const roleColors = {
    superuser: "#22c55e",
    admin: "#60a5fa",
    task_manager: "#fb923c",
    staff: "#a78bfa",
  };

  const cards = [
    { label: "Inventory Items", value: stats.inventory, icon: "📦", route: "/inventory", show: true },
    { label: "Active Tasks", value: stats.tasks, icon: "✅", route: "/tasks", show: true },
    { label: "Reports", value: stats.reports, icon: "📊", route: "/reports", show: true },
    { label: "Users", value: stats.users, icon: "👥", route: "/users", show: can.viewUsers },
  ].filter(c => c.show);

  const permissions = [
    { label: "View Inventory", allowed: true },
    { label: "Add / Edit Inventory", allowed: can.addInventory },
    { label: "Delete Inventory", allowed: can.deleteInventory },
    { label: "Create Tasks", allowed: can.createTask },
    { label: "Full Task Control", allowed: can.fullTaskControl },
    { label: "Mark Task Completed", allowed: can.markTaskCompleted },
    { label: "Manage Users", allowed: can.viewUsers },
    { label: "Generate Reports", allowed: can.generateReport },
    { label: "Delete Reports", allowed: can.deleteReport },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f0d", fontFamily: "'DM Mono', monospace" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0f0d; }
        .stat-card { background: #060d08; border: 1px solid #0f1f14; border-radius: 12px; padding: 24px; cursor: pointer; transition: all 0.2s; }
        .stat-card:hover { border-color: #22c55e; transform: translateY(-2px); box-shadow: 0 0 30px rgba(34,197,94,0.08); }
      `}</style>

      <Navbar />

      <div style={{ padding: "32px 24px", maxWidth: 1100, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 26, color: "#e2e8f0", marginBottom: 6 }}>
            Welcome back, {user?.name} 👋
          </h1>
          <p style={{ color: "#4a6a54", fontSize: 13 }}>
            Logged in as{" "}
            <span style={{ color: roleColors[user?.role] || "#22c55e", fontWeight: 600 }}>
              {user?.role?.replace("_", " ").toUpperCase()}
            </span>
            {user?.department && ` · ${user.department}`}
          </p>
        </div>

        {/* Stats */}
        <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
          {cards.map(card => (
            <div key={card.label} className="stat-card" onClick={() => navigate(card.route)}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>{card.icon}</div>
              <div style={{ fontSize: 32, fontFamily: "Syne, sans-serif", fontWeight: 700, color: "#22c55e", marginBottom: 4 }}>
                {loading ? "..." : card.value}
              </div>
              <div style={{ fontSize: 12, color: "#4a6a54" }}>{card.label}</div>
            </div>
          ))}
        </div>

        {/* Permissions */}
        <div style={{ background: "#060d08", border: "1px solid #0f1f14", borderRadius: 12, padding: 24 }}>
          <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 16, color: "#e2e8f0", marginBottom: 16 }}>
            Your Permissions
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {permissions.map(perm => (
              <div key={perm.label} style={{
                display: "flex", alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 14px",
                background: "#080f0a",
                borderRadius: 8,
                border: "1px solid #0f1f14"
              }}>
                <span style={{ fontSize: 12, color: "#a8c5b0" }}>{perm.label}</span>
                <span style={{
                  fontSize: 10, fontWeight: 600,
                  color: perm.allowed ? "#22c55e" : "#f87171",
                  background: perm.allowed ? "#0d2218" : "#2a1010",
                  padding: "3px 10px", borderRadius: 4
                }}>
                  {perm.allowed ? "✓" : "✗"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}