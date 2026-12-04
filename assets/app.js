import { groups, sections, LIST_NUMBER, PROJECT_FILE, IMAGE_LIMIT, PROJECT_LIMIT, parseIds, safeUrl, validateProject, summarize } from './model.js';
import { createReport } from './report.js';
import { reviewProject } from './review.js';
import { readLegacyProject, readProject, writeProject } from './storage.js';

const steps = [['resumen', 'Resumen'], ...sections, ['documento', 'Documento']];
const updates = new BroadcastChannel(`ti3062-${LIST_NUMBER}:cambios`);
const byId = id => document.getElementById(id);
const view = byId('view');
const nav = byId('navigation');
const editor = byId('editor');
const form = byId('record-form');
let project;
let editing;
let revision;

function element(tag, value = '', className = '') {
  const item = document.createElement(tag);
  if (value) item.textContent = value;
  if (className) item.className = className;
  return item;
}

function button(label, action, style = 'secondary') {
  const item = element('button', label, `button ${style}`);
  item.type = 'button';
  item.addEventListener('click', action);
  return item;
}

function stageLink([stage, label], style) {
  const link = element('a', label, style ? `button ${style}` : '');
  link.href = `#${stage}`;
  return link;
}

function stageNavigation(key) {
  const index = steps.findIndex(step => step[0] === key);
  const links = element('nav', '', 'stage-navigation');
  links.setAttribute('aria-label', 'Navegación del asistente');
  if (index > 0) links.append(stageLink(steps[index - 1], 'secondary'));
  if (index < steps.length - 1) links.append(stageLink(steps[index + 1], 'primary'));
  return links;
}

function badge(value) {
  const mark = element('span', value, 'badge');
  if (['Completada', 'Aprobada', 'Verificado', 'Cerrado', 'Registrado'].includes(value)) mark.dataset.tone = 'success';
  if (['Pendiente', 'Borrador', 'En curso'].includes(value)) mark.dataset.tone = 'pending';
  if (['Fallida', 'Bloqueada', 'Abierto'].includes(value)) mark.dataset.tone = 'danger';
  return mark;
}

function notify(value, error = false) {
  const message = byId('message');
  message.dataset.error = String(error);
  message.hidden = !value;
  message.textContent = value;
}

async function save(value) {
  const validated = validateProject(value);
  revision = await writeProject(validated, revision);
  project = validated;
  updates.postMessage(revision);
}

function details(group, record) {
  const list = element('dl');
  for (const field of group.fields) {
    const value = record[field.key];
    const entry = element('dd', value && !['url', 'image'].includes(field.type) ? value : '');
    if (!value) entry.append(element('span', 'Pendiente', 'muted'));
    if (value && field.type === 'url') {
      const link = element('a', value);
      link.href = safeUrl(value);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      entry.append(link);
    }
    if (value && field.type === 'image') {
      const image = element('img');
      image.loading = 'lazy';
      image.src = value;
      image.alt = record.title;
      entry.append(image);
    }
    list.append(element('dt', field.label), entry);
  }
  return list;
}

function card(title, action) {
  const section = element('section', '', 'card');
  const head = element('header');
  head.append(element('h2', title));
  if (action) head.append(action);
  section.append(head);
  return section;
}

function comparison(rows) {
  const wrap = element('div', '', 'table-wrap');
  wrap.tabIndex = 0;
  wrap.setAttribute('aria-label', 'Tabla comparativa cloud');
  const table = element('table');
  const columns = [['title', 'Proveedor'], ['services', 'Servicios'], ['security', 'Seguridad'], ['availability', 'Disponibilidad'], ['cost', 'Costo mensual'], ['risks', 'Riesgos']];
  const head = table.createTHead().insertRow();
  for (const [, label] of columns) {
    const cell = element('th', label);
    cell.scope = 'col';
    head.append(cell);
  }
  const tbody = table.createTBody();
  for (const record of rows) {
    const row = tbody.insertRow();
    for (const [key] of columns) row.append(element('td', record[key] || 'Pendiente'));
  }
  wrap.append(table);
  return wrap;
}

