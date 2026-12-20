import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState(null);

  useEffect(() => {
    api
      .get("/dashboard")
      .then(({ data }) => setCounts(data.data))
      .catch(() => {});
  }, []);

  return (
    <div className="app-shell">
      <Sidebar open={open} />
      <div className="main">
        <div className="topbar">
          <button
            className="menu-btn"
            aria-label="Menu"
            onClick={() => setOpen((o) => !o)}
          >
            ☰
          </button>
          <span>
            <span className="status-dot" />
            SYSTÈME OPÉRATIONNEL
          </span>
          {counts && (
            <>
              <span className="topbar-stat">
                AGENTS <b>{counts.agents}</b>
              </span>
              <span className="topbar-stat">
                ALERTES <b>{counts.alertes}</b>
              </span>
              <span className="topbar-stat" style={{ color: "#e88" }}>
                CRITIQUES <b>{counts.alertesCritiques}</b>
              </span>
            </>
          )}
          <span className="topbar-spacer" />
          <div className="topbar-user">
            <div style={{ textAlign: "right", lineHeight: 1.2 }}>
              <div className="who">{user?.username}</div>
              <div className="role">{user?.role}</div>
            </div>
            <button className="logout-btn" onClick={logout}>
              Déconnexion
            </button>
          </div>
        </div>
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
