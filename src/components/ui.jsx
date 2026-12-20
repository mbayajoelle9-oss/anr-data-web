import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/* Route protégée par authentification (et rôles optionnels) */
export function ProtectedRoute({ children, roles }) {
  const { user, hasRole } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !hasRole(...roles)) {
    return (
      <div className="content">
        <div className="alert-error">Accès refusé : privilèges insuffisants.</div>
      </div>
    );
  }
  return children;
}

/* Badge de priorité SOS */
const PRIO_CLASS = {
  CRITIQUE: "b-critique",
  ELEVEE: "b-elevee",
  MOYENNE: "b-moyenne",
  FAIBLE: "b-faible",
};
export function PrioriteBadge({ value }) {
  return <span className={`badge ${PRIO_CLASS[value] || "b-neutral"}`}>{value}</span>;
}

/* Badge d'état agent */
const ETAT_CLASS = {
  actif: "b-faible",
  mission: "b-info",
  conge: "b-moyenne",
  suspendu: "b-critique",
  decede: "b-neutral",
  inactif: "b-neutral",
  malade: "b-elevee",
  indisponible: "b-neutral",
};
export function EtatBadge({ value }) {
  return <span className={`badge ${ETAT_CLASS[value] || "b-neutral"}`}>{value}</span>;
}

export function StatutBadge({ value }) {
  const map = {
    EN_ATTENTE: "b-moyenne",
    VALIDEE: "b-faible",
    ANALYSE: "b-info",
    EN_COURS: "b-info",
    TERMINEE: "b-neutral",
  };
  return <span className={`badge ${map[value] || "b-neutral"}`}>{value}</span>;
}

export function Loading({ label = "Chargement…" }) {
  return (
    <div className="loading">
      <div className="spinner" />
      {label}
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="empty">
      <div className="big">{title}</div>
      <div>{children}</div>
    </div>
  );
}

export function ErrorBox({ message }) {
  if (!message) return null;
  return <div className="alert-error">{message}</div>;
}
