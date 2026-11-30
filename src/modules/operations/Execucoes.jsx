/**
 * ====================================================================
 * ARQUIVO: src/pages/Execucoes/Execucoes.jsx
 * FUNÇÃO: Módulo de Monitorização de Execuções e Tarefas Operacionais
 * ====================================================================
 */

import UnderConstruction from "../../shared/components/UnderConstruction";

function Execucoes() {
  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <span className="eyebrow">OPERAÇÕES &amp; TURNOS</span>
          <h1>Execuções</h1>
          <p>Monitorização e gestão das tarefas e rotinas em execução.</p>
        </div>
      </div>

      <UnderConstruction
        titulo="Estamos a preparar esta área"
        mensagem="O módulo de Execuções está em desenvolvimento. Em breve, poderás acompanhar tarefas em tempo real nos turnos de produção, intervenções prioritárias e o histórico de ordens concluídas."
        badge="EM DESENVOLVIMENTO"
      />
    </section>
  );
}

export default Execucoes;
