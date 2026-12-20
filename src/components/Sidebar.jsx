import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { BRAND } from "../brand";

const Ic = ({ children }) => <span className="nav-ic">{children}</span>;

export default function Sidebar({ open }) {
  const { hasRole } = useAuth();

  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="brand">
        <img className="brand-logo-img" src={BRAND.logo} alt="Logo ANR" />
        <div>
          <div className="brand-title">{BRAND.produit}</div>
          <div className="brand-sub">Agence Nationale<br />de Renseignements</div>
        </div>
      </div>

      <nav className="nav">
        <NavLink to="/" end className="nav-link">
          <Ic>▤</Ic> Tableau de bord
        </NavLink>

        <div className="nav-group-label">Personnel</div>
        <NavLink to="/agents" className="nav-link"><Ic>◉</Ic> Agents</NavLink>
        <NavLink to="/affectations" className="nav-link"><Ic>⇄</Ic> Affectations</NavLink>
        <NavLink to="/missions" className="nav-link"><Ic>◈</Ic> Missions</NavLink>
        <NavLink to="/conges" className="nav-link"><Ic>☷</Ic> Congés</NavLink>
        <NavLink to="/presence" className="nav-link"><Ic>◷</Ic> Présence</NavLink>
        <NavLink to="/dossiers" className="nav-link"><Ic>▦</Ic> Dossiers agents</NavLink>
        <NavLink to="/sante" className="nav-link"><Ic>✚</Ic> Santé médicale</NavLink>
        <NavLink to="/cartes" className="nav-link"><Ic>▭</Ic> Cartes de service</NavLink>
        <NavLink to="/verification" className="nav-link"><Ic>◪</Ic> Vérification carte</NavLink>

        <div className="nav-group-label">Patrimoine</div>
        <NavLink to="/patrimoine/biens" className="nav-link"><Ic>⌂</Ic> Biens immobiliers</NavLink>
        <NavLink to="/patrimoine/charroi" className="nav-link"><Ic>⛍</Ic> Charroi automobile</NavLink>
        <NavLink to="/patrimoine/carburant" className="nav-link"><Ic>⛽</Ic> Carburant</NavLink>

        <div className="nav-group-label">SOS Info</div>
        <NavLink to="/sos/alertes" className="nav-link"><Ic>◬</Ic> Alertes terrain</NavLink>
        {hasRole("admin", "commandement", "analyste") && (
          <NavLink to="/sos/analyse" className="nav-link"><Ic>◎</Ic> Dashboard IA</NavLink>
        )}

        {hasRole("admin", "secretariat") && (
          <>
            <div className="nav-group-label">Administration</div>
            <NavLink to="/configuration" className="nav-link"><Ic>⚙</Ic> Configuration</NavLink>
            <NavLink to="/parametres" className="nav-link"><Ic>◍</Ic> Paramètres</NavLink>
            <NavLink to="/utilisateurs" className="nav-link"><Ic>◍</Ic> Utilisateurs</NavLink>
          </>
        )}
      </nav>
      <div className="sidebar-foot">RDC · Accès <b>réservé</b> et journalisé</div>
    </aside>
  );
}
