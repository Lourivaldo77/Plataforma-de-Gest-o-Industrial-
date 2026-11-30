/**
 * ====================================================================
 * ARQUIVO: src/pages/Definicoes/Definicoes.jsx
 * FUNÇÃO: Módulo de Definições e Parâmetros do Sistema
 * ====================================================================
 */

import UnderConstruction from "../../shared/components/UnderConstruction";

function Definicoes() {
  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ADMINISTRAÇÃO DO SISTEMA</span>
          <h1>Definições</h1>
          <p>
            Configuração de parâmetros operacionais, políticas de acesso e
            preferências da plataforma.
          </p>
        </div>
      </div>

      <UnderConstruction
        titulo="Estamos a preparar esta área"
        mensagem="O módulo de Definições está em desenvolvimento. Em breve, poderás configurar limites de produção, regras operacionais de segurança, parâmetros globais e integrações da plataforma."
        badge="EM DESENVOLVIMENTO"
      />
    </section>
  );
}

export default Definicoes;
