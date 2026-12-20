import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox } from "../../components/ui";

const EMPTY = {
  nom: "", lieu: "", typeMission: "", moyenTransport: "",
  fraisMission: "", dateDebut: "", dateFin: "",
};

export default function MissionForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [agents, setAgents] = useState([]);
  const [selected, setSelected] = useState({}); // { agentId: statut }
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
          const { data } = await api.get(`/personnel/missions/${id}`);
          const m = data.data;
          setForm({
            nom: m.nom, lieu: m.lieu, typeMission: m.typeMission,
            moyenTransport: m.moyenTransport, fraisMission: m.fraisMission,
            dateDebut: m.dateDebut?.slice(0, 10) || "",
            dateFin: m.dateFin?.slice(0, 10) || "",
          });
          const sel = {};
          (m.agents || []).forEach((ma) => {
            const aid = ma.agent?._id || ma.agent;
            sel[aid] = ma.statut || "en_cours";
          });
          setSelected(sel);
        }
      } catch (err) {
        setError(apiError(err));
      } finally {
        setLoading(false);
      }
    }
    boot();
  }, [id, editing]);

  function toggleAgent(aid) {
    setSelected((s) => {
      const next = { ...s };
      if (next[aid]) delete next[aid];
      else next[aid] = "en_cours";
      return next;
    });
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = {
        ...form,
        fraisMission: Number(form.fraisMission),
        agents: Object.entries(selected).map(([agent, statut]) => ({ agent, statut })),
      };
      if (editing) await api.put(`/personnel/missions/${id}`, payload);
      else await api.post("/personnel/missions", payload);
      navigate("/missions");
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
          <h1 className="page-title">{editing ? "Modifier la mission" : "Créer une mission"}</h1>
        </div>
      </div>

      <ErrorBox message={error} />

      <form onSubmit={submit} className="card card-pad">
        <div className="form-grid">
          <div className="field">
            <label>Nom de la mission</label>
            <input className="input" value={form.nom} onChange={set("nom")} required />
          </div>
          <div className="field">
            <label>Lieu</label>
            <input className="input" value={form.lieu} onChange={set("lieu")} required />
          </div>
          <div className="field">
            <label>Type de mission</label>
            <input className="input" value={form.typeMission} onChange={set("typeMission")} placeholder="Reconnaissance, escorte…" required />
          </div>
          <div className="field">
            <label>Moyen de transport</label>
            <input className="input" value={form.moyenTransport} onChange={set("moyenTransport")} required />
          </div>
          <div className="field">
            <label>Frais de mission</label>
            <input className="input mono" type="number" min="0" step="0.01" value={form.fraisMission} onChange={set("fraisMission")} required />
          </div>
          <div className="field"></div>
          <div className="field">
            <label>Date de début</label>
            <input className="input" type="date" value={form.dateDebut} onChange={set("dateDebut")} required />
          </div>
          <div className="field">
            <label>Date de fin</label>
            <input className="input" type="date" value={form.dateFin} onChange={set("dateFin")} required />
          </div>

          <div className="section-legend">Agents affectés ({Object.keys(selected).length})</div>
          <div className="field full">
            <div style={{ maxHeight: 280, overflowY: "auto", border: "1px solid var(--line)", borderRadius: 6 }}>
              {agents.length === 0 && (
                <div style={{ padding: 16, color: "var(--muted)" }}>
                  Aucun agent enregistré. Créez d'abord des agents.
                </div>
              )}
              {agents.map((a) => {
                const on = !!selected[a._id];
                return (
                  <div
                    key={a._id}
                    onClick={() => toggleAgent(a._id)}
                    style={{
                      display: "flex", alignItems: "center", gap: 12, padding: "9px 14px",
                      borderBottom: "1px solid var(--line)", cursor: "pointer",
                      background: on ? "rgba(231,180,22,0.08)" : "#fff",
                    }}
                  >
                    <input type="checkbox" checked={on} readOnly />
                    <span className="mono" style={{ fontSize: 12, width: 110 }}>{a.matricule}</span>
                    <span style={{ fontWeight: 600, flex: 1 }}>{a.nom} {a.postnom} {a.prenom}</span>
                    {on && (
                      <select
                        className="select"
                        style={{ maxWidth: 150 }}
                        value={selected[a._id]}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => setSelected((s) => ({ ...s, [a._id]: e.target.value }))}
                      >
                        <option value="en_cours">En cours</option>
                        <option value="terminee">Terminée</option>
                      </select>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          <button className="btn btn-accent" disabled={busy}>
            {busy ? "Enregistrement…" : editing ? "Enregistrer" : "Créer la mission"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => navigate("/missions")}>
            Annuler
          </button>
        </div>
      </form>
    </>
  );
}
