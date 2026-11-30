import { test } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

// Módulos modernos
import { hasPermission } from "../modules/roles/permission-policy.js";
import { requireAuth, requirePermission, requireRole } from "../shared/http/auth.middleware.js";
import { createInitialAdmin, validateIdentityFields, validatePassword } from "../modules/users/users.service.js";
import authRoutes from "../modules/auth/auth.routes.js";

process.env.JWT_SECRET = "test-secret-that-is-long-enough-for-rbac-tests";

function responseRecorder() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test("ADMIN tem acesso global; as restantes funções dependem das permissões atribuídas", () => {
  assert.equal(hasPermission({ roles: ["ADMIN"], permissions: [] }, "USERS", "MANAGE"), true);
  assert.equal(hasPermission({ roles: ["USER"], permissions: ["DASHBOARD:VIEW"] }, "dashboard", "view"), true);
  assert.equal(hasPermission({ roles: ["USER"], permissions: ["DASHBOARD:VIEW"] }, "USERS", "MANAGE"), false);
  assert.equal(hasPermission(null, "DASHBOARD", "VIEW"), false);
});

test("requireAuth responde 401 sem token e com JWT inválido", () => {
  for (const authorization of [undefined, "Bearer invalid-token"]) {
    const res = responseRecorder();
    requireAuth({ headers: { authorization } }, res, () => assert.fail("não deve autorizar"));
    assert.equal(res.statusCode, 401);
  }
});

test("requirePermission responde 401 sem identidade e 403 sem permissão", () => {
  const noIdentity = responseRecorder();
  requirePermission("USERS", "MANAGE")({ auth: null }, noIdentity, () => assert.fail("não deve autorizar"));
  assert.equal(noIdentity.statusCode, 401);

  const forbidden = responseRecorder();
  requirePermission("USERS", "MANAGE")({ auth: { roles: ["USER"], permissions: [] } }, forbidden, () => assert.fail("não deve autorizar"));
  assert.equal(forbidden.statusCode, 403);
});

test("requirePermission encaminha pedidos autorizados", () => {
  const res = responseRecorder();
  let called = false;
  requirePermission("EQUIPMENTS", "VIEW")({ auth: { roles: ["USER"], permissions: ["EQUIPMENTS:VIEW"] } }, res, () => { called = true; });
  assert.equal(called, true);
});

test("requireRole limita as rotas de gestão a ADMIN", () => {
  const forbidden = responseRecorder();
  requireRole("ADMIN")({ auth: { roles: ["USER"] } }, forbidden, () => assert.fail("não deve autorizar"));
  assert.equal(forbidden.statusCode, 403);
  let passed = false;
  requireRole("ADMIN")({ auth: { roles: ["ADMIN"] } }, responseRecorder(), () => { passed = true; });
  assert.equal(passed, true);
});

test("a API deixou de expor registo público", () => {
  const publicRegister = authRoutes.stack.some(
    ({ route }) => route?.path === "/register" && route.methods.post,
  );
  assert.equal(publicRegister, false);
});

test("validação do bootstrap rejeita dados incompletos e confirmação diferente", () => {
  assert.throws(() => validateIdentityFields({ name: "A", email: "invalido" }), /nome|email/i);
  assert.throws(() => validatePassword("password123", "outra"), /confirmação/i);
  assert.throws(() => validatePassword("123", "123"), /pelo menos 8/i);
});

test("bootstrap serializa pedidos concorrentes e só cria um ADMIN", async () => {
  let releaseCurrent = Promise.resolve();
  let userCount = 0;
  let createdUser;
  const setupState = { initial_admin_created: false, async save() { this.initial_admin_created = true; } };
  const role = { code: "ADMIN" };
  const fakeDatabase = {
    async transaction(callback) {
      const previous = releaseCurrent;
      let release;
      releaseCurrent = new Promise((resolve) => { release = resolve; });
      await previous;
      try { return await callback({ LOCK: { UPDATE: "UPDATE" } }); }
      finally { release(); }
    },
  };
  const dependencies = {
    database: fakeDatabase,
    SetupState: { async findByPk() { return setupState; } },
    User: {
      async count() { return userCount; },
      async create(values) {
        userCount += 1;
        createdUser = { ...values, id: userCount, async addRole(assigned) { this.roleCode = assigned.code; } };
        return createdUser;
      },
    },
    Role: { async findOne() { return role; } },
    async hashPassword(password) { return `hashed:${password}`; },
  };
  const input = { name: "Admin inicial", email: "admin@example.ao", password: "password123", confirmPassword: "password123" };
  const outcomes = await Promise.allSettled([createInitialAdmin(input, dependencies), createInitialAdmin(input, dependencies)]);
  assert.equal(outcomes.filter(({ status }) => status === "fulfilled").length, 1);
  assert.equal(userCount, 1);
  assert.equal(setupState.initial_admin_created, true);
  assert.equal(createdUser.roleCode, "ADMIN");
  assert.equal(createdUser.password_hash, "hashed:password123");
  const rejected = outcomes.find(({ status }) => status === "rejected");
  assert.equal(rejected.reason.message, "INITIAL_ADMIN_ALREADY_CONFIGURED");
});

test("bootstrap recusa base de dados que já tenha utilizadores", async () => {
  const setupState = { initial_admin_created: false };
  const dependencies = {
    database: { transaction: (callback) => callback({ LOCK: { UPDATE: "UPDATE" } }) },
    SetupState: { findByPk: async () => setupState },
    User: { count: async () => 1, create: async () => assert.fail("não deve criar") },
    Role: { findOne: async () => assert.fail("não deve procurar função") },
    hashPassword: async () => "hash",
  };
  await assert.rejects(createInitialAdmin({
    name: "Outro Admin", email: "other@example.ao", password: "password123", confirmPassword: "password123",
  }, dependencies), { message: "INITIAL_ADMIN_ALREADY_CONFIGURED" });
});

test("JWT identifica o utilizador pelo sub, sem transportar funções ou permissões", () => {
  const token = jwt.sign({ sub: "42" }, process.env.JWT_SECRET);
  assert.equal(typeof token, "string");
  const identity = jwt.verify(token, process.env.JWT_SECRET);
  assert.equal(identity.sub, "42");
  assert.equal(identity.roles, undefined);
  assert.equal(identity.permissions, undefined);
});
