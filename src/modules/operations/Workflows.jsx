import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import UnderConstruction from "../../shared/components/UnderConstruction";
import ProtectedComponent from "../../shared/components/ProtectedComponent.jsx";

function Workflows() {
  const navigate = useNavigate();

  return (
    <section className="page-content">
      {/* CABEÇALHO */}
      <div className="page-heading">
        <div>
          <span className="eyebrow">AUTOMAÇÃO OPERACIONAL</span>
          <h1>Workflows &amp; Procedimentos</h1>
          <p>
            Gestão, execução e monitorização de rotinas operacionais
            automatizadas e manuais.
          </p>
        </div>

        <ProtectedComponent module="WORKFLOWS" action="CREATE">
        <button
          type="button"
          className="primary-button"
          onClick={() => navigate("/workflows/editor")}
        >
          <Plus size={16} />
          <span>Criar Workflow</span>
        </button>
        </ProtectedComponent>
      </div>

      {/* ANIMAÇÃO / ESTADO EM DESENVOLVIMENTO */}
      <UnderConstruction
        titulo="Estamos a preparar esta área"
        mensagem="O módulo de Workflows & Procedimentos está em desenvolvimento. Em breve, poderás acompanhar rotinas operacionais, monitorizar execuções e gerir fluxos automatizados ou manuais numa plataforma centralizada."
        badge="EM DESENVOLVIMENTO"
      />
    </section>
  );
}

export default Workflows;
