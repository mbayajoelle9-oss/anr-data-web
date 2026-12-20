import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox, Empty, EtatBadge } from "../../components/ui";

export default function AgentList() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const load = useCallback(async (search) => {
    setLoading(true);
    try {
      const { data } = await api.get("/personnel/agents", {
        params: { q: search || undefined, limit: 50 },
      });
      setRows(data.data);
      setTotal(data.total);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load("");
  }, [load]);

  useEffect(() => {
    const t = setTimeout(() => load(q), 300);
    return () => clearTimeout(t);
  }, [q, load]);

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Personnel · {total} agents</div>
          <h1 className="page-title">Agents</h1>
        </div>
        <Link className="btn btn-accent" to="/agents/nouveau">
          + Enregistrer un agent
        </Link>
      </div>

      <ErrorBox message={error} />

      <div className="toolbar">
        <div className="search">
          <span className="ic">⌕</span>
          <input
            placeholder="Rechercher par nom, matricule…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <Loading />
      ) : rows.length === 0 ? (
        <div className="table-wrap">
          <Empty title="Aucun agent trouvé">
            Ajustez la recherche ou enregistrez un nouvel agent.
          </Empty>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Matricule</th>
                <th>Nom complet</th>
                <th>Grade</th>
                <th>Service</th>
                <th>État</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr
                  key={a._id}
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate(`/agents/${a._id}`)}
                >
                  <td className="mono">{a.matricule}</td>
                  <td style={{ fontWeight: 600 }}>
                    {a.nom} {a.postnom} {a.prenom}
                  </td>
                  <td>{a.grade?.nom || "—"}</td>
                  <td>{a.service?.nom || "—"}</td>
                  <td>
                    <EtatBadge value={a.etat} />
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <span style={{ color: "var(--muted-2)" }}>→</span>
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
