import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ProtectedComponent from "../../shared/components/ProtectedComponent.jsx";
import {
  ArrowLeft,
  Save,
  Play,
  CheckCircle2,
  Clock,
  Settings,
} from "lucide-react";

const initialWorkflowSteps = [
  { name: "Sinal de Alarme / Telemetria Crítica", type: "input", desc: "Pressão no coletor excede o limite programado" },
  { name: "Validação Cruzada de Sensores", type: "process", desc: "Verificação de redundância nos sensores PT-101 e PT-102" },
  { name: "Verificação de Parâmetros Operacionais", type: "process", desc: "Análise da integridade da linha de transmissão" },
  { name: "Acionamento de Válvula de Fecho Rápido", type: "action", desc: "Comando de fecho de segurança (Fail-Safe)" },
  { name: "Notificação à Equipa de Supervisão", type: "output", desc: "Emissão de alerta sonoro e notificação por email" },
];

function EditorWorkflow() {
  const navigate = useNavigate();
  const [steps, setSteps] = useState(initialWorkflowSteps);

  function handleAddStep(type, label) {
    const newStep = {
      name: label,
      type: type,
      desc: "Nova etapa adicionada ao procedimento",
    };
    setSteps([...steps, newStep]);
  }

  function handleSave() {
    alert("Procedimento operacional guardado com sucesso!");
  }

  return (
    <div className="page-content">
      {/* CABEÇALHO */}
      <div className="page-heading">
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            type="button"
            className="secondary-button"
            onClick={() => navigate("/workflows")}
            style={{ padding: "8px 12px" }}
            title="Voltar aos workflows"
          >
            <ArrowLeft size={16} />
            <span>Voltar</span>
          </button>
          <div>
            <span className="eyebrow">CONFIGURAÇÃO DE PROCEDIMENTOS</span>
            <h1>Editor de Workflow</h1>
            <p>Construção e edição da sequência lógica de intervenção e automação.</p>
          </div>
        </div>

        <ProtectedComponent module="VISUAL_EDITOR" action="UPDATE">
        <button type="button" className="primary-button" onClick={handleSave}>
          <Save size={16} />
          <span>Guardar Workflow</span>
        </button>
        </ProtectedComponent>
      </div>

      {/* PAINEL DO EDITOR */}
      <div className="workflow-editor-shell">
        {/* BARRA LATERAL DE COMPONENTES */}
        <ProtectedComponent module="VISUAL_EDITOR" action="UPDATE">
        <div className="workflow-sidebar">
          <h3>Blocos Disponíveis</h3>
          <p>Clique para adicionar uma nova etapa ao fluxo operacional.</p>

          <div style={{ display: "grid", gap: "8px", marginTop: "14px" }}>
            <button
              type="button"
              className="tool-item"
              onClick={() => handleAddStep("input", "Gatilho de Entrada / Leitura")}
            >
              <Clock size={16} color="var(--primary-blue)" />
              <div>
                <strong>Gatilho / Evento</strong>
                <small>Alarme ou leitura de sensor</small>
              </div>
            </button>

            <button
              type="button"
              className="tool-item"
              onClick={() => handleAddStep("process", "Validação ou Processamento Lógico")}
            >
              <Settings size={16} color="var(--primary-blue)" />
              <div>
                <strong>Condição / Teste</strong>
                <small>Validação de critérios lógicos</small>
              </div>
            </button>

            <button
              type="button"
              className="tool-item"
              onClick={() => handleAddStep("action", "Ação de Comando Operacional")}
            >
              <Play size={16} color="var(--primary-blue)" />
              <div>
                <strong>Ação de Controlo</strong>
                <small>Atuação em atuador ou bomba</small>
              </div>
            </button>

            <button
              type="button"
              className="tool-item"
              onClick={() => handleAddStep("output", "Notificação ou Relatório")}
            >
              <CheckCircle2 size={16} color="var(--primary-blue)" />
              <div>
                <strong>Notificação / Saída</strong>
                <small>Despacho e alerta a operadores</small>
              </div>
            </button>
          </div>
        </div>
        </ProtectedComponent>

        {/* ÁREA CENTRAL DE FLUXO */}
        <div className="workflow-canvas">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3 style={{ margin: 0, fontSize: "1rem", color: "var(--text-main)" }}>
              Sequência Operacional: Procedimento de Paragem e Isolamento
            </h3>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              {steps.length} etapas no fluxo
            </span>
          </div>

          <div className="node-row">
            {steps.map((step, idx) => (
              <div key={idx} className="step-card">
                <div className="step-card-header">
                  <span className="step-number">{idx + 1}</span>
                  <span className={`step-type-badge ${step.type}`}>{step.type.toUpperCase()}</span>
                </div>
                <strong>{step.name}</strong>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EditorWorkflow;
