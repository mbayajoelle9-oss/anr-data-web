import { useState, useEffect } from "react";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox, Empty } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";

const TYPES = ["ANNUEL", "MALADIE", "MATERNITE", "CIRCONSTANCE", "SANS_SOLDE"];
const STATUT_CLS = { DEMANDE: "b-moyenne", APPROUVE: "b-faible", REFUSE: "b-critique" };
const EMPTY = { agent: "", type: "ANNUEL", dateDebut: "", dateFin: "", motif: "" };

export default function CongeList() {
  const { hasRole } = useAuth();
  const [rows, setRows] = useState([]);
  const [agents, setAgents] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function load() {
    Promise.all([api.get("/personnel/conges"), api.get("/personnel/agents", { params: { limit: 300 } })])
      .then(([c, a]) => {
        setRows(c.data.data);
        setAgents(a.data.data);
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/personnel/conges", form);
      setForm(EMPTY);
      setShowForm(false);
      load();
    } catch (err) {
      setError(apiError(err));
    }
  }

  async function decide(id, statut) {
    try {
      await api.put(`/personnel/conges/${id}`, { statut });
      load();
    } catch (err) {
      setError(apiError(err));
    }
  }

  if (loading) return <Loading />;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Personnel</div>
          <h1 className="page-title">Congés</h1>
        </div>
        <button className="btn btn-accent" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Fermer" : "+ Demande de congé"}
        </button>
      </div>

      <ErrorBox message={error} />

      {showForm && (
        <form onSubmit={submit} className="card card-pad" style={{ marginBottom: 18 }}>
          <div className="form-grid">
            <div className="field full">
              <label>Agent</label>
              <select className="select" value={form.agent} onChange={set("agent")} required>
                <option value="">— Sélectionner —</option>
                {agents.map((a) => (
                  <option key={a._id} value={a._id}>{a.matricule} — {a.nom} {a.postnom}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Type</label>
              <select className="select" value={form.type} onChange={set("type")}>
                {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="field"></div>
            <div className="field">
              <label>Du</label>
              <input className="input" type="date" value={form.dateDebut} onChange={set("dateDebut")} required />
            </div>
            <div className="field">
              <label>Au</label>
              <input className="input" type="date" value={form.dateFin} onChange={set("dateFin")} required />
            </div>
            <div className="field full">
              <label>Motif</label>
              <input className="input" value={form.motif} onChange={set("motif")} />
            </div>
          </div>
          <button className="btn btn-accent" style={{ marginTop: 16 }}>Soumettre</button>
        </form>
      )}

      {rows.length === 0 ? (
        <div className="table-wrap"><Empty title="Aucun congé">Créez une première demande.</Empty></div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Agent</th><th>Type</th><th>Période</th><th>Jours</th><th>Statut</th><th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c._id}>
                  <td style={{ fontWeight: 600 }}>
                    {c.agent ? `${c.agent.nom} ${c.agent.postnom}` : "—"}
                  </td>
                  <td>{c.type}</td>
                  <td className="mono" style={{ fontSize: 12 }}>
                    {new Date(c.dateDebut).toLocaleDateString("fr-FR")} → {new Date(c.dateFin).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="mono">{c.nombreJours}</td>
                  <td><span className={`badge ${STATUT_CLS[c.statut]}`}>{c.statut}</span></td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    {c.statut === "DEMANDE" && hasRole("admin", "secretariat", "commandement") && (
                      <>
                        <button className="btn btn-ghost btn-sm" onClick={() => decide(c._id, "APPROUVE")}>Approuver</button>{" "}
                        <button className="btn btn-danger btn-sm" onClick={() => decide(c._id, "REFUSE")}>Refuser</button>
                      </>
                    )}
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
