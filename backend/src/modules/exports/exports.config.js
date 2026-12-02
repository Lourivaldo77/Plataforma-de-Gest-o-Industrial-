export const FORMATS = ["PDF", "XLSX", "CSV", "JSON"];
export const MAX_RECORDS = 5000;
export const RETENTION_DAYS = 7;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const EXPORT_MODULES = {
  USERS: {
    label: "Utilizadores", permission: "USERS",
    fields: {
      name: { label: "Nome" }, email: { label: "Email" }, role: { label: "Função" },
      is_active: { label: "Estado" },
    },
    filters: ["search", "status"],
  },
  AUDIT: {
    label: "Auditoria", permission: "AUDIT",
    fields: {
      action: { label: "Ação" }, module: { label: "Módulo" }, user_id: { label: "ID do utilizador" },
      ip_address: { label: "Endereço IP" }, user_agent: { label: "Agente do utilizador" }, created_at: { label: "Data e hora" },
    },
    filters: ["search", "action", "date_from", "date_to"],
  },
};
