import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import app from "../app.js";

let server;
let baseUrl;

before(async () => {
  process.env.JWT_SECRET = "test-secret-that-is-long-enough-for-rbac-tests";
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test("GET / devolve metadados da API (200 OK)", async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, "online");
  assert.equal(typeof data.version, "string");
});

test("GET /api/rota-inexistente devolve erro 404 estruturado", async () => {
  const res = await fetch(`${baseUrl}/api/rota-inexistente`);
  assert.equal(res.status, 404);
  const data = await res.json();
  assert.equal(data.success, false);
  assert.equal(data.message, "Rota não encontrada.");
});

test("POST /api/auth/login rejeita pedido sem email ou password (400 Bad Request)", async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.success, false);
});

test("GET /api/auth/me sem token devolve 401 Unauthorized", async () => {
  const res = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(res.status, 401);
  const data = await res.json();
  assert.equal(data.success, false);
});

test("GET /api/auth/me com token forjado devolve 401 Unauthorized", async () => {
  const res = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: "Bearer token-invalido-forjado" },
  });
  assert.equal(res.status, 401);
  const data = await res.json();
  assert.equal(data.success, false);
});

test("GET /api/users sem autenticação devolve 401 Unauthorized", async () => {
  const res = await fetch(`${baseUrl}/api/users`);
  assert.equal(res.status, 401);
  const data = await res.json();
  assert.equal(data.success, false);
});

test("GET /api/admin/roles sem autenticação devolve 401 Unauthorized", async () => {
  const res = await fetch(`${baseUrl}/api/admin/roles`);
  assert.equal(res.status, 401);
  const data = await res.json();
  assert.equal(data.success, false);
});

test("PUT /api/admin/roles/1/permissions sem autenticação devolve 401 Unauthorized", async () => {
  const res = await fetch(`${baseUrl}/api/admin/roles/1/permissions`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ permissionIds: [1] }),
  });
  assert.equal(res.status, 401);
  const data = await res.json();
  assert.equal(data.success, false);
});
