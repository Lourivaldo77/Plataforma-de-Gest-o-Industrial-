import test from "node:test";
import assert from "node:assert/strict";
import { validateRequest } from "../modules/exports/exports.validator.js";
import { toCsv } from "../modules/exports/exporters/csv.exporter.js";
import { toJson } from "../modules/exports/exporters/json.exporter.js";
import { toExcel } from "../modules/exports/exporters/excel.exporter.js";
import { toPdf } from "../modules/exports/exporters/pdf.exporter.js";

const fields = [{ key: "name", label: "Nome" }, { key: "email", label: "Email" }];
const rows = [{ name: "=SOMA(1,1)", email: "ana@example.test" }];

test("valida módulo, campos, filtros e formato por whitelist", () => {
  assert.equal(validateRequest({ module: "USERS", fields: ["name"], format: "CSV" }).format, "CSV");
  assert.throws(() => validateRequest({ module: "EQUIPMENTS", fields: ["name"], format: "CSV" }));
  assert.throws(() => validateRequest({ module: "USERS", fields: ["password_hash"], format: "CSV" }));
  assert.throws(() => validateRequest({ module: "USERS", fields: ["name"], filters: { sql: "DROP TABLE" }, format: "CSV" }));
  assert.throws(() => validateRequest({ module: "USERS", fields: ["name"], format: "SQL" }));
});

test("AUDIT aceita campos e filtros autorizados", () => {
  const result = validateRequest({
    module: "AUDIT",
    fields: ["action", "created_at"],
    filters: { date_from: "2026-12-01", date_to: "2026-12-02", action: "EXPORT_CREATED" },
    format: "JSON",
  });
  assert.equal(result.module, "AUDIT");
  assert.equal(result.format, "JSON");
  assert.throws(() => validateRequest({ module: "AUDIT", fields: ["password_hash"], format: "CSV" }));
  assert.throws(() => validateRequest({ module: "AUDIT", fields: ["action"], filters: { date_from: "02-12-2026" }, format: "CSV" }));
});

test("CSV trata fórmula e escapa delimitadores e aspas", () => {
  const csv = toCsv(fields, rows);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.ok(csv.includes("'=SOMA(1,1)"));
  assert.ok(csv.includes('"ana@example.test"'));
});

test("JSON inclui metadados e dados sem transformar valores", () => {
  const json = JSON.parse(toJson({ module: "USERS" }, rows));
  assert.equal(json.export.module, "USERS");
  assert.equal(json.data[0].name, "=SOMA(1,1)");
});

test("XLSX e PDF geram ficheiros nos formatos esperados", async () => {
  const xlsx = Buffer.from(await toExcel(fields, rows, "Relatório"));
  const pdf = await toPdf(fields, rows, { name: "Relatório", user: "Ana", generatedAt: "2026-12-02T00:00:00.000Z" });
  assert.equal(xlsx.readUInt32LE(0), 0x04034b50);
  assert.ok(pdf.subarray(0, 4).toString("ascii") === "%PDF");
});
