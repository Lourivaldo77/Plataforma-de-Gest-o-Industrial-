import {
  createManagedUser,
  getManagedUser,
  listManagedUsers,
  updateManagedUser,
  updateManagedUserStatus,
} from "./users.service.js";

function parseId(id) {
  const parsed = Number(id);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function listUsersController(req, res) {
  const users = await listManagedUsers({
    search: req.query.search,
    role: req.query.role,
    status: req.query.status,
  });
  return res.json({ users });
}

export async function getUserController(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ success: false, message: "Identificador inválido." });
  const user = await getManagedUser(id);
  return res.json({ user });
}

export async function createUserController(req, res) {
  const user = await createManagedUser(req.body || {});
  const result = await getManagedUser(user.id);
  return res.status(201).json({ user: result });
}

export async function updateUserController(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ success: false, message: "Identificador inválido." });
  const user = await updateManagedUser(id, req.body || {}, req.auth.id);
  return res.json({ user });
}

export async function updateUserStatusController(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ success: false, message: "Identificador inválido." });
  const { isActive } = req.body || {};
  const active = await updateManagedUserStatus(id, isActive, req.auth.id);
  return res.json({ success: true, isActive: active });
}
