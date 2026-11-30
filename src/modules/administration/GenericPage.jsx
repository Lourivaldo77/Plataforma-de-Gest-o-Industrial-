import { useState } from "react";
import ProtectedComponent from "../../shared/components/ProtectedComponent.jsx";
import {
  Search,
  Plus,
  ArrowRight,
} from "lucide-react";

const moduleContent = {
  Equipamentos: {
    stats: [
      { label: "Ativos Monitorizados", value: "248", hint: "Turbinas, bombas e vasos" },
      { label: "Disponibilidade Global", value: "98.4%", hint: "Últimas 24 horas" },
      { label: "Manutenções Agendadas", value: "18", hint: "Planeadas esta semana" },
    ],
    rows: [
      { id: "TURB-101", description: "Turbina a gás principal", date: "04/11/2026", status: "Operacional", tone: "success" },
      { id: "PMP-204", description: "Bomba de injeção de alta pressão", date: "03/11/2026", status: "Em Revisão", tone: "warning" },
      { id: "SEP-012", description: "Separador trifásico óleo/gás/água", date: "02/11/2026", status: "Operacional", tone: "success" },
      { id: "VLV-009", description: "Válvula de fecho de emergência", date: "01/11/2026", status: "Standby", tone: "neutral" },
      { id: "COMP-302", description: "Compressor centrífugo de gás", date: "31/10/2026", status: "Operacional", tone: "success" },
    ],
  },
  "Manutenção": {
    stats: [
      { label: "Ordens de Serviço Abertas", value: "18", hint: "Preventivas e corretivas" },
      { label: "Tempo Médio de Resolução", value: "3.4h", hint: "Tempo médio por ação" },
      { label: "Conformidade do Plano", value: "96.2%", hint: "Intervenções no prazo" },
    ],
    rows: [
      { id: "OS-402", description: "Substituição de selos mecânicos na bomba B-12", date: "04/11/2026", status: "Programada", tone: "warning" },
      { id: "OS-398", description: "Calibração de sensores de pressão", date: "04/11/2026", status: "Concluída", tone: "success" },
      { id: "OS-385", description: "Ensaio não destrutivo por ultrassom na linha", date: "03/11/2026", status: "Concluída", tone: "success" },
      { id: "OS-370", description: "Revisão e limpeza de permutadores de calor", date: "02/11/2026", status: "Pendente", tone: "neutral" },
    ],
  },
  Incidentes: {
    stats: [
      { label: "Incidentes Ativos", value: "07", hint: "Classificados por prioridade" },
      { label: "Tempo Médio de Resposta", value: "14m", hint: "Meta < 20 minutos" },
      { label: "Taxa de Resolução", value: "94.8%", hint: "Últimos 30 dias" },
    ],
    rows: [
      { id: "INC-230", description: "Oscilação de pressão no coletor principal", date: "04/11/2026", status: "Em Análise", tone: "warning" },
      { id: "INC-187", description: "Perda temporária de sinal no sensor de fluxo", date: "04/11/2026", status: "Resolvido", tone: "success" },
      { id: "INC-142", description: "Alerta de temperatura no redutor do compressor", date: "03/11/2026", status: "Resolvido", tone: "success" },
      { id: "INC-099", description: "Falha de comunicação no gateway local", date: "02/11/2026", status: "Resolvido", tone: "success" },
    ],
  },
  Execuções: {
    stats: [
      { label: "Rotinas Executadas Hoje", value: "144", hint: "Processos e rondas" },
      { label: "Conclusão com Sucesso", value: "98.5%", hint: "Sem não-conformidades" },
      { label: "Ações Pendentes", value: "04", hint: "Turno atual" },
    ],
    rows: [
      { id: "EX-101", description: "Procedimento de arranque de unidade", date: "04/11/2026", status: "Concluído", tone: "success" },
      { id: "EX-089", description: "Verificação de níveis de fluídos e lubrificação", date: "04/11/2026", status: "Em Curso", tone: "warning" },
      { id: "EX-065", description: "Inspeção diária dos manómetros de pressão", date: "03/11/2026", status: "Concluído", tone: "success" },
      { id: "EX-042", description: "Teste de resposta do alarme sonoro de emergência", date: "02/11/2026", status: "Concluído", tone: "success" },
    ],
  },
  Relatórios: {
    stats: [
      { label: "Relatórios Emitidos", value: "128", hint: "Últimos 30 dias" },
      { label: "Modelos Ativos", value: "24", hint: "Modelos homologados" },
      { label: "Emissões Automáticas", value: "98%", hint: "Processamento diário" },
    ],
    rows: [
      { id: "REP-300", description: "Resumo diário de operações e produção", date: "04/11/2026", status: "Publicado", tone: "success" },
      { id: "REP-245", description: "Relatório de disponibilidade e OEE", date: "03/11/2026", status: "Em Revisão", tone: "warning" },
      { id: "REP-180", description: "Auditoria mensal de segurança física e lógica", date: "02/11/2026", status: "Concluído", tone: "success" },
      { id: "REP-110", description: "Consumo de utilidades e eficiência energética", date: "01/11/2026", status: "Concluído", tone: "success" },
    ],
  },
  Utilizadores: {
    stats: [
      { label: "Utilizadores Ativos", value: "138", hint: "Contas registadas" },
      { label: "Perfis de Acesso", value: "05", hint: "Níveis de permissão" },
      { label: "Sessões Ativas", value: "24", hint: "Utilizadores online" },
    ],
    rows: [
      { id: "USR-014", description: "Operador de Painel - Turno A", date: "04/11/2026", status: "Ativo", tone: "success" },
      { id: "USR-039", description: "Engenheiro de Manutenção Mecânica", date: "04/11/2026", status: "Ativo", tone: "success" },
      { id: "USR-065", description: "Supervisor de Turno e Operações", date: "03/11/2026", status: "Ativo", tone: "success" },
      { id: "USR-092", description: "Técnico de Instrumentação e Controlo", date: "02/11/2026", status: "Pendente", tone: "warning" },
    ],
  },
  Auditoria: {
    stats: [
      { label: "Eventos Registados", value: "2.840", hint: "Últimas 24 horas" },
      { label: "Ações Críticas", value: "12", hint: "Requerem verificação" },
      { label: "Integridade dos Registos", value: "100%", hint: "Rastreabilidade completa" },
    ],
    rows: [
      { id: "AUD-014", description: "Alteração de parâmetro de limite de alarme", date: "04/11/2026", status: "Auditado", tone: "success" },
      { id: "AUD-091", description: "Acesso de utilizador fora do turno habitual", date: "04/11/2026", status: "Em Revisão", tone: "warning" },
      { id: "AUD-133", description: "Atualização de permissões de utilizador", date: "03/11/2026", status: "Auditado", tone: "success" },
      { id: "AUD-188", description: "Exportação de relatório técnico de paragem", date: "02/11/2026", status: "Auditado", tone: "success" },
    ],
  },
  Definições: {
    stats: [
      { label: "Parâmetros Configurados", value: "86", hint: "Variáveis do sistema" },
      { label: "Políticas Ativas", value: "14", hint: "Regras de negócio" },
      { label: "Ajustes Pendentes", value: "02", hint: "Aguardam validação" },
    ],
    rows: [
      { id: "CFG-003", description: "Limiares de alerta de vibração e temperatura", date: "04/11/2026", status: "Ativo", tone: "success" },
      { id: "CFG-024", description: "Frequência de sincronização de dados", date: "04/11/2026", status: "Ativo", tone: "success" },
      { id: "CFG-041", description: "Políticas de expiração e complexidade de senhas", date: "03/11/2026", status: "Ativo", tone: "success" },
      { id: "CFG-068", description: "Configuração de notificações por email e SMS", date: "02/11/2026", status: "Pendente", tone: "warning" },
    ],
  },
};

