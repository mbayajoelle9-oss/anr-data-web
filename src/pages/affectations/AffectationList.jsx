import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox, Empty, StatutBadge } from "../../components/ui";

export default function AffectationList() {
  const navigate = useNavigate();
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

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Personnel</div>
          <h1 className="page-title">Affectations</h1>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link className="btn btn-ghost" to="/affectations/rapports">Rapports</Link>
          <Link className="btn btn-accent" to="/affectations/nouvelle">+ Nouvelle affectation</Link>
        </div>
      </div>

      <ErrorBox message={error} />

      {loading ? (
        <Loading />
      ) : rows.length === 0 ? (
        <div className="table-wrap">
          <Empty title="Aucune affectation">Les affectations d'agents apparaîtront ici.</Empty>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Agent</th>
                <th>Service</th>
                <th>Fonction</th>
                <th>Lieu</th>
                <th>Depuis</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a._id} style={{ cursor: "pointer" }} onClick={() => navigate(`/affectations/${a._id}/modifier`)}>
                  <td style={{ fontWeight: 600 }}>
                    {a.agent ? `${a.agent.nom} ${a.agent.postnom}` : "—"}
                    <span className="mono" style={{ color: "var(--muted-2)", fontSize: 11, marginLeft: 6 }}>
                      {a.agent?.matricule}
                    </span>
                  </td>
                  <td>{a.service}</td>
                  <td>{a.fonction}</td>
                  <td>{a.lieu}</td>
                  <td className="mono" style={{ fontSize: 12 }}>
                    {new Date(a.dateDebut).toLocaleDateString("fr-FR")}
                  </td>
                  <td>
                    <StatutBadge value={a.statut} />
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
