import { Op } from "sequelize";
import { Permission, Role } from "../../infrastructure/database/models/index.js";

export function findAllRoles() {
  return Role.findAll({
    include: [{ model: Permission, as: "permissions", through: { attributes: [] } }],
    order: [["code", "ASC"]],
  });
}

export function findRoleById(id) {
  return Role.findByPk(id);
}

export function findAllPermissions() {
  return Permission.findAll({
    order: [["module", "ASC"], ["action", "ASC"]],
  });
}

export function findPermissionsByIds(ids) {
  return Permission.findAll({
    where: { id: { [Op.in]: ids } },
  });
}

export function setRolePermissions(role, permissions) {
  return role.setPermissions(permissions);
}
