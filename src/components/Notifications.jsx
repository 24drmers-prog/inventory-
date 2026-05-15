import { useEffect, useState, useRef } from "react";
import api from "../api/axios";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [permission, setPermission] = useState(Notification.permission);
  const dropdownRef = useRef(null);
  const prevUnread = useRef(0);

  const fetchNotifications = async () => {
    try {
      const [notifRes, countRes] = await Promise.all([
        api.get("/notifications"),
        api.get("/notifications/unread"),
      ]);
      setNotifications(notifRes.data);
      const newCount = countRes.data.count || 0;

      // Trigger browser push if new notifications arrived
      if (newCount > prevUnread.current && prevUnread.current !== null && permission === "granted") {
        const diff = newCount - prevUnread.current;
        new Notification("Inventory System", {
          body: `You have ${diff} new notification${diff > 1 ? "s" : ""}`,
          icon: "/favicon.ico",
        });
      }

      prevUnread.current = newCount;
      setUnread(newCount);
    } catch (err) {
      console.error("Failed to fetch notifications");
    }
  };

  const requestPermission = async () => {
    const result = await Notification.requestPermission();
    setPermission(result);
  };

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error("Failed to mark as read");
    }
  };

  const markAllRead = async () => {
    try {
      await api.put("/notifications/read-all");
      fetchNotifications();
    } catch (err) {
      console.error("Failed to mark all as read");
    }
  };

  // Poll every 30 seconds
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const timeAgo = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div ref={dropdownRef} style={{ position: "relative" }}>
      {/* Bell Button */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          background: "transparent",
          border: "none",
          cursor: "pointer",
          position: "relative",
          padding: 4,
        }}
      >
        <span style={{ fontSize: 20 }}>🔔</span>
        {unread > 0 && (
          <span style={{
            position: "absolute",
            top: 0, right: 0,
            background: "#f87171",
            color: "#fff",
            borderRadius: "50%",
            width: 16, height: 16,
            fontSize: 9, fontWeight: 700,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "'DM Mono', monospace",
          }}>
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div style={{
          position: "absolute",
          right: 0, top: "calc(100% + 10px)",
          width: 340,
          background: "#060d08",
          border: "1px solid #1a2e1f",
          borderRadius: 12,
          boxShadow: "0 0 40px rgba(0,0,0,0.6)",
          zIndex: 200,
          overflow: "hidden",
        }}>
          {/* Header */}
          <div style={{
            padding: "14px 16px",
            borderBottom: "1px solid #0f1f14",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", fontFamily: "Syne, sans-serif" }}>
              Notifications {unread > 0 && <span style={{ color: "#f87171" }}>({unread})</span>}
            </span>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {permission !== "granted" && (
                <button onClick={requestPermission} style={{
                  background: "#0d2218", color: "#22c55e",
                  border: "1px solid #22c55e", borderRadius: 4,
                  padding: "3px 8px", fontSize: 10,
                  fontFamily: "inherit", cursor: "pointer"
                }}>
                  Enable Push
                </button>
              )}
              {unread > 0 && (
                <button onClick={markAllRead} style={{
                  background: "transparent", color: "#4a6a54",
                  border: "none", fontSize: 11,
                  fontFamily: "inherit", cursor: "pointer"
                }}>
                  Mark all read
                </button>
              )}
            </div>
          </div>

          {/* Notifications List */}
          <div style={{ maxHeight: 380, overflowY: "auto" }}>
            {notifications.length === 0 ? (
              <div style={{ padding: 24, textAlign: "center", color: "#4a6a54", fontSize: 12 }}>
                No notifications yet
              </div>
            ) : (
              notifications.map(notif => (
                <div
                  key={notif.id}
                  onClick={() => !notif.is_read && markRead(notif.id)}
                  style={{
                    padding: "12px 16px",
                    borderBottom: "1px solid #0a140c",
                    background: notif.is_read ? "transparent" : "#080f0a",
                    cursor: notif.is_read ? "default" : "pointer",
                    transition: "background 0.15s",
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-start",
                  }}
                >
                  {/* Unread dot */}
                  <div style={{
                    width: 8, height: 8,
                    borderRadius: "50%",
                    background: notif.is_read ? "transparent" : "#22c55e",
                    marginTop: 5, flexShrink: 0,
                  }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, color: "#e2e8f0", fontWeight: notif.is_read ? 400 : 600, marginBottom: 3 }}>
                      {notif.title}
                    </div>
                    <div style={{ fontSize: 11, color: "#6b8a74", lineHeight: 1.4 }}>
                      {notif.message}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div style={{
              padding: "10px 16px",
              borderTop: "1px solid #0f1f14",
              fontSize: 11,
              color: "#4a6a54",
              textAlign: "center"
            }}>
              {notifications.length} total notifications
            </div>
          )}
        </div>
      )}
    </div>
  );
}
