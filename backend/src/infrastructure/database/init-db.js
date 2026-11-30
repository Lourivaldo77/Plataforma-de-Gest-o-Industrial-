import sequelize from "../../config/database.js";
import { DataTypes } from "sequelize";
import { Permission, Role, SetupState, User } from "./models/index.js";
import { logger } from "../logging/logger.js";

const roles = [
  ["ADMIN", "Administrador", "Acesso completo à plataforma."],
  ["MANAGER", "Gestor", "Gestão de operações e consulta administrativa."],
  ["SECURITY_ANALYST", "Analista de Segurança", "Acesso aos módulos de segurança e inteligência."],
  ["MAINTENANCE_TECHNICIAN", "Técnico de Manutenção", "Execução de operações de manutenção."],
  ["USER", "Utilizador", "Acesso operacional de consulta."],
];

const modules = ["DASHBOARD", "EQUIPMENTS", "MAINTENANCE", "SOC", "OSINT", "WORKFLOWS", "VISUAL_EDITOR", "EXECUTIONS", "REPORTS", "USERS", "AUDIT", "SETTINGS"];
const actions = ["VIEW", "CREATE", "UPDATE", "DELETE", "EXECUTE", "MANAGE"];

const roleGrants = {
  ADMIN: Object.fromEntries(modules.map((module) => [module, actions])),
  MANAGER: {
    DASHBOARD: ["VIEW"], EQUIPMENTS: ["VIEW", "CREATE", "UPDATE", "DELETE"],
    MAINTENANCE: ["VIEW", "CREATE", "UPDATE", "DELETE", "EXECUTE"],
    SOC: ["VIEW", "CREATE", "UPDATE", "EXECUTE"], OSINT: ["VIEW", "CREATE", "UPDATE"],
    WORKFLOWS: ["VIEW", "CREATE", "UPDATE", "EXECUTE"], VISUAL_EDITOR: ["VIEW", "CREATE", "UPDATE"],
    EXECUTIONS: ["VIEW", "EXECUTE"], REPORTS: ["VIEW", "CREATE"], USERS: ["VIEW"], AUDIT: ["VIEW"], SETTINGS: ["VIEW"],
  },
  SECURITY_ANALYST: {
    DASHBOARD: ["VIEW"], SOC: ["VIEW", "CREATE", "UPDATE", "DELETE", "EXECUTE"],
    OSINT: ["VIEW", "CREATE", "UPDATE", "DELETE", "EXECUTE"], WORKFLOWS: ["VIEW"],
    EXECUTIONS: ["VIEW"], REPORTS: ["VIEW", "CREATE"], AUDIT: ["VIEW"],
  },
  MAINTENANCE_TECHNICIAN: {
    DASHBOARD: ["VIEW"], EQUIPMENTS: ["VIEW", "UPDATE"],
    MAINTENANCE: ["VIEW", "CREATE", "UPDATE", "EXECUTE"], EXECUTIONS: ["VIEW"], REPORTS: ["VIEW"],
  },
  USER: { DASHBOARD: ["VIEW"], EQUIPMENTS: ["VIEW"], MAINTENANCE: ["VIEW"], REPORTS: ["VIEW"] },
};

async function migrateAdditiveColumns() {
  const queryInterface = sequelize.getQueryInterface();
  const tables = await queryInterface.showAllTables();
  if (!tables.includes("utilizadores")) {
    throw new Error("A tabela utilizadores não existe na base configurada.");
  }
  const columns = await queryInterface.describeTable("utilizadores");
  if (!columns.is_active) {
    await queryInterface.addColumn("utilizadores", "is_active", {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    });
    await sequelize.query("UPDATE utilizadores SET is_active = (estado = 'ativo')");
  }
  if (!columns.role) {
    await queryInterface.addColumn("utilizadores", "role", {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: "operador",
    });
  }
}

async function seedRbac() {
  const [profiles] = await sequelize.query("SELECT id_perfil, nome FROM perfis");
  const normalized = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const profileId = (part) => profiles.find(({ nome }) => normalized(nome).includes(part))?.id_perfil;
  const profileIds = {
    ADMIN: profileId("administrador"),
    MANAGER: profileId("gestor"),
    SECURITY_ANALYST: profileId("analista"),
  };
  if (Object.values(profileIds).some((id) => !id)) {
    throw new Error("Os perfis Administrador, Gestor e Analista esperados não foram encontrados.");
  }
  profileIds.MAINTENANCE_TECHNICIAN = profileIds.MANAGER;
  profileIds.USER = profileIds.MANAGER;

  const roleRows = {};
  const newRoleCodes = new Set();
  for (const [code, name, description] of roles) {
    const [role, created] = await Role.findOrCreate({ where: { code }, defaults: { name, description, profile_id: profileIds[code], is_active: true } });
    if (created) newRoleCodes.add(code);
    roleRows[code] = role;
  }

  const permissionRows = {};
  for (const module of modules) {
    for (const action of actions) {
      const [permission] = await Permission.findOrCreate({
        where: { module, action },
        defaults: { description: `${action} ${module.toLowerCase().replaceAll("_", " ")}` },
      });
      permissionRows[`${module}:${action}`] = permission;
    }
  }

  for (const [code, grantMap] of Object.entries(roleGrants)) {
    const role = roleRows[code];
    if (newRoleCodes.has(code)) {
      const ids = Object.entries(grantMap).flatMap(([module, allowed]) => allowed.map((action) => permissionRows[`${module}:${action}`].id));
      await role.setPermissions(ids);
    }
  }

  const legacyMap = { admin: "ADMIN", supervisor: "MANAGER", operador: "USER" };
  const existingUsers = await User.findAll({ include: [{ model: Role, as: "roles" }] });
  for (const user of existingUsers) {
    if (!user.roles.length) await user.addRole(roleRows[legacyMap[user.role] || "USER"]);
  }

  await SetupState.findOrCreate({ where: { id: 1 }, defaults: { initial_admin_created: false } });
}

export default async function syncDatabase() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    await migrateAdditiveColumns();
    await seedRbac();
    logger.info("MySQL ligado e RBAC inicializado.");
  } catch (error) {
    logger.error("Não foi possível inicializar a base de dados.", { error: error.message });
    throw error;
  }
}
