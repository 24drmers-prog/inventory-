import { useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import api from "../api/axios";

const TEMPLATE_FIELDS = ["sku", "title", "category", "qty", "warehouse", "price", "status"];
const UPDATE_FIELDS = ["sku", "qty"];

function downloadTemplate(fields, filename) {
  const csv = fields.join(",") + "\n";
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function parseCSV(text) {
  const lines = text.trim().split("\n");
  const headers = lines[0].split(",").map(h => h.trim());
  return lines.slice(1).map(line => {
    const values = line.split(",").map(v => v.trim());
    return headers.reduce((obj, h, i) => ({ ...obj, [h]: values[i] || "" }), {});
  });
}

export default function Upload() {
  const { can } = useAuth();
  const [tab, setTab] = useState("new");
  const [mode, setMode] = useState(null);
  const [rows, setRows] = useState([{}]);
  const [dragOver, setDragOver] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();
  const isManager = can.addInventory;

  if (!isManager) return (
    <div style={{ background: "#0a0f0d", minHeight: "100vh" }}>
      <Navbar />
      <div style={{ padding: 40, color: "#f87171", fontFamily: "DM Mono, monospace" }}>
        Unauthorized — Task Manager or above required.
      </div>
    </div>
  );

  const emptyRow = tab === "new"
    ? { sku: "", title: "", category: "", qty: "", warehouse: "", price: "", status: "" }
    : { sku: "", qty: "" };

  const handleFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => { setRows(parseCSV(e.target.result)); };
    reader.readAsText(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setResult(null);
    try {
      if (tab === "new") {
        const items = rows.map(r => ({
          sku: r.sku, title: r.title, category: r.category || null,
          qty: parseInt(r.qty) || 0, warehouse: r.warehouse || null,
          price: parseFloat(r.price) || 0, status: r.status || null,
        }));
        const res = await api.post("/upload/new-stock", { items });
        setResult(res.data);
      } else {
        const updates = rows.map(r => ({ sku: r.sku, qty: parseInt(r.qty) || 0 }));
        const res = await api.post("/upload/stock-update", { updates });
        setResult(res.data);
      }
    } catch (err) {
      setResult({ error: err.message });
    } finally {
      setLoading(false);
    }
  };

  const updateRow = (i, field, value) => {
    const updated = [...rows];
    updated[i] = { ...updated[i], [field]: value };
    setRows(updated);
  };

  const addRow = () => setRows([...rows, { ...emptyRow }]);
  const removeRow = (i) => setRows(rows.filter((_, idx) => idx !== i));
  const fields = tab === "new" ? TEMPLATE_FIELDS : UPDATE_FIELDS;

  const tabBtnStyle = (key) => ({
    background: tab === key ? "#22c55e" : "#0d1a10",
    color: tab === key ? "#000" : "#6b8a74",
    border: "1px solid " + (tab === key ? "#22c55e" : "#1a2e1f"),
    borderRadius: 8, padding: "8px 20px", fontSize: 13,
    fontFamily: "inherit", cursor: "pointer", fontWeight: 600
  });

  return (
    <div style={{ background: "#0a0f0d", minHeight: "100vh", fontFamily: "DM Mono, monospace" }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ color: "#e2e8f0", fontFamily: "Syne, sans-serif", fontSize: 24, marginBottom: 4 }}>Stock Upload</h1>
          <p style={{ color: "#4a6a54", fontSize: 13 }}>Add new inventory or update existing stock levels</p>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
          <button onClick={() => { setTab("new"); setMode(null); setRows([{}]); setResult(null); }} style={tabBtnStyle("new")}>New Stock</button>
          <button onClick={() => { setTab("update"); setMode(null); setRows([{}]); setResult(null); }} style={tabBtnStyle("update")}>Stock Update</button>
        </div>

        {!mode && (
          <div style={{ display: "flex", gap: 16, marginBottom: 28 }}>
            {[
              { key: "mass", icon: "📁", title: "Mass Upload", desc: "Download template, fill it in, drag and drop to upload" },
              { key: "manual", icon: "✏️", title: "Manual Entry", desc: "Fill in fields one by one, add multiple rows" }
            ].map(opt => (
              <div key={opt.key} onClick={() => { setMode(opt.key); setRows([{ ...emptyRow }]); }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "#22c55e"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "#1a2e1f"}
                style={{ flex: 1, background: "#060d08", border: "1px solid #1a2e1f", borderRadius: 12, padding: 28, cursor: "pointer", textAlign: "center" }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>{opt.icon}</div>
                <div style={{ color: "#e2e8f0", fontWeight: 600, marginBottom: 6 }}>{opt.title}</div>
                <div style={{ color: "#4a6a54", fontSize: 12 }}>{opt.desc}</div>
              </div>
            ))}
          </div>
        )}

        {mode === "mass" && (
          <div>
            <button onClick={() => downloadTemplate(fields, tab + "-template.csv")} style={{
              background: "#0d1a10", border: "1px solid #1a2e1f", color: "#22c55e",
              borderRadius: 8, padding: "8px 18px", fontSize: 12, fontFamily: "inherit", cursor: "pointer", marginBottom: 16
            }}>Download Template</button>
            <div onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current.click()}
              style={{
                border: "2px dashed " + (dragOver ? "#22c55e" : "#1a2e1f"),
                borderRadius: 12, padding: 48, textAlign: "center", cursor: "pointer",
                marginBottom: 20, background: dragOver ? "#0d2218" : "#060d08"
              }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📂</div>
              <div style={{ color: "#e2e8f0", marginBottom: 4 }}>Drag and drop your CSV here</div>
              <div style={{ color: "#4a6a54", fontSize: 12 }}>or click to browse</div>
              <input ref={fileRef} type="file" accept=".csv" style={{ display: "none" }}
                onChange={e => e.target.files[0] && handleFile(e.target.files[0])} />
            </div>
            {rows.length > 0 && rows[0].sku && (
              <div style={{ overflowX: "auto", marginBottom: 20 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead><tr>{fields.map(f => (
                    <th key={f} style={{ padding: "8px 12px", background: "#0d1a10", color: "#4a6a54", textAlign: "left", borderBottom: "1px solid #1a2e1f", textTransform: "uppercase", letterSpacing: 1 }}>{f}</th>
                  ))}</tr></thead>
                  <tbody>{rows.map((row, i) => (
                    <tr key={i}>{fields.map(f => (
                      <td key={f} style={{ padding: "8px 12px", color: "#e2e8f0", borderBottom: "1px solid #0f1f14" }}>{row[f]}</td>
                    ))}</tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {mode === "manual" && (
          <div style={{ overflowX: "auto", marginBottom: 20 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead><tr>
                {fields.map(f => (
                  <th key={f} style={{ padding: "8px 12px", background: "#0d1a10", color: "#4a6a54", textAlign: "left", borderBottom: "1px solid #1a2e1f", textTransform: "uppercase", letterSpacing: 1 }}>{f}</th>
                ))}
                <th style={{ padding: "8px 12px", background: "#0d1a10", borderBottom: "1px solid #1a2e1f" }}></th>
              </tr></thead>
              <tbody>{rows.map((row, i) => (
                <tr key={i}>
                  {fields.map(f => (
                    <td key={f} style={{ padding: "4px 8px", borderBottom: "1px solid #0f1f14" }}>
                      <input value={row[f] || ""} onChange={e => updateRow(i, f, e.target.value)} style={{
                        background: "#0d1a10", border: "1px solid #1a2e1f", borderRadius: 6,
                        padding: "6px 10px", color: "#e2e8f0", fontFamily: "inherit", fontSize: 12, width: "100%", outline: "none"
                      }} />
                    </td>
                  ))}
                  <td style={{ padding: "4px 8px", borderBottom: "1px solid #0f1f14" }}>
                    <button onClick={() => removeRow(i)} style={{
                      background: "#2a1010", border: "none", color: "#f87171",
                      borderRadius: 6, padding: "6px 10px", cursor: "pointer", fontSize: 12
                    }}>X</button>
                  </td>
                </tr>
              ))}</tbody>
            </table>
            <button onClick={addRow} style={{
              marginTop: 12, background: "#0d1a10", border: "1px dashed #1a2e1f",
              color: "#4a6a54", borderRadius: 8, padding: "8px 18px",
              fontSize: 12, fontFamily: "inherit", cursor: "pointer", width: "100%"
            }}>+ Add Row</button>
          </div>
        )}

        {mode && (
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
            <button onClick={handleSubmit} disabled={loading} style={{
              background: "#22c55e", color: "#000", border: "none", borderRadius: 8,
              padding: "10px 24px", fontSize: 13, fontFamily: "inherit", cursor: "pointer", fontWeight: 600
            }}>{loading ? "Uploading..." : "Submit"}</button>
            <button onClick={() => { setMode(null); setRows([{}]); setResult(null); }} style={{
              background: "#0d1a10", border: "1px solid #1a2e1f", color: "#6b8a74",
              borderRadius: 8, padding: "10px 18px", fontSize: 13, fontFamily: "inherit", cursor: "pointer"
            }}>Back</button>
            {result && (
              <div style={{
                background: result.error ? "#2a1010" : "#0d2218",
                border: "1px solid " + (result.error ? "#3a1515" : "#1a3a25"),
                borderRadius: 8, padding: "8px 16px", fontSize: 12,
                color: result.error ? "#f87171" : "#22c55e"
              }}>
                {result.error ? result.error : (result.success + " items uploaded" + (result.errors && result.errors.length ? ", " + result.errors.length + " failed" : ""))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
