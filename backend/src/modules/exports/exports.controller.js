import * as service from "./exports.service.js";

export async function modulesController(req, res) {
  const modules = await service.getModules();
  res.json({ success: true, modules: modules.filter((item) => req.auth.roles.includes("ADMIN") || req.auth.permissions.includes(`${item.id}:VIEW`)) });
}
export async function fieldsController(req, res) {
  const item = (await service.getModules()).find(({ id }) => id === req.params.module.toUpperCase());
  if (!item) return res.status(404).json({ success: false, message: "Módulo indisponível." });
  if (!req.auth.roles.includes("ADMIN") && !req.auth.permissions.includes(`${item.id}:VIEW`)) return res.status(403).json({ success: false, message: "Não tem permissão para exportar este módulo." });
  return res.json({ success: true, module: item });
}
export async function previewController(req, res) { res.json({ success: true, preview: await service.preview(req.body, req) }); }
export async function createController(req, res) { res.status(202).json({ success: true, export: await service.createExport(req) }); }
export async function listController(req, res) { res.json({ success: true, ...await service.listExports(req) }); }
export async function getController(req, res) { res.json({ success: true, export: await service.getExport(req, req.params.id) }); }
export async function downloadController(req, res) {
  const { job, filePath } = await service.getDownload(req, req.params.id);
  const ext = job.format.toLowerCase();
  res.download(filePath, `${job.export_name.replace(/[^\p{L}\p{N}-]+/gu, "_")}.${ext}`, (error) => { if (error && !res.headersSent) res.status(500).end(); });
}
export async function deleteController(req, res) { await service.deleteExport(req, req.params.id); res.status(204).end(); }
export async function listTemplatesController(req, res) { res.json({ success: true, templates: await service.templates(req) }); }
export async function createTemplateController(req, res) { res.status(201).json({ success: true, template: await service.createTemplate(req) }); }
export async function updateTemplateController(req, res) { res.json({ success: true, template: await service.updateTemplate(req, req.params.id) }); }
export async function deleteTemplateController(req, res) { await service.deleteTemplate(req, req.params.id); res.status(204).end(); }
export async function settingsController(_req, res) { res.json({ success: true, settings: await service.getSettings() }); }
export async function updateSettingsController(req, res) { res.json({ success: true, settings: await service.updateSettings(req) }); }
