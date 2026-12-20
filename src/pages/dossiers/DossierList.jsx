import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox, Empty } from "../../components/ui";

function barColor(p) {
  if (p >= 100) return "var(--faible)";
  if (p >= 50) return "var(--moyenne)";
  return "var(--critique)";
}

export default function DossierList() {
  const navigate = useNavigate();
  const [dossiers, setDossiers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [pick, setPick] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function load() {
    Promise.all([api.get("/personnel/dossiers"), api.get("/personnel/agents", { params: { limit: 300 } })])
      .then(([d, a]) => {
        setDossiers(d.data.data);
        setAgents(a.data.data);
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  if (loading) return <Loading />;

  // Agents sans dossier encore ouvert
  const withDossier = new Set(dossiers.map((d) => d.agent?._id));
  const sansDossier = agents.filter((a) => !withDossier.has(a._id));

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Personnel</div>
          <h1 className="page-title">Dossiers des agents</h1>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <select className="select" style={{ maxWidth: 260 }} value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">Ouvrir un dossier…</option>
            {sansDossier.map((a) => (
              <option key={a._id} value={a._id}>{a.matricule} — {a.nom} {a.postnom}</option>
            ))}
          </select>
          <button className="btn btn-accent" disabled={!pick} onClick={() => navigate(`/dossiers/${pick}`)}>
            Ouvrir
          </button>
        </div>
      </div>

      <ErrorBox message={error} />

      {dossiers.length === 0 ? (
        <div className="table-wrap">
          <Empty title="Aucun dossier ouvert">Sélectionnez un agent ci-dessus pour ouvrir son dossier.</Empty>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Agent</th>
                <th style={{ width: "40%" }}>Complétude</th>
                <th>Déposées</th>
                <th>Manquantes</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {dossiers.map((d) => (
                <tr key={d._id} style={{ cursor: "pointer" }} onClick={() => navigate(`/dossiers/${d.agent?._id}`)}>
                  <td style={{ fontWeight: 600 }}>
                    {d.agent ? `${d.agent.nom} ${d.agent.postnom}` : "—"}
                    <span className="mono" style={{ color: "var(--muted-2)", fontSize: 11, marginLeft: 6 }}>{d.agent?.matricule}</span>
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div className="progress" style={{ flex: 1 }}>
                        <span style={{ width: `${d.pourcentage}%`, background: barColor(d.pourcentage) }} />
                      </div>
                      <span className="mono" style={{ fontWeight: 700, width: 42, textAlign: "right" }}>{d.pourcentage}%</span>
                    </div>
                  </td>
                  <td className="mono">{d.deposees}/{d.total}</td>
                  <td style={{ fontSize: 12, color: "var(--muted)" }}>
                    {d.manquantes?.length ? d.manquantes.join(", ") : "—"}
                  </td>
                  <td style={{ textAlign: "right", color: "var(--muted-2)" }}>→</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
