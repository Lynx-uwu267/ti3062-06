import { groups, sections, summarize } from './model.js';

const INK = '#222740';
const ACCENT = '#4a3cb4';
const MUTED = '#525b73';
const TOP = 21;
const BOTTOM = 278;
const LEFT = 17;
const WIDTH = 176;

// The built-in Helvetica PDF font supports Latin accents. Map punctuation outside WinAnsi.
function printable(value) {
  return String(value ?? '').normalize('NFC')
    .replaceAll('→', ' > ').replaceAll('≤', '<=').replaceAll('≥', '>=').replaceAll('−', '-').replaceAll('\t', '  ')
    .replace(/[^\u0020-\u007e\u00a0-\u00ff\u2013-\u2014\u2018-\u201d\u2022\u2026\u20ac\n]/gu, '?');
}

export function createReport(project, now = new Date()) {
  const JsPDF = globalThis.jspdf?.jsPDF;
  if (!JsPDF) throw new Error('La biblioteca de PDF aún no está disponible.');
  const doc = new JsPDF({ unit: 'mm', format: 'a4', compress: true });
  let y = TOP;
  const date = new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', dateStyle: 'long' }).format(now);

  function page() {
    doc.addPage();
    y = TOP;
  }

  function keep(height) {
    if (y + height > BOTTOM) page();
  }

  function paragraph(value, { size = 10, lineHeight = 4.65, color = INK, bold = false, x = LEFT, width = WIDTH } = {}) {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(color);
    for (const line of doc.splitTextToSize(printable(value), width)) {
      keep(lineHeight);
      doc.text(line, x, y, { baseline: 'top' });
      y += lineHeight;
    }
  }

  function heading(value) {
    keep(24);
    y += 1.8;
    paragraph(value, { size: 15, lineHeight: 7, bold: true, color: ACCENT });
    y += 2.5;
  }

  function field(label, value) {
    const labelWidth = 44;
    const gap = 4;
    const lineHeight = 4.55;
    const labelStyle = { size: 8.6, lineHeight, color: MUTED, bold: true, width: labelWidth };
    keep(12);
    const start = y;
    paragraph(label, labelStyle);
    const labelEnd = y;
    y = start;
    paragraph(value || 'Pendiente', { lineHeight, x: LEFT + labelWidth + gap, width: WIDTH - labelWidth - gap });
    if (y >= start) y = Math.max(y, labelEnd);
    y += 1.7;
  }

  function record(group, row) {
    if (group.singular) {
      keep(27);
      paragraph([row.id, row.title].filter(Boolean).join('  |  '), { size: 11.6, lineHeight: 5.7, bold: true });
      y += 1;
    }
    for (const item of group.fields) {
      if (group.singular && ['id', 'title'].includes(item.key)) continue;
      if (item.type === 'image') {
        if (!row.image) { field('Captura', ''); continue; }
        const properties = doc.getImageProperties(row.image);
        const scale = Math.min(WIDTH / properties.width, 122 / properties.height);
        const width = properties.width * scale;
        const height = properties.height * scale;
        keep(height + 11);
        paragraph(`Captura ${row.id}  |  ${row.title}`, { size: 8.6, lineHeight: 4.4, color: MUTED, bold: true });
        doc.addImage(row.image, 'JPEG', LEFT, y, width, height);
        y += height + 4;
        continue;
      }
      field(item.label, row[item.key]);
    }
    y += 2.2;
  }

  function table(columns, rows) {
    const size = 8.4;
    const lineHeight = 4.05;
    const pad = 2;
    const wrapped = (cells, bold) => {
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      return cells.map((value, index) => doc.splitTextToSize(printable(value || 'Pendiente'), columns[index][2] - 2 * pad));
    };
    const heightOf = lines => Math.max(...lines.map(cell => cell.length)) * lineHeight + 2 * pad;
    const draw = (lines, header) => {
      const height = heightOf(lines);
      let x = LEFT;
      doc.setDrawColor('#dbdef0');
      doc.setFont('helvetica', header ? 'bold' : 'normal');
      doc.setFontSize(size);
      lines.forEach((cell, index) => {
        const width = columns[index][2];
        doc.setFillColor(header ? '#edeafb' : '#ffffff');
        doc.rect(x, y, width, height, 'FD');
        doc.setTextColor(header ? ACCENT : INK);
        for (const [line, value] of cell.entries()) doc.text(value, x + pad, y + pad + line * lineHeight, { baseline: 'top' });
        x += width;
      });
      y += height;
    };
    const header = wrapped(columns.map(([, title]) => title), true);
    keep(heightOf(header) + 9);
    draw(header, true);
    for (const row of rows) {
      let remaining = wrapped(columns.map(([key]) => row[key]), false);
      while (remaining.some(cell => cell.length)) {
        let capacity = Math.floor((BOTTOM - y - 2 * pad) / lineHeight);
        if (capacity < 3) {
          page();
          draw(header, true);
          capacity = Math.floor((BOTTOM - y - 2 * pad) / lineHeight);
        }
        draw(remaining.map(cell => cell.slice(0, capacity)), false);
        remaining = remaining.map(cell => cell.slice(capacity));
      }
    }
    y += 6;
  }

  doc.setProperties({ title: printable(project.project.title), author: printable(project.project.student), subject: `TI3062-${project.listNumber}` });
  doc.setFillColor('#292653');
  doc.rect(0, 0, 210, 88, 'F');
  y = 31;
  paragraph(`TI3062-${project.listNumber}  |  EVALUACIÓN 4`, { size: 11, color: '#dddaff', bold: true });
  y += 6;
  paragraph('Informe técnico', { size: 28, lineHeight: 11, color: '#ffffff', bold: true });
  y = 99;
  keep(25);
  paragraph(project.project.title, { size: 19, lineHeight: 8, bold: true });
  y += 7;
  field('Estudiante', project.project.student);
  field('Número de lista', project.listNumber);
  field('Fecha de generación', date);
  field('URL del sistema', project.project.site);
  field('URL del repositorio', project.project.repository);

  for (const [, , title, keys] of sections) {
    page();
    heading(title);
    if (keys.includes('tasks')) {
      const summary = summarize(project);
      field('Avance', `${summary.progress}% de tareas completadas. ${Object.entries(summary.byStatus).map(([label, count]) => `${label}: ${count}`).join(' / ')}`);
    }
    if (keys.includes('providers') && project.providers.length) {
      table([['title', 'Proveedor', 23], ['services', 'Servicios', 40], ['security', 'Seguridad', 38], ['availability', 'Disponibilidad', 39], ['cost', 'Costo mensual', 36]], project.providers);
    }
    for (const key of keys) {
      const group = groups[key];
      const rows = group.singular ? project[key] : [project[key]];
      if (!rows.length) {
        paragraph(`${group.title} · Aún no hay registros`, { size: 10, lineHeight: 5.75, color: MUTED, bold: true });
        y += 1.5;
        continue;
      }
      keep(25);
      paragraph(group.title, { size: 12.5, lineHeight: 6.2, color: ACCENT, bold: true });
      y += 2;
      for (const row of rows) record(group, row);
    }
  }

  const count = doc.getNumberOfPages();
  for (let index = 1; index <= count; index++) {
    doc.setPage(index);
    doc.setDrawColor('#cbd0e0');
    doc.line(LEFT, 283, LEFT + WIDTH, 283);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(MUTED);
    doc.text(`TI3062-${project.listNumber}`, LEFT, 288);
    doc.text(`${index} / ${count}`, LEFT + WIDTH, 288, { align: 'right' });
  }
  return doc;
}