function groupCard(key) {
  const group = groups[key];
  const panel = card(group.title, group.singular ? button(`Añadir ${group.singular}`, () => openEditor(key)) : button('Editar', () => openEditor(key)));
  if (!group.singular) {
    panel.append(details(group, project[key]));
    return panel;
  }
  if (!project[key].length) panel.append(element('p', 'Aún no hay registros.', 'empty'));
  if (key === 'providers' && project[key].length) panel.append(comparison(project[key]));
  const records = element('div', '', 'record-list');
  project[key].forEach((record, index) => {
    const panel = element('details', '', 'record');
    const summary = element('summary', [record.id, record.title].filter(Boolean).join(' · '));
    if (record.status || record.category) summary.append(badge(record.status || record.category));
    const body = element('div', '', 'record-body');
    body.append(details(group, record), button('Editar', () => openEditor(key, index)));
    panel.append(summary, body);
    records.append(panel);
  });
  if (project[key].length >= 10) {
    const label = element('label', '', 'record-search');
    const input = element('input');
    input.type = 'search';
    input.placeholder = 'Filtrar por ID, título o estado';
    const count = element('p', '', 'empty');
    count.setAttribute('role', 'status');
    count.hidden = true;
    const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
    input.addEventListener('input', () => {
      const query = normalize(input.value.trim());
      let found = 0;
      for (const item of records.children) {
        item.hidden = !normalize(item.querySelector('summary').textContent).includes(query);
        if (!item.hidden) found++;
      }
      count.hidden = !query;
      count.textContent = `${found} de ${records.children.length} registros`;
    });
    label.append(element('span', `Buscar en ${group.title.toLowerCase()}`), input);
    panel.append(label, count);
  }
  panel.append(records);
  return panel;
}

function dashboard() {
  const stats = summarize(project);
  const review = reviewProject(project);
  const hero = element('section', '', 'hero');
  const heading = element('div', '', 'hero-content');
  const actions = element('div', '', 'hero-actions');
  actions.append(stageLink(['documento', 'Preparar informe'], 'primary'), button('Editar portada', () => openEditor('project')));
  heading.append(element('span', `Evaluación 4 · TI3062-${LIST_NUMBER}`, 'eyebrow'), element('h1', project.project.title), element('p', project.context.problem), actions);
  const verification = element('aside', '', 'hero-verification');
  verification.append(element('h2', 'Pruebas de AWS'), element('p', `${review.tested} de 8 con evidencia`, 'verification-count'));
  const testList = element('ul', '', 'test-pills');
  for (const test of review.awsTests) {
    const item = element('li', test.id);
    item.dataset.complete = String(test.complete);
    item.title = `${test.id} · ${test.status}${test.complete ? ' · evidencia registrada' : ' · evidencia pendiente'}`;
    testList.append(item);
  }
  verification.append(testList, stageLink(['validacion', 'Ver validación']));
  hero.append(heading, verification);
  const metrics = element('section', '', 'metrics');
  metrics.setAttribute('aria-label', 'Indicadores del proyecto');
  for (const [value, label] of [[`${stats.progress}%`, 'Avance de tareas'], [stats.implemented, 'Controles implementados'], [stats.passed, 'Pruebas aprobadas'], [stats.failed, 'Pruebas fallidas'], [stats.openRisks, 'Riesgos residuales abiertos']]) {
    const metric = element('div', '', 'metric');
    metric.append(element('span', label), element('strong', String(value)));
    metrics.append(metric);
  }
  const grid = element('div', '', 'grid');
  const tasks = card('Tareas por estado', stageLink(['planificacion', 'Ver planificación'], 'secondary'));
  const meter = element('progress');
  meter.value = stats.progress;
  meter.max = 100;
  meter.setAttribute('aria-label', 'Porcentaje de tareas completadas');
  const states = element('ul', '', 'line-list');
  for (const [status, total] of Object.entries(stats.byStatus)) {
    const row = element('li');
    row.append(element('span', status), element('strong', String(total)));
    states.append(row);
  }
  tasks.append(meter, states);
  const remaining = card('Hitos del proyecto');
  remaining.classList.add('milestones-card');
  const list = element('ul', '', 'milestones-list');
  for (const milestone of project.milestones) {
    const row = element('li');
    row.append(element('span', milestone.title), badge(milestone.due || 'Fecha pendiente'));
    list.append(row);
  }
  remaining.append(list);
  if (!project.milestones.length) remaining.append(element('p', 'Aún no hay hitos.', 'empty'));
  const preparation = card('Estado del informe', badge(review.pending.length ? 'Borrador' : 'Registrado'));
  preparation.append(element('p', `${review.rows.length - review.pending.length} de ${review.rows.length} apartados con los datos revisados.`, 'muted'));
  const pending = element('ul', '', 'line-list');
  for (const row of review.pending.slice(0, 3)) {
    const item = element('li');
    item.append(stageLink([row.key, row.title]));
    pending.append(item);
  }
  preparation.append(pending, stageLink(['documento', 'Revisar informe'], 'secondary'));
  grid.append(tasks, preparation, remaining);
  return [hero, metrics, grid];
}

function route() {
  const key = location.hash.slice(1);
  return steps.some(step => step[0] === key) ? key : 'resumen';
}

