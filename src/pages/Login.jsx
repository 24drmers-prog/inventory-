import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/login", { username, password });
      login(res.data.user, res.data.token);
      navigate("/dashboard");
    } catch (err) {
      setError("Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0f0d",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'DM Mono', monospace"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0f0d; }
        .input {
          background: #0d1a10;
          border: 1px solid #1a2e1f;
          border-radius: 8px;
          padding: 12px 16px;
          color: #e2e8f0;
          font-family: inherit;
          font-size: 14px;
          outline: none;
          width: 100%;
          transition: border 0.15s;
        }
        .input:focus { border-color: #22c55e; }
        .btn {
          background: #22c55e;
          color: #000;
          border: none;
          border-radius: 8px;
          padding: 12px;
          font-size: 14px;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
          width: 100%;
          transition: background 0.15s;
        }
        .btn:hover { background: #16a34a; }
        .btn:disabled { background: #1a2e1f; color: #4a6a54; cursor: not-allowed; }
      `}</style>

      <div style={{
        background: "#060d08",
        border: "1px solid #0f1f14",
        borderRadius: 16,
        padding: 40,
        width: 380,
        boxShadow: "0 0 80px rgba(34,197,94,0.08)"
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32 }}>
          <div style={{
            width: 36, height: 36, background: "#22c55e",
            borderRadius: 8, display: "flex", alignItems: "center",
            justifyContent: "center", fontSize: 18, fontWeight: 800,
            color: "#000", fontFamily: "Syne, sans-serif"
          }}>N</div>
          <span style={{
            fontFamily: "Syne, sans-serif", fontWeight: 700,
            fontSize: 18, color: "#e2e8f0", letterSpacing: 2
          }}>INVENTORY</span>
        </div>

        <h2 style={{
          fontFamily: "Syne, sans-serif", fontSize: 22,
          color: "#e2e8f0", marginBottom: 6
        }}>Welcome back</h2>
        <p style={{ color: "#4a6a54", fontSize: 13, marginBottom: 28 }}>
          Sign in to your account
        </p>

        {/* Error */}
        {error && (
          <div style={{
            background: "#2a1010", border: "1px solid #3a1515",
            borderRadius: 8, padding: "10px 14px",
            color: "#f87171", fontSize: 13, marginBottom: 20
          }}>
            {error}
          </div>
        )}

        {/* Form */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{
              fontSize: 11, color: "#4a6a54", display: "block",
              marginBottom: 6, textTransform: "uppercase", letterSpacing: 1
            }}>Username</label>
            <input
              className="input"
              placeholder="Enter your username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
            />
          </div>

          <div>
            <label style={{
              fontSize: 11, color: "#4a6a54", display: "block",
              marginBottom: 6, textTransform: "uppercase", letterSpacing: 1
            }}>Password</label>
            <input
              className="input"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
            />
          </div>

          <button
            className="btn"
            onClick={handleLogin}
            disabled={loading}
            style={{ marginTop: 8 }}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </div>

        <p style={{ color: "#4a6a54", fontSize: 11, marginTop: 24, textAlign: "center" }}>
          Contact your administrator to get access
        </p>
      </div>
    </div>
  );
}