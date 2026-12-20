import { useState, useEffect } from "react";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox } from "../../components/ui";

export default function AffectationReports() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/personnel/affectations")
      .then(({ data }) => setRows(data.data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  const enCours = rows.filter((a) => a.statut === "EN_COURS").length;
  const terminees = rows.filter((a) => a.statut === "TERMINEE").length;

  const parService = rows.reduce((acc, a) => {
    acc[a.service] = (acc[a.service] || 0) + 1;
    return acc;
  }, {});
  const parLieu = rows.reduce((acc, a) => {
    acc[a.lieu] = (acc[a.lieu] || 0) + 1;
    return acc;
  }, {});
  const maxService = Math.max(1, ...Object.values(parService));

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Personnel · Synthèse</div>
          <h1 className="page-title">Rapports affectations</h1>
        </div>
      </div>

      <ErrorBox message={error} />

      <div className="stat-grid" style={{ marginBottom: 24 }}>
        <div className="stat">
          <div className="stat-label">Affectations totales</div>
          <div className="stat-value">{rows.length}</div>
        </div>
        <div className="stat accent-green">
          <div className="stat-label">En cours</div>
          <div className="stat-value">{enCours}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Terminées</div>
          <div className="stat-value">{terminees}</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div className="card card-pad">
          <div className="eyebrow" style={{ marginBottom: 14 }}>Effectifs par service</div>
          {Object.entries(parService).length === 0 && <div style={{ color: "var(--muted)" }}>Aucune donnée.</div>}
          {Object.entries(parService)
            .sort((a, b) => b[1] - a[1])
            .map(([k, v]) => (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 9 }}>
                <div style={{ width: 150, fontSize: 13 }}>{k}</div>
                <div style={{ flex: 1, background: "#eef2f6", borderRadius: 4, height: 18, overflow: "hidden" }}>
                  <div style={{ width: `${(v / maxService) * 100}%`, height: "100%", background: "var(--navy-600)" }} />
                </div>
                <div className="mono" style={{ width: 28, textAlign: "right", fontWeight: 600 }}>{v}</div>
              </div>
            ))}
        </div>

        <div className="card card-pad">
          <div className="eyebrow" style={{ marginBottom: 14 }}>Répartition par lieu</div>
          {Object.entries(parLieu)
            .sort((a, b) => b[1] - a[1])
            .map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--line)" }}>
                <span>{k}</span>
                <span className="mono" style={{ fontWeight: 600 }}>{v}</span>
              </div>
            ))}
        </div>
      </div>
    </>
  );
}
