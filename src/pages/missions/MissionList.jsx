import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox, Empty } from "../../components/ui";

export default function MissionList() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/personnel/missions")
      .then(({ data }) => setRows(data.data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  function openPdf(id) {
    api
      .get(`/personnel/missions/${id}/pdf`, { responseType: "blob" })
      .then((res) => window.open(URL.createObjectURL(res.data), "_blank"))
      .catch((err) => setError(apiError(err)));
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Personnel</div>
          <h1 className="page-title">Missions</h1>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link className="btn btn-ghost" to="/missions/rapports">Rapports</Link>
          <Link className="btn btn-accent" to="/missions/nouvelle">+ Créer une mission</Link>
        </div>
      </div>

      <ErrorBox message={error} />

      {loading ? (
        <Loading />
      ) : rows.length === 0 ? (
        <div className="table-wrap">
          <Empty title="Aucune mission enregistrée">Créez une mission depuis l'API ou un futur formulaire.</Empty>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Mission</th>
                <th>Lieu</th>
                <th>Type</th>
                <th>Agents</th>
                <th>Période</th>
                <th>Frais</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m._id}>
                  <td style={{ fontWeight: 600 }}>{m.nom}</td>
                  <td>{m.lieu}</td>
                  <td>{m.typeMission}</td>
                  <td className="mono">{m.agents?.length || 0}</td>
                  <td className="mono" style={{ fontSize: 12 }}>
                    {new Date(m.dateDebut).toLocaleDateString("fr-FR")} → {new Date(m.dateFin).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="mono">{m.fraisMission}</td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => openPdf(m._id)}>
                      Ordre PDF
                    </button>{" "}
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/missions/${m._id}/modifier`)}>
                      Modifier
                    </button>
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
