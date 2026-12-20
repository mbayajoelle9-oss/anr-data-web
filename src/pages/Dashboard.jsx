import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api, { apiError } from "../api/client";
import { Loading, ErrorBox, PrioriteBadge } from "../components/ui";

function Stat({ label, value, sub, accent }) {
  return (
    <div className={`stat ${accent || ""}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value ?? "—"}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const [counts, setCounts] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/dashboard"), api.get("/sos/alerts")])
      .then(([c, a]) => {
        setCounts(c.data.data);
        setAlerts(a.data.data.slice(0, 6));
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Poste de commandement</div>
          <h1 className="page-title">Tableau de bord</h1>
        </div>
      </div>

      <ErrorBox message={error} />

      <div className="stat-grid" style={{ marginBottom: 26 }}>
        <Stat label="Agents enregistrés" value={counts?.agents} sub={`${counts?.agentsActifs ?? 0} actifs`} />
        <Stat label="Missions" value={counts?.missions} accent="accent-blue" />
        <Stat label="Affectations en cours" value={counts?.affectationsEnCours} accent="accent-green" />
        <Stat label="Alertes critiques" value={counts?.alertesCritiques} sub={`sur ${counts?.alertes ?? 0} alertes`} accent="accent-red" />
        <Stat label="Véhicules (charroi)" value={counts?.vehicules} />
        <Stat label="Biens immobiliers" value={counts?.biens} />
        <Stat label="Congés en attente" value={counts?.congesEnAttente} accent="accent-blue" />
      </div>

      <div className="page-head">
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 18, margin: 0 }}>
          Dernières alertes terrain
        </h2>
        <Link className="btn btn-ghost btn-sm" to="/sos/alertes">
          Toutes les alertes →
        </Link>
      </div>

      <div className="table-wrap">
        {alerts.length === 0 ? (
          <div className="empty">
            <div className="big">Aucune alerte pour le moment</div>
            Les remontées du terrain apparaîtront ici.
          </div>
        ) : (
          <table className="data">
            <thead>
              <tr>
                <th>Titre</th>
                <th>Classification</th>
                <th>Priorité</th>
                <th>Position</th>
                <th>Reçue</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((a) => (
                <tr key={a._id}>
                  <td style={{ fontWeight: 600 }}>{a.titre}</td>
                  <td>{a.classification?.replace(/_/g, " ")}</td>
                  <td>
                    <PrioriteBadge value={a.priorite} />
                  </td>
                  <td className="mono" style={{ fontSize: 12 }}>
                    {Number(a.latitude).toFixed(3)}, {Number(a.longitude).toFixed(3)}
                  </td>
                  <td className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>
                    {new Date(a.createdAt).toLocaleString("fr-FR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
