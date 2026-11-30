import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Layers,
  Wrench,
  Shield,
  AlertTriangle,
  Search,
  GitBranch,
  BarChart3,
  Users,
  FileCheck,
  Settings,
  LogOut,
  Activity,
} from "lucide-react";
import useAuth from "../../hooks/useAuth.js";
import usePermissions from "../../hooks/usePermissions.js";

const navGroups = [
  {
    caption: "PRINCIPAL",
    items: [
      { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, module: "DASHBOARD" },
    ],
  },
  {
    caption: "OPERAÇÕES",
    items: [
      { to: "/equipamentos", label: "Equipamentos", icon: Layers, module: "EQUIPMENTS" },
      { to: "/manutencao", label: "Manutenção", icon: Wrench, module: "MAINTENANCE" },
      { to: "/execucoes", label: "Execuções", icon: Activity, module: "EXECUTIONS" },
      { to: "/workflows", label: "Workflows", icon: GitBranch, module: "WORKFLOWS" },
    ],
  },
  {
    caption: "SEGURANÇA & INTELIGÊNCIA",
    items: [
      { to: "/ciberseguranca", label: "SOC", icon: Shield, module: "SOC" },
      { to: "/incidentes", label: "Incidentes", icon: AlertTriangle, module: "SOC" },
      { to: "/osint", label: "Inteligência OSINT", icon: Search, module: "OSINT" },
    ],
  },
  {
    caption: "ADMINISTRAÇÃO",
    items: [
      { to: "/relatorios", label: "Relatórios", icon: BarChart3, module: "REPORTS" },
      { to: "/utilizadores", label: "Utilizadores", icon: Users, module: "USERS", role: "ADMIN" },
      { to: "/auditoria", label: "Auditoria", icon: FileCheck, module: "AUDIT" },
      { to: "/definicoes", label: "Definições", icon: Settings, module: "SETTINGS" },
    ],
  },
];

function Sidebar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { hasPermission } = usePermissions();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const userName = user?.name || "Utilizador";
  const userRole = user?.roles?.join(", ") || "Sem função";

  return (
    <aside className="sidebar">
      {/* IDENTIFICAÇÃO INSTITUCIONAL */}
      <div className="sidebar-brand">
        <div className="brand-details">
          <div className="brand-title">GESTÃO INDUSTRIAL</div>
          <span className="brand-subtitle">PLATAFORMA OPERACIONAL</span>
        </div>
      </div>

      {/* NAVEGAÇÃO PRINCIPAL */}
      <nav className="side-nav" aria-label="Navegação Principal">
        {navGroups.map((group) => (
          <div key={group.caption} className="nav-group">
            <div className="menu-caption">{group.caption}</div>
            {group.items.filter(({ module, role }) => hasPermission(module, "VIEW") && (!role || user?.roles?.includes(role))).map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
              >
                <span className="nav-icon">
                  <Icon size={18} />
                </span>
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* RODAPÉ: PERFIL E TERMINAR SESSÃO */}
      <div className="sidebar-bottom">
        <div className="user-mini">
          <div className="user-avatar">
            {userName.substring(0, 2).toUpperCase()}
          </div>
          <div className="user-info">
            <strong>{userName}</strong>
            <small>{userRole}</small>
          </div>
        </div>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
          title="Terminar sessão"
        >
          <LogOut size={16} />
          <span>Terminar Sessão</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
