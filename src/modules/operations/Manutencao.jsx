/**
 * ====================================================================
 * ARQUIVO: src/pages/Manutencao/Manutencao.jsx
 * FUNÇÃO: Módulo de Manutenção Industrial (Preventiva e Corretiva)
 * ====================================================================
 * 
 * Este módulo gerencia as ordens de serviço, intervenções técnicas,
 * trocas de peças e calibrações de equipamentos industriais.
 * 
 * 💡 DICA PARA INICIANTES:
 * Os dados apresentados nesta página estão configurados em `src/pages/GenericPage.jsx`
 * sob a chave `Manutenção`.
 */

import GenericPage from "../administration/GenericPage";

function Manutencao() {
  return (
    <GenericPage
      title="Manutenção"
      subtitle="Planeamento, ordens de serviço e controlo de intervenções técnicas."
    />
  );
}

export default Manutencao;
