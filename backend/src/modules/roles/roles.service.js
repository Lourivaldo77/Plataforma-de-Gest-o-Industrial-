import { AppError } from "../../core/errors/app-error.js";
import * as rolesRepository from "./roles.repository.js";

export async function listRoles() {
  return rolesRepository.findAllRoles();
}

export async function listPermissions() {
  return rolesRepository.findAllPermissions();
}

export async function updateRolePermissions(roleId, permissionIds) {
  if (!Array.isArray(permissionIds) || permissionIds.some((id) => !Number.isInteger(id))) {
    throw new AppError("Indique uma lista válida de permissões.", 400);
  }

  const role = await rolesRepository.findRoleById(roleId);
  if (!role) {
    throw new AppError("Função não encontrada.", 404);
  }

  if (role.code === "ADMIN") {
    throw new AppError("A função ADMIN mantém sempre acesso completo.", 400);
  }

  const permissions = await rolesRepository.findPermissionsByIds(permissionIds);
  if (permissions.length !== new Set(permissionIds).size) {
    throw new AppError("Uma ou mais permissões não existem.", 400);
  }

  await rolesRepository.setRolePermissions(role, permissions);
  return { success: true, message: "Permissões da função atualizadas." };
}
