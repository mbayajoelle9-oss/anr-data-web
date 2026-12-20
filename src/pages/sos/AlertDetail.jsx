import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api, { apiError, mediaUrl } from "../../api/client";
import { Loading, ErrorBox, PrioriteBadge, StatutBadge } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";



export default function AlertDetail() {
  const { id } = useParams();
  const { hasRole } = useAuth();
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function load() {
    api
      .get(`/sos/alerts/${id}`)
      .then(({ data }) => setAlert(data.data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }
  useEffect(load, [id]);

  async function setStatut(statut) {
    try {
      await api.patch(`/sos/alerts/${id}/statut`, { statut });
      load();
    } catch (err) {
      setError(apiError(err));
    }
  }

  if (loading) return <Loading />;
  if (!alert) return <ErrorBox message={error || "Alerte introuvable"} />;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">SOS Info</div>
          <h1 className="page-title">{alert.titre}</h1>
          <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
            <PrioriteBadge value={alert.priorite} />
            <StatutBadge value={alert.statut} />
          </div>
        </div>
        {hasRole("admin", "commandement", "analyste") && (
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setStatut("VALIDEE")}>Valider</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setStatut("ANALYSE")}>Mettre en analyse</button>
          </div>
        )}
      </div>

      <ErrorBox message={error} />

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
        <div className="card card-pad">
          <div className="eyebrow" style={{ marginBottom: 8 }}>Objet</div>
          <p style={{ marginTop: 0, fontWeight: 600 }}>{alert.objet}</p>
          <div className="eyebrow" style={{ margin: "16px 0 8px" }}>Contenu</div>
          <p style={{ marginTop: 0, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{alert.contenu}</p>

          {alert.medias?.length > 0 && (
            <>
              <div className="eyebrow" style={{ margin: "20px 0 10px" }}>Médias joints</div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {alert.medias.map((m) => (
                  <a
                    key={m._id}
                    href={mediaUrl(m.file)}
                    target="_blank"
                    rel="noreferrer"
                    className="badge b-info"
                    style={{ textDecoration: "none" }}
                  >
                    {m.type}
                  </a>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="card card-pad">
          <div className="eyebrow" style={{ marginBottom: 10 }}>Géolocalisation</div>
          <div className="mono" style={{ fontSize: 15, marginBottom: 4 }}>
            {Number(alert.latitude).toFixed(5)}
          </div>
          <div className="mono" style={{ fontSize: 15, marginBottom: 14 }}>
            {Number(alert.longitude).toFixed(5)}
          </div>
          <a
            className="btn btn-ghost btn-sm"
            href={`https://www.openstreetmap.org/?mlat=${alert.latitude}&mlon=${alert.longitude}#map=15/${alert.latitude}/${alert.longitude}`}
            target="_blank"
            rel="noreferrer"
          >
            Voir sur la carte
          </a>
          <div className="eyebrow" style={{ margin: "20px 0 6px" }}>Reçue le</div>
          <div className="mono" style={{ fontSize: 13, color: "var(--muted)" }}>
            {new Date(alert.createdAt).toLocaleString("fr-FR")}
          </div>
        </div>
      </div>
    </>
  );
}
