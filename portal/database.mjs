import { mkdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

export async function openDatabase(env) {
  if (env.TI3062_PORTAL_LOCAL === '1') {
    if (env.NODE_ENV === 'production') throw new Error('La vista local se ejecuta fuera de producción.');
    const { PGlite } = await import('@electric-sql/pglite');
    const dataPath = resolve(env.TI3062_PORTAL_DATA || '.local/prestamos-db');
    await mkdir(dirname(dataPath), { recursive: true });
    const db = new PGlite(dataPath);
    try {
      await db.exec(await readFile(new URL('./db/esquema.sql', import.meta.url), 'utf8'));
      return { query: db.query.bind(db), close: db.close.bind(db) };
    } catch (error) {
      await db.close().catch(() => {});
      throw error;
    }
  }

  const fields = ['PGHOST', 'PGDATABASE', 'PGUSER', 'PGPASSWORD'];
  if (fields.some(key => !env[key])) throw new Error(`Configura ${fields.join(', ')} para conectar PostgreSQL.`);
  const { Pool } = await import('pg');
  const ssl = env.PGSSLROOTCERT ? { ca: await readFile(env.PGSSLROOTCERT, 'utf8'), rejectUnauthorized: true } : undefined;
  const pool = new Pool({ connectionTimeoutMillis: 4000, max: 5, ssl });
  pool.on('error', () => console.error('PostgreSQL cerró una conexión inactiva.'));
  try {
    await pool.query('SELECT 1 FROM public.equipos LIMIT 1');
    await pool.query('SELECT 1 FROM public.prestamos LIMIT 1');
    return { query: pool.query.bind(pool), close: pool.end.bind(pool) };
  } catch (error) {
    await pool.end();
    throw error;
  }
}
