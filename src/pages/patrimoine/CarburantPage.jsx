import { useState, useEffect } from "react";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox, Empty } from "../../components/ui";

const EMPTY = { type: "APPROVISIONNEMENT", quantite: "", vehicule: "", cout: "", motif: "", beneficiaire: "" };

export default function CarburantPage() {
  const [rows, setRows] = useState([]);
  const [stock, setStock] = useState(null);
  const [vehicules, setVehicules] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function load() {
    Promise.all([
      api.get("/patrimoine/carburant"),
      api.get("/patrimoine/carburant/stock"),
      api.get("/patrimoine/vehicules"),
    ])
      .then(([m, s, v]) => {
        setRows(m.data.data);
        setStock(s.data.data);
        setVehicules(v.data.data);
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/patrimoine/carburant", {
        ...form,
        quantite: Number(form.quantite),
        cout: Number(form.cout) || null,
        vehicule: form.vehicule || null,
      });
      setForm(EMPTY);
      load();
    } catch (err) { setError(apiError(err)); }
  }

  async function remove(id) {
    if (!confirm("Supprimer ce mouvement ?")) return;
    try { await api.delete(`/patrimoine/carburant/${id}`); load(); } catch (err) { setError(apiError(err)); }
  }

  if (loading) return <Loading />;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Patrimoine</div>
          <h1 className="page-title">Carburant</h1>
        </div>
      </div>

      <ErrorBox message={error} />

      {/* Stock */}
      <div className="stat-grid" style={{ marginBottom: 22 }}>
        <div className="stat accent-green">
          <div className="stat-label">Approvisionnement (entrée)</div>
          <div className="stat-value" style={{ fontSize: 30 }}>{(stock?.entree || 0).toLocaleString("fr-FR")} L</div>
        </div>
        <div className="stat accent-red">
          <div className="stat-label">Sorties</div>
          <div className="stat-value" style={{ fontSize: 30 }}>{(stock?.sortie || 0).toLocaleString("fr-FR")} L</div>
        </div>
        <div className="stat accent-blue">
          <div className="stat-label">Reste en stock</div>
          <div className="stat-value" style={{ fontSize: 30 }}>{(stock?.reste || 0).toLocaleString("fr-FR")} L</div>
        </div>
        <div className="stat">
          <div className="stat-label">Coût cumulé (approv.)</div>
          <div className="stat-value" style={{ fontSize: 30 }}>{(stock?.coutTotal || 0).toLocaleString("fr-FR")}</div>
        </div>
      </div>

      {/* Nouveau mouvement */}
      <form onSubmit={submit} className="card card-pad" style={{ marginBottom: 18 }}>
        <div className="eyebrow" style={{ marginBottom: 12 }}>Nouveau mouvement</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12, alignItems: "end" }}>
          <div className="field">
            <label>Type</label>
            <select className="select" value={form.type} onChange={set("type")}>
              <option value="APPROVISIONNEMENT">Approvisionnement</option>
              <option value="SORTIE">Sortie</option>
            </select>
          </div>
          <div className="field">
            <label>Quantité (L)</label>
            <input className="input" type="number" step="0.1" value={form.quantite} onChange={set("quantite")} required />
          </div>
          <div className="field">
            <label>Véhicule</label>
            <select className="select" value={form.vehicule} onChange={set("vehicule")}>
              <option value="">—</option>
              {vehicules.map((v) => <option key={v._id} value={v._id}>{v.immatriculation}</option>)}
            </select>
          </div>
          {form.type === "APPROVISIONNEMENT" ? (
            <div className="field">
              <label>Coût</label>
              <input className="input" type="number" value={form.cout} onChange={set("cout")} />
            </div>
          ) : (
            <div className="field">
              <label>Bénéficiaire</label>
              <input className="input" value={form.beneficiaire} onChange={set("beneficiaire")} />
            </div>
          )}
          <div className="field">
            <label>Motif</label>
            <input className="input" value={form.motif} onChange={set("motif")} />
          </div>
          <button className="btn btn-accent">Enregistrer</button>
        </div>
      </form>

      {/* Historique */}
      {rows.length === 0 ? (
        <div className="table-wrap"><Empty title="Aucun mouvement">Enregistrez un approvisionnement ou une sortie.</Empty></div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Date</th><th>Type</th><th>Quantité</th><th>Véhicule</th><th>Détail</th><th></th></tr></thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m._id}>
                  <td className="mono" style={{ fontSize: 12 }}>{new Date(m.date).toLocaleDateString("fr-FR")}</td>
                  <td>
                    <span className={`badge ${m.type === "APPROVISIONNEMENT" ? "b-faible" : "b-elevee"}`}>
                      {m.type === "APPROVISIONNEMENT" ? "ENTRÉE" : "SORTIE"}
                    </span>
                  </td>
                  <td className="mono" style={{ fontWeight: 600 }}>{m.quantite} L</td>
                  <td className="mono">{m.vehicule?.immatriculation || "—"}</td>
                  <td style={{ fontSize: 13, color: "var(--muted)" }}>
                    {m.type === "APPROVISIONNEMENT" ? (m.cout ? `${m.cout.toLocaleString("fr-FR")} — ` : "") + (m.motif || "") : `${m.beneficiaire || ""} ${m.motif || ""}`}
                  </td>
                  <td style={{ textAlign: "right" }}><button className="btn btn-danger btn-sm" onClick={() => remove(m._id)}>Suppr.</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