const defaultContent = {
  stats: [
    { label: "Total de Registos", value: "128", hint: "Base de dados" },
    { label: "Registos Ativos", value: "96", hint: "Em operação" },
    { label: "Pendentes", value: "12", hint: "Requerem ação" },
  ],
  rows: [
    { id: "REG-001", description: "Registo operacional 01", date: "04/11/2026", status: "Ativo", tone: "success" },
    { id: "REG-002", description: "Registo operacional 02", date: "03/11/2026", status: "Pendente", tone: "warning" },
    { id: "REG-003", description: "Registo operacional 03", date: "02/11/2026", status: "Concluído", tone: "success" },
  ],
};

const moduleCodes = {
  Equipamentos: "EQUIPMENTS", "Manutenção": "MAINTENANCE", Incidentes: "SOC",
  Execuções: "EXECUTIONS", Relatórios: "REPORTS", Auditoria: "AUDIT",
};

function GenericPage({ title, subtitle }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTone, setFilterTone] = useState("all");

  const currentContent = moduleContent[title] || defaultContent;

  const filteredRows = currentContent.rows.filter((row) => {
    const matchesSearch =
      row.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.status.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTone = filterTone === "all" || row.tone === filterTone;

    return matchesSearch && matchesTone;
  });

  return (
    <div className="page-content">
      {/* CABEÇALHO */}
      <div className="page-heading">
        <div>
          <span className="eyebrow">MÓDULO OPERACIONAL</span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>

        <ProtectedComponent module={moduleCodes[title] || "DASHBOARD"} action="CREATE">
        <button
          type="button"
          className="primary-button"
          onClick={() => alert(`A criar novo registo no módulo ${title}...`)}
        >
          <Plus size={16} />
          <span>Novo Registo</span>
        </button>
        </ProtectedComponent>
      </div>

      {/* CARDS DE ESTATÍSTICA */}
      <div className="generic-stats">
        {currentContent.stats.map((stat) => (
          <article key={stat.label} className="metric-card">
            <span>{stat.label}</span>
            <strong className="metric-value">{stat.value}</strong>
            <small>{stat.hint}</small>
          </article>
        ))}
      </div>

      {/* FILTROS E PESQUISA */}
      <div className="filter-bar">
        <div className="filter-search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder={`Pesquisar em ${title}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-chips">
          <button
            type="button"
            className={`chip-btn ${filterTone === "all" ? "active" : ""}`}
            onClick={() => setFilterTone("all")}
          >
            Todos ({currentContent.rows.length})
          </button>
          <button
            type="button"
            className={`chip-btn ${filterTone === "success" ? "active" : ""}`}
            onClick={() => setFilterTone("success")}
          >
            Operacionais / Concluídos
          </button>
          <button
            type="button"
            className={`chip-btn ${filterTone === "warning" ? "active" : ""}`}
            onClick={() => setFilterTone("warning")}
          >
            Em Revisão / Atenção
          </button>
        </div>
      </div>

      {/* TABELA DE DADOS */}
      <section className="panel table-panel">
        <div className="panel-heading">
          <div>
            <h3>Lista de Registos</h3>
            <p>Registos cadastrados e estado operacional</p>
          </div>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
            A exibir {filteredRows.length} de {currentContent.rows.length} registos
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>IDENTIFICADOR</th>
                <th>DESCRIÇÃO</th>
                <th>DATA</th>
                <th>ESTADO</th>
                <th>AÇÕES</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <span className="tag-code">{row.id}</span>
                  </td>
                  <td>
                    <strong>{row.description}</strong>
                  </td>
                  <td>{row.date}</td>
                  <td>
                    <span className={`badge ${row.tone}`}>{row.status}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => alert(`Acedendo aos detalhes de ${row.id}...`)}
                    >
                      Detalhes <ArrowRight size={13} style={{ display: "inline", verticalAlign: "middle" }} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
                    Nenhum registo encontrado para os termos pesquisados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default GenericPage;
