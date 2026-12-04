import { groups, parseIds, sections, summarize } from './model.js';
import { reviewProject } from './review.js';

const INK = '#1c2938';
const ACCENT = '#176858';
const MUTED = '#536579';
const LINE = '#dce4eb';
const TOP = 21;
const BOTTOM = 278;
const LEFT = 17;
const WIDTH = 176;
const LABEL_WIDTH = 44;
const FIELD_GAP = 4;
const FIELD_LINE = 4.55;
const FIELD_SPACING = 1.7;
const RECORD_TITLE = { size: 11.6, lineHeight: 5.7, bold: true };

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
  let activeSection = '';
  const pageSections = new Map();
  const review = reviewProject(project);
  const draft = review.pending.length > 0;
  const controlTests = new Map();
  for (const test of project.tests) {
    for (const control of parseIds(test.controls)) {
      if (!controlTests.has(control)) controlTests.set(control, []);
      controlTests.get(control).push(`${test.id} (${test.status})`);
    }
  }
  const date = new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', dateStyle: 'long' }).format(now);

  function page() {
    doc.addPage();
    pageSections.set(doc.getNumberOfPages(), activeSection);
    y = TOP;
  }

  function keep(height) {
    if (y + height > BOTTOM) page();
  }

  function wrap(value, { size = 10, bold = false, width = WIDTH } = {}) {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    return doc.splitTextToSize(printable(value), width);
  }

  function paragraph(value, style = {}) {
    const { lineHeight = 4.65, color = INK, x = LEFT } = style;
    const lines = wrap(value, style);
    doc.setTextColor(color);
    for (const line of lines) {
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

  const labelStyle = { size: 8.6, lineHeight: FIELD_LINE, color: MUTED, bold: true, width: LABEL_WIDTH };
  const valueStyle = { lineHeight: FIELD_LINE, x: LEFT + LABEL_WIDTH + FIELD_GAP, width: WIDTH - LABEL_WIDTH - FIELD_GAP };

  function field(label, value) {
    keep(12);
    const start = y;
    paragraph(label, labelStyle);
    const labelEnd = y;
    y = start;
    paragraph(value || 'Pendiente', valueStyle);
    if (y >= start) y = Math.max(y, labelEnd);
    y += FIELD_SPACING;
  }

  function record(group, row) {
    const fields = group.fields.filter(item => !group.singular || !['id', 'title'].includes(item.key))
      .map(item => ({ ...item, value: row[item.key] }));
    if (group === groups.controls) fields.push({ label: 'Pruebas vinculadas', value: controlTests.get(row.id)?.join(', ') });
    if (group.singular) {
      const title = [row.id, row.title].filter(Boolean).join('  |  ');
      if (fields.every(item => item.type !== 'image')) {
        const height = fields.reduce((total, item) => {
          const lines = Math.max(wrap(item.label, labelStyle).length, wrap(item.value || 'Pendiente', valueStyle).length);
          return total + lines * FIELD_LINE + FIELD_SPACING;
        }, wrap(title, RECORD_TITLE).length * RECORD_TITLE.lineHeight + 9);
        keep(height <= BOTTOM - TOP ? Math.max(27, height) : 27);
      } else {
        keep(27);
      }
      paragraph(title, RECORD_TITLE);
      y += 1;
    }
    for (const item of fields) {
      if (item.type === 'image') {
        if (!row.image) { field('Captura', ''); continue; }
        let properties;
        try {
          properties = doc.getImageProperties(row.image);
        } catch {
          throw new Error(`La captura ${row.id} no se puede abrir. Reemplázala en Implementación.`);
        }
        const scale = Math.min(WIDTH / properties.width, 122 / properties.height);
        const width = properties.width * scale;
        const height = properties.height * scale;
        keep(height + 11);
        paragraph(`Captura ${row.id}  |  ${row.title}`, { size: 8.6, lineHeight: 4.4, color: MUTED, bold: true });
        doc.addImage(row.image, 'JPEG', LEFT, y, width, height);
        y += height + 4;
        continue;
      }
      field(item.label, item.value);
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
      doc.setDrawColor(LINE);
      doc.setFont('helvetica', header ? 'bold' : 'normal');
      doc.setFontSize(size);
      lines.forEach((cell, index) => {
        const width = columns[index][2];
        doc.setFillColor(header ? '#e9f4f1' : '#ffffff');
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

  function schedule() {
    paragraph(groups.tasks.title, { size: 12.5, lineHeight: 6.2, color: ACCENT, bold: true });
    y += 2;
    table([['id', 'ID', 13], ['title', 'Tarea e hito', 53], ['owner', 'Responsable y rol', 33], ['dates', 'Cronograma', 34], ['dependencies', 'Depende de', 22], ['status', 'Estado', 21]],
      project.tasks.map(task => ({
        ...task,
        title: `${task.title}\nHito: ${task.milestone || 'Pendiente'}`,
        owner: `${task.owner || 'Pendiente'}\n${task.role}`,
        dates: [task.schedule, `Inicio: ${task.start || 'Pendiente'}`, `Término: ${task.end || 'Pendiente'}`].filter(Boolean).join('\n'),
        dependencies: task.dependencies || 'Ninguna',
      })));
  }

  doc.setProperties({ title: printable(project.project.title), author: printable(project.project.student), subject: `TI3062-${project.listNumber}` });
  doc.setFillColor('#132c39');
  doc.rect(0, 0, 210, 75, 'F');
  doc.setFillColor('#a9e8d3');
  doc.rect(LEFT, 18, 11, 1.3, 'F');
  y = 27;
  paragraph(`TI3062-${project.listNumber}  |  EVALUACIÓN 4`, { size: 11, color: '#a9e8d3', bold: true });
  y += 5;
  paragraph('Informe técnico', { size: 30, lineHeight: 12, color: '#ffffff', bold: true });
  paragraph('Seguridad en infraestructura cloud y redes', { size: 11, lineHeight: 5, color: '#d4e5eb' });
  y = 86;
  keep(25);
  paragraph(project.project.title, { size: 19, lineHeight: 8, bold: true });
  y += 7;
  field('Estudiante', project.project.student);
  field('Número de lista', project.listNumber);
  field('Fecha de generación', date);
  field('URL del sistema', project.project.site);
  field('URL del repositorio', project.project.repository);
  if (draft) field('Estado del documento', 'Borrador con datos pendientes para la entrega.');

  heading('Contenido');
  const contents = sections.map(([, , title], index) => {
    keep(7);
    const entry = { page: doc.getNumberOfPages(), y };
    paragraph(`${index + 1}  ${title}`, { size: 10, lineHeight: 6, color: INK });
    return entry;
  });

  const firstPages = [];
  for (const [index, [, , title, keys]] of sections.entries()) {
    activeSection = `${index + 1}  ${title}`;
    page();
    firstPages.push(doc.getNumberOfPages());
    heading(activeSection);
    if (keys.includes('tasks')) {
      const summary = summarize(project);
      field('Avance', `${summary.progress}% de tareas completadas. ${Object.entries(summary.byStatus).map(([label, count]) => `${label}: ${count}`).join(' / ')}`);
    }
    if (keys.includes('providers') && project.providers.length) {
      table([['title', 'Proveedor', 23], ['services', 'Servicios', 40], ['security', 'Seguridad', 38], ['availability', 'Disponibilidad', 39], ['cost', 'Costo mensual', 36]], project.providers);
    }
    if (keys.includes('tests')) field('Pruebas obligatorias', `${review.tested} de 8 con resultado y captura de AWS Academy registrados.`);
    if (keys.includes('logs')) field('Revisión de evidencias', review.rows.find(row => row.key === 'implementacion').hint);
    for (const key of keys) {
      const group = groups[key];
      const rows = group.singular ? project[key] : [project[key]];
      if (key === 'tasks' && rows.length) { schedule(); continue; }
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

  for (const [index, entry] of contents.entries()) {
    doc.setPage(entry.page);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(ACCENT);
    doc.text(String(firstPages[index]), LEFT + WIDTH, entry.y, { align: 'right', baseline: 'top' });
    doc.link(LEFT, entry.y, WIDTH, 5.5, { pageNumber: firstPages[index] });
  }

  const count = doc.getNumberOfPages();
  for (let index = 1; index <= count; index++) {
    doc.setPage(index);
    doc.setDrawColor(LINE);
    doc.line(LEFT, 283, LEFT + WIDTH, 283);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(MUTED);
    doc.text(`TI3062-${project.listNumber}${draft ? '  |  Borrador' : ''}`, LEFT, 288);
    doc.text(`${index} / ${count}`, LEFT + WIDTH, 288, { align: 'right' });
    if (pageSections.has(index)) {
      doc.line(LEFT, 15, LEFT + WIDTH, 15);
      doc.text(printable(pageSections.get(index)), LEFT, 12);
    }
  }
  return doc;
}
