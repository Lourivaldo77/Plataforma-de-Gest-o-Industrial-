/**
 * Serviço de administração de funções e permissões — chamadas ao /api/admin/roles
 */

import { authRequest } from "./http.js";

export async function getRoles() {
  const data = await authRequest("/admin/roles");
  return data.roles;
}

export async function getPermissions() {
  const data = await authRequest("/admin/roles/permissions");
  return data.permissions;
}

export async function updateRolePermissions(roleId, permissionIds) {
  return authRequest(`/admin/roles/${roleId}/permissions`, {
    method: "PUT",
    body: JSON.stringify({ permissionIds }),
  });
}
