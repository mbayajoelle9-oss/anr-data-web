import { BRAND } from "../../brand";
import { useState, useEffect } from "react";
import api, { apiError, mediaUrl } from "../../api/client";
import { Loading, ErrorBox } from "../../components/ui";
import { useOrg } from "../../context/OrgContext";

export default function CarteService() {
  const { org } = useOrg();
  const [agents, setAgents] = useState([]);
  const [agentId, setAgentId] = useState("");
  const [carte, setCarte] = useState(null); // { agent, qr }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/personnel/agents", { params: { limit: 300 } })
      .then(({ data }) => setAgents(data.data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  async function loadCarte(id) {
    setAgentId(id);
    setCarte(null);
    if (!id) return;
    try {
      const { data } = await api.get(`/personnel/agents/${id}/carte`);
      setCarte(data.data);
    } catch (err) {
      setError(apiError(err));
    }
  }

  if (loading) return <Loading />;

  const a = carte?.agent;
  const validite = new Date();
  validite.setFullYear(validite.getFullYear() + 3);

  return (
    <>
      <div className="page-head no-print">
        <div>
          <div className="eyebrow">Personnel</div>
          <h1 className="page-title">Cartes de service</h1>
        </div>
        {a && (
          <button className="btn btn-accent" onClick={() => window.print()}>
            ⎙ Imprimer la carte
          </button>
        )}
      </div>

      <ErrorBox message={error} />

      <div className="toolbar no-print">
        <select className="select" style={{ maxWidth: 420 }} value={agentId} onChange={(e) => loadCarte(e.target.value)}>
          <option value="">— Choisir un agent —</option>
          {agents.map((ag) => (
            <option key={ag._id} value={ag._id}>
              {ag.matricule} — {ag.nom} {ag.postnom} {ag.prenom}
            </option>
          ))}
        </select>
      </div>

      {!a ? (
        <div className="card card-pad no-print" style={{ color: "var(--muted)" }}>
          Sélectionnez un agent pour générer sa carte de service (recto / verso), puis imprimez-la.
          <div style={{ fontSize: 12, marginTop: 8, color: "var(--muted-2)" }}>
            Le QR au verso pointe vers la vérification en ligne. La puce biométrique (empreinte)
            est une étape d'encodage matériel réalisée lors de la personnalisation physique de la carte.
          </div>
        </div>
      ) : (
        <div className="print-area">
          <div className="card-service-wrap">
            {/* RECTO */}
            <div className="svc-card svc-front">
              <div className="svc-band" />
              <div className="svc-head">
                <img className="svc-logo" src={BRAND.logo} alt="" />
                <div className="svc-org">
                  <b>{"ANR"}</b>
                  <br />
                  <span>{org?.pays || "RÉPUBLIQUE DÉMOCRATIQUE DU CONGO"}</span>
                </div>
              </div>

              <div className="svc-body">
                {a.photo ? (
                  <img className="svc-photo" src={mediaUrl(a.photo)} alt="" />
                ) : (
                  <div className="svc-photo-empty">PHOTO</div>
                )}
                <div className="svc-info">
                  <div className="svc-name">
                    {a.nom} {a.postnom}
                    <br />
                    {a.prenom}
                  </div>
                  <div className="svc-fn">{a.fonction?.nom || "—"}</div>
                  <div className="svc-line">MAT. <b>{a.matricule}</b></div>
                  <div className="svc-line">GRADE <b>{a.grade?.nom || "—"}</b></div>
                  <div className="svc-line">S/SANG <b>{a.groupeSanguin || "—"}</b></div>
                </div>
              </div>
              <div className="svc-foot">
                CARTE N° {a.numeroCarte} — VALABLE JUSQU'AU {validite.toLocaleDateString("fr-FR")}
              </div>
            </div>

            {/* VERSO */}
            <div className="svc-card svc-back">
              <div className="mag" />
              <div className="svc-back-content">
                Cette carte est strictement personnelle et demeure la propriété de{" "}
                {"l'Agence Nationale de Renseignements"}.
                Toute personne la trouvant est priée de la remettre à l'autorité la plus proche.
                <br />
                <br />
                {org?.ministere || "Présidence de la République"} · {org?.telephone || ""}
              </div>
              {carte?.qr && <img className="svc-qr" src={carte.qr} alt="QR" />}
              <div className="svc-sign">
                <div className="l">L'Administrateur Général</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
