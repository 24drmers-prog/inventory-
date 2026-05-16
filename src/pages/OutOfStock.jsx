import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import api from "../api/axios";

const statusColors = {
  pending: { bg: "#1a1a0d", border: "#3a3a15", color: "#facc15" },
  approved: { bg: "#0d2218", border: "#1a3a25", color: "#22c55e" },
  rejected: { bg: "#2a1010", border: "#3a1515", color: "#f87171" },
};

export default function OutOfStock() {
  const { can } = useAuth();
  const isManager = can.addInventory;

  const [view, setView] = useState("requests");
  const [inventory, setInventory] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selected, setSelected] = useState({});
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [approvals, setApprovals] = useState({});

  useEffect(() => {
    fetchRequests();
    if (!isManager) fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try { const res = await api.get("/inventory"); setInventory(res.data); } catch {}
  };

  const fetchRequests = async () => {
    try { const res = await api.get("/stock-requests"); setRequests(res.data); } catch {}
  };

  const fetchDetail = async (id) => {
    try {
      const res = await api.get(`/stock-requests/${id}`);
      setDetail(res.data);
      const init = {};
      res.data.forEach(item => { init[item.id] = item.quantity_requested; });
      setApprovals(init);
    } catch {}
  };

  const handleSelect = (id, qty) => {
    setSelected(prev => {
      if (qty === "") { const { [id]: _, ...rest } = prev; return rest; }
      return { ...prev, [id]: qty };
    });
  };

  const handleSubmit = async () => {
    const items = Object.entries(selected)
      .filter(([, qty]) => parseInt(qty) > 0)
      .map(([inventory_id, quantity_requested]) => ({
        inventory_id: parseInt(inventory_id),
        quantity_requested: parseInt(quantity_requested)
      }));
    if (!items.length) return;
    setLoading(true);
    try {
      const res = await api.post("/stock-requests", { items, notes: notes || null });
      setResult({ success: true, message: res.data.message });
      setSelected({}); setNotes("");
      fetchRequests(); setView("requests");
    } catch (err) {
      setResult({ success: false, message: err.message });
    } finally { setLoading(false); }
  };

  const handleApprove = async (id) => {
    const approvalList = Object.entries(approvals).map(([item_id, quantity_approved]) => ({
      item_id: parseInt(item_id), quantity_approved: parseInt(quantity_approved)
    }));
    try {
      await api.put(`/stock-requests/${id}/approve`, { approvals: approvalList });
      fetchRequests(); setDetailId(null); setDetail(null);
    } catch {}
  };

  const handleReject = async (id) => {
    try {
      await api.put(`/stock-requests/${id}/reject`);
      fetchRequests(); setDetailId(null); setDetail(null);
    } catch {}
  };

  const filtered = inventory.filter(item =>
    item.title?.toLowerCase().includes(search.toLowerCase()) ||
    item.sku?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ background: "#0a0f0d", minHeight: "100vh", fontFamily: "DM Mono, monospace" }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <h1 style={{ color: "#e2e8f0", fontFamily: "Syne, sans-serif", fontSize: 24, marginBottom: 4 }}>Out of Stock Requests</h1>
            <p style={{ color: "#4a6a54", fontSize: 13 }}>{isManager ? "Review and approve stock requests" : "Request stock from inventory"}</p>
          </div>
          {!isManager && view === "requests" && (
            <button onClick={() => { setView("new"); fetchInventory(); setResult(null); }} style={{
              background: "#22c55e", color: "#000", border: "none", borderRadius: 8,
              padding: "10px 20px", fontSize: 13, fontFamily: "inherit", cursor: "pointer", fontWeight: 600
            }}>+ New Request</button>
          )}
          {view === "new" && (
            <button onClick={() => setView("requests")} style={{
              background: "#0d1a10", border: "1px solid #1a2e1f", color: "#6b8a74",
              borderRadius: 8, padding: "10px 18px", fontSize: 13, fontFamily: "inherit", cursor: "pointer"
            }}>← Back</button>
          )}
        </div>

        {view === "new" && (
          <div>
            <input placeholder="Search by name or SKU..." value={search} onChange={e => setSearch(e.target.value)} style={{
              background: "#0d1a10", border: "1px solid #1a2e1f", borderRadius: 8,
              padding: "10px 16px", color: "#e2e8f0", fontFamily: "inherit", fontSize: 13,
              width: "100%", outline: "none", marginBottom: 16, boxSizing: "border-box"
            }} />

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12, marginBottom: 20 }}>
              {filtered.map(item => {
                const isSelected = selected[item.id] !== undefined;
                return (
                  <div key={item.id} style={{
                    background: isSelected ? "#0d2218" : "#060d08",
                    border: `1px solid ${isSelected ? "#22c55e" : "#1a2e1f"}`,
                    borderRadius: 10, padding: 16, transition: "all 0.15s"
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <div>
                        <div style={{ color: "#e2e8f0", fontSize: 13, fontWeight: 600 }}>{item.title}</div>
                        <div style={{ color: "#4a6a54", fontSize: 11, marginTop: 2 }}>{item.sku}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ color: "#22c55e", fontSize: 12 }}>In Stock</div>
                        <div style={{ color: "#e2e8f0", fontSize: 13, fontWeight: 600 }}>{item.qty}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input type="number" min="1" placeholder="Qty to request"
                        value={selected[item.id] || ""}
                        onChange={e => handleSelect(item.id, e.target.value)}
                        style={{
                          flex: 1, background: "#0a0f0d", border: "1px solid #1a2e1f",
                          borderRadius: 6, padding: "6px 10px", color: "#e2e8f0",
                          fontFamily: "inherit", fontSize: 12, outline: "none"
                        }} />
                      {isSelected && (
                        <button onClick={() => handleSelect(item.id, "")} style={{
                          background: "#2a1010", border: "none", color: "#f87171",
                          borderRadius: 6, padding: "6px 10px", cursor: "pointer", fontSize: 12
                        }}>✕</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {Object.keys(selected).length > 0 && (
              <div style={{ background: "#060d08", border: "1px solid #1a2e1f", borderRadius: 10, padding: 20 }}>
                <div style={{ color: "#e2e8f0", fontSize: 13, marginBottom: 12 }}>{Object.keys(selected).length} item(s) selected</div>
                <textarea placeholder="Notes (optional)..." value={notes} onChange={e => setNotes(e.target.value)} rows={3} style={{
                  width: "100%", background: "#0d1a10", border: "1px solid #1a2e1f", borderRadius: 8,
                  padding: "10px 14px", color: "#e2e8f0", fontFamily: "inherit", fontSize: 12,
                  outline: "none", resize: "vertical", marginBottom: 12, boxSizing: "border-box"
                }} />
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <button onClick={handleSubmit} disabled={loading} style={{
                    background: "#22c55e", color: "#000", border: "none", borderRadius: 8,
                    padding: "10px 24px", fontSize: 13, fontFamily: "inherit", cursor: "pointer", fontWeight: 600
                  }}>{loading ? "Submitting..." : "Submit Request"}</button>
                  {result && <div style={{ fontSize: 12, color: result.success ? "#22c55e" : "#f87171" }}>{result.message}</div>}
                </div>
              </div>
            )}
          </div>
        )}

        {view === "requests" && (
          <div>
            {requests.length === 0 ? (
              <div style={{ color: "#4a6a54", fontSize: 13, textAlign: "center", padding: 40 }}>No requests yet</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {requests.map(req => {
                  const colors = statusColors[req.status] || statusColors.pending;
                  return (
                    <div key={req.id} style={{
                      background: "#060d08", border: "1px solid #1a2e1f", borderRadius: 10, padding: 18,
                      display: "flex", justifyContent: "space-between", alignItems: "center"
                    }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                          <span style={{ color: "#e2e8f0", fontSize: 14, fontWeight: 600 }}>Request #{req.id}</span>
                          <span style={{
                            background: colors.bg, border: `1px solid ${colors.border}`,
                            color: colors.color, borderRadius: 6, padding: "2px 10px",
                            fontSize: 11, textTransform: "uppercase"
                          }}>{req.status}</span>
                        </div>
                        <div style={{ color: "#4a6a54", fontSize: 12 }}>By {req.requested_by} · {req.created_at?.slice(0, 10)}</div>
                        {req.notes && <div style={{ color: "#6b8a74", fontSize: 12, marginTop: 4 }}>{req.notes}</div>}
                      </div>
                      {isManager && req.status === "pending" && (
                        <button onClick={() => { setDetailId(req.id); fetchDetail(req.id); }} style={{
                          background: "#0d1a10", border: "1px solid #1a2e1f", color: "#22c55e",
                          borderRadius: 8, padding: "8px 16px", fontSize: 12, fontFamily: "inherit", cursor: "pointer"
                        }}>Review</button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {detailId && detail && (
          <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100
          }}>
            <div style={{
              background: "#060d08", border: "1px solid #1a2e1f", borderRadius: 16,
              padding: 32, width: 600, maxWidth: "90vw", maxHeight: "80vh", overflowY: "auto"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                <h2 style={{ color: "#e2e8f0", fontFamily: "Syne, sans-serif", fontSize: 18 }}>Review Request #{detailId}</h2>
                <button onClick={() => { setDetailId(null); setDetail(null); }} style={{
                  background: "none", border: "none", color: "#4a6a54", cursor: "pointer", fontSize: 18
                }}>✕</button>
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, marginBottom: 20 }}>
                <thead>
                  <tr>{["SKU", "Item", "In Stock", "Requested", "Approve Qty"].map(h => (
                    <th key={h} style={{ padding: "8px 10px", background: "#0d1a10", color: "#4a6a54", textAlign: "left", borderBottom: "1px solid #1a2e1f", textTransform: "uppercase", letterSpacing: 1 }}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {detail.map(item => (
                    <tr key={item.id}>
                      <td style={{ padding: "8px 10px", color: "#6b8a74", borderBottom: "1px solid #0f1f14" }}>{item.sku}</td>
                      <td style={{ padding: "8px 10px", color: "#e2e8f0", borderBottom: "1px solid #0f1f14" }}>{item.title}</td>
                      <td style={{ padding: "8px 10px", color: "#22c55e", borderBottom: "1px solid #0f1f14" }}>{item.current_qty}</td>
                      <td style={{ padding: "8px 10px", color: "#e2e8f0", borderBottom: "1px solid #0f1f14" }}>{item.quantity_requested}</td>
                      <td style={{ padding: "8px 10px", borderBottom: "1px solid #0f1f14" }}>
                        <input type="number" min="0" max={item.current_qty}
                          value={approvals[item.id] || ""}
                          onChange={e => setApprovals(prev => ({ ...prev, [item.id]: e.target.value }))}
                          style={{
                            background: "#0d1a10", border: "1px solid #1a2e1f", borderRadius: 6,
                            padding: "4px 8px", color: "#e2e8f0", fontFamily: "inherit", fontSize: 12, width: 80, outline: "none"
                          }} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => handleApprove(detailId)} style={{
                  background: "#22c55e", color: "#000", border: "none", borderRadius: 8,
                  padding: "10px 24px", fontSize: 13, fontFamily: "inherit", cursor: "pointer", fontWeight: 600
                }}>Approve</button>
                <button onClick={() => handleReject(detailId)} style={{
                  background: "#2a1010", border: "1px solid #3a1515", color: "#f87171",
                  borderRadius: 8, padding: "10px 24px", fontSize: 13, fontFamily: "inherit", cursor: "pointer"
                }}>Reject</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
