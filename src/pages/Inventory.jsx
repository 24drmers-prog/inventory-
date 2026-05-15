import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function Inventory() {
  const { can } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    sku: "", title: "", category: "",
    qty: "", warehouse: "", price: "", status: "ACCO"
  });

  const normalizeItems = (data) => Array.isArray(data)
    ? data.map(item => ({ ...item, id: item.id ?? item._id }))
    : [];

  const fetchItems = async () => {
    try {
      const res = await api.get("/inventory");
      setItems(normalizeItems(res.data));
    } catch (err) {
      setError("Failed to fetch inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, []);

  const filtered = items.filter(i =>
    i.title?.toLowerCase().includes(search.toLowerCase()) ||
    i.sku?.toLowerCase().includes(search.toLowerCase()) ||
    i.category?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async () => {
    try {
      if (editItem) {
        await api.put(`/inventory/${editItem.id ?? editItem._id}`, {
          title: form.title,
          category: form.category,
          qty: parseInt(form.qty),
          warehouse: form.warehouse,
          price: parseFloat(form.price),
          status: form.status,
        });
      } else {
        await api.post("/inventory", {
          ...form,
          qty: parseInt(form.qty),
          price: parseFloat(form.price),
        });
      }
      setShowModal(false);
      setEditItem(null);
      setForm({ sku: "", title: "", category: "", qty: "", warehouse: "", price: "", status: "ACCO" });
      fetchItems();
    } catch (err) {
      setError("Failed to save item");
    }
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({
      sku: item.sku,
      title: item.title,
      category: item.category || "",
      qty: item.qty,
      warehouse: item.warehouse || "",
      price: item.price,
      status: item.status || "ACCO",
    });
    setShowModal(true);
  };

 const handleDelete = async (id) => {
    if (!id) {
      setError("Invalid item identifier");
      return;
    }
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      const res = await api.delete(`/inventory/${id}`);
      if (res.data?.error) {
        setError(res.data.error);
      } else {
        fetchItems();
      }
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete item");
    }
  };

  const statusColors = {
    ACCO: { bg: "#1a3a2a", color: "#4ade80" },
    "11SE": { bg: "#1a2a3a", color: "#60a5fa" },
    CACO: { bg: "#3a2a1a", color: "#fb923c" },
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f0d", fontFamily: "'DM Mono', monospace" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0f0d; }
        .input { background: #0d1a10; border: 1px solid #1a2e1f; border-radius: 6px; padding: 8px 12px; color: #e2e8f0; font-family: inherit; font-size: 12px; outline: none; width: 100%; }
        .input:focus { border-color: #22c55e; }
        .btn-primary { background: #22c55e; color: #000; border: none; border-radius: 6px; padding: 8px 16px; font-size: 12px; font-weight: 600; font-family: inherit; cursor: pointer; transition: background 0.15s; }
        .btn-primary:hover { background: #16a34a; }
        .btn-ghost { background: #111a14; color: #6b8a74; border: 1px solid #1a2e1f; border-radius: 6px; padding: 6px 12px; font-size: 11px; font-family: inherit; cursor: pointer; transition: all 0.15s; }
        .btn-ghost:hover { background: #1a2e1f; color: #a8c5b0; }
        .btn-danger { background: #2a1010; color: #f87171; border: 1px solid #3a1515; border-radius: 6px; padding: 6px 12px; font-size: 11px; font-family: inherit; cursor: pointer; transition: all 0.15s; }
        .btn-danger:hover { background: #3a1515; }
        .th { padding: 10px 14px; text-align: left; font-size: 11px; color: #4a6a54; text-transform: uppercase; letter-spacing: 1px; white-space: nowrap; }
        .td { padding: 12px 14px; font-size: 12px; border-bottom: 1px solid #0f1f14; }
        .tr:hover td { background: #0d1a10 !important; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 100; }
        .search-input { background: #0d1a10; border: 1px solid #1a2e1f; border-radius: 8px; padding: 8px 14px 8px 36px; color: #e2e8f0; font-family: inherit; font-size: 13px; outline: none; width: 260px; }
        .search-input:focus { border-color: #22c55e; }
      `}</style>

      <Navbar />

      <div style={{ padding: "32px 24px", maxWidth: 1200, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, color: "#e2e8f0" }}>Inventory</h1>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#4a6a54", fontSize: 13 }}>🔍</span>
              <input className="search-input" placeholder="Search items..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            {can.addInventory && (
              <button className="btn-primary" onClick={() => {
                setEditItem(null);
                setForm({ sku: "", title: "", category: "", qty: "", warehouse: "", price: "", status: "ACCO" });
                setShowModal(true);
              }}>
                + Add Item
              </button>
            )}
          </div>
        </div>

        {error && (
          <div style={{ background: "#2a1010", border: "1px solid #3a1515", borderRadius: 8, padding: "10px 14px", color: "#f87171", fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        {/* Stats bar */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
          {[
            { label: "Total Items", value: items.length, icon: "📦" },
            { label: "Low Stock", value: items.filter(i => i.qty < 15).length, icon: "⚠️" },
            { label: "Categories", value: [...new Set(items.map(i => i.category))].length, icon: "🏷️" },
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

        {/* Table */}
        <div style={{ background: "#060d08", border: "1px solid #0f1f14", borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#080f0a" }}>
                {["SKU", "Title", "Category", "QTY", "Warehouse", "Price", "Status", "Actions"].map(h => (
                  <th key={h} className="th">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="td" style={{ textAlign: "center", color: "#4a6a54", padding: 40 }}>Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="td" style={{ textAlign: "center", color: "#4a6a54", padding: 40 }}>No items found</td></tr>
              ) : filtered.map((item, i) => (
                <tr key={item.id || item.sku || i} className="tr">
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09", color: "#4a6a54", fontSize: 11 }}>{item.sku}</td>
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09", color: "#22c55e" }}>{item.title}</td>
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09", color: "#a8c5b0" }}>{item.category}</td>
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09", color: item.qty < 15 ? "#f87171" : "#e2e8f0", fontWeight: item.qty < 15 ? 600 : 400 }}>{item.qty}</td>
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09", color: "#6b8a74", fontSize: 11 }}>{item.warehouse}</td>
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09", color: "#a8c5b0" }}>${item.price}</td>
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09" }}>
                    <span style={{
                      background: statusColors[item.status]?.bg || "#1a2a1a",
                      color: statusColors[item.status]?.color || "#22c55e",
                      padding: "3px 8px", borderRadius: 4, fontSize: 10, fontWeight: 600
                    }}>
                      {item.status}
                    </span>
                  </td>
                  <td className="td" style={{ background: i % 2 === 0 ? "#060d08" : "#070f09" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      {can.editInventory && (
                        <button className="btn-ghost" onClick={() => handleEdit(item)}>Edit</button>
                      )}
                      {can.deleteInventory && (
                        <button className="btn-danger" onClick={() => handleDelete(item.id ?? item._id)}>Delete</button>
                      )}
                      {!can.editInventory && !can.deleteInventory && (
                        <span style={{ color: "#4a6a54", fontSize: 11 }}>View only</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 12, fontSize: 11, color: "#4a6a54" }}>
          Showing {filtered.length} of {items.length} items
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div style={{
            background: "#060d08", border: "1px solid #1a2e1f",
            borderRadius: 12, padding: 28, width: 440,
            boxShadow: "0 0 60px rgba(34,197,94,0.1)"
          }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily: "Syne, sans-serif", margin: "0 0 20px", fontSize: 18, color: "#e2e8f0" }}>
              {editItem ? "Edit Item" : "Add New Item"}
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[["SKU", "sku"], ["Title", "title"], ["Category", "category"], ["Warehouse", "warehouse"], ["QTY", "qty"], ["Price", "price"]].map(([label, key]) => (
                <div key={key} style={{ gridColumn: key === "title" ? "1 / -1" : "auto" }}>
                  <label style={{ fontSize: 11, color: "#4a6a54", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>{label}</label>
                  <input
                    className="input"
                    value={form[key]}
                    onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    placeholder={label}
                    disabled={editItem && key === "sku"}
                  />
                </div>
              ))}
              <div>
                <label style={{ fontSize: 11, color: "#4a6a54", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Status</label>
                <select className="input" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                  <option>ACCO</option>
                  <option>11SE</option>
                  <option>CACO</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
              <button className="btn-ghost" style={{ padding: "8px 16px", fontSize: 12 }} onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleSubmit}>{editItem ? "Save Changes" : "Add Item"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}