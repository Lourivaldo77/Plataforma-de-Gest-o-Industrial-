import { useState } from "react";
import { Bell, Search, ChevronDown } from "lucide-react";
import useAuth from "../../hooks/useAuth.js";

function Navbar() {
  const [showNotifications, setShowNotifications] = useState(false);

  const { user } = useAuth();
  const userName = user?.name || "Utilizador";
  const userRole = user?.roles?.join(", ") || "Sem função";

  return (
    <header className="topbar">
      {/* BARRA DE PESQUISA RÁPIDA */}
      <div className="topbar-left">
        <div className="topbar-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Pesquisar equipamentos, ordens, registos..."
            aria-label="Pesquisa rápida no sistema"
          />
        </div>
      </div>

      {/* ESTADO, NOTIFICAÇÕES E PERFIL */}
      <div className="topbar-right">
        <div className="system-status-badge" title="Estado dos serviços do sistema">
          <span className="status-dot" />
          <span>Sistema Operacional</span>
        </div>

        <button
          type="button"
          className="notification-button"
          aria-label="Ver notificações"
          onClick={() => {
            setShowNotifications(!showNotifications);
            alert("Notificações: 2 intervenções técnicas agendadas para hoje.");
          }}
          title="Notificações"
        >
          <Bell size={18} />
          <span className="notification-badge">2</span>
        </button>

        <div className="top-user" title={`Sessão iniciada como: ${userName}`}>
          <div className="top-avatar">
            {userName.substring(0, 2).toUpperCase()}
          </div>
          <div className="top-user-info">
            <strong>{userName}</strong>
            <small>{userRole}</small>
          </div>
          <ChevronDown size={14} style={{ opacity: 0.5 }} />
        </div>
      </div>
    </header>
  );
}

export default Navbar;
