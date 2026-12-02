export function toJson(meta, rows) {
  return JSON.stringify({ export: meta, data: rows }, null, 2);
}
