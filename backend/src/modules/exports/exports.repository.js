import { Op } from "sequelize";
import { ExportJob, ExportLog, ExportSetting, ExportTemplate, User, Role } from "../../infrastructure/database/models/index.js";

export function findUsers({ search, status, limit }) {
  const where = {};
  if (search) where[Op.or] = [{ name: { [Op.like]: `%${search}%` } }, { email: { [Op.like]: `%${search}%` } }];
  if (status === "active") where.is_active = true;
  if (status === "inactive") where.is_active = false;
  return User.findAll({ attributes: ["id", "name", "email", "role", "is_active"], where, include: [{ model: Role, as: "roles", attributes: ["code"], through: { attributes: [] } }], order: [["id", "DESC"]], limit });
}
export const countUsers = (where = {}) => User.count({ where });
export const createJob = (values) => ExportJob.create(values);
export const getJob = (id) => ExportJob.findByPk(id);
export const listJobs = (where, options) => ExportJob.findAndCountAll({ where, ...options });
export const findExpiredJobs = () => ExportJob.findAll({ where: { status: "COMPLETED", expires_at: { [Op.lte]: new Date() } } });
export const saveJob = (job, values) => job.update(values);
export const deleteJob = (job) => job.destroy();
export const listTemplates = (where) => ExportTemplate.findAll({ where, order: [["updated_at", "DESC"]] });
export const createTemplate = (values) => ExportTemplate.create(values);
export const getTemplate = (id) => ExportTemplate.findByPk(id);
export const logAction = (values) => ExportLog.create(values);
export const countActiveJobs = (userId) => ExportJob.count({ where: { user_id: userId, status: { [Op.in]: ["QUEUED", "PROCESSING"] } } });
function auditWhere({ search, action, dateFrom, dateTo } = {}) {
  const where = {};
  if (search) where[Op.or] = [
    { action: { [Op.like]: `%${search}%` } },
    { module: { [Op.like]: `%${search}%` } },
    { ip_address: { [Op.like]: `%${search}%` } },
  ];
  if (action) where.action = action;
  if (dateFrom || dateTo) {
    where.created_at = {};
    if (dateFrom) where.created_at[Op.gte] = new Date(`${dateFrom}T00:00:00.000Z`);
    if (dateTo) where.created_at[Op.lte] = new Date(`${dateTo}T23:59:59.999Z`);
  }
  return where;
}
export const findAuditLogs = ({ search, action, date_from: dateFrom, date_to: dateTo, limit }) => ExportLog.findAll({ where: auditWhere({ search, action, dateFrom, dateTo }), order: [["created_at", "DESC"]], limit });
export const countAuditLogs = (filters = {}) => ExportLog.count({ where: auditWhere({ search: filters.search, action: filters.action, dateFrom: filters.date_from, dateTo: filters.date_to }) });
export const getSettings = () => ExportSetting.findAll();
export const setSetting = (key, value) => ExportSetting.upsert({ key, value });
