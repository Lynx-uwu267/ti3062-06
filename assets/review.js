import { IMPLEMENTATION_AREAS, LIST_NUMBER, parseIds } from './model.js';

export const requiredTests = Array.from({ length: 8 }, (_, index) => `P${index + 1}`);

function correctUrl(value, host, expectedPath) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === host && expectedPath.test(url.pathname);
  } catch {
    return false;
  }
}

export function reviewProject(project) {
  const attachment = new Map(project.evidence.filter(item => item.image).map(item => [item.id, item]));
  const awsAttachment = value => parseIds(value).some(id => attachment.get(id)?.environment === 'AWS Academy');
  const awsTestReady = test => test?.status !== 'Pendiente' && test?.date && test?.objective && test?.command &&
    test?.expected && test?.actual && test?.controls && awsAttachment(test.evidence) &&
    (test.status !== 'Fallida' || project.findings.some(item => parseIds(item.tests).includes(test.id) && item.details && item.action));
  const awsTests = requiredTests.map(id => {
    const test = project.tests.find(record => record.id === id);
    return { id, status: test?.status || 'Pendiente', complete: Boolean(awsTestReady(test)) };
  });
  const tested = awsTests.filter(test => test.complete).length;
  const categories = new Set(project.requirements.map(item => item.category));
  const datedTasks = project.tasks.filter(task => task.owner && task.start && task.end && project.milestones.some(milestone => milestone.title === task.milestone)).length;
  const priced = project.providers.filter(provider => provider.cost && provider.source && provider.assumptions).length;
  const coveredControls = project.controls.filter(control => control.risk && control.point && control.requirements && control.reason).length;
  const linkedRequirements = new Set(project.controls.flatMap(control => parseIds(control.requirements)));
  const unlinkedRequirements = project.requirements.filter(requirement => !linkedRequirements.has(requirement.id));
  const awsLogs = project.logs.filter(log => log.date && log.owner && log.command && log.reason && awsAttachment(log.evidence));
  const areas = new Set(awsLogs.map(log => log.area));
  const missingAreas = IMPLEMENTATION_AREAS.filter(area => !areas.has(area));
  const implementationReady = !missingAreas.length && Object.values(project.architecture).every(Boolean);
  const targetHost = `ti3062-${LIST_NUMBER}.pages.dev`;
  const repositoryPath = new RegExp(`^/[^/]+/ti3062-${LIST_NUMBER}/?$`, 'i');

  const rows = [
    ['resumen', 'Portada', 'Completa el estudiante y las URL de entrega de Cloudflare Pages y GitHub.',
      project.project.student && correctUrl(project.project.site, targetHost, /^\/$/) && correctUrl(project.project.repository, 'github.com', repositoryPath)],
    ['planificacion', 'Planificación y cronograma', `${datedTasks} de ${project.tasks.length} tareas con fechas, responsable e hito. Revisa las fechas de los hitos.`,
      datedTasks > 0 && datedTasks === project.tasks.length && project.milestones.every(item => item.due && item.goal)],
    ['requisitos', 'Problemática y requerimientos', 'Verifica el contexto y los criterios de aceptación de RF y RNF.',
      Object.values(project.context).every(Boolean) && ['Funcional', 'Seguridad', 'Disponibilidad', 'Rendimiento'].every(category => categories.has(category)) &&
      project.requirements.every(item => item.details && item.acceptance)],
    ['cloud', 'Alternativas cloud', `${priced} de ${project.providers.length} proveedores con costo, fuente y supuestos registrados. Incluye AWS y justifica la selección.`,
      priced >= 2 && priced === project.providers.length && project.providers.some(provider => /\bAWS\b/i.test(provider.title)) &&
      project.providers.every(item => item.services && item.security && item.availability && item.benefits && item.limitations && item.risks) &&
      project.choice.reason && project.choice.requirements && project.choice.governance],
    ['controles', 'Controles NIST', unlinkedRequirements.length
      ? `Requisitos sin control NIST vinculado: ${unlinkedRequirements.map(requirement => requirement.id).join(', ')}.`
      : `${coveredControls} de ${project.controls.length} controles con riesgo, aplicación, justificación y requisito vinculado.`,
      coveredControls >= 3 && coveredControls === project.controls.length && !unlinkedRequirements.length],
    ['implementacion', 'Implementación y evidencias', missingAreas.length
      ? `Áreas por evidenciar en AWS Academy: ${missingAreas.join(', ')}. Registra también la región y la zona.`
      : 'Seis áreas con evidencias de AWS Academy. Revisa la región, la zona y el detalle de la topología.', implementationReady],
    ['validacion', 'Validación P1–P8', `${tested} de 8 pruebas obligatorias con resultado y captura de AWS Academy. Vincula un hallazgo y una mejora a cada falla.`,
      tested === 8 && project.findings.every(item => item.details && item.action)],
    ['cierre', 'Evaluación final', 'Completa CIA, Gobierno TI, impacto y medidas para los riesgos residuales confirmados.',
      implementationReady && tested === 8 && Object.values(project.conclusion).every(Boolean) && project.risks.length > 0 &&
      project.risks.every(item => item.status !== 'Propuesto' && item.impact && item.action && item.owner && item.controls)],
  ].map(([key, title, hint, complete]) => ({ key, title, hint, complete: Boolean(complete) }));

  return { rows, awsTests, tested, pending: rows.filter(row => !row.complete) };
}
