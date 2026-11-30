/**
 * ====================================================================
 * ARQUIVO: src/pages/Auditoria/Auditoria.jsx
 * FUNÇÃO: Módulo de Auditoria e Logs de Conformidade
 * ====================================================================
 * 
 * Atende ao requisito RF10 e regra de negócio RN10:
 * Registar as principais ações dos utilizadores e das automações para rastreabilidade
 * e integridade operacional.
 * 
 * 💡 DICA PARA INICIANTES:
 * Os dados apresentados nesta página estão configurados em `src/pages/GenericPage.jsx`
 * sob a chave `Auditoria`.
 */

import GenericPage from "../GenericPage";

function Auditoria() {
  return (
    <GenericPage
      title="Auditoria"
      subtitle="Registo e revisão das operações, acessos e alterações críticas do sistema."
    />
  );
}

export default Auditoria;
