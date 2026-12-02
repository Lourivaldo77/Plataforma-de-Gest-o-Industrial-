import { AppError } from "../../core/errors/app-error.js";
import { EXPORT_MODULES, FORMATS, MAX_RECORDS } from "./exports.config.js";

export function validateRequest(body = {}) {
  if (!Object.hasOwn(EXPORT_MODULES, body.module)) throw new AppError("Este módulo ainda não tem uma fonte de dados disponível.", 400);
  const definition = EXPORT_MODULES[body.module];
  if (!Array.isArray(body.fields) || body.fields.length < 1 || body.fields.length > Object.keys(definition.fields).length || body.fields.some((field) => !Object.hasOwn(definition.fields, field)) || new Set(body.fields).size !== body.fields.length) throw new AppError("Seleção de campos inválida.", 400);
  const filters = body.filters ?? {};
  if (!filters || typeof filters !== "object" || Array.isArray(filters) || Object.keys(filters).some((key) => !definition.filters.includes(key))) throw new AppError("Filtros inválidos.", 400);
  if (filters.status && !["active", "inactive"].includes(filters.status)) throw new AppError("Estado inválido.", 400);
  if (filters.action && (typeof filters.action !== "string" || filters.action.length > 100)) throw new AppError("Ação inválida.", 400);
  for (const key of ["date_from", "date_to"]) {
    if (Object.hasOwn(filters, key) && (typeof filters[key] !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(filters[key]))) throw new AppError("Intervalo de datas inválido.", 400);
  }
  if (filters.search && (typeof filters.search !== "string" || filters.search.length > 100)) throw new AppError("Pesquisa inválida.", 400);
  const format = String(body.format || "").toUpperCase();
  if (!FORMATS.includes(format)) throw new AppError("Formato indisponível. Escolha CSV ou JSON.", 400);
  const name = typeof body.name === "string" ? body.name.trim() : "Exportação de utilizadores";
  if (!name || name.length > 150) throw new AppError("O nome deve ter entre 1 e 150 caracteres.", 400);
  return { module: body.module, fields: body.fields, filters, format, name };
}

export function assertPage(value) {
  const page = Number(value || 1);
  if (!Number.isInteger(page) || page < 1 || page > 100000) throw new AppError("Página inválida.", 400);
  return page;
}

export { MAX_RECORDS };
