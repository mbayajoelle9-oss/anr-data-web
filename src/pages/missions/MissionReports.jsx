import { useState, useEffect } from "react";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox } from "../../components/ui";

export default function MissionReports() {
  const [report, setReport] = useState(null);
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/personnel/missions/reports"), api.get("/personnel/missions")])
      .then(([r, m]) => {
        setReport(r.data.data);
        setMissions(m.data.data);
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  const parType = report?.parType || {};
  const maxType = Math.max(1, ...Object.values(parType));

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Personnel · Synthèse</div>
          <h1 className="page-title">Rapports missions</h1>
        </div>
      </div>

      <ErrorBox message={error} />

      <div className="stat-grid" style={{ marginBottom: 24 }}>
        <div className="stat">
          <div className="stat-label">Missions totales</div>
          <div className="stat-value">{report?.total ?? 0}</div>
        </div>
        <div className="stat accent-blue">
          <div className="stat-label">Frais cumulés</div>
          <div className="stat-value" style={{ fontSize: 30 }}>
            {(report?.totalFrais ?? 0).toLocaleString("fr-FR")}
          </div>
          <div className="stat-sub">toutes devises confondues</div>
        </div>
        <div className="stat accent-green">
          <div className="stat-label">Coût moyen / mission</div>
          <div className="stat-value" style={{ fontSize: 30 }}>
            {report?.total ? Math.round(report.totalFrais / report.total).toLocaleString("fr-FR") : 0}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div className="card card-pad">
          <div className="eyebrow" style={{ marginBottom: 14 }}>Répartition par type</div>
          {Object.entries(parType).length === 0 && (
            <div style={{ color: "var(--muted)" }}>Aucune donnée.</div>
          )}
          {Object.entries(parType).map(([k, v]) => (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 9 }}>
              <div style={{ width: 150, fontSize: 13 }}>{k}</div>
              <div style={{ flex: 1, background: "#eef2f6", borderRadius: 4, height: 18, overflow: "hidden" }}>
                <div style={{ width: `${(v / maxType) * 100}%`, height: "100%", background: "var(--navy-600)" }} />
              </div>
              <div className="mono" style={{ width: 28, textAlign: "right", fontWeight: 600 }}>{v}</div>
            </div>
          ))}
        </div>

        <div className="card card-pad">
          <div className="eyebrow" style={{ marginBottom: 14 }}>Missions les plus coûteuses</div>
          {[...missions]
            .sort((a, b) => (b.fraisMission || 0) - (a.fraisMission || 0))
            .slice(0, 6)
            .map((m) => (
              <div key={m._id} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--line)" }}>
                <span style={{ fontWeight: 600 }}>{m.nom}</span>
                <span className="mono">{(m.fraisMission || 0).toLocaleString("fr-FR")}</span>
              </div>
            ))}
        </div>
      </div>
    </>
  );
}
