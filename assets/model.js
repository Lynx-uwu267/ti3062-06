export const LIST_NUMBER = '06';
export const PROJECT_FILE = `proyecto-${LIST_NUMBER}.json`;
export const IMAGE_LIMIT = 500_000;
export const PROJECT_LIMIT = 32_000_000;
export const IMPLEMENTATION_AREAS = ['Red y Security Groups', 'Accesos y endurecimiento', 'Portal y base de datos', 'Auditoría', 'Disponibilidad', 'Respaldo y restauración'];

const line = (key, label, required = false) => ({ key, label, required });
const text = (key, label, required = false) => ({ ...line(key, label, required), type: 'textarea' });
const date = (key, label) => ({ ...line(key, label), type: 'date' });
const url = (key, label) => ({ ...line(key, label), type: 'url' });
const select = (key, label, options) => ({ ...line(key, label, true), type: 'select', options });
const environment = { ...select('environment', 'Entorno de la captura', ['Local', 'AWS Academy', 'Publicación']), required: false };
const ids = (key, label, collection, required = false) => ({ ...line(key, label, required), ref: collection });

export const groups = {
  project: { title: 'Portada del proyecto', fields: [line('title', 'Título', true), line('student', 'Estudiante'), url('site', 'URL del sistema'), url('repository', 'URL del repositorio')] },
  context: { title: 'Contexto y alcance', fields: [text('problem', 'Problemática', true), text('actors', 'Actores'), text('processes', 'Procesos afectados'), text('needs', 'Necesidades críticas'), text('features', 'Características clave'), text('dependencies', 'Dependencias'), text('limitations', 'Limitaciones')] },
  choice: { title: 'Selección de proveedor', fields: [line('provider', 'Proveedor seleccionado', true), text('reason', 'Justificación'), ids('requirements', 'RF/RNF asociados', 'requirements'), text('governance', 'Implicancias para Gobierno TI')] },
  architecture: { title: 'Topología y configuración', fields: [line('region', 'Región AWS'), line('zone', 'Zona de disponibilidad'), text('network', 'Red y rutas'), text('instances', 'Instancias y servicios'), text('rules', 'Reglas de Security Groups'), text('hardening', 'Endurecimiento de Ubuntu Server'), text('availability', 'Justificación y medidas de disponibilidad'), text('backup', 'Respaldo, restauración y snapshots')] },
  conclusion: { title: 'Análisis CIA y Gobierno TI', fields: [text('confidentiality', 'Confidencialidad y controles asociados'), text('integrity', 'Integridad y controles asociados'), text('availability', 'Disponibilidad y controles asociados'), text('governance', 'Identidad, acceso, monitoreo, continuidad y respaldo')] },
  milestones: { title: 'Hitos', singular: 'hito', fields: [line('title', 'Hito', true), date('due', 'Fecha objetivo'), text('goal', 'Criterio para completar el hito')] },
  tasks: { title: 'Tareas y cronograma', singular: 'tarea', fields: [line('id', 'ID de tarea', true), line('title', 'Tarea', true), line('owner', 'Responsable'), select('role', 'Rol', ['Administración', 'Desarrollo', 'Auditoría']), line('schedule', 'Jornada del plan'), date('start', 'Inicio'), date('end', 'Término'), line('milestone', 'Hito'), ids('dependencies', 'Tareas de las que depende', 'tasks'), select('status', 'Estado', ['Pendiente', 'En curso', 'Bloqueada', 'Completada'])] },
  requirements: { title: 'Requerimientos funcionales y no funcionales', singular: 'requerimiento', fields: [line('id', 'RF-XX o RNF-XX', true), line('title', 'Requerimiento', true), select('category', 'Categoría', ['Funcional', 'Seguridad', 'Disponibilidad', 'Rendimiento']), text('details', 'Detalle'), text('acceptance', 'Criterio de aceptación')] },
  providers: { title: 'Alternativas cloud', singular: 'alternativa', fields: [line('title', 'Proveedor', true), text('services', 'Servicios equivalentes'), text('security', 'Seguridad'), text('availability', 'Disponibilidad'), line('cost', 'Costo mensual estimado y moneda'), url('source', 'Calculadora oficial o enlace a estimación'), text('assumptions', 'Región, configuración y supuestos de costo'), text('benefits', 'Beneficios'), text('limitations', 'Limitaciones'), text('risks', 'Riesgos')] },
  controls: { title: 'Controles NIST SP 800-53 Rev. 5', singular: 'control', fields: [line('id', 'Código NIST', true), line('title', 'Control', true), text('risk', 'Riesgo mitigado'), text('point', 'Componente y punto de aplicación'), select('layer', 'Capa', ['Identidad', 'Red', 'Aplicación', 'Proveedor']), ids('requirements', 'RF/RNF relacionados', 'requirements', true), text('reason', 'Justificación e integración'), select('status', 'Estado', ['Planificado', 'Implementado', 'Verificado'])] },
  logs: { title: 'Bitácora de implementación', singular: 'entrada', fields: [date('date', 'Fecha'), line('title', 'Configuración realizada', true), { ...select('area', 'Área de implementación', IMPLEMENTATION_AREAS), required: false }, line('owner', 'Responsable'), text('command', 'Comando o archivo modificado'), text('reason', 'Justificación'), ids('tasks', 'Tareas relacionadas', 'tasks'), ids('controls', 'Controles relacionados', 'controls'), ids('evidence', 'Evidencias', 'evidence')] },
  evidence: { title: 'Evidencias', singular: 'evidencia', fields: [line('id', 'ID de evidencia', true), line('title', 'Título', true), environment, text('description', 'Descripción', true), ids('tasks', 'Tareas relacionadas', 'tasks'), ids('controls', 'Controles relacionados', 'controls'), { key: 'image', label: 'Captura PNG, JPEG o WebP', type: 'image' }] },
  tests: { title: 'Pruebas de validación', singular: 'prueba', fields: [line('id', 'ID de prueba', true), line('title', 'Prueba', true), date('date', 'Fecha de ejecución'), text('objective', 'Objetivo'), text('command', 'Comando o procedimiento ejecutado'), text('expected', 'Resultado esperado'), text('actual', 'Resultado obtenido'), select('status', 'Estado', ['Pendiente', 'Aprobada', 'Fallida']), ids('controls', 'Controles NIST relacionados', 'controls', true), ids('evidence', 'Capturas y otras evidencias', 'evidence')] },
  findings: { title: 'Hallazgos', singular: 'hallazgo', fields: [line('title', 'Hallazgo', true), select('category', 'Clasificación', ['Falla', 'Desviación', 'Comportamiento esperado', 'Riesgo']), text('details', 'Descripción e impacto'), ids('tests', 'Pruebas relacionadas', 'tests'), ids('requirements', 'RF/RNF asociados', 'requirements', true), ids('controls', 'Controles asociados', 'controls', true), text('action', 'Corrección o mejora')] },
  risks: { title: 'Riesgos residuales', singular: 'riesgo', fields: [line('title', 'Riesgo', true), text('impact', 'Impacto en CIA y continuidad'), text('likelihood', 'Probabilidad y justificación'), text('action', 'Acción de mejora'), line('owner', 'Responsable'), date('due', 'Fecha objetivo'), ids('controls', 'Controles NIST asociados a la mejora', 'controls', true), select('status', 'Estado', ['Propuesto', 'Abierto', 'En tratamiento', 'Cerrado'])] },
};

