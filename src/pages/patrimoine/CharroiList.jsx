import { useState, useEffect } from "react";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox, Empty } from "../../components/ui";

const TYPES = ["BERLINE", "4X4", "CAMION", "BUS", "MOTO", "AUTRE"];
const ETAT_CLS = { BON: "b-faible", MOYEN: "b-moyenne", HORS_SERVICE: "b-critique" };
const EMPTY = { marque: "", modele: "", immatriculation: "", type: "4X4", annee: "", couleur: "", etat: "BON", kilometrage: "", affectation: "" };

export default function CharroiList() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function load() {
    api.get("/patrimoine/vehicules")
      .then(({ data }) => setRows(data.data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/patrimoine/vehicules", { ...form, annee: Number(form.annee) || null, kilometrage: Number(form.kilometrage) || 0 });
      setForm(EMPTY); setShowForm(false); load();
    } catch (err) { setError(apiError(err)); }
  }

  async function remove(id) {
    if (!confirm("Supprimer ce véhicule ?")) return;
    try { await api.delete(`/patrimoine/vehicules/${id}`); load(); } catch (err) { setError(apiError(err)); }
  }

  if (loading) return <Loading />;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Patrimoine</div>
          <h1 className="page-title">Charroi automobile</h1>
        </div>
        <button className="btn btn-accent" onClick={() => setShowForm((s) => !s)}>{showForm ? "Fermer" : "+ Ajouter un véhicule"}</button>
      </div>

      <ErrorBox message={error} />

      {showForm && (
        <form onSubmit={submit} className="card card-pad" style={{ marginBottom: 18 }}>
          <div className="form-grid">
            <div className="field"><label>Marque</label><input className="input" value={form.marque} onChange={set("marque")} required /></div>
            <div className="field"><label>Modèle</label><input className="input" value={form.modele} onChange={set("modele")} required /></div>
            <div className="field"><label>Immatriculation</label><input className="input mono" value={form.immatriculation} onChange={set("immatriculation")} required /></div>
            <div className="field"><label>Type</label><select className="select" value={form.type} onChange={set("type")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
            <div className="field"><label>Année</label><input className="input" type="number" value={form.annee} onChange={set("annee")} /></div>
            <div className="field"><label>Couleur</label><input className="input" value={form.couleur} onChange={set("couleur")} /></div>
            <div className="field"><label>État</label><select className="select" value={form.etat} onChange={set("etat")}><option>BON</option><option>MOYEN</option><option>HORS_SERVICE</option></select></div>
            <div className="field"><label>Kilométrage</label><input className="input" type="number" value={form.kilometrage} onChange={set("kilometrage")} /></div>
            <div className="field full"><label>Affectation</label><input className="input" value={form.affectation} onChange={set("affectation")} placeholder="Service / agent" /></div>
          </div>
          <button className="btn btn-accent" style={{ marginTop: 16 }}>Enregistrer</button>
        </form>
      )}

      {rows.length === 0 ? (
        <div className="table-wrap"><Empty title="Aucun véhicule">Ajoutez un premier véhicule au charroi.</Empty></div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Immatriculation</th><th>Véhicule</th><th>Type</th><th>Année</th><th>Km</th><th>Affectation</th><th>État</th><th></th></tr></thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v._id}>
                  <td className="mono" style={{ fontWeight: 600 }}>{v.immatriculation}</td>
                  <td>{v.marque} {v.modele}</td>
                  <td>{v.type}</td>
                  <td className="mono">{v.annee || "—"}</td>
                  <td className="mono">{v.kilometrage?.toLocaleString("fr-FR")}</td>
                  <td>{v.affectation || "—"}</td>
                  <td><span className={`badge ${ETAT_CLS[v.etat]}`}>{v.etat}</span></td>
                  <td style={{ textAlign: "right" }}><button className="btn btn-danger btn-sm" onClick={() => remove(v._id)}>Suppr.</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
