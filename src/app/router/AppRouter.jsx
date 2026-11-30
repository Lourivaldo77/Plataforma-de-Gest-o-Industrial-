import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import DashboardLayout from "../layouts/DashboardLayout.jsx";
import ProtectedRoute from "../../shared/components/ProtectedRoute/ProtectedRoute.jsx";

// Módulos
import { Login, Setup, Forbidden } from "../../modules/authentication/index.js";
import { Utilizadores } from "../../modules/users/index.js";
import { Dashboard } from "../../modules/dashboard/index.js";
import {
  Equipamentos,
  Manutencao,
  Execucoes,
  Workflows,
  EditorWorkflow,
} from "../../modules/operations/index.js";
import {
  Ciberseguranca,
  Incidentes,
  OSINT,
} from "../../modules/security/index.js";
import {
  Relatorios,
  Auditoria,
  Definicoes,
} from "../../modules/administration/index.js";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/setup" element={<Setup />} />
        <Route path="/403" element={<Forbidden />} />

        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<ProtectedRoute module="DASHBOARD"><Dashboard /></ProtectedRoute>} />
          <Route path="/equipamentos" element={<ProtectedRoute module="EQUIPMENTS"><Equipamentos /></ProtectedRoute>} />
          <Route path="/manutencao" element={<ProtectedRoute module="MAINTENANCE"><Manutencao /></ProtectedRoute>} />
          <Route path="/ciberseguranca" element={<ProtectedRoute module="SOC"><Ciberseguranca /></ProtectedRoute>} />
          <Route path="/cybersecurity" element={<ProtectedRoute module="SOC"><Ciberseguranca /></ProtectedRoute>} />
          <Route path="/incidentes" element={<ProtectedRoute module="SOC"><Incidentes /></ProtectedRoute>} />
          <Route path="/osint" element={<ProtectedRoute module="OSINT"><OSINT /></ProtectedRoute>} />
          <Route path="/workflows" element={<ProtectedRoute module="WORKFLOWS"><Workflows /></ProtectedRoute>} />
          <Route path="/workflows/editor" element={<ProtectedRoute module="VISUAL_EDITOR" action="VIEW"><EditorWorkflow /></ProtectedRoute>} />
          <Route path="/execucoes" element={<ProtectedRoute module="EXECUTIONS"><Execucoes /></ProtectedRoute>} />
          <Route path="/relatorios" element={<ProtectedRoute module="REPORTS"><Relatorios /></ProtectedRoute>} />
          <Route path="/utilizadores" element={<ProtectedRoute module="USERS" role="ADMIN"><Utilizadores /></ProtectedRoute>} />
          <Route path="/auditoria" element={<ProtectedRoute module="AUDIT"><Auditoria /></ProtectedRoute>} />
          <Route path="/definicoes" element={<ProtectedRoute module="SETTINGS"><Definicoes /></ProtectedRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
