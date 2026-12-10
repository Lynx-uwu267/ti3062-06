import express from 'express';
import { createHash, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('./public/', import.meta.url));

function textField(value, length) {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length > 0 && text.length <= length ? text : null;
}

function codeField(value, length) {
  const text = textField(value, length)?.toUpperCase();
  return text && /^[A-Z0-9-]{2,32}$/.test(text) ? text : null;
}

function dateField(value) {
  if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value ? null : value;
}

const hashToken = token => createHash('sha256').update(token).digest();

export function createPortal(db, { writeToken = '' } = {}) {
  const app = express();
  const writeHash = writeToken ? hashToken(writeToken) : null;
  app.disable('x-powered-by');
  app.use((_request, response, next) => {
    response.set({
      'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
      'Referrer-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
    });
    next();
  });
  app.use('/api', (_request, response, next) => {
    response.set('Cache-Control', 'no-store');
    next();
  });
  app.get('/api/configuracion', (_request, response) => {
    response.json({ claveParaRegistrar: Boolean(writeHash) });
  });
  app.use(['/api/equipos', '/api/prestamos'], (request, response, next) => {
    if (!writeHash || request.method !== 'POST') return next();
    const presented = /^Bearer ([a-f0-9]{32,64})$/.exec(request.get('Authorization') || '')?.[1];
    if (!presented || !timingSafeEqual(writeHash, hashToken(presented))) {
      return response.status(401).json({ error: 'Ingresa una clave de operador válida para registrar datos.' });
    }
    next();
  });
  app.use('/api', express.json({ limit: '16kb' }));

  app.get('/api/equipos', async (_request, response) => {
    const { rows } = await db.query('SELECT id, codigo, nombre, categoria FROM public.equipos ORDER BY codigo');
    response.json(rows);
  });

  app.post('/api/equipos', async (request, response) => {
    const codigo = codeField(request.body?.codigo, 24);
    const nombre = textField(request.body?.nombre, 100);
    const categoria = textField(request.body?.categoria, 60);
    if (!codigo || !nombre || !categoria) return response.status(400).json({ error: 'Revisa el código, el nombre y la categoría del equipo.' });
    try {
      const { rows } = await db.query(
        `INSERT INTO public.equipos (codigo, nombre, categoria)
         VALUES ($1, $2, $3) RETURNING id, codigo, nombre, categoria`,
        [codigo, nombre, categoria],
      );
      response.status(201).json(rows[0]);
    } catch (error) {
      if (error.code !== '23505') throw error;
      response.status(409).json({ error: 'Ya existe un equipo con ese código.' });
    }
  });

  app.get('/api/prestamos', async (_request, response) => {
    const { rows } = await db.query(
      `SELECT p.id, e.codigo AS equipo_codigo, e.nombre AS equipo_nombre,
              p.solicitante_codigo, to_char(p.prestado_en, 'YYYY-MM-DD') AS prestado_en,
              to_char(p.devolucion_prevista, 'YYYY-MM-DD') AS devolucion_prevista
       FROM public.prestamos AS p JOIN public.equipos AS e ON e.id = p.equipo_id
       ORDER BY p.prestado_en DESC, p.id DESC`,
    );
    response.json(rows);
  });

  app.post('/api/prestamos', async (request, response) => {
    const { equipo_id: equipoId, solicitante_codigo, prestado_en, devolucion_prevista } = request.body ?? {};
    const solicitante = codeField(solicitante_codigo, 32);
    const prestadoEn = dateField(prestado_en);
    const devolucion = dateField(devolucion_prevista);
    if (!Number.isInteger(equipoId) || equipoId < 1 || equipoId > 2_147_483_647 || !solicitante || !prestadoEn || !devolucion || devolucion < prestadoEn) {
      return response.status(400).json({ error: 'Elige un equipo, revisa el código del solicitante y usa fechas válidas en orden.' });
    }
    try {
      const { rows } = await db.query(
        `INSERT INTO public.prestamos (equipo_id, solicitante_codigo, prestado_en, devolucion_prevista)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [equipoId, solicitante, prestadoEn, devolucion],
      );
      response.status(201).json(rows[0]);
    } catch (error) {
      if (error.code !== '23503') throw error;
      response.status(409).json({ error: 'El equipo seleccionado no existe. Actualiza el catálogo.' });
    }
  });

  app.use('/api', (_request, response) => response.status(404).json({ error: 'Ruta desconocida.' }));
  app.use(express.static(assets));
  app.use((error, _request, response, next) => {
    if (response.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') return response.status(400).json({ error: 'La solicitud no contiene JSON válido.' });
    if (error.type === 'entity.too.large') return response.status(413).json({ error: 'La solicitud excede el tamaño permitido.' });
    console.error('Error procesando una solicitud del portal.', error.code ?? error.name);
    response.status(500).json({ error: 'No se pudo completar la operación. Inténtalo nuevamente.' });
  });
  return app;
}
