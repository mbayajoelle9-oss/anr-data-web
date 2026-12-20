import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox } from "../../components/ui";

const EMPTY = {
  agent: "", service: "", fonction: "", lieu: "",
  dateDebut: "", dateFin: "", statut: "EN_COURS", observation: "",
};

export default function AffectationForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    async function boot() {
      try {
        const ag = await api.get("/personnel/agents", { params: { limit: 200 } });
        setAgents(ag.data.data);
        if (editing) {
          const { data } = await api.get(`/personnel/affectations/${id}`);
          const a = data.data;
          setForm({
            agent: a.agent?._id || a.agent || "",
            service: a.service, fonction: a.fonction, lieu: a.lieu,
            dateDebut: a.dateDebut?.slice(0, 10) || "",
            dateFin: a.dateFin?.slice(0, 10) || "",
            statut: a.statut, observation: a.observation || "",
          });
        }
      } catch (err) {
        setError(apiError(err));
      } finally {
        setLoading(false);
      }
    }
    boot();
  }, [id, editing]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = { ...form, dateFin: form.dateFin || null };
      if (editing) await api.put(`/personnel/affectations/${id}`, payload);
      else await api.post("/personnel/affectations", payload);
      navigate("/affectations");
    } catch (err) {
      setError(apiError(err));
      window.scrollTo(0, 0);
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
          <h1 className="page-title">{editing ? "Modifier l'affectation" : "Nouvelle affectation"}</h1>
        </div>
      </div>

      <ErrorBox message={error} />

      <form onSubmit={submit} className="card card-pad">
        <div className="form-grid">
          <div className="field full">
            <label>Agent</label>
            <select className="select" value={form.agent} onChange={set("agent")} required>
              <option value="">— Sélectionner un agent —</option>
              {agents.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.matricule} — {a.nom} {a.postnom} {a.prenom}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Service</label>
            <input className="input" value={form.service} onChange={set("service")} required />
          </div>
          <div className="field">
            <label>Fonction</label>
            <input className="input" value={form.fonction} onChange={set("fonction")} required />
          </div>
          <div className="field">
            <label>Lieu</label>
            <input className="input" value={form.lieu} onChange={set("lieu")} required />
          </div>
          <div className="field">
            <label>Statut</label>
            <select className="select" value={form.statut} onChange={set("statut")}>
              <option value="EN_COURS">En cours</option>
              <option value="TERMINEE">Terminée</option>
            </select>
          </div>
          <div className="field">
            <label>Date de début</label>
            <input className="input" type="date" value={form.dateDebut} onChange={set("dateDebut")} required />
          </div>
          <div className="field">
            <label>Date de fin <span className="hint">(optionnel)</span></label>
            <input className="input" type="date" value={form.dateFin} onChange={set("dateFin")} />
          </div>
          <div className="field full">
            <label>Observation</label>
            <textarea className="input" rows={3} value={form.observation} onChange={set("observation")} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          <button className="btn btn-accent" disabled={busy}>
            {busy ? "Enregistrement…" : editing ? "Enregistrer" : "Créer l'affectation"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => navigate("/affectations")}>
            Annuler
          </button>
        </div>
      </form>
    </>
  );
}
