import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api, { apiError, mediaUrl } from "../../api/client";
import { Loading, ErrorBox } from "../../components/ui";

function barColor(p) {
  if (p >= 100) return "var(--faible)";
  if (p >= 50) return "var(--moyenne)";
  return "var(--critique)";
}

export default function DossierDetail() {
  const { agentId } = useParams();
  const navigate = useNavigate();
  const [dossier, setDossier] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [newPiece, setNewPiece] = useState("");

  function load() {
    api
      .get(`/personnel/dossiers/agent/${agentId}`)
      .then(({ data }) => setDossier(data.data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }
  useEffect(load, [agentId]);

  async function deposer(pieceId, file) {
    setError("");
    try {
      const fd = new FormData();
      if (file) fd.append("fichier", file);
      const { data } = await api.post(`/personnel/dossiers/${dossier._id}/pieces/${pieceId}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setDossier(data.data);
    } catch (err) {
      setError(apiError(err));
    }
  }

  async function retirer(pieceId) {
    try {
      const { data } = await api.delete(`/personnel/dossiers/${dossier._id}/pieces/${pieceId}`);
      setDossier(data.data);
    } catch (err) {
      setError(apiError(err));
    }
  }

  async function addPiece(e) {
    e.preventDefault();
    if (!newPiece.trim()) return;
    const pieces = [...dossier.pieces.map((p) => ({ nom: p.nom, depose: p.depose, fichier: p.fichier, dateDepot: p.dateDepot })), { nom: newPiece.trim(), depose: false }];
    try {
      const { data } = await api.put(`/personnel/dossiers/${dossier._id}`, { pieces });
      setDossier(data.data);
      setNewPiece("");
    } catch (err) {
      setError(apiError(err));
    }
  }

  if (loading) return <Loading />;
  if (!dossier) return <ErrorBox message={error || "Dossier introuvable"} />;

  const a = dossier.agent;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow mono">{a?.matricule}</div>
          <h1 className="page-title">Dossier — {a?.nom} {a?.postnom} {a?.prenom}</h1>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate("/dossiers")}>← Tous les dossiers</button>
      </div>

      <ErrorBox message={error} />

      {/* Récapitulatif complétude */}
      <div className="card card-pad" style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div className="eyebrow">Complétude du dossier</div>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 30, color: barColor(dossier.pourcentage) }}>
            {dossier.pourcentage}%
          </div>
        </div>
        <div className="progress progress-lg">
          <span style={{ width: `${dossier.pourcentage}%`, background: barColor(dossier.pourcentage) }} />
        </div>
        <div style={{ display: "flex", gap: 20, marginTop: 12, fontSize: 13 }}>
          <span><b>{dossier.deposees}</b> / {dossier.total} pièces déposées</span>
          {dossier.manquantes?.length > 0 && (
            <span style={{ color: "var(--critique)" }}>
              Manquantes : {dossier.manquantes.join(", ")}
            </span>
          )}
        </div>
      </div>

      {/* Liste des pièces */}
      <div className="table-wrap" style={{ marginBottom: 18 }}>
        <table className="data">
          <thead>
            <tr><th>Pièce</th><th>Statut</th><th>Déposée le</th><th style={{ textAlign: "right" }}>Action</th></tr>
          </thead>
          <tbody>
            {dossier.pieces.map((p) => (
              <tr key={p._id}>
                <td style={{ fontWeight: 600 }}>{p.nom}</td>
                <td>
                  <span className={`badge ${p.depose ? "b-faible" : "b-neutral"}`}>
                    {p.depose ? "Déposée" : "Manquante"}
                  </span>
                </td>
                <td className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>
                  {p.dateDepot ? new Date(p.dateDepot).toLocaleDateString("fr-FR") : "—"}
                </td>
                <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                  {p.fichier && (
                    <a className="btn btn-ghost btn-sm" href={mediaUrl(p.fichier)} target="_blank" rel="noreferrer">Voir</a>
                  )}{" "}
                  {p.depose ? (
                    <button className="btn btn-danger btn-sm" onClick={() => retirer(p._id)}>Annuler</button>
                  ) : (
                    <label className="btn btn-accent btn-sm" style={{ display: "inline-block", cursor: "pointer" }}>
                      Déposer
                      <input type="file" style={{ display: "none" }} onChange={(e) => deposer(p._id, e.target.files?.[0])} />
                    </label>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Ajouter une pièce requise */}
      <form onSubmit={addPiece} style={{ display: "flex", gap: 10, maxWidth: 480 }}>
        <input className="input" placeholder="Ajouter une pièce requise…" value={newPiece} onChange={(e) => setNewPiece(e.target.value)} />
        <button className="btn btn-ghost">Ajouter</button>
      </form>
    </>
  );
}
