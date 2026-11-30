import {
  listRoles,
  listPermissions,
  updateRolePermissions,
} from "./roles.service.js";

export async function listRolesController(req, res) {
  const roles = await listRoles();
  return res.json({ roles });
}

export async function listPermissionsController(req, res) {
  const permissions = await listPermissions();
  return res.json({ permissions });
}

export async function updateRolePermissionsController(req, res) {
  const result = await updateRolePermissions(
    req.params.roleId,
    req.body?.permissionIds,
  );
  return res.json(result);
}
