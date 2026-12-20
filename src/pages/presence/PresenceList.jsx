import { useState, useEffect } from "react";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox, Empty } from "../../components/ui";

const STATUTS = ["PRESENT", "ABSENT", "RETARD", "MISSION", "CONGE"];
const CLS = {
  PRESENT: "b-faible", ABSENT: "b-critique", RETARD: "b-elevee",
  MISSION: "b-info", CONGE: "b-moyenne",
};
const today = () => new Date().toISOString().slice(0, 10);

export default function PresenceList() {
  const [date, setDate] = useState(today());
  const [rows, setRows] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ agent: "", statut: "PRESENT", heureArrivee: "", heureDepart: "" });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function load() {
    setLoading(true);
    Promise.all([
      api.get("/personnel/presence", { params: { date } }),
      api.get("/personnel/agents", { params: { limit: 300 } }),
    ])
      .then(([p, a]) => {
        setRows(p.data.data);
        setAgents(a.data.data);
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }
  useEffect(load, [date]);

  async function pointer(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/personnel/presence", { ...form, date, methode: "MANUEL" });
      setForm({ agent: "", statut: "PRESENT", heureArrivee: "", heureDepart: "" });
      load();
    } catch (err) {
      setError(apiError(err));
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Personnel</div>
          <h1 className="page-title">Présence</h1>
        </div>
        <input className="input" style={{ maxWidth: 180 }} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      <ErrorBox message={error} />

      <form onSubmit={pointer} className="card card-pad" style={{ marginBottom: 18 }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: 12, alignItems: "end" }}>
          <div className="field">
            <label>Agent</label>
            <select className="select" value={form.agent} onChange={set("agent")} required>
              <option value="">— Sélectionner —</option>
              {agents.map((a) => <option key={a._id} value={a._id}>{a.matricule} — {a.nom} {a.postnom}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Statut</label>
            <select className="select" value={form.statut} onChange={set("statut")}>
              {STATUTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Arrivée</label>
            <input className="input" type="time" value={form.heureArrivee} onChange={set("heureArrivee")} />
          </div>
          <div className="field">
            <label>Départ</label>
            <input className="input" type="time" value={form.heureDepart} onChange={set("heureDepart")} />
          </div>
          <button className="btn btn-accent">Pointer</button>
        </div>
        <div style={{ fontSize: 11, color: "var(--muted-2)", marginTop: 10 }}>
          Pointage manuel. La lecture biométrique (empreinte) se branche ici via un lecteur matériel + son SDK ; les pointages remontés porteront alors la méthode « BIOMÉTRIQUE ».
        </div>
      </form>

      {loading ? (
        <Loading />
      ) : rows.length === 0 ? (
        <div className="table-wrap"><Empty title="Aucun pointage ce jour">Utilisez le formulaire ci-dessus.</Empty></div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr><th>Agent</th><th>Statut</th><th>Arrivée</th><th>Départ</th><th>Méthode</th></tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p._id}>
                  <td style={{ fontWeight: 600 }}>{p.agent ? `${p.agent.nom} ${p.agent.postnom}` : "—"}
                    <span className="mono" style={{ color: "var(--muted-2)", fontSize: 11, marginLeft: 6 }}>{p.agent?.matricule}</span>
                  </td>
                  <td><span className={`badge ${CLS[p.statut]}`}>{p.statut}</span></td>
                  <td className="mono">{p.heureArrivee || "—"}</td>
                  <td className="mono">{p.heureDepart || "—"}</td>
                  <td className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>{p.methode}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
