import { useState, useEffect } from "react";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox } from "../../components/ui";

const DAYS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

function Bar({ label, value, max, color }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
      <div className="mono" style={{ width: 130, fontSize: 12, color: "var(--muted)" }}>{label}</div>
      <div style={{ flex: 1, background: "#eef2f6", borderRadius: 4, height: 20, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color || "var(--navy-600)" }} />
      </div>
      <div className="mono" style={{ width: 34, textAlign: "right", fontWeight: 600 }}>{value}</div>
    </div>
  );
}

export default function SosDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/sos/dashboard")
      .then(({ data }) => setData(data.data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading label="Analyse des remontées terrain…" />;
  if (error) return <ErrorBox message={error} />;

  const stats = data?.stats || {};
  const zones = data?.zones || [];
  const risk = data?.risk_score ?? 0;
  const byPrio = stats.by_priority || {};
  const maxPrio = Math.max(1, ...Object.values(byPrio));
  const byClass = stats.by_classification || {};
  const maxClass = Math.max(1, ...Object.values(byClass));

  const riskColor = risk >= 66 ? "var(--critique)" : risk >= 33 ? "var(--elevee)" : "var(--faible)";

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">SOS Info · Analyse assistée</div>
          <h1 className="page-title">Dashboard IA</h1>
        </div>
      </div>

      {!stats.total_alerts ? (
        <div className="card card-pad">
          <div className="empty">
            <div className="big">Pas encore de données à analyser</div>
            Le moteur produira des zones sensibles et un indice de risque dès les premières alertes.
          </div>
        </div>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 20, marginBottom: 22 }}>
            {/* Jauge de risque */}
            <div className="card card-pad" style={{ textAlign: "center" }}>
              <div className="eyebrow" style={{ marginBottom: 16 }}>Indice de risque critique</div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 56, lineHeight: 1, color: riskColor }}>
                {risk}
              </div>
              <div className="mono" style={{ color: "var(--muted)", fontSize: 12 }}>/ 100</div>
              <div style={{ marginTop: 16, height: 8, background: "#eef2f6", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ width: `${risk}%`, height: "100%", background: riskColor }} />
              </div>
              <div style={{ fontSize: 12, color: "var(--muted-2)", marginTop: 12 }}>
                Sur {stats.total_alerts} alertes analysées
              </div>
            </div>

            {/* Répartitions */}
            <div className="card card-pad">
              <div className="eyebrow" style={{ marginBottom: 14 }}>Répartition par priorité</div>
              {["CRITIQUE", "ELEVEE", "MOYENNE", "FAIBLE"].map((p) => (
                <Bar
                  key={p}
                  label={p}
                  value={byPrio[p] || 0}
                  max={maxPrio}
                  color={
                    p === "CRITIQUE" ? "var(--critique)" : p === "ELEVEE" ? "var(--elevee)" : p === "MOYENNE" ? "var(--moyenne)" : "var(--faible)"
                  }
                />
              ))}
              <div className="eyebrow" style={{ margin: "18px 0 14px" }}>Par classification</div>
              {Object.entries(byClass).map(([k, v]) => (
                <Bar key={k} label={k.replace(/_/g, " ")} value={v} max={maxClass} color="var(--navy-600)" />
              ))}
            </div>
          </div>

          {/* Zones sensibles */}
          <div className="page-head">
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 18, margin: 0 }}>
              Zones sensibles détectées <span className="eyebrow">(clustering K-Means)</span>
            </h2>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Zone</th>
                  <th>Alertes</th>
                  <th>Critiques</th>
                  <th>Latitude</th>
                  <th>Longitude</th>
                  <th>Carte</th>
                </tr>
              </thead>
              <tbody>
                {zones.map((z) => (
                  <tr key={z.zone_id}>
                    <td className="mono">#{z.zone_id}</td>
                    <td>{z.alert_count}</td>
                    <td>
                      <span className={`badge ${z.critical_count > 0 ? "b-critique" : "b-neutral"}`}>
                        {z.critical_count}
                      </span>
                    </td>
                    <td className="mono">{z.center_lat}</td>
                    <td className="mono">{z.center_lon}</td>
                    <td>
                      <a
                        className="btn btn-ghost btn-sm"
                        href={`https://www.openstreetmap.org/?mlat=${z.center_lat}&mlon=${z.center_lon}#map=13/${z.center_lat}/${z.center_lon}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Ouvrir
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
