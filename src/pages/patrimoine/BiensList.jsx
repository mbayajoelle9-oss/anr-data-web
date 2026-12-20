import { useState, useEffect } from "react";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox, Empty } from "../../components/ui";

const TYPES = ["MAISON", "BUREAU", "ENTREPOT", "TERRAIN", "AUTRE"];
const OCC = ["OCCUPE", "LIBRE", "EN_TRAVAUX", "LOUE"];
const EMPTY = { designation: "", type: "MAISON", adresse: "", superficie: "", valeur: "", statutOccupation: "OCCUPE", etat: "BON" };

export default function BiensList() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function load() {
    api.get("/patrimoine/biens")
      .then(({ data }) => setRows(data.data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/patrimoine/biens", { ...form, superficie: Number(form.superficie) || null, valeur: Number(form.valeur) || null });
      setForm(EMPTY); setShowForm(false); load();
    } catch (err) { setError(apiError(err)); }
  }

  async function remove(id) {
    if (!confirm("Supprimer ce bien ?")) return;
    try { await api.delete(`/patrimoine/biens/${id}`); load(); } catch (err) { setError(apiError(err)); }
  }

  if (loading) return <Loading />;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Patrimoine</div>
          <h1 className="page-title">Biens immobiliers</h1>
        </div>
        <button className="btn btn-accent" onClick={() => setShowForm((s) => !s)}>{showForm ? "Fermer" : "+ Ajouter un bien"}</button>
      </div>

      <ErrorBox message={error} />

      {showForm && (
        <form onSubmit={submit} className="card card-pad" style={{ marginBottom: 18 }}>
          <div className="form-grid">
            <div className="field"><label>Désignation</label><input className="input" value={form.designation} onChange={set("designation")} required /></div>
            <div className="field"><label>Type</label><select className="select" value={form.type} onChange={set("type")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
            <div className="field full"><label>Adresse</label><input className="input" value={form.adresse} onChange={set("adresse")} required /></div>
            <div className="field"><label>Superficie (m²)</label><input className="input" type="number" value={form.superficie} onChange={set("superficie")} /></div>
            <div className="field"><label>Valeur estimée</label><input className="input" type="number" value={form.valeur} onChange={set("valeur")} /></div>
            <div className="field"><label>Occupation</label><select className="select" value={form.statutOccupation} onChange={set("statutOccupation")}>{OCC.map((o) => <option key={o}>{o}</option>)}</select></div>
            <div className="field"><label>État</label><select className="select" value={form.etat} onChange={set("etat")}><option>BON</option><option>MOYEN</option><option>DEGRADE</option></select></div>
          </div>
          <button className="btn btn-accent" style={{ marginTop: 16 }}>Enregistrer</button>
        </form>
      )}

      {rows.length === 0 ? (
        <div className="table-wrap"><Empty title="Aucun bien enregistré">Ajoutez un premier bien immobilier.</Empty></div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Désignation</th><th>Type</th><th>Adresse</th><th>Superficie</th><th>Occupation</th><th>État</th><th></th></tr></thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b._id}>
                  <td style={{ fontWeight: 600 }}>{b.designation}</td>
                  <td>{b.type}</td>
                  <td>{b.adresse}</td>
                  <td className="mono">{b.superficie ? `${b.superficie} m²` : "—"}</td>
                  <td><span className="badge b-info">{b.statutOccupation}</span></td>
                  <td>{b.etat}</td>
                  <td style={{ textAlign: "right" }}><button className="btn btn-danger btn-sm" onClick={() => remove(b._id)}>Suppr.</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
