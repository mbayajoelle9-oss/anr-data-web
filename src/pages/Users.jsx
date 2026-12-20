import { useState, useEffect } from "react";
import api, { apiError } from "../api/client";
import { Loading, ErrorBox } from "../components/ui";

const ROLES = ["admin", "secretariat", "commandement", "finance", "analyste", "capteur"];

export default function Users() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ username: "", password: "", role: "analyste", telephone: "", nomComplet: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  function load() {
    api
      .get("/auth/users")
      .then(({ data }) => setRows(data.data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function create(e) {
    e.preventDefault();
    setError("");
    setOk("");
    try {
      await api.post("/auth/register", form);
      setOk(`Utilisateur « ${form.username} » créé.`);
      setForm({ username: "", password: "", role: "analyste", telephone: "", nomComplet: "" });
      load();
    } catch (err) {
      setError(apiError(err));
    }
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Administration</div>
          <h1 className="page-title">Utilisateurs</h1>
        </div>
      </div>

      <ErrorBox message={error} />
      {ok && (
        <div className="alert-error" style={{ background: "#e5f3ea", borderColor: "#bfe0cb", color: "var(--faible)" }}>
          {ok}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20 }}>
        <div className="table-wrap">
          {loading ? (
            <Loading />
          ) : (
            <table className="data">
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th>Rôle</th>
                  <th>Téléphone</th>
                  <th>Créé le</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u._id}>
                    <td style={{ fontWeight: 600 }}>{u.username}</td>
                    <td>
                      <span className="badge b-info">{u.role}</span>
                    </td>
                    <td className="mono">{u.telephone || "—"}</td>
                    <td className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>
                      {new Date(u.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <form onSubmit={create} className="card card-pad" style={{ alignSelf: "start" }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>Nouvel utilisateur</div>
          <div className="field" style={{ marginBottom: 12 }}>
            <label>Nom d'utilisateur</label>
            <input className="input" value={form.username} onChange={set("username")} required />
          </div>
          <div className="field" style={{ marginBottom: 12 }}>
            <label>Mot de passe</label>
            <input className="input" type="password" value={form.password} onChange={set("password")} required />
          </div>
          <div className="field" style={{ marginBottom: 12 }}>
            <label>Rôle</label>
            <select className="select" value={form.role} onChange={set("role")}>
              {ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div className="field" style={{ marginBottom: 12 }}>
            <label>Nom complet</label>
            <input className="input" value={form.nomComplet} onChange={set("nomComplet")} />
          </div>
          <div className="field" style={{ marginBottom: 16 }}>
            <label>Téléphone</label>
            <input className="input" value={form.telephone} onChange={set("telephone")} />
          </div>
          <button className="btn btn-accent" style={{ width: "100%", justifyContent: "center" }}>
            Créer l'utilisateur
          </button>
        </form>
      </div>
    </>
  );
}
