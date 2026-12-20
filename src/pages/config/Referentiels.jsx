import { useState, useEffect } from "react";
import api, { apiError } from "../../api/client";
import { Loading, ErrorBox } from "../../components/ui";

// Référentiels simples (nom, ou nom + un champ secondaire)
const TABS = [
  { key: "provinces", label: "Provinces", fields: [["nom", "Nom"]] },
  { key: "departements", label: "Départements", fields: [["nom", "Nom"]] },
  { key: "grades", label: "Grades", fields: [["nom", "Nom"], ["niveau", "Niveau", "number"]] },
  { key: "fonctions", label: "Fonctions", fields: [["nom", "Nom"], ["description", "Description"]] },
  { key: "devises", label: "Devises", fields: [["code", "Code"], ["nom", "Nom"]] },
  { key: "types-dossier", label: "Types dossier", fields: [["nom", "Nom"], ["description", "Description"]] },
  { key: "types-activite", label: "Types activité", fields: [["nom", "Nom"], ["description", "Description"]] },
];

export default function Referentiels() {
  const [tab, setTab] = useState(TABS[0]);
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    api
      .get(`/configuration/${tab.key}`)
      .then(({ data }) => setRows(data.data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }
  useEffect(() => {
    setForm({});
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  async function add(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post(`/configuration/${tab.key}`, form);
      setForm({});
      load();
    } catch (err) {
      setError(apiError(err));
    }
  }

  async function remove(id) {
    if (!confirm("Supprimer cet élément ?")) return;
    try {
      await api.delete(`/configuration/${tab.key}/${id}`);
      load();
    } catch (err) {
      setError(apiError(err));
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Administration</div>
          <h1 className="page-title">Configuration</h1>
        </div>
      </div>

      <div className="toolbar">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`btn btn-sm ${tab.key === t.key ? "btn-accent" : "btn-ghost"}`}
            onClick={() => setTab(t)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ErrorBox message={error} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20 }}>
        <div className="table-wrap">
          {loading ? (
            <Loading />
          ) : (
            <table className="data">
              <thead>
                <tr>
                  {tab.fields.map(([k, label]) => (
                    <th key={k}>{label}</th>
                  ))}
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r._id}>
                    {tab.fields.map(([k]) => (
                      <td key={k}>{r[k]}</td>
                    ))}
                    <td style={{ textAlign: "right" }}>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(r._id)}>
                        Suppr.
                      </button>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={tab.fields.length + 1} style={{ color: "var(--muted)", textAlign: "center" }}>
                      Aucun élément.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <form onSubmit={add} className="card card-pad" style={{ alignSelf: "start" }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>Ajouter — {tab.label}</div>
          {tab.fields.map(([k, label, type]) => (
            <div className="field" key={k} style={{ marginBottom: 12 }}>
              <label>{label}</label>
              <input
                className="input"
                type={type || "text"}
                value={form[k] || ""}
                onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
                required
              />
            </div>
          ))}
          <button className="btn btn-accent" style={{ width: "100%", justifyContent: "center" }}>
            Ajouter
          </button>
        </form>
      </div>
    </>
  );
}
