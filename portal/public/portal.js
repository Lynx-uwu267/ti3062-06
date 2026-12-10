const byId = id => document.getElementById(id);
const loanForm = byId('loan-form');
const equipmentForm = byId('equipment-form');
const equipmentSelect = byId('loan-equipment');
const loanDate = byId('loan-date');
const dueDate = byId('loan-due');
const refreshButton = byId('refresh');
const operatorAccess = byId('operator-access');
const operatorToken = byId('operator-token');
const dateText = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeZone: 'UTC' });
const currentDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Santiago', dateStyle: 'short' });

function message(id, text, error = false) {
  const element = byId(id);
  element.textContent = text;
  element.dataset.error = String(error);
  element.hidden = !text;
}

async function request(resource, payload) {
  const options = payload ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  } : {};
  if (payload && operatorToken.value) options.headers.Authorization = `Bearer ${operatorToken.value.trim()}`;
  let response;
  try {
    response = await fetch(`/api/${resource}`, options);
  } catch {
    throw new Error('No se pudo conectar con el portal.');
  }
  const result = await response.json();
  if (response.status === 401 && payload) {
    operatorAccess.hidden = false;
    operatorAccess.open = true;
    operatorToken.focus();
  }
  if (!response.ok) throw new Error(result.error || 'La solicitud no se pudo completar.');
  return result;
}

async function loadEquipment() {
  const equipment = await request('equipos');
  const current = equipmentSelect.value;
  byId('equipment-total').textContent = equipment.length;
  equipmentSelect.replaceChildren(new Option(equipment.length ? 'Selecciona un equipo' : 'Primero registra un equipo', ''));
  for (const item of equipment) equipmentSelect.add(new Option(`${item.codigo} · ${item.nombre}`, item.id));
  if (equipment.some(item => String(item.id) === current)) equipmentSelect.value = current;
  equipmentSelect.disabled = !equipment.length;
  byId('loan-submit').disabled = !equipment.length || loanForm.dataset.saving === 'true';
}

async function loadLoans() {
  const loans = await request('prestamos');
  byId('loan-total').textContent = loans.length;
  const rows = byId('loan-rows');
  rows.replaceChildren();
  for (const loan of loans) {
    const row = rows.insertRow();
    row.insertCell().textContent = `${loan.equipo_codigo} · ${loan.equipo_nombre}`;
    row.insertCell().textContent = loan.solicitante_codigo;
    row.insertCell().textContent = dateText.format(new Date(`${loan.prestado_en}T00:00:00Z`));
    row.insertCell().textContent = dateText.format(new Date(`${loan.devolucion_prevista}T00:00:00Z`));
  }
  byId('loan-table').hidden = !loans.length;
  message('history-message', loans.length ? '' : 'Aún no hay préstamos registrados.');
}

function setLoanDate() {
  loanDate.value = currentDate.format(new Date());
  dueDate.min = loanDate.value;
}

function register(form, endpoint, status, success, afterSave, prepare = data => data) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    if (button.disabled || form.dataset.saving === 'true') return;
    const payload = prepare(Object.fromEntries(new FormData(form)));
    button.disabled = true;
    form.dataset.saving = 'true';
    message(status, 'Guardando…');
    try {
      await request(endpoint, payload);
      form.reset();
      if (form === loanForm) setLoanDate();
      try {
        await afterSave();
        message(status, success);
      } catch {
        message(status, `${success} Usa Actualizar para volver a cargar los registros.`);
      }
    } catch (error) {
      message(status, error.message, true);
    } finally {
      delete form.dataset.saving;
      button.disabled = form === loanForm && equipmentSelect.disabled;
    }
  });
}

async function refresh() {
  refreshButton.disabled = true;
  try {
    await Promise.all([loadEquipment(), loadLoans()]);
  } catch (error) {
    message('history-message', error.message, true);
  } finally {
    refreshButton.disabled = false;
  }
}

register(equipmentForm, 'equipos', 'equipment-message', 'Equipo guardado.', loadEquipment);
register(loanForm, 'prestamos', 'loan-message', 'Préstamo guardado.', loadLoans, data => ({ ...data, equipo_id: Number(data.equipo_id) }));
loanDate.addEventListener('change', () => { dueDate.min = loanDate.value; });
refreshButton.addEventListener('click', refresh);
setLoanDate();
try {
  const settings = await request('configuracion');
  operatorAccess.hidden = !settings.claveParaRegistrar;
} catch {
  // El servidor verifica la clave al registrar, incluso si la configuración no llega a cargarse.
}
await refresh();
