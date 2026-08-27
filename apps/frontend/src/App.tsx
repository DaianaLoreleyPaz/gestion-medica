import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Layout } from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import UsuariosListado from "./pages/UsuariosListado";
import PacientesListado from "./pages/PacientesListado";
import ObrasSocialesListado from "./pages/ObrasSocialesListado";
import EspecialidadesListado from "./pages/EspecialidadesListado";
import EspecialistasListado from "./pages/EspecialistasListado";
import TurnosPage from "./pages/TurnosPage";
import HistoriaClinicaPage from "./pages/HistoriaClinicaPage";
import MisSecretariosPage from "./pages/MisSecretariosPage";
import MiPerfilPage from "./pages/MiPerfilPage";
import ClinicaSettingsPage from "./pages/ClinicaSettingsPage";
import SecretariosListado from "./pages/SecretariosListado";
import SuperAdminPage from "./pages/SuperAdminPage";
import PantallaTV from "./pages/PantallaTV";
import AgendarTurno from "./pages/AgendarTurno";
import RegistroEspecialista from "./pages/RegistroEspecialista";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/pantalla" element={<PantallaTV />} />
          <Route path="/agendar" element={<AgendarTurno />} />
          <Route path="/agendar/:especialistaId" element={<AgendarTurno />} />
          <Route path="/registro-especialista/:token" element={<RegistroEspecialista />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/usuarios" element={<UsuariosListado />} />
              <Route path="/pacientes" element={<PacientesListado />} />
              <Route path="/obras-sociales" element={<ObrasSocialesListado />} />
              <Route path="/especialidades" element={<EspecialidadesListado />} />
              <Route path="/especialistas" element={<EspecialistasListado />} />
              <Route path="/turnos" element={<TurnosPage />} />
              <Route path="/historia-clinica" element={<HistoriaClinicaPage />} />
              <Route path="/mi-perfil" element={<MiPerfilPage />} />
              <Route path="/mis-secretarios" element={<MisSecretariosPage />} />
              <Route path="/mi-clinica" element={<ClinicaSettingsPage />} />
              <Route path="/secretarios" element={<SecretariosListado />} />
              <Route path="/admin" element={<SuperAdminPage />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