function documentView() {
  const review = reviewProject(project);
  const heading = element('div', '', 'section-head');
  heading.append(element('h1', 'Documento técnico'), element('p', 'El informe se genera desde los registros guardados del proyecto.'));
  const reviewCard = card('Revisión para la entrega', badge(review.pending.length ? 'Borrador' : 'Registrado'));
  const list = element('ol', '', 'report-checks');
  for (const [index, row] of review.rows.entries()) {
    const item = element('li', '', 'report-check');
    const content = element('div');
    content.append(stageLink([row.key, row.title]), element('p', row.hint));
    item.append(element('span', String(index).padStart(2, '0'), 'check-index'), content, badge(row.complete ? 'Registrado' : 'Pendiente'));
    list.append(item);
  }
  const footer = element('div', '', 'report-actions');
  footer.append(element('p', review.pending.length ? 'El PDF incluirá los datos disponibles y señalará los apartados pendientes.' : 'La revisión de campos está completa. Comprueba las URL de entrega antes de la defensa.'), button('Generar PDF', generatePdf, 'primary'));
  reviewCard.append(list, footer);
  return [heading, reviewCard, stageNavigation('documento')];
}

function render() {
  if (!project) return;
  const key = route();
  for (const link of nav.querySelectorAll('a')) {
    if (link.hash === `#${key}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (key === 'resumen') {
    byId('breadcrumb').textContent = 'Resumen';
    view.replaceChildren(...dashboard(), stageNavigation(key));
    return;
  }
  if (key === 'documento') {
    byId('breadcrumb').textContent = 'Documento';
    view.replaceChildren(...documentView());
    return;
  }
  const [, label, title, keys] = sections.find(section => section[0] === key);
  byId('breadcrumb').textContent = label;
  const heading = element('div', '', 'section-head');
  heading.append(element('h1', title));
  const stack = element('div', '', 'stack');
  stack.append(...keys.map(groupCard));
  view.replaceChildren(heading, stack, stageNavigation(key));
}

function inputFor(field, record) {
  const value = record[field.key] ?? '';
  const input = element(field.options ? 'select' : field.type === 'textarea' ? 'textarea' : 'input');
  input.name = field.key;
  input.id = `field-${field.key}`;
  input.required = Boolean(field.required);
  if (field.type === 'image') {
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/webp';
    return input;
  }
  if (field.options) {
    if (!field.required) input.append(new Option('Selecciona una opción', ''));
    for (const option of field.options) input.append(element('option', option));
  } else {
    if (input.tagName === 'INPUT') input.type = field.type || 'text';
    input.maxLength = 12000;
  }
  input.value = value || (field.required ? field.options?.[0] : '') || '';
  return input;
}

function openEditor(key, index) {
  const group = groups[key];
  const record = group.singular ? project[key][index] || {} : project[key];
  editing = { key, index, record };
  byId('editor-title').textContent = group.singular ? `${index === undefined ? 'Añadir' : 'Editar'} ${group.singular}` : `Editar ${group.title.toLowerCase()}`;
  byId('editor-error').hidden = true;
  byId('remove').hidden = index === undefined;
  const inputs = group.fields.map(field => {
    const label = element('label', '', 'field');
    label.htmlFor = `field-${field.key}`;
    const title = element('span', field.label);
    title.id = `label-${field.key}`;
    const input = inputFor(field, record);
    input.setAttribute('aria-labelledby', title.id);
    label.append(title, input);
    const hints = [];
    if (field.ref) {
      const known = project[field.ref].filter(row => field.ref !== key || row.id !== record.id).map(row => row.id);
      hints.push(known.length ? `IDs separados por comas. Disponibles: ${known.join(', ')}` : 'Añade primero el registro que deseas vincular.');
    }
    if (field.type === 'image') {
      hints.push('Usa una captura sin llaves privadas, secretos MFA, códigos QR ni códigos de emergencia.');
      if (record.image) hints.push('Hay una captura guardada. Selecciona otra para reemplazarla.');
    }
    if (hints.length) {
      const hint = element('small', hints.join(' '));
      hint.id = `hint-${field.key}`;
      input.setAttribute('aria-describedby', hint.id);
      label.append(hint);
    }
    return label;
  });
  byId('fields').replaceChildren(...inputs);
  editor.showModal();
}

async function imageData(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 15_000_000) throw new Error('Selecciona una imagen PNG, JPEG o WebP de hasta 15 MB.');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [.86, .72, .55, .38, .24]) {
      const data = canvas.toDataURL('image/jpeg', quality);
      if (data.length <= IMAGE_LIMIT) return data;
    }
    throw new Error('La captura sigue siendo muy grande. Recorta el área relevante e inténtalo de nuevo.');
  } finally {
    bitmap.close();
  }
}

function editorError(error) {
  const target = byId('editor-error');
  target.textContent = error.message;
  target.hidden = false;
  target.scrollIntoView({ block: 'nearest' });
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const previous = project;
  const { key, index, record: original } = editing;
  const submit = byId('save');
  if (submit.disabled) return;
  submit.disabled = true;
  try {
    const data = new FormData(form);
    const record = {};
    for (const field of groups[key].fields) {
      const value = data.get(field.key);
      record[field.key] = field.type === 'image' ? (value?.size ? await imageData(value) : original.image || '') : value.trim();
    }
    if (previous !== project) return;
    const next = structuredClone(project);
    if (!groups[key].singular) next[key] = record;
    else if (index === undefined) next[key].push(record);
    else {
      next[key][index] = record;
      const newId = record.id?.toUpperCase();
      if (original.id && newId && original.id !== newId) {
        for (const [groupKey, group] of Object.entries(groups)) {
          for (const field of group.fields.filter(field => field.ref === key)) {
            for (const row of group.singular ? next[groupKey] : [next[groupKey]]) {
              row[field.key] = parseIds(row[field.key]).map(id => id === original.id ? newId : id).join(', ');
            }
          }
        }
      }
    }
    await save(next);
    editor.close();
    render();
    notify('Cambios guardados en este navegador.');
  } catch (error) {
    editorError(error);
  } finally {
    submit.disabled = false;
  }
});

byId('editor-close').addEventListener('click', () => { if (!byId('save').disabled) editor.close(); });
editor.addEventListener('cancel', event => { if (byId('save').disabled) event.preventDefault(); });
byId('remove').addEventListener('click', async () => {
  if (byId('save').disabled || !confirm('¿Eliminar este registro del proyecto?')) return;
  const submit = byId('save');
  submit.disabled = true;
  const next = structuredClone(project);
  next[editing.key].splice(editing.index, 1);
  try {
    await save(next);
    editor.close();
    render();
    notify('Registro eliminado.');
  } catch (error) {
    editorError(error);
  } finally {
    submit.disabled = false;
  }
});

function download(blob, filename) {
  const href = URL.createObjectURL(blob);
  const link = element('a');
  link.href = href;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

byId('import').addEventListener('click', () => byId('json-file').click());
byId('json-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    if (file.size > 2 * PROJECT_LIMIT) throw new Error('El archivo excede el tamaño admitido.');
    const next = validateProject(JSON.parse(await file.text()));
    if (!confirm('¿Reemplazar los datos actuales con los del archivo importado?')) return;
    await save(next);
    render();
    notify('Proyecto completo importado y guardado.');
  } catch (error) {
    notify(`Error al importar. ${error.message}`, true);
  }
});

byId('export').addEventListener('click', () => {
  download(new Blob([JSON.stringify(project, null, 2) + '\n'], { type: 'application/json' }), PROJECT_FILE);
  notify('Archivo JSON exportado.');
});

function generatePdf() {
  try {
    const doc = createReport(project);
    download(doc.output('blob'), `informe-ti3062-${LIST_NUMBER}.pdf`);
    notify('PDF generado desde los datos guardados.');
  } catch (error) {
    notify(`Error al generar el PDF. ${error.message}`, true);
  }
}
byId('download').addEventListener('click', generatePdf);

nav.replaceChildren(...steps.map(step => stageLink(step)));
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  byId('principal').focus();
});
window.addEventListener('hashchange', () => {
  notify('');
  render();
  const heading = view.querySelector('h1');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
  window.scrollTo(0, 0);
});
updates.addEventListener('message', async () => {
  if (!project) return;
  try {
    const saved = await readProject();
    if (!saved || revision === saved.revision) return;
    project = validateProject(saved.project);
    revision = saved.revision;
    if (editor.open) {
      editor.close();
      editing = undefined;
    }
    render();
    notify('Se cargaron los cambios guardados por otra pestaña.');
  } catch (error) {
    notify(error.message, true);
  }
});

async function start() {
  let initial;
  try {
    const saved = await readProject();
    revision = saved?.revision;
    const existing = saved?.project ?? readLegacyProject();
    if (existing) initial = validateProject(existing);
  } catch {
    notify('No se pudo leer la copia guardada. Puedes recuperar un respaldo con Importar JSON.', true);
  }
  try {
    if (!initial) {
      const response = await fetch(`data/${PROJECT_FILE}`);
      if (!response.ok) throw new Error('No se pudo cargar el archivo inicial.');
      initial = validateProject(await response.json());
    }
    project = initial;
    render();
    for (const id of ['import', 'export', 'download']) byId(id).disabled = false;
  } catch (error) {
    view.replaceChildren(element('p', `No se pudo abrir el proyecto. ${error.message}`, 'error'));
  } finally {
    view.removeAttribute('aria-busy');
  }
}

await start();
