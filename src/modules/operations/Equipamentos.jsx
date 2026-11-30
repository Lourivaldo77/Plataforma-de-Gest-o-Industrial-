/**
 * ====================================================================
 * ARQUIVO: src/pages/Equipamentos/Equipamentos.jsx
 * FUNÇÃO: Módulo de Gestão de Equipamentos Industriais
 * ====================================================================
 * 
 * Esta página utiliza o template `<GenericPage />` para renderizar:
 * - Indicadores de equipamentos (ativos em operação, disponibilidade, etc.).
 * - Tabela de compressores, bombas e linhas de produção.
 * 
 * 💡 DICA PARA INICIANTES:
 * Se você quiser personalizar esta página completamente no futuro:
 * 1. Você pode remover `<GenericPage />` e criar seu próprio layout com formulários,
 *    filtros avançados, gráficos ou upload de manuais técnicos.
 * 2. Para apenas mudar os dados exibidos, veja o objeto `moduleContent.Equipamentos`
 *    no arquivo `src/pages/GenericPage.jsx`.
 */

import GenericPage from "../administration/GenericPage";

function Equipamentos() {
  return (
    <GenericPage
      title="Equipamentos"
      subtitle="Inventário, estado operacional e histórico de manutenção dos ativos industriais."
    />
  );
}

export default Equipamentos;
