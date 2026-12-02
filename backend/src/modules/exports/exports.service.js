import { Op } from "sequelize";
import { mkdir, writeFile, stat, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import * as repo from "./exports.repository.js";
import { EXPORT_MODULES, FORMATS, MAX_FILE_BYTES, MAX_RECORDS, RETENTION_DAYS } from "./exports.config.js";
import { toCsv } from "./exporters/csv.exporter.js";
import { toJson } from "./exporters/json.exporter.js";
import { toExcel } from "./exporters/excel.exporter.js";
import { toPdf } from "./exporters/pdf.exporter.js";
import { validateRequest } from "./exports.validator.js";
import { AppError } from "../../core/errors/app-error.js";
import { hasPermission } from "../roles/permission-policy.js";

const storageDir = path.join(tmpdir(), "industrial-export-center");
let activeExports = 0;
const exportQueue = [];
function assertModulePermission(req, module) {
  const definition = EXPORT_MODULES[module];
  if (!definition || (!req.auth.roles.includes("ADMIN") && !hasPermission(req.auth, definition.permission, "VIEW"))) {
    throw new AppError("Não tem permissão para exportar este módulo.", 403);
  }
}
function audit(req, action, job, module = "USERS") {
  return repo.logAction({ export_id: job?.id || null, user_id: req.auth.id, action, module, ip_address: req.ip?.slice(0, 45), user_agent: req.get("user-agent")?.slice(0, 500) || null });
}
async function selectedRows({ module, fields, filters, limit = MAX_RECORDS }) {
  if (module === "USERS") {
    const users = await repo.findUsers({
      search: filters.search,
      status: filters.status,
      limit,
    });
    return users.map((user) => {
      const all = { name: user.name, email: user.email, role: user.roles.map((role) => role.code).join(", ") || user.role, is_active: user.is_active ? "Ativo" : "Inativo" };
      return Object.fromEntries(fields.map((field) => [field, all[field]]));
    });
  }
  const logs = await repo.findAuditLogs({ ...filters, limit });
  return logs.map((log) => {
    const all = {
      action: log.action,
      module: log.module,
      user_id: log.user_id,
      ip_address: log.ip_address,
      user_agent: log.user_agent,
      created_at: log.created_at?.toISOString?.() || log.created_at,
    };
    return Object.fromEntries(fields.map((field) => [field, all[field]]));
  });
}
export async function getModules() {
  return Object.entries(EXPORT_MODULES).map(([id, value]) => ({ id, label: value.label, fields: Object.entries(value.fields).map(([key, field]) => ({ key, label: field.label })), filters: value.filters, formats: FORMATS }));
}
export async function preview(input, req) {
  const config = validateRequest(input);
  assertModulePermission(req, config.module);
  const settings = await getSettings();
  if (!settings.formats.includes(config.format)) throw new AppError("Este formato não está autorizado pelas definições.", 400);
  const total = config.module === "USERS"
    ? await repo.countUsers(buildUserWhere(config.filters))
    : await repo.countAuditLogs(config.filters);
  const sample = await selectedRows({ ...config, limit: 10 });
  return { total, sample, module: config.module, fields: config.fields };
}

function buildUserWhere(filters) {
  const where = {};
  if (filters.status === "active") where.is_active = true;
  if (filters.status === "inactive") where.is_active = false;
  if (filters.search) where[Op.or] = [{ name: { [Op.like]: `%${filters.search}%` } }, { email: { [Op.like]: `%${filters.search}%` } }];
  return where;
}
export async function createExport(req) {
  const config = validateRequest(req.body);
  assertModulePermission(req, config.module);
  const settings = await getSettings();
  if (!settings.formats.includes(config.format)) throw new AppError("Este formato não está autorizado pelas definições.", 400);
  const active = await repo.countActiveJobs(req.auth.id);
  if (active >= 2) throw new AppError("Existem demasiadas exportações simultâneas. Aguarde a conclusão.", 429);
  const job = await repo.createJob({ user_id: req.auth.id, module: config.module, export_name: config.name, format: config.format, filters: config.filters, selected_fields: config.fields, status: "QUEUED" });
  await audit(req, "EXPORT_CREATED", job);
  exportQueue.push({ id: job.id, userId: req.auth.id });
  runQueue();
  return job;
}
async function processExport(id, userId) {
  const job = await repo.getJob(id);
  if (!job || job.user_id !== userId) return;
  try {
    await job.update({ status: "PROCESSING" });
    const settings = await getSettings();
    const maxRecords = Math.min(settings.maxRecords, 100000);
    const rows = await selectedRows({ module: job.module, fields: job.selected_fields, filters: job.filters, limit: maxRecords + 1 });
    if (rows.length > maxRecords) throw new Error("Limite máximo de registos excedido.");
    const fields = job.selected_fields.map((key) => ({ key, label: EXPORT_MODULES[job.module].fields[key].label }));
    const meta = { name: job.export_name, module: job.module, generatedAt: new Date().toISOString(), records: rows.length };
    const content = job.format === "CSV" ? toCsv(fields, rows) : job.format === "XLSX" ? await toExcel(fields, rows, job.export_name) : job.format === "PDF" ? await toPdf(fields, rows, { name: job.export_name, user: String(userId), generatedAt: meta.generatedAt }) : toJson(meta, rows);
    const buffer = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf8");
    if (buffer.length > settings.maxFileBytes) throw new Error("O ficheiro ultrapassa o tamanho máximo permitido.");
    await mkdir(storageDir, { recursive: true, mode: 0o700 });
    const filePath = path.join(storageDir, `${crypto.randomUUID()}.${job.format.toLowerCase()}`);
    await writeFile(filePath, buffer, { mode: 0o600, flag: "wx" });
    const validityHours = Math.min(settings.retentionDays * 24, settings.downloadValidityHours);
    await job.update({ status: "COMPLETED", file_path: filePath, file_size: buffer.length, total_records: rows.length, completed_at: new Date(), expires_at: new Date(Date.now() + validityHours * 3600000) });
    await repo.logAction({ export_id: job.id, user_id: userId, action: "EXPORT_COMPLETED", module: job.module });
  } catch (error) {
    await job.update({ status: "FAILED", error_message: String(error.message).slice(0, 500) });
    await repo.logAction({ export_id: job.id, user_id: userId, action: "EXPORT_FAILED", module: job.module });
  }
}
function runQueue() {
  while (activeExports < 2 && exportQueue.length) {
    const { id, userId } = exportQueue.shift();
    activeExports += 1;
    processExport(id, userId).catch(() => {}).finally(() => { activeExports -= 1; runQueue(); });
  }
}
export async function cleanupExpiredExports() {
  const expired = await repo.findExpiredJobs();
  for (const job of expired) {
    if (job.file_path) await unlink(job.file_path).catch(() => {});
    await job.update({ status: "EXPIRED", file_path: null });
  }
}
const cleanupTimer = setInterval(() => cleanupExpiredExports().catch(() => {}), 60 * 60 * 1000);
cleanupTimer.unref?.();
export async function listExports(req) {
  const where = req.auth.roles.includes("ADMIN") ? {} : { user_id: req.auth.id };
  const page = Math.max(1, Math.min(Number(req.query.page) || 1, 100000));
  const limit = Math.max(1, Math.min(Number(req.query.limit) || 10, 100));
  if (req.query.status) where.status = req.query.status.toUpperCase();
  if (req.query.search) where.export_name = { [Op.like]: `%${String(req.query.search).slice(0, 100)}%` };
  const result = await repo.listJobs(where, { limit, offset: (page - 1) * limit, order: [["created_at", "DESC"]], attributes: { exclude: ["file_path"] } });
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const ownedWhere = req.auth.roles.includes("ADMIN") ? {} : { user_id: req.auth.id };
  const today = await repo.listJobs({ ...ownedWhere, created_at: { [Op.gte]: todayStart } }, { limit: 100, order: [["created_at", "DESC"]] });
  const processing = await repo.listJobs({ ...ownedWhere, status: { [Op.in]: ["QUEUED", "PROCESSING"] } }, { limit: 100 });
  const templateWhere = req.auth.roles.includes("ADMIN") ? {} : { user_id: req.auth.id };
  const templateCount = (await repo.listTemplates(templateWhere)).length;
  return {
    items: result.rows,
    total: result.count,
    page,
    limit,
    summary: {
      total: result.count,
      today: today.count,
      processing: processing.count,
      templates: templateCount,
    },
  };
}
function owns(req, job) { return job && (req.auth.roles.includes("ADMIN") || job.user_id === req.auth.id); }
export async function getExport(req, id) {
  if (!/^\d+$/.test(String(id))) throw new AppError("Exportação não encontrada.", 404);
  const job = await repo.getJob(id);
  if (!owns(req, job)) throw new AppError("Exportação não encontrada.", 404);
  return job;
}
export async function getDownload(req, id) {
  const job = await getExport(req, id);
  if (job.status === "COMPLETED" && job.expires_at && new Date(job.expires_at) <= new Date()) {
    if (job.file_path) await unlink(job.file_path).catch(() => {});
    await job.update({ status: "EXPIRED", file_path: null });
    throw new AppError("O ficheiro expirou.", 410);
  }
  if (job.status !== "COMPLETED" || !job.file_path) throw new AppError("O ficheiro ainda não está disponível.", 409);
  const info = await stat(job.file_path).catch(() => null);
  if (!info || info.size > MAX_FILE_BYTES) throw new AppError("O ficheiro não está disponível.", 410);
  await audit(req, "EXPORT_DOWNLOADED", job);
  return { job, filePath: job.file_path };
}
export async function deleteExport(req, id) {
  const job = await getExport(req, id);
  if (job.file_path) await unlink(job.file_path).catch(() => {});
  await audit(req, "EXPORT_DELETED", job);
  await repo.deleteJob(job);
}
export async function templates(req) {
  const where = req.auth.roles.includes("ADMIN") ? {} : { user_id: req.auth.id };
  const existing = await repo.listTemplates(where);
  const ownTemplates = await repo.listTemplates({ user_id: req.auth.id });
  if (!ownTemplates.some((item) => item.name === "Relatório de Atividades dos Utilizadores")) {
    await repo.createTemplate({ user_id: req.auth.id, name: "Relatório de Atividades dos Utilizadores", description: "Utilizadores, funções e estado operacional.", module: "USERS", selected_fields: ["name", "email", "role", "is_active"], filters: {}, format: "XLSX" });
  }
  if (!ownTemplates.some((item) => item.name === "Relatório de Auditoria") && hasPermission(req.auth, "AUDIT", "VIEW")) {
    await repo.createTemplate({ user_id: req.auth.id, name: "Relatório de Auditoria", description: "Operações registadas no sistema de auditoria.", module: "AUDIT", selected_fields: ["action", "module", "user_id", "ip_address", "created_at"], filters: {}, format: "PDF" });
  }
  return repo.listTemplates(where);
}
function validateTemplate(input) {
  const config = validateRequest({ ...input, name: input.name || "Template", format: input.format || "CSV" });
  return { name: input.name.trim(), description: String(input.description || "").slice(0, 500), module: config.module, selected_fields: config.fields, filters: config.filters, format: config.format };
}
export async function createTemplate(req) {
  const template = await repo.createTemplate({ ...validateTemplate(req.body), user_id: req.auth.id });
  await repo.logAction({ user_id: req.auth.id, action: "EXPORT_TEMPLATE_CREATED", module: template.module });
  return template;
}
export async function updateTemplate(req, id) {
  if (!/^\d+$/.test(String(id))) throw new AppError("Modelo não encontrado.", 404);
  const template = await repo.getTemplate(id);
  if (!template || (template.user_id !== req.auth.id && !req.auth.roles.includes("ADMIN"))) throw new AppError("Modelo não encontrado.", 404);
  await template.update(validateTemplate(req.body));
  await repo.logAction({ user_id: req.auth.id, action: "EXPORT_TEMPLATE_UPDATED", module: template.module });
  return template;
}
export async function deleteTemplate(req, id) {
  if (!/^\d+$/.test(String(id))) throw new AppError("Modelo não encontrado.", 404);
  const template = await repo.getTemplate(id);
  if (!template || (template.user_id !== req.auth.id && !req.auth.roles.includes("ADMIN"))) throw new AppError("Modelo não encontrado.", 404);
  await template.destroy();
  await repo.logAction({ user_id: req.auth.id, action: "EXPORT_TEMPLATE_DELETED", module: template.module });
}
export async function getSettings() {
  const rows = await repo.getSettings();
  const values = Object.fromEntries(rows.map(({ key, value }) => [key, value]));
  return {
    formats: Array.isArray(values.formats) ? values.formats.filter((format) => FORMATS.includes(format)) : FORMATS,
    maxFileBytes: values.maxFileBytes || MAX_FILE_BYTES,
    maxRecords: values.maxRecords || MAX_RECORDS,
    retentionDays: values.retentionDays || RETENTION_DAYS,
    downloadValidityHours: values.downloadValidityHours || 24,
  };
}
export async function updateSettings(req) {
  const { formats, maxFileBytes, maxRecords, retentionDays, downloadValidityHours } = req.body;
  for (const [value, min, max] of [[maxFileBytes, 1024, 100 * 1024 * 1024], [maxRecords, 1, 100000], [retentionDays, 1, 90], [downloadValidityHours, 1, 168]]) if (!Number.isInteger(value) || value < min || value > max) throw new AppError("Definições inválidas.", 400);
  if (!Array.isArray(formats) || !formats.length || formats.some((format) => !FORMATS.includes(format))) throw new AppError("Formatos permitidos inválidos.", 400);
  await Promise.all([["formats", [...new Set(formats)]], ["maxFileBytes", maxFileBytes], ["maxRecords", maxRecords], ["retentionDays", retentionDays], ["downloadValidityHours", downloadValidityHours]].map(([key, value]) => repo.setSetting(key, value)));
  await repo.logAction({ user_id: req.auth.id, action: "EXPORT_SETTINGS_UPDATED" });
  return getSettings();
}
