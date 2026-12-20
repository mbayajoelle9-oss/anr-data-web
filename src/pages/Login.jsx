import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiError } from "../api/client";
import { ErrorBox } from "../components/ui";
import { BRAND } from "../brand";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const from = location.state?.from?.pathname || "/";

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(username.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-shell">
      <div className="login-brandside">
        <div className="login-grid-lines" />
        <div>
          <img className="login-logo" src={BRAND.logo} alt="Logo ANR" />
          <div className="login-kicker">République Démocratique du Congo</div>
        </div>
        <div>
          <h1 className="login-h1">
            Agence Nationale
            <br />
            de <em>Renseignements</em>.
          </h1>
          <p className="login-lead">
            Plateforme sécurisée de gestion du personnel, des missions, du patrimoine
            et du renseignement de terrain.
          </p>
        </div>
        <div className="login-foot">
          ANR DATA · ACCÈS RÉSERVÉ ET JOURNALISÉ · v1.0
        </div>
      </div>

      <div className="login-formside">
        <div className="login-card">
          <h2>Connexion sécurisée</h2>
          <p className="sub">Identifiez-vous avec vos accès de service.</p>
          <ErrorBox message={error} />
          <form onSubmit={submit}>
            <div className="field" style={{ marginBottom: 14 }}>
              <label>Nom d'utilisateur</label>
              <input
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
                required
              />
            </div>
            <div className="field" style={{ marginBottom: 22 }}>
              <label>Mot de passe</label>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button className="btn btn-accent" style={{ width: "100%", justifyContent: "center", padding: "12px 16px" }} disabled={busy}>
              {busy ? "Connexion…" : "Accéder au poste"}
            </button>
          </form>
          <div className="login-secure">Connexion chiffrée · activité journalisée</div>
        </div>
      </div>
    </div>
  );
}
