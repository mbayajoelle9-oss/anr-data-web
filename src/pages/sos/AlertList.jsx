import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox, Empty, PrioriteBadge, StatutBadge } from "../../components/ui";

export default function AlertList() {
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function load() {
    setLoading(true);
    api
      .get("/sos/alerts", { params: { priorite: filter || undefined } })
      .then(({ data }) => setRows(data.data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filter]);

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">SOS Info · Renseignement terrain</div>
          <h1 className="page-title">Alertes terrain</h1>
        </div>
      </div>

      <ErrorBox message={error} />

      <div className="toolbar">
        <select className="select" style={{ maxWidth: 220 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">Toutes les priorités</option>
          <option value="CRITIQUE">Critique</option>
          <option value="ELEVEE">Élevée</option>
          <option value="MOYENNE">Moyenne</option>
          <option value="FAIBLE">Faible</option>
        </select>
      </div>

      {loading ? (
        <Loading />
      ) : rows.length === 0 ? (
        <div className="table-wrap">
          <Empty title="Aucune alerte">Les remontées mobiles apparaîtront ici.</Empty>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Titre</th>
                <th>Classification</th>
                <th>Priorité</th>
                <th>Statut</th>
                <th>Position</th>
                <th>Médias</th>
                <th>Reçue</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a._id} style={{ cursor: "pointer" }} onClick={() => navigate(`/sos/alertes/${a._id}`)}>
                  <td style={{ fontWeight: 600 }}>{a.titre}</td>
                  <td>{a.classification?.replace(/_/g, " ")}</td>
                  <td><PrioriteBadge value={a.priorite} /></td>
                  <td><StatutBadge value={a.statut} /></td>
                  <td className="mono" style={{ fontSize: 12 }}>
                    {Number(a.latitude).toFixed(3)}, {Number(a.longitude).toFixed(3)}
                  </td>
                  <td className="mono">{a.medias?.length || 0}</td>
                  <td className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>
                    {new Date(a.createdAt).toLocaleString("fr-FR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
