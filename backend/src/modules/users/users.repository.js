import { Op } from "sequelize";
import sequelize from "../../config/database.js";
import { Permission, Role, SetupState, User } from "../../infrastructure/database/models/index.js";

const publicAttributes = { exclude: ["password_hash"] };

function rolesInclude() {
  return { model: Role, as: "roles", through: { attributes: [] } };
}

function permissionsInclude() {
  return {
    model: Role,
    as: "roles",
    where: { is_active: true },
    required: false,
    include: [{ model: Permission, as: "permissions", through: { attributes: [] } }],
  };
}

export function runTransaction(work) {
  return sequelize.transaction(work);
}

export function findByEmailWithPermissions(email) {
  return User.findOne({ where: { email }, include: [permissionsInclude()] });
}

export function findById(id, transaction) {
  return User.findByPk(id, { transaction });
}

export function findByIdWithPermissions(id) {
  return User.findByPk(id, { include: [permissionsInclude()] });
}

export function findByIdWithRoles(id, transaction) {
  return User.findByPk(id, { include: [rolesInclude()], transaction });
}

export function findPublicById(id) {
  return User.findByPk(id, { attributes: publicAttributes, include: [rolesInclude()] });
}

export function searchUsers({ search, role, status }) {
  const where = {};
  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
    ];
  }
  if (status === "active") where.is_active = true;
  if (status === "inactive") where.is_active = false;
  const include = [rolesInclude()];
  if (role) {
    include[0].where = { code: role };
    include[0].required = true;
  }
  return User.findAll({
    attributes: publicAttributes,
    where,
    include,
    order: [["id", "DESC"]],
  });
}

export function createUser(values, transaction) {
  return User.create(values, { transaction });
}

export function saveUser(user, transaction) {
  return user.save({ transaction });
}

export function replaceUserRoles(user, roles, transaction) {
  return user.setRoles(roles, { transaction });
}

export function readUserRoles(user, transaction) {
  return user.getRoles({ transaction });
}

export function findActiveRoles(codes, transaction) {
  return Role.findAll({ where: { code: { [Op.in]: codes }, is_active: true }, transaction });
}

export function findRoleByCode(code, transaction) {
  return Role.findOne({ where: { code, is_active: true }, transaction });
}

export function lockSetupState(transaction) {
  return SetupState.findByPk(1, { transaction, lock: transaction.LOCK.UPDATE });
}

export function countUsers(transaction) {
  return User.count({ transaction });
}

export function countActiveAdmins(transaction) {
  return User.count({
    where: { is_active: true },
    include: [{ ...rolesInclude(), where: { code: "ADMIN" }, required: true }],
    transaction,
  });
}

export function readSetupState() {
  return SetupState.findByPk(1);
}

export { User, Role, SetupState, sequelize };
