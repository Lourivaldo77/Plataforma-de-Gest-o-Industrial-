/**
 * ====================================================================
 * ARQUIVO: src/pages/Relatorios/Relatorios.jsx
 * FUNÇÃO: Módulo de Relatórios e Exportação de Indicadores
 * ====================================================================
 * 
 * Permite emitir relatórios de produção, disponibilidade de equipamentos,
 * incidentes de segurança e conformidade ambiental.
 * 
 * 💡 DICA PARA INICIANTES:
 * Os dados apresentados nesta página estão configurados em `src/pages/GenericPage.jsx`
 * sob a chave `Relatórios`.
 */

import GenericPage from "../GenericPage";

function Relatorios() {
  return (
    <GenericPage
      title="Relatórios"
      subtitle="Indicadores, consolidação e exportação de dados operacionais."
    />
  );
}

export default Relatorios;
