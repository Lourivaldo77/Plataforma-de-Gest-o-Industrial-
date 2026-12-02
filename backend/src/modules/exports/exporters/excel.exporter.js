import ExcelJS from "exceljs";

export async function toExcel(fields, rows, title) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Plataforma de Gestão Industrial";
  workbook.created = new Date();
  const sheet = workbook.addWorksheet(title.slice(0, 31) || "Exportação", { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.columns = fields.map(({ key, label }) => ({ header: label, key, width: Math.min(40, Math.max(14, label.length + 4)) }));
  sheet.addRows(rows);
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: fields.length } };
  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1B4D89" } };
  for (const row of sheet.getRows(2, rows.length) || []) row.eachCell((cell) => { cell.value = String(cell.value ?? "").replace(/^[\s]*([=+@-])/, "'$1"); });
  return workbook.xlsx.writeBuffer();
}
