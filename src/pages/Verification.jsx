import { useState } from "react";
import api from "../api/client";

export default function Verification() {
  const [matricule, setMatricule] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  async function check(e) {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const { data } = await api.get(`/personnel/verifier/${encodeURIComponent(matricule.trim())}`);
      setResult({ ok: true, valide: data.valide, agent: data.data });
    } catch (err) {
      setResult({ ok: false, message: err.response?.data?.message || "Agent introuvable" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Contrôle</div>
          <h1 className="page-title">Vérification de carte</h1>
        </div>
      </div>

      <div style={{ maxWidth: 520 }}>
        <form onSubmit={check} className="card card-pad">
          <div className="field">
            <label>Matricule inscrit sur la carte</label>
            <input
              className="input mono"
              value={matricule}
              onChange={(e) => setMatricule(e.target.value)}
              placeholder="Ex. CND-00042"
              required
            />
            <span className="hint">Le QR de la carte pointe vers cette vérification.</span>
          </div>
          <button className="btn btn-accent" style={{ marginTop: 14 }} disabled={busy}>
            {busy ? "Vérification…" : "Vérifier"}
          </button>
        </form>

        {result && (
          <div
            className="card card-pad"
            style={{
              marginTop: 16,
              borderLeft: `4px solid ${
                result.ok && result.valide ? "var(--faible)" : "var(--critique)"
              }`,
            }}
          >
            {result.ok ? (
              <>
                <div
                  className="badge"
                  style={{
                    background: result.valide ? "#e5f3ea" : "#fbeae8",
                    color: result.valide ? "var(--faible)" : "var(--critique)",
                  }}
                >
                  {result.valide ? "CARTE VALIDE" : "CARTE NON VALIDE"}
                </div>
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700 }}>
                    {result.agent.nomComplet}
                  </div>
                  <div className="mono" style={{ color: "var(--muted)", marginTop: 4 }}>
                    {result.agent.matricule} · carte {result.agent.numeroCarte}
                  </div>
                  <div style={{ marginTop: 10, fontSize: 14 }}>
                    {result.agent.grade || "—"} · {result.agent.fonction || "—"}
                    <br />
                    {result.agent.service || "—"} · état : <b>{result.agent.etat}</b>
                  </div>
                </div>
              </>
            ) : (
              <div className="badge b-critique">{result.message}</div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
