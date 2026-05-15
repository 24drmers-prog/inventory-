import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

const COLORS = ["#22c55e", "#60a5fa", "#fb923c", "#a78bfa", "#f87171", "#34d399"];

const ChartSwitcher = ({ data, dataKey, nameKey }) => {
  const [chartType, setChartType] = useState("line");

  const chartData = data?.map(item => ({
    name: item[nameKey] || item.category || item.status || "Unknown",
    value: parseInt(item[dataKey] || item.count || 0),
    qty: parseInt(item.total_qty || 0),
  })) || [];

  const btnStyle = (type) => ({
    background: chartType === type ? "#0d2218" : "#060d08",
    color: chartType === type ? "#22c55e" : "#4a6a54",
    border: `1px solid ${chartType === type ? "#22c55e" : "#0f1f14"}`,
    borderRadius: 6, padding: "4px 12px",
    fontSize: 11, fontFamily: "inherit", cursor: "pointer",
  });

  const tooltipStyle = {
    backgroundColor: "#060d08",
    border: "1px solid #1a2e1f",
    borderRadius: 8,
    color: "#e2e8f0",
    fontSize: 12,
    fontFamily: "'DM Mono', monospace",
  };

  return (
    <div style={{ marginTop: 16 }}>
      {/* Chart type switcher */}
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {["line", "bar", "pie"].map(type => (
          <button key={type} style={btnStyle(type)} onClick={() => setChartType(type)}>
            {type === "line" ? "📈 Line" : type === "bar" ? "📊 Bar" : "🥧 Pie"}
          </button>
        ))}
      </div>

      {/* Charts */}
      <ResponsiveContainer width="100%" height={240}>
        {chartType === "line" ? (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0f1f14" />
            <XAxis dataKey="name" tick={{ fill: "#4a6a54", fontSize: 11 }} />
            <YAxis tick={{ fill: "#4a6a54", fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 11, color: "#6b8a74" }} />
            <Line type="monotone" dataKey="value" stroke="#22c55e" strokeWidth={2} dot={{ fill: "#22c55e" }} name="Count" />
            {chartData[0]?.qty > 0 && (
              <Line type="monotone" dataKey="qty" stroke="#60a5fa" strokeWidth={2} dot={{ fill: "#60a5fa" }} name="Total QTY" />
            )}
          </LineChart>
        ) : chartType === "bar" ? (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0f1f14" />
            <XAxis dataKey="name" tick={{ fill: "#4a6a54", fontSize: 11 }} />
            <YAxis tick={{ fill: "#4a6a54", fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 11, color: "#6b8a74" }} />
            <Bar dataKey="value" fill="#22c55e" name="Count" radius={[4, 4, 0, 0]} />
            {chartData[0]?.qty > 0 && (
              <Bar dataKey="qty" fill="#60a5fa" name="Total QTY" radius={[4, 4, 0, 0]} />
            )}
          </BarChart>
        ) : (
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              outerRadius={90}
              dataKey="value"
              nameKey="name"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              labelLine={{ stroke: "#4a6a54" }}
            >
              {chartData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 11, color: "#6b8a74" }} />
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};

export default function Reports() {
  const { can, user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [error, setError] = useState("");
  const [filterDept, setFilterDept] = useState("all");
  const [groupByDept, setGroupByDept] = useState(false);
  const [form, setForm] = useState({ title: "", report_type: "inventory", department: "" });

  const fetchReports = async () => {
    try {
      const res = await api.get("/reports");
      setReports(res.data);
    } catch (err) {
      setError("Failed to fetch reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, []);

  const handleGenerate = async () => {
    try {
      await api.post("/reports", {
        title: form.title,
        report_type: form.report_type,
        department: form.department || null,
      });
      setShowModal(false);
      setForm({ title: "", report_type: "inventory", department: "" });
      fetchReports();
    } catch (err) {
      setError("Failed to generate report");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this report?")) return;
    try {
      await api.delete(`/reports/${id}`);
      fetchReports();
    } catch (err) {
      setError("Failed to delete report");
    }
  };

  const departments = ["all", ...new Set(reports.map(r => r.department).filter(Boolean))];
  const filtered = filterDept === "all" ? reports : reports.filter(r => r.department === filterDept);
  const grouped = filtered.reduce((acc, report) => {
    const dept = report.department || "No Department";
    if (!acc[dept]) acc[dept] = [];
    acc[dept].push(report);
    return acc;
  }, {});

  const typeColors = {
    inventory: { bg: "#1a2a3a", color: "#60a5fa" },
    tasks: { bg: "#1a3a2a", color: "#4ade80" },
  };

  const ReportCard = ({ report }) => {
    const isSelected = selectedReport?.id === report.id;
    return (
      <div style={{
        background: "#060d08", border: `1px solid ${isSelected ? "#22c55e" : "#0f1f14"}`,
        borderRadius: 10, padding: 20, cursor: "pointer", transition: "all 0.15s"
      }} onClick={() => setSelectedReport(isSelected ? null : report)}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
          <div>
            <h3 style={{ fontSize: 14, color: "#e2e8f0", marginBottom: 6 }}>{report.title}</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span style={{
                background: typeColors[report.report_type]?.bg || "#1a2a1a",
                color: typeColors[report.report_type]?.color || "#22c55e",
                padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 600
              }}>
                {report.report_type}
              </span>
              {report.department && (
                <span style={{ background: "#1a1a2a", color: "#a78bfa", padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 600 }}>
                  🏢 {report.department}
                </span>
              )}
            </div>
          </div>
          {can.deleteReport && (
            <button style={{ background: "#2a1010", color: "#f87171", border: "1px solid #3a1515", borderRadius: 6, padding: "4px 10px", fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}
              onClick={e => { e.stopPropagation(); handleDelete(report.id); }}>
              Delete
            </button>
          )}
        </div>

        <div style={{ fontSize: 11, color: "#4a6a54", marginBottom: 8 }}>
          Generated by user #{report.generated_by}
        </div>

        {/* Chart + Data */}
        {isSelected && report.data?.summary && (
          <div onClick={e => e.stopPropagation()}>
            <ChartSwitcher
              data={report.data.summary}
              dataKey="count"
              nameKey={report.report_type === "inventory" ? "category" : "status"}
            />
            <div style={{ borderTop: "1px solid #0f1f14", paddingTop: 12, marginTop: 16 }}>
              <div style={{ fontSize: 11, color: "#4a6a54", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Raw Data</div>
              {report.data.summary.map((item, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #0a140c", fontSize: 12 }}>
                  <span style={{ color: "#a8c5b0" }}>{item.category || item.status || "Unknown"}</span>
                  <span style={{ color: "#22c55e" }}>
                    {item.count} items {item.total_qty ? `· ${item.total_qty} qty` : ""}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ fontSize: 11, color: "#4a6a54", marginTop: 10, textAlign: "right" }}>
          Click to {isSelected ? "collapse" : "expand & view chart"}
        </div>
      </div>
    );
  };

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
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, color: "#e2e8f0" }}>Reports</h1>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button className={groupByDept ? "btn-active" : "btn-ghost"} onClick={() => setGroupByDept(!groupByDept)}>
              🏢 {groupByDept ? "Grouped" : "Group by Dept"}
            </button>
            {can.generateReport && (
              <button className="btn-primary" onClick={() => setShowModal(true)}>+ Generate Report</button>
            )}
          </div>
        </div>

        {error && (
          <div style={{ background: "#2a1010", border: "1px solid #3a1515", borderRadius: 8, padding: "10px 14px", color: "#f87171", fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
          {[
            { label: "Total Reports", value: reports.length, icon: "📊" },
            { label: "Inventory Reports", value: reports.filter(r => r.report_type === "inventory").length, icon: "📦" },
            { label: "Task Reports", value: reports.filter(r => r.report_type === "tasks").length, icon: "✅" },
          ].map(stat => (
            <div key={stat.label} style={{ background: "#060d08", border: "1px solid #0f1f14", borderRadius: 10, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 22 }}>{stat.icon}</span>
              <div>
                <div style={{ fontSize: 20, fontFamily: "Syne, sans-serif", fontWeight: 700, color: "#22c55e" }}>{stat.value}</div>
                <div style={{ fontSize: 11, color: "#4a6a54" }}>{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Department Filter */}
        {["superuser", "admin"].includes(user?.role) && departments.length > 1 && (
          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            {departments.map(dept => (
              <button key={dept} onClick={() => setFilterDept(dept)} style={{
                background: filterDept === dept ? "#0d2218" : "#060d08",
                color: filterDept === dept ? "#22c55e" : "#6b8a74",
                border: `1px solid ${filterDept === dept ? "#22c55e" : "#0f1f14"}`,
                borderRadius: 6, padding: "6px 14px", fontSize: 12,
                fontFamily: "inherit", cursor: "pointer"
              }}>
                {dept === "all" ? "All Departments" : dept}
              </button>
            ))}
          </div>
        )}

        {/* Reports */}
        {loading ? (
          <div style={{ textAlign: "center", color: "#4a6a54", padding: 40 }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", color: "#4a6a54", padding: 40 }}>No reports found</div>
        ) : groupByDept ? (
          Object.entries(grouped).map(([dept, deptReports]) => (
            <div key={dept} style={{ marginBottom: 28 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, paddingBottom: 10, borderBottom: "1px solid #0f1f14" }}>
                <span>🏢</span>
                <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 15, color: "#e2e8f0" }}>{dept}</h2>
                <span style={{ fontSize: 11, color: "#4a6a54" }}>({deptReports.length} reports)</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 12 }}>
                {deptReports.map(report => <ReportCard key={report.id} report={report} />)}
              </div>
            </div>
          ))
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 12 }}>
            {filtered.map(report => <ReportCard key={report.id} report={report} />)}
          </div>
        )}
      </div>

      {/* Generate Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div style={{ background: "#060d08", border: "1px solid #1a2e1f", borderRadius: 12, padding: 28, width: 420, boxShadow: "0 0 60px rgba(34,197,94,0.1)" }}
            onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily: "Syne, sans-serif", margin: "0 0 20px", fontSize: 18, color: "#e2e8f0" }}>Generate Report</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ fontSize: 11, color: "#4a6a54", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Title</label>
                <input className="input" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Report title" />
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#4a6a54", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Type</label>
                <select className="input" value={form.report_type} onChange={e => setForm(p => ({ ...p, report_type: e.target.value }))}>
                  <option value="inventory">Inventory Report</option>
                  <option value="tasks">Tasks Report</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#4a6a54", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Department (optional)</label>
                <input className="input" value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))} placeholder="e.g. Warehouse, Sales" />
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button className="btn-ghost" style={{ padding: "8px 16px" }} onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleGenerate}>Generate</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}