import { AppError, UserInputError } from "../../core/errors/app-error.js";
import { comparePassword, hashPassword, signToken } from "../auth/auth.service.js";
import { listGrantedPermissions } from "../roles/permission-policy.js";
import * as usersRepository from "./users.repository.js";

export { UserInputError };

export function validateIdentityFields({ name, email }) {
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 120) {
    throw new UserInputError("O nome deve ter entre 2 e 120 caracteres.");
  }
  if (typeof email !== "string" || email.trim().length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new UserInputError("Indique um endereço de email válido.");
  }
  return { name: name.trim(), email: email.trim().toLowerCase() };
}

export function validatePassword(password, confirmPassword) {
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    throw new UserInputError("A palavra-passe deve ter pelo menos 8 caracteres e no máximo 72 bytes.");
  }
  if (typeof confirmPassword !== "string" || password !== confirmPassword) {
    throw new UserInputError("A confirmação da palavra-passe não coincide.");
  }
}

function legacyRoleFor(roles) {
  if (roles.some(({ code }) => code === "ADMIN")) return "admin";
  if (roles.some(({ code }) => code === "MANAGER")) return "supervisor";
  return "operador";
}

async function resolveActiveRoles(roleCodes, transaction) {
  if (!Array.isArray(roleCodes) || !roleCodes.length || roleCodes.some((code) => typeof code !== "string")) {
    throw new UserInputError("Selecione pelo menos uma função válida.");
  }
  const uniqueCodes = [...new Set(roleCodes)];
  const roles = await usersRepository.findActiveRoles(uniqueCodes, transaction);
  if (roles.length !== uniqueCodes.length) throw new UserInputError("Uma ou mais funções não existem ou estão desativadas.");
  return roles;
}

export async function loadActiveIdentity(userId) {
  const user = await usersRepository.findByIdWithPermissions(userId);
  if (!user || !user.is_active) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    roles: user.roles.map((role) => role.code),
    permissions: listGrantedPermissions(user.roles),
  };
}

export async function authenticateUser(email, password) {
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    throw new UserInputError("Email e palavra-passe são obrigatórios.");
  }
  const user = await usersRepository.findByEmailWithPermissions(email.trim().toLowerCase());
  if (!user || !user.is_active) {
    throw new AppError("Credenciais inválidas. Verifique o email ou palavra-passe.", 401);
  }
  const validPassword = await comparePassword(password, user.password_hash);
  if (!validPassword) {
    throw new AppError("Credenciais inválidas. Verifique o email ou palavra-passe.", 401);
  }
  const roles = user.roles.map((role) => role.code);
  return {
    token: signToken({ sub: String(user.id) }),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      roles,
      permissions: listGrantedPermissions(user.roles),
    },
  };
}

export async function listManagedUsers({ search = "", role = "", status = "" } = {}) {
  return usersRepository.searchUsers({
    search: typeof search === "string" ? search.trim() : "",
    role: typeof role === "string" ? role : "",
    status,
  });
}

export async function getManagedUser(id) {
  const user = await usersRepository.findPublicById(id);
  if (!user) throw new AppError("Utilizador não encontrado.", 404);
  return user;
}

export async function createManagedUser(input) {
  const identity = validateIdentityFields(input);
  validatePassword(input.password, input.confirmPassword);
  return usersRepository.runTransaction(async (transaction) => {
    const roles = await resolveActiveRoles(input.roleCodes, transaction);
    const user = await usersRepository.createUser({
      ...identity,
      password_hash: await hashPassword(input.password),
      profile_id: roles[0].profile_id,
      role: legacyRoleFor(roles),
    }, transaction);
    await usersRepository.replaceUserRoles(user, roles, transaction);
    return user;
  });
}

