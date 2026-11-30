import { test } from "node:test";
import assert from "node:assert/strict";
import { AppError } from "../core/errors/app-error.js";
import { updateRolePermissions } from "../modules/roles/roles.service.js";

test("updateRolePermissions rejeita se permissionIds não for array de inteiros", async () => {
  await assert.rejects(
    updateRolePermissions(1, "not-an-array"),
    (err) => err instanceof AppError && err.statusCode === 400,
  );
  await assert.rejects(
    updateRolePermissions(1, [1, "two"]),
    (err) => err instanceof AppError && err.statusCode === 400,
  );
});
