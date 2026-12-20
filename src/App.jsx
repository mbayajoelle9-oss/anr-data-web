import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { OrgProvider } from "./context/OrgContext";
import { ProtectedRoute } from "./components/ui";
import Layout from "./components/Layout";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Verification from "./pages/Verification";
import Users from "./pages/Users";
import Parametres from "./pages/Parametres";

import AgentList from "./pages/agents/AgentList";
import AgentForm from "./pages/agents/AgentForm";
import AgentDetail from "./pages/agents/AgentDetail";
import MissionList from "./pages/missions/MissionList";
import MissionForm from "./pages/missions/MissionForm";
import MissionReports from "./pages/missions/MissionReports";
import AffectationList from "./pages/affectations/AffectationList";
import AffectationForm from "./pages/affectations/AffectationForm";
import AffectationReports from "./pages/affectations/AffectationReports";
import CongeList from "./pages/conges/CongeList";
import PresenceList from "./pages/presence/PresenceList";
import DossierList from "./pages/dossiers/DossierList";
import DossierDetail from "./pages/dossiers/DossierDetail";
import SantePage from "./pages/sante/SantePage";
import CarteService from "./pages/cartes/CarteService";
import BiensList from "./pages/patrimoine/BiensList";
import CharroiList from "./pages/patrimoine/CharroiList";
import CarburantPage from "./pages/patrimoine/CarburantPage";
import AlertList from "./pages/sos/AlertList";
import AlertDetail from "./pages/sos/AlertDetail";
import SosDashboard from "./pages/sos/SosDashboard";
import Referentiels from "./pages/config/Referentiels";

const admin = ["admin", "secretariat"];

export default function App() {
  return (
    <AuthProvider>
      <OrgProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />

              {/* Personnel */}
              <Route path="agents" element={<AgentList />} />
              <Route path="agents/nouveau" element={<AgentForm />} />
              <Route path="agents/:id" element={<AgentDetail />} />
              <Route path="agents/:id/modifier" element={<AgentForm />} />
              <Route path="affectations" element={<AffectationList />} />
              <Route path="affectations/nouvelle" element={<AffectationForm />} />
              <Route path="affectations/rapports" element={<AffectationReports />} />
              <Route path="affectations/:id/modifier" element={<AffectationForm />} />
              <Route path="missions" element={<MissionList />} />
              <Route path="missions/nouvelle" element={<MissionForm />} />
              <Route path="missions/rapports" element={<MissionReports />} />
              <Route path="missions/:id/modifier" element={<MissionForm />} />
              <Route path="conges" element={<CongeList />} />
              <Route path="presence" element={<PresenceList />} />
              <Route path="dossiers" element={<DossierList />} />
              <Route path="dossiers/:agentId" element={<DossierDetail />} />
              <Route path="sante" element={<SantePage />} />
              <Route path="cartes" element={<CarteService />} />
              <Route path="verification" element={<Verification />} />

              {/* Patrimoine */}
              <Route path="patrimoine/biens" element={<BiensList />} />
              <Route path="patrimoine/charroi" element={<CharroiList />} />
              <Route path="patrimoine/carburant" element={<CarburantPage />} />

              {/* SOS Info */}
              <Route path="sos/alertes" element={<AlertList />} />
              <Route path="sos/alertes/:id" element={<AlertDetail />} />
              <Route
                path="sos/analyse"
                element={
                  <ProtectedRoute roles={["admin", "commandement", "analyste"]}>
                    <SosDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Administration */}
              <Route path="configuration" element={<ProtectedRoute roles={admin}><Referentiels /></ProtectedRoute>} />
              <Route path="parametres" element={<ProtectedRoute roles={admin}><Parametres /></ProtectedRoute>} />
              <Route path="utilisateurs" element={<ProtectedRoute roles={admin}><Users /></ProtectedRoute>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </OrgProvider>
    </AuthProvider>
  );
}
