import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox, EtatBadge } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function Row({ label, value }) {
  return (
    <div style={{ display: "flex", padding: "9px 0", borderBottom: "1px solid var(--line)" }}>
      <div style={{ width: 200, color: "var(--muted)", fontSize: 13 }}>{label}</div>
      <div style={{ fontWeight: 500 }}>{value || "—"}</div>
    </div>
  );
}

export default function AgentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const [agent, setAgent] = useState(null);
  const [carte, setCarte] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get(`/personnel/agents/${id}`), api.get(`/personnel/agents/${id}/carte`)])
      .then(([a, c]) => {
        setAgent(a.data.data);
        setCarte(c.data.data);
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  async function remove() {
    if (!confirm("Supprimer définitivement cet agent ?")) return;
    try {
      await api.delete(`/personnel/agents/${id}`);
      navigate("/agents");
    } catch (err) {
      setError(apiError(err));
    }
  }

  function openPdf() {
    const token = localStorage.getItem("conadesi_token");
    // Ouvre la fiche PDF (l'API exige le header Authorization → on récupère en blob)
    api
      .get(`/personnel/agents/${id}/pdf`, { responseType: "blob" })
      .then((res) => {
        const url = URL.createObjectURL(res.data);
        window.open(url, "_blank");
      })
      .catch((err) => setError(apiError(err)));
  }

  if (loading) return <Loading />;
  if (!agent) return <ErrorBox message={error || "Agent introuvable"} />;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow mono">{agent.matricule}</div>
          <h1 className="page-title">
            {agent.nom} {agent.postnom} {agent.prenom}
          </h1>
          <div style={{ marginTop: 8 }}>
            <EtatBadge value={agent.etat} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-ghost btn-sm" onClick={openPdf}>
            ⎙ Fiche PDF
          </button>
          <Link className="btn btn-ghost btn-sm" to={`/agents/${id}/modifier`}>
            Modifier
          </Link>
          {hasRole("admin", "secretariat") && (
            <button className="btn btn-danger btn-sm" onClick={remove}>
              Supprimer
            </button>
          )}
        </div>
      </div>

      <ErrorBox message={error} />

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
        <div className="card card-pad">
          <Row label="Sexe" value={agent.sexe === "M" ? "Masculin" : "Féminin"} />
          <Row label="Date de naissance" value={agent.dateNaissance && new Date(agent.dateNaissance).toLocaleDateString("fr-FR")} />
          <Row label="Lieu de naissance" value={agent.lieuNaissance?.nom} />
          <Row label="Téléphone" value={agent.telephone} />
          <Row label="Groupe sanguin" value={agent.groupeSanguin} />
          <Row label="Département" value={agent.departement?.nom} />
          <Row label="Service" value={agent.service?.nom} />
          <Row label="Fonction" value={agent.fonction?.nom} />
          <Row label="Grade" value={agent.grade?.nom} />
          <Row label="Commune" value={agent.commune?.nom} />
          <Row label="Adresse" value={`${agent.avenue || ""} n°${agent.numero || ""}`} />
        </div>

        <div className="card card-pad" style={{ textAlign: "center" }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>Carte de service</div>
          {carte?.qr && (
            <img src={carte.qr} alt="QR de vérification" style={{ width: 180, height: 180 }} />
          )}
          <div className="mono" style={{ fontSize: 12, marginTop: 12, color: "var(--muted)" }}>
            N° {agent.numeroCarte}
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-2)", marginTop: 6 }}>
            Scannez pour vérifier l'authenticité de la carte.
          </div>
        </div>
      </div>
    </>
  );
}
