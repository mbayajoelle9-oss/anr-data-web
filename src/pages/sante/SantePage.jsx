import { useState, useEffect } from "react";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox } from "../../components/ui";

export default function SantePage() {
  const [agents, setAgents] = useState([]);
  const [agentId, setAgentId] = useState("");
  const [fiche, setFiche] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setFiche((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    api
      .get("/personnel/agents", { params: { limit: 300 } })
      .then(({ data }) => setAgents(data.data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  async function pick(id) {
    setAgentId(id);
    setFiche(null);
    setOk("");
    if (!id) return;
    try {
      const { data } = await api.get(`/personnel/sante/${id}`);
      setFiche(data.data);
    } catch (err) {
      setError(apiError(err));
    }
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setOk("");
    setError("");
    try {
      const { data } = await api.put(`/personnel/sante/${agentId}`, fiche);
      setFiche(data.data);
      setOk("Dossier médical enregistré.");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Loading />;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Personnel</div>
          <h1 className="page-title">Santé médicale</h1>
        </div>
      </div>

      <ErrorBox message={error} />
      {ok && <div className="alert-error" style={{ background: "#e5f3ea", borderColor: "#bfe0cb", color: "var(--faible)" }}>{ok}</div>}

      <div className="toolbar">
        <select className="select" style={{ maxWidth: 420 }} value={agentId} onChange={(e) => pick(e.target.value)}>
          <option value="">— Choisir un agent —</option>
          {agents.map((a) => <option key={a._id} value={a._id}>{a.matricule} — {a.nom} {a.postnom} {a.prenom}</option>)}
        </select>
      </div>

      {fiche && (
        <form onSubmit={save} className="card card-pad">
          <div className="form-grid">
            <div className="field">
              <label>Groupe sanguin</label>
              <input className="input" value={fiche.groupeSanguin || ""} onChange={set("groupeSanguin")} />
            </div>
            <div className="field">
              <label>Aptitude</label>
              <select className="select" value={fiche.aptitude || "APTE"} onChange={set("aptitude")}>
                <option value="APTE">Apte</option>
                <option value="APTE_AVEC_RESERVE">Apte avec réserve</option>
                <option value="INAPTE">Inapte</option>
              </select>
            </div>
            <div className="field">
              <label>Taille (cm)</label>
              <input className="input" type="number" value={fiche.taille || ""} onChange={set("taille")} />
            </div>
            <div className="field">
              <label>Poids (kg)</label>
              <input className="input" type="number" value={fiche.poids || ""} onChange={set("poids")} />
            </div>
            <div className="field full">
              <label>Allergies</label>
              <input className="input" value={fiche.allergies || ""} onChange={set("allergies")} />
            </div>
            <div className="field full">
              <label>Antécédents</label>
              <textarea className="input" rows={2} value={fiche.antecedents || ""} onChange={set("antecedents")} />
            </div>
            <div className="field full">
              <label>Traitements en cours</label>
              <textarea className="input" rows={2} value={fiche.traitements || ""} onChange={set("traitements")} />
            </div>
            <div className="field">
              <label>Dernier examen</label>
              <input className="input" type="date" value={fiche.dernierExamen ? fiche.dernierExamen.slice(0, 10) : ""} onChange={set("dernierExamen")} />
            </div>
            <div className="field">
              <label>Médecin</label>
              <input className="input" value={fiche.medecin || ""} onChange={set("medecin")} />
            </div>
            <div className="field full">
              <label>Observations</label>
              <textarea className="input" rows={2} value={fiche.observations || ""} onChange={set("observations")} />
            </div>
          </div>
          <button className="btn btn-accent" style={{ marginTop: 18 }} disabled={busy}>
            {busy ? "Enregistrement…" : "Enregistrer le dossier médical"}
          </button>
        </form>
      )}
    </>
  );
}