export async function updateManagedUser(id, body, actorId) {
  const user = await usersRepository.findById(id);
  if (!user) throw new AppError("Utilizador não encontrado.", 404);
  if (typeof body !== "object" || body === null || Array.isArray(body) || Object.keys(body).length === 0) {
    throw new UserInputError("Indique pelo menos um campo para atualizar.");
  }
  if (id === Number(actorId) && Object.hasOwn(body, "roleCodes")) {
    throw new AppError("Não pode alterar a própria função.", 403);
  }

  await usersRepository.runTransaction(async (transaction) => {
    if (Object.hasOwn(body, "name") || Object.hasOwn(body, "email")) {
      const identity = validateIdentityFields({
        name: Object.hasOwn(body, "name") ? body.name : user.name,
        email: Object.hasOwn(body, "email") ? body.email : user.email,
      });
      user.name = identity.name;
      user.email = identity.email;
    }
    if (Object.hasOwn(body, "password") || Object.hasOwn(body, "confirmPassword")) {
      validatePassword(body.password, body.confirmPassword);
      user.password_hash = await hashPassword(body.password);
    }
    if (Object.hasOwn(body, "roleCodes")) {
      const roles = await resolveActiveRoles(body.roleCodes, transaction);
      await usersRepository.lockSetupState(transaction);
      const existingRoles = await usersRepository.readUserRoles(user, transaction);
      if (existingRoles.some(({ code }) => code === "ADMIN") && !roles.some(({ code }) => code === "ADMIN")) {
        const adminCount = await usersRepository.countActiveAdmins(transaction);
        if (adminCount <= 1) throw new UserInputError("A última conta ADMIN não pode perder essa função.");
      }
      user.role = legacyRoleFor(roles);
      user.profile_id = roles[0].profile_id;
      await usersRepository.replaceUserRoles(user, roles, transaction);
    }
    await usersRepository.saveUser(user, transaction);
  });

  return usersRepository.findPublicById(id);
}

export async function updateManagedUserStatus(id, isActive, actorId) {
  if (typeof isActive !== "boolean") throw new UserInputError("isActive tem de ser booleano.");
  if (id === Number(actorId) && !isActive) throw new UserInputError("Não pode desativar a própria conta.");
  let user;
  await usersRepository.runTransaction(async (transaction) => {
    await usersRepository.lockSetupState(transaction);
    user = await usersRepository.findByIdWithRoles(id, transaction);
    if (!user) return;
    if (!isActive && user.roles.some(({ code }) => code === "ADMIN")) {
      const admins = await usersRepository.countActiveAdmins(transaction);
      if (admins <= 1) throw new UserInputError("A última conta ADMIN não pode ser desativada.");
    }
    user.is_active = isActive;
    await usersRepository.saveUser(user, transaction);
  });
  if (!user) throw new AppError("Utilizador não encontrado.", 404);
  return user.is_active;
}

export async function createInitialAdmin(input, dependencies = {}) {
  const identity = validateIdentityFields(input);
  validatePassword(input.password, input.confirmPassword);
  const database = dependencies.database || usersRepository.sequelize;
  const userModel = dependencies.User || usersRepository.User;
  const roleModel = dependencies.Role || usersRepository.Role;
  const setupStateModel = dependencies.SetupState || usersRepository.SetupState;
  const passwordHasher = dependencies.hashPassword || hashPassword;
  return database.transaction(async (transaction) => {
    const setupState = await setupStateModel.findByPk(1, { transaction, lock: transaction.LOCK.UPDATE });
    if (!setupState) throw new Error("SETUP_STATE_MISSING");
    const userCount = await userModel.count({ transaction });
    if (setupState.initial_admin_created || userCount > 0) throw new Error("INITIAL_ADMIN_ALREADY_CONFIGURED");

    const adminRole = await roleModel.findOne({ where: { code: "ADMIN", is_active: true }, transaction });
    if (!adminRole) throw new Error("ADMIN_ROLE_MISSING");
    const user = await userModel.create({
      ...identity,
      password_hash: await passwordHasher(input.password),
      profile_id: adminRole.profile_id,
      role: "admin",
      is_active: true,
    }, { transaction });
    await user.addRole(adminRole, { transaction });
    setupState.initial_admin_created = true;
    await setupState.save({ transaction });
    return user;
  });
}

export async function initialAdminSetupAvailable() {
  const [state, userCount] = await Promise.all([
    usersRepository.readSetupState(),
    usersRepository.countUsers(),
  ]);
  return Boolean(state && !state.initial_admin_created && userCount === 0);
}
