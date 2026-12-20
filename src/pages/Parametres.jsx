import { useState, useEffect } from "react";
import api, { apiError, mediaUrl } from "../api/client";
import { Loading, ErrorBox } from "../components/ui";
import { useOrg } from "../context/OrgContext";

export default function Parametres() {
  const { refresh } = useOrg();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    api
      .get("/organisation")
      .then(({ data }) => setForm(data.data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setOk("");
    try {
      await api.put("/organisation", form);
      await refresh();
      setOk("Paramètres enregistrés.");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  }

  async function onLogo(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("logo", file);
      const { data } = await api.post("/organisation/logo", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm(data.data);
      await refresh();
      setOk("Logo mis à jour.");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setUploading(false);
    }
  }

  if (loading) return <Loading />;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Administration</div>
          <h1 className="page-title">Paramètres de l'institution</h1>
        </div>
      </div>

      <ErrorBox message={error} />
      {ok && (
        <div className="alert-error" style={{ background: "#e5f3ea", borderColor: "#bfe0cb", color: "var(--faible)" }}>
          {ok}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}>
        <form onSubmit={save} className="card card-pad">
          <div className="form-grid">
            <div className="field">
              <label>Sigle</label>
              <input className="input" value={form.sigle || ""} onChange={set("sigle")} />
            </div>
            <div className="field">
              <label>Nom court</label>
              <input className="input" value={form.nom || ""} onChange={set("nom")} />
            </div>
            <div className="field full">
              <label>Intitulé complet</label>
              <input className="input" value={form.intitule || ""} onChange={set("intitule")} />
            </div>
            <div className="field">
              <label>Ministère de tutelle</label>
              <input className="input" value={form.ministere || ""} onChange={set("ministere")} />
            </div>
            <div className="field">
              <label>Pays</label>
              <input className="input" value={form.pays || ""} onChange={set("pays")} />
            </div>
            <div className="field full">
              <label>Devise</label>
              <input className="input" value={form.devise || ""} onChange={set("devise")} />
            </div>
            <div className="field full">
              <label>Adresse</label>
              <input className="input" value={form.adresse || ""} onChange={set("adresse")} />
            </div>
            <div className="field">
              <label>Téléphone</label>
              <input className="input" value={form.telephone || ""} onChange={set("telephone")} />
            </div>
            <div className="field">
              <label>Email</label>
              <input className="input" value={form.email || ""} onChange={set("email")} />
            </div>
          </div>
          <button className="btn btn-accent" style={{ marginTop: 20 }} disabled={busy}>
            {busy ? "Enregistrement…" : "Enregistrer"}
          </button>
        </form>

        <div className="card card-pad" style={{ alignSelf: "start", textAlign: "center" }}>
          <div className="eyebrow" style={{ marginBottom: 14 }}>Logo institutionnel</div>
          {form.logo ? (
            <img src={mediaUrl(form.logo)} alt="logo" style={{ width: 120, height: 120, objectFit: "contain", borderRadius: 8, border: "1px solid var(--line)", background: "#fff" }} />
          ) : (
            <div style={{ width: 120, height: 120, margin: "0 auto", border: "2px dashed var(--line-strong)", borderRadius: 8, display: "grid", placeItems: "center", color: "var(--muted-2)", fontSize: 12 }}>
              Aucun logo
            </div>
          )}
          <label className="btn btn-ghost btn-sm no-print" style={{ marginTop: 14, display: "inline-block" }}>
            {uploading ? "Envoi…" : "Choisir un logo"}
            <input type="file" accept="image/*" onChange={onLogo} style={{ display: "none" }} />
          </label>
          <div style={{ fontSize: 11, color: "var(--muted-2)", marginTop: 10 }}>
            Apparaît sur la barre latérale, les cartes de service et les documents.
          </div>
        </div>
      </div>
    </>
  );
}
