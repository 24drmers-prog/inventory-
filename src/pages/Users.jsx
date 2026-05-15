import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function Users() {
  const { user, can } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    username: "", password: "", name: "",
    role: "staff", department: ""
  });

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      setError("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleCreate = async () => {
    try {
      await api.post("/users", form);
      setShowModal(false);
      setForm({ username: "", password: "", name: "", role: "staff", department: "" });
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create user");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete user");
    }
  };

  const roleColors = {
    superuser: { bg: "#0d2218", color: "#22c55e" },
    admin: { bg: "#1a2a3a", color: "#60a5fa" },
    task_manager: { bg: "#3a2a1a", color: "#fb923c" },
    staff: { bg: "#2a1a3a", color: "#a78bfa" },
  };

  // Roles admin can create
  const availableRoles = user?.role === "superuser"
    ? ["superuser", "admin", "task_manager", "staff"]
    : ["task_manager", "staff"];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f0d", fontFamily: "'DM Mono', monospace" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0f0d; }
        .input { background: #0d1a10; border: 1px solid #1a2e1f; border-radius: 6px; padding: 8px 12px; color: #e2e8f0; font-family: inherit; font-size: 12px; outline: none; width: 100%; }
        .input:focus { border-color: #22c55e; }
        .btn-primary { background: #22c55e; color: #000; border: none; border-radius: 6px; padding: 8px 16px; font-size: 12px; font-weight: 600; font-family: inherit; cursor: pointer; }
        .btn-primary:hover { background: #16a34a; }
        .btn-ghost { background: #111a14; color: #6b8a74; border: 1px solid #1a2e1f; border-radius: 6px; padding: 6px 12px; font-size: 11px; font-family: inherit; cursor: pointer; }
        .btn-ghost:hover { background: #1a2e1f; color: #a8c5b0; }
        .btn-danger { background: #2a1010; color: #f87171; border: 1px solid #3a1515; border-radius: 6px; padding: 6px 12px; font-size: 11px; font-family: inherit; cursor: pointer; }
        .btn-danger:hover { background: #3a1515; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 100; }
        .th { padding: 10px 14px; text-align: left; font-size: 11px; color: #4a6a54; text-transform: uppercase; letter-spacing: 1px; }
        .td { padding: 12px 14px; font-size: 12px; border-bottom: 1px solid #0f1f14; }
        .tr:hover td { background: #0d1a10 !important; }
      `}</style>

      <Navbar />

      <div style={{ padding: "32px 24px", maxWidth: 1100, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, color: "#e2e8f0" }}>Users</h1>
          {can.addUser && (
            <button className="btn-primary" onClick={() => setShowModal(true)}>
              + Add User
            </button>
          )}
        </div>

        {error && (
          <div style={{ background: "#2a1010", border: "1px solid #3a1515", borderRadius: 8, padding: "10px 14px", color: "#f87171", fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
          {["superuser", "admin", "task_manager", "staff"].map(role => (
            <div key={role} style={{ background: "#060d08", border: "1px solid #0f1f14", borderRadius: 10, padding: "14px 16px" }}>
              <div style={{ fontSize: 20, fontFamily: "Syne, sans-serif", fontWeight: 700, color: roleColors[role]?.color }}>
                {users.filter(u => u.role === role).length}
              </div>
              <div style={{ fontSize: 11, color: "#4a6a54", textTransform: "capitalize", marginTop: 2 }}>
                {role.replace("_", " ")}
              </div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div style={{ background: "#060d08", border: "1px solid #0f1f14", borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#080f0a" }}>
                {["ID", "Username", "Name", "Role", "Department", "Created By", "Actions"].map(h => (
                  <th key={h} className="th">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="td" style={{ textAlign: "center", color: "#4a6a54", padding: 40 }}>Loading...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={7} className="td" style={{ textAlign: "center", color: "#4a6a54", padding: 40 }}>No users found</td></tr>
              ) : users.map((u, i) => (
                <tr key={u.id} className="tr">
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09", color: "#4a6a54" }}>{u.id}</td>
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09", color: "#22c55e" }}>{u.username}</td>
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09", color: "#e2e8f0" }}>{u.name}</td>
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09" }}>
                    <span style={{
                      background: roleColors[u.role]?.bg || "#1a2a1a",
                      color: roleColors[u.role]?.color || "#22c55e",
                      padding: "3px 8px", borderRadius: 4,
                      fontSize: 10, fontWeight: 600
                    }}>
                      {u.role?.replace("_", " ")}
                    </span>
                  </td>
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09", color: "#6b8a74" }}>{u.department || "—"}</td>
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09", color: "#4a6a54" }}>{u.created_by || "—"}</td>
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09" }}>
                    {/* Don't show delete for own account or higher roles */}
                    {can.deleteUser && u.id !== user?.id && (
                      user?.role === "superuser" ||
                      !["superuser", "admin"].includes(u.role)
                    ) && (
                      <button className="btn-danger" onClick={() => handleDelete(u.id)}>
                        Delete
                      </button>
                    )}
                    {u.id === user?.id && (
                      <span style={{ fontSize: 11, color: "#4a6a54" }}>You</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 12, fontSize: 11, color: "#4a6a54" }}>
          {users.length} total users
        </div>
      </div>

      {/* Add User Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div style={{
            background: "#060d08", border: "1px solid #1a2e1f",
            borderRadius: 12, padding: 28, width: 440,
            boxShadow: "0 0 60px rgba(34,197,94,0.1)"
          }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily: "Syne, sans-serif", margin: "0 0 20px", fontSize: 18, color: "#e2e8f0" }}>
              Add New User
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[["Username", "username"], ["Password", "password"], ["Full Name", "name"], ["Department", "department"]].map(([label, key]) => (
                <div key={key} style={{ gridColumn: key === "name" ? "1 / -1" : "auto" }}>
                  <label style={{ fontSize: 11, color: "#4a6a54", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>{label}</label>
                  <input
                    className="input"
                    type={key === "password" ? "password" : "text"}
                    value={form[key]}
                    onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    placeholder={label}
                  />
                </div>
              ))}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ fontSize: 11, color: "#4a6a54", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Role</label>
                <select className="input" value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
                  {availableRoles.map(role => (
                    <option key={role} value={role}>{role.replace("_", " ")}</option>
                  ))}
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button className="btn-ghost" style={{ padding: "8px 16px", fontSize: 12 }} onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleCreate}>Add User</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}