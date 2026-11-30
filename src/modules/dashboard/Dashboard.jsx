import { useState } from "react";
import {
  Layers,
  Wrench,
  AlertTriangle,
  GitBranch,
  Download,
  Calendar,
  ArrowRight,
} from "lucide-react";
import ProtectedComponent from "../../shared/components/ProtectedComponent.jsx";

function Dashboard() {
  const [period] = useState("Últimos 30 dias");

  const metrics = [
    {
      label: "Ativos em Operação",
      value: "248",
      note: "196 ativos · 34 em revisão · 18 standby",
      trend: "+3.2%",
      trendType: "positive",
      icon: Layers,
    },
    {
      label: "Ordens de Manutenção",
      value: "18",
      note: "5 preventivas programadas para hoje",
      trend: "-12%",
      trendType: "positive",
      icon: Wrench,
    },
    {
      label: "Incidentes Abertos",
      value: "07",
      note: "2 ocorrências em análise técnica",
      trend: "4 resolvidos",
      trendType: "neutral",
      icon: AlertTriangle,
    },
    {
      label: "Workflows Ativos",
      value: "32",
      note: "Taxa de conclusão de 99.4%",
      trend: "+5 este mês",
      trendType: "positive",
      icon: GitBranch,
    },
  ];

  const productionData = [
    { label: "Jan", value: 65, volume: "1.080k" },
    { label: "Fev", value: 72, volume: "1.110k" },
    { label: "Mar", value: 68, volume: "1.095k" },
    { label: "Abr", value: 84, volume: "1.135k" },
    { label: "Mai", value: 78, volume: "1.120k" },
    { label: "Jun", value: 92, volume: "1.140k" },
  ];

  const operationalStatus = [
    { name: "Linha de Produção Principal", value: "99.2%", status: "Operacional", tone: "success" },
    { name: "Sistemas de Bombeamento", value: "96.4%", status: "Operacional", tone: "success" },
    { name: "Compressores de Gás", value: "88.0%", status: "Em Revisão", tone: "warning" },
    { name: "Rede de Telemetria e Sensores", value: "99.8%", status: "Operacional", tone: "success" },
  ];

  const recentActivities = [
    {
      id: "ACT-104",
      description: "Inspeção preventiva de vibração em bomba centrífuga",
      operator: "Pedro Simões (Manutenção)",
      time: "Hoje, 10:30",
      status: "Concluído",
      badge: "success",
    },
    {
      id: "ACT-098",
      description: "Calibração de sensores de pressão na linha 2",
      operator: "Marta Fernandes (Instrumentação)",
      time: "Hoje, 09:15",
      status: "Em Curso",
      badge: "warning",
    },
    {
      id: "ACT-087",
      description: "Execução de rotina de purga e teste de estanqueidade",
      operator: "Automação Industrial",
      time: "Hoje, 08:00",
      status: "Concluído",
      badge: "success",
    },
    {
      id: "ACT-074",
      description: "Verificação de fecho de emergência de válvula",
      operator: "Equipa de Operações",
      time: "Ontem, 16:45",
      status: "Concluído",
      badge: "success",
    },
  ];

  return (
    <div className="page-content">
      {/* CABEÇALHO */}
      <div className="page-heading">
        <div>
          <span className="eyebrow">VISÃO GERAL</span>
          <h1>Dashboard Operacional</h1>
          <p>
            Monitorização centralizada de equipamentos, manutenção e indicadores operacionais.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            type="button"
            className="secondary-button"
            onClick={() => alert(`Filtro selecionado: ${period}`)}
          >
            <Calendar size={15} />
            <span>{period}</span>
          </button>

          <ProtectedComponent module="REPORTS" action="CREATE">
          <button
            type="button"
            className="primary-button"
            onClick={() => alert("A gerar relatório executivo consolidado...")}
          >
            <Download size={15} />
            <span>Exportar Dados</span>
          </button>
          </ProtectedComponent>
        </div>
      </div>

      {/* CARDS DE MÉTRICAS */}
      <section className="metric-grid">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article className="metric-card" key={metric.label}>
              <div className="metric-top">
                <span>{metric.label}</span>
                <div className="metric-icon-box">
                  <Icon size={18} />
                </div>
              </div>
              <strong className="metric-value">{metric.value}</strong>
              <div className="metric-card-bottom">
                <small>{metric.note}</small>
                <span className={`metric-trend ${metric.trendType}`}>
                  {metric.trend}
                </span>
              </div>
            </article>
          );
        })}
      </section>

      {/* SEÇÃO PRINCIPAL DE GRÁFICOS E ESTADO */}
      <section className="dashboard-grid">
        {/* Desempenho Mensal */}
        <article className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Desempenho da Produção Mensal</h3>
              <p>Evolução dos volumes de extração e processamento (k BPD)</p>
            </div>
            <span className="panel-badge">Meta: 1.150k BPD</span>
          </div>

          <div className="trend-chart" aria-label="Gráfico de produção">
            {productionData.map((item) => (
              <div key={item.label} className="bar-group">
                <span
                  className="chart-bar"
                  style={{ height: `${item.value}%` }}
                  title={`${item.label}: ${item.volume} (${item.value}%)`}
                />
                <small>{item.label}</small>
              </div>
            ))}
          </div>
        </article>

        {/* Estado Operacional dos Subsistemas */}
        <article className="panel">
          <div className="panel-heading">
            <div>
              <h3>Estado dos Subsistemas</h3>
              <p>Disponibilidade operacional e monitorização em tempo real</p>
            </div>
          </div>

          <div className="system-health-list">
            {operationalStatus.map((item) => (
              <div key={item.name} className="health-item">
                <div>
                  <strong>{item.name}</strong>
                  <small>Disponibilidade: {item.value}</small>
                </div>
                <span className={`badge ${item.tone}`}>{item.status}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* REGISTOS DE ATIVIDADES RECENTES */}
      <section className="panel table-panel">
        <div className="panel-heading">
          <div>
            <h3>Atividades &amp; Intervenções Recentes</h3>
            <p>Histórico recente de intervenções técnicas e procedimentos operacionais</p>
          </div>
          <ProtectedComponent module="AUDIT" action="VIEW">
          <button
            type="button"
            className="text-button"
            onClick={() => alert("Consulte o módulo de Auditoria para o histórico completo.")}
          >
            Ver todos os registos <ArrowRight size={14} style={{ display: "inline", verticalAlign: "middle" }} />
          </button>
          </ProtectedComponent>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>IDENTIFICADOR</th>
                <th>OPERAÇÃO / DESCRIÇÃO</th>
                <th>RESPONSÁVEL</th>
                <th>DATA E HORA</th>
                <th>ESTADO</th>
              </tr>
            </thead>
            <tbody>
              {recentActivities.map((act) => (
                <tr key={act.id}>
                  <td>
                    <span className="tag-code">{act.id}</span>
                  </td>
                  <td>
                    <strong>{act.description}</strong>
                  </td>
                  <td>{act.operator}</td>
                  <td>{act.time}</td>
                  <td>
                    <span className={`badge ${act.badge}`}>{act.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