export const sections = [
  ['planificacion', 'Planificación', 'Planificación y gestión', ['milestones', 'tasks']],
  ['requisitos', 'Problemática y requisitos', 'Problemática y requerimientos', ['context', 'requirements']],
  ['cloud', 'Alternativas cloud', 'Alternativas cloud y selección', ['providers', 'choice']],
  ['controles', 'Controles NIST', 'Controles NIST', ['controls']],
  ['implementacion', 'Implementación', 'Implementación y evidencias', ['architecture', 'logs', 'evidence']],
  ['validacion', 'Validación', 'Validación y hallazgos', ['tests', 'findings']],
  ['cierre', 'Evaluación final', 'Evaluación final', ['conclusion', 'risks']],
];

export function parseIds(value) {
  return String(value ?? '').split(',').map(id => id.trim().toUpperCase()).filter(Boolean);
}

export function safeUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
  } catch {
    return '';
  }
}

export function isImage(value) {
  return typeof value === 'string' && value.length <= IMAGE_LIMIT && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value);
}

function isDate(value) {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

export function validateProject(source) {
  if (!source || source.version !== 1 || source.listNumber !== LIST_NUMBER) {
    throw new Error(`Se requiere un JSON de la lista ${LIST_NUMBER}, versión 1.`);
  }
  const project = { version: 1, listNumber: LIST_NUMBER };
  for (const [key, group] of Object.entries(groups)) {
    const incoming = source[key];
    const records = group.singular ? incoming : [incoming];
    if (!Array.isArray(records) || records.length > 500) throw new Error(`${group.title}: colección inválida.`);
    const usedIds = new Set();
    const cleaned = records.map((record, index) => {
      if (!record || typeof record !== 'object' || Array.isArray(record)) {
        throw new Error(`${group.title}: registro ${index + 1} inválido.`);
      }
      const row = {};
      for (const field of group.fields) {
        let value = record[field.key] ?? '';
        const invalid = typeof value !== 'string' || (field.required && !value.trim()) ||
          (field.options && value && !field.options.includes(value)) ||
          (field.type === 'image' && value && !isImage(value)) ||
          (field.type !== 'image' && value.length > 12000) ||
          (field.type === 'url' && value && !safeUrl(value)) ||
          (field.type === 'date' && value && !isDate(value));
        if (invalid) throw new Error(`${group.title}, registro ${index + 1}: revisa ${field.label}.`);
        value = value.trim();
        if (field.key === 'id') {
          value = value.toUpperCase();
          if (usedIds.has(value) || value.includes(',')) throw new Error(`${group.title}: ID duplicado o inválido (${value}).`);
          usedIds.add(value);
        }
        if (field.ref) {
          value = [...new Set(parseIds(value))].join(', ');
          if (field.required && !value) throw new Error(`${group.title}, registro ${index + 1}: revisa ${field.label}.`);
        }
        row[field.key] = value;
      }
      if (key === 'requirements' && (!/^RN?F-\d{2,}$/.test(row.id) || row.id.startsWith('RF-') !== (row.category === 'Funcional'))) {
        throw new Error('Usa RF-XX para requerimientos funcionales y RNF-XX para los no funcionales.');
      }
      if (key === 'tasks' && row.start && row.end && row.start > row.end) throw new Error(`${row.id}: el término debe ser posterior o igual al inicio.`);
      if (key === 'evidence' && !row.tasks && !row.controls) throw new Error(`${row.id}: vincula la evidencia a una tarea o control.`);
      if (key === 'evidence' && !row.environment && row.id.startsWith('E-LOCAL-')) row.environment = 'Local';
      return row;
    });
    project[key] = group.singular ? cleaned : cleaned[0];
  }
  for (const [key, group] of Object.entries(groups)) {
    const records = group.singular ? project[key] : [project[key]];
    for (const field of group.fields.filter(field => field.ref)) {
      const known = new Set(project[field.ref].map(row => row.id));
      for (const row of records) {
        const unknown = parseIds(row[field.key]).filter(id => !known.has(id) || (key === 'tasks' && id === row.id));
        if (unknown.length) throw new Error(`${row.id || row.title || group.title}: referencia inválida en ${field.label} (${unknown.join(', ')}).`);
      }
    }
  }
  if (JSON.stringify(project).length > PROJECT_LIMIT) throw new Error('El proyecto supera el límite de almacenamiento. Reduce el tamaño o la cantidad de capturas.');
  return project;
}

export function summarize(project) {
  const byStatus = Object.fromEntries(groups.tasks.fields.at(-1).options.map(status => [status, 0]));
  for (const task of project.tasks) byStatus[task.status]++;
  return {
    byStatus,
    progress: project.tasks.length ? Math.round(100 * byStatus.Completada / project.tasks.length) : 0,
    implemented: project.controls.filter(control => control.status !== 'Planificado').length,
    passed: project.tests.filter(test => test.status === 'Aprobada').length,
    failed: project.tests.filter(test => test.status === 'Fallida').length,
    openRisks: project.risks.filter(risk => ['Abierto', 'En tratamiento'].includes(risk.status)).length,
  };
}
