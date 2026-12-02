import PDFDocument from "pdfkit";

export function toPdf(fields, rows, { name, user, generatedAt }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", layout: fields.length > 5 ? "landscape" : "portrait", margin: 42, bufferPages: true });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.fontSize(17).fillColor("#0f2744").text("Plataforma de Gestão Industrial");
    doc.moveDown(0.4).fontSize(14).text(name);
    doc.fontSize(9).fillColor("#64748b").text(`Gerado em ${generatedAt} por ${user}`);
    doc.moveDown().fillColor("#334155").text(`Total de registos: ${rows.length}`);
    doc.moveDown();
    const widths = fields.map(() => Math.max(55, (doc.page.width - 84) / fields.length));
    const rowHeight = 24;
    const drawHeader = () => {
      const y = doc.y;
      doc.rect(42, y, doc.page.width - 84, rowHeight).fill("#1b4d89");
      let x = 48;
      fields.forEach((field, index) => { doc.fillColor("#ffffff").fontSize(8).text(field.label, x, y + 7, { width: widths[index] - 8, height: 16, ellipsis: true }); x += widths[index]; });
      doc.y = y + rowHeight;
    };
    drawHeader();
    rows.forEach((row, index) => {
      if (doc.y + rowHeight > doc.page.height - 55) { doc.addPage(); drawHeader(); }
      const y = doc.y;
      if (index % 2 === 0) doc.rect(42, y, doc.page.width - 84, rowHeight).fill("#f1f5f9");
      let x = 48;
      fields.forEach((field, column) => { doc.fillColor("#334155").fontSize(8).text(String(row[field.key] ?? ""), x, y + 7, { width: widths[column] - 8, height: 16, ellipsis: true }); x += widths[column]; });
      doc.y = y + rowHeight;
    });
    const pages = doc.bufferedPageRange();
    for (let index = 0; index < pages.count; index += 1) {
      doc.switchToPage(index);
      doc.fontSize(8).fillColor("#64748b").text(`Plataforma de Gestão Industrial · Página ${index + 1} de ${pages.count}`, 42, doc.page.height - 32, { align: "center", width: doc.page.width - 84 });
    }
    doc.end();
  });
}
