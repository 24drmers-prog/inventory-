import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function Tasks() {
  const { can, user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [filterDept, setFilterDept] = useState("all");
  const [groupByDept, setGroupByDept] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", assigned_to: "", department: ""
  });

  const fetchTasks = async () => {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data);
    } catch (err) {
      setError("Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTasks(); }, []);

  const handleCreate = async () => {
    try {
      await api.post("/tasks", {
        title: form.title,
        description: form.description,
        assigned_to: form.assigned_to ? parseInt(form.assigned_to) : null,
        department: form.department || null,
      });
      setShowModal(false);
      setForm({ title: "", description: "", assigned_to: "", department: "" });
      fetchTasks();
    } catch (err) {
      setError("Failed to create task");
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/tasks/${id}`, { status });
      fetchTasks();
    } catch (err) {
      setError("Failed to update task");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (err) {
      setError("Failed to delete task");
    }
  };

  // Get unique departments
  const departments = ["all", ...new Set(tasks.map(t => t.department).filter(Boolean))];

  // Filter tasks
  const filtered = filterDept === "all"
    ? tasks
    : tasks.filter(t => t.department === filterDept);

  // Group by department
  const grouped = filtered.reduce((acc, task) => {
    const dept = task.department || "No Department";
    if (!acc[dept]) acc[dept] = [];
    acc[dept].push(task);
    return acc;
  }, {});

  const statusColors = {
    open: { bg: "#1a2a3a", color: "#60a5fa" },
    completed: { bg: "#1a3a2a", color: "#4ade80" },
    paused: { bg: "#3a2a1a", color: "#fb923c" },
    pending: { bg: "#2a1a3a", color: "#a78bfa" },
  };

  const TaskCard = ({ task }) => (
    <div style={{ background: "#060d08", border: "1px solid #0f1f14", borderRadius: 10, padding: 18, transition: "all 0.15s" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <h3 style={{ fontSize: 14, color: "#e2e8f0", fontWeight: 500, flex: 1 }}>{task.title}</h3>
        <span style={{
          background: statusColors[task.status]?.bg || "#1a2a1a",
          color: statusColors[task.status]?.color || "#22c55e",
          padding: "2px 8px", borderRadius: 4, fontSize: 10,
          fontWeight: 600, marginLeft: 8, whiteSpace: "nowrap"
        }}>
          {task.status}
        </span>
      </div>

      {task.description && (
        <p style={{ fontSize: 12, color: "#6b8a74", marginBottom: 12, lineHeight: 1.5 }}>
          {task.description}
        </p>
      )}

      <div style={{ display: "flex", gap: 12, fontSize: 11, color: "#4a6a54", marginBottom: 12 }}>
        {task.assigned_to && <span>👤 User #{task.assigned_to}</span>}
        {task.department && <span>🏢 {task.department}</span>}
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {can.markTaskCompleted && !can.fullTaskControl && task.status !== "completed" && (
          <button style={{ background: "#111a14", color: "#6b8a74", border: "1px solid #1a2e1f", borderRadius: 6, padding: "6px 12px", fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}
            onClick={() => handleStatusUpdate(task.id, "completed")}>
            ✓ Complete
          </button>
        )}
        {can.fullTaskControl && (
          <>
            {task.status !== "open" && (
              <button style={{ background: "#111a14", color: "#60a5fa", border: "1px solid #1a2333", borderRadius: 6, padding: "6px 12px", fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}
                onClick={() => handleStatusUpdate(task.id, "open")}>Open</button>
            )}
            {task.status !== "completed" && (
              <button style={{ background: "#111a14", color: "#4ade80", border: "1px solid #1a3a2a", borderRadius: 6, padding: "6px 12px", fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}
                onClick={() => handleStatusUpdate(task.id, "completed")}>Complete</button>
            )}
            {task.status !== "paused" && (
              <button style={{ background: "#111a14", color: "#fb923c", border: "1px solid #3a2a1a", borderRadius: 6, padding: "6px 12px", fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}
                onClick={() => handleStatusUpdate(task.id, "paused")}>Pause</button>
            )}
          </>
        )}
        {can.deleteTask && (
          <button style={{ background: "#2a1010", color: "#f87171", border: "1px solid #3a1515", borderRadius: 6, padding: "6px 12px", fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}
            onClick={() => handleDelete(task.id)}>Delete</button>
        )}
      </div>
    </div>
  );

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
        .btn-ghost { background: #111a14; color: #6b8a74; border: 1px solid #1a2e1f; border-radius: 6px; padding: 6px 14px; font-size: 12px; font-family: inherit; cursor: pointer; }
        .btn-ghost:hover { background: #1a2e1f; color: #a8c5b0; }
        .btn-active { background: #0d2218; color: #22c55e; border: 1px solid #22c55e; border-radius: 6px; padding: 6px 14px; font-size: 12px; font-family: inherit; cursor: pointer; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 100; }
      `}</style>

      <Navbar />

      <div style={{ padding: "32px 24px", maxWidth: 1100, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, color: "#e2e8f0" }}>Tasks</h1>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button
              className={groupByDept ? "btn-active" : "btn-ghost"}
              onClick={() => setGroupByDept(!groupByDept)}
            >
              🏢 {groupByDept ? "Grouped" : "Group by Dept"}
            </button>
            {can.createTask && (
              <button className="btn-primary" onClick={() => setShowModal(true)}>
                + Create Task
              </button>
            )}
          </div>
        </div>

        {error && (
          <div style={{ background: "#2a1010", border: "1px solid #3a1515", borderRadius: 8, padding: "10px 14px", color: "#f87171", fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
          {["open", "completed", "paused", "pending"].map(status => (
            <div key={status} style={{ background: "#060d08", border: "1px solid #0f1f14", borderRadius: 10, padding: "14px 16px" }}>
              <div style={{ fontSize: 20, fontFamily: "Syne, sans-serif", fontWeight: 700, color: statusColors[status]?.color }}>
                {tasks.filter(t => t.status === status).length}
              </div>
              <div style={{ fontSize: 11, color: "#4a6a54", textTransform: "capitalize", marginTop: 2 }}>{status}</div>
            </div>
          ))}
        </div>

        {/* Department Filter — admin/superuser only */}
        {["superuser", "admin"].includes(user?.role) && departments.length > 1 && (
          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            {departments.map(dept => (
              <button
                key={dept}
                onClick={() => setFilterDept(dept)}
                style={{
                  background: filterDept === dept ? "#0d2218" : "#060d08",
                  color: filterDept === dept ? "#22c55e" : "#6b8a74",
                  border: `1px solid ${filterDept === dept ? "#22c55e" : "#0f1f14"}`,
                  borderRadius: 6, padding: "6px 14px",
                  fontSize: 12, fontFamily: "inherit", cursor: "pointer",
                  textTransform: "capitalize"
                }}
              >
                {dept === "all" ? "All Departments" : dept}
              </button>
            ))}
          </div>
        )}

        {/* Tasks */}
        {loading ? (
          <div style={{ textAlign: "center", color: "#4a6a54", padding: 40 }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", color: "#4a6a54", padding: 40 }}>No tasks found</div>
        ) : groupByDept ? (
          // Grouped view
          Object.entries(grouped).map(([dept, deptTasks]) => (
            <div key={dept} style={{ marginBottom: 28 }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 10,
                marginBottom: 14, paddingBottom: 10,
                borderBottom: "1px solid #0f1f14"
              }}>
                <span style={{ fontSize: 14 }}>🏢</span>
                <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 15, color: "#e2e8f0" }}>{dept}</h2>
                <span style={{ fontSize: 11, color: "#4a6a54" }}>({deptTasks.length} tasks)</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
                {deptTasks.map(task => <TaskCard key={task.id} task={task} />)}
              </div>
            </div>
          ))
        ) : (
          // Normal grid view
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
            {filtered.map(task => <TaskCard key={task.id} task={task} />)}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div style={{
            background: "#060d08", border: "1px solid #1a2e1f",
            borderRadius: 12, padding: 28, width: 440,
            boxShadow: "0 0 60px rgba(34,197,94,0.1)"
          }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily: "Syne, sans-serif", margin: "0 0 20px", fontSize: 18, color: "#e2e8f0" }}>
              Create Task
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                ["Title", "title", "text"],
                ["Assign To (User ID)", "assigned_to", "text"],
                ["Department", "department", "text"],
              ].map(([label, key, type]) => (
                <div key={key}>
                  <label style={{ fontSize: 11, color: "#4a6a54", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>{label}</label>
                  <input className="input" type={type} value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} placeholder={label} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: 11, color: "#4a6a54", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Description</label>
                <textarea className="input" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Description" rows={3} style={{ resize: "vertical" }} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button className="btn-ghost" style={{ padding: "8px 16px" }} onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleCreate}>Create Task</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}