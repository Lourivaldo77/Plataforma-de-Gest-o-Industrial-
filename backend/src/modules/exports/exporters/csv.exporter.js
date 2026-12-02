function safeCell(value) {
  let text = String(value ?? "");
  if (/^[\s\u0000-\u001f]*[=+@\-]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}
export function toCsv(fields, rows) {
  return `\uFEFF${[fields.map((field) => safeCell(field.label)).join(","), ...rows.map((row) => fields.map((field) => safeCell(row[field.key])).join(","))].join("\r\n")}`;
}
