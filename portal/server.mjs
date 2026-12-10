import { createPortal } from './app.mjs';
import { openDatabase } from './database.mjs';
import { openBrowser } from '../scripts/open-browser.mjs';

const env = { ...process.env };
if (process.argv.includes('--local')) env.TI3062_PORTAL_LOCAL = '1';
const port = Number(env.TI3062_PORTAL_PORT || 8061);
const host = '127.0.0.1';

async function start() {
  const writeToken = env.TI3062_WRITE_TOKEN;
  if ((env.NODE_ENV === 'production' || writeToken) && !/^[a-f0-9]{32,64}$/.test(writeToken ?? '')) {
    throw new Error('Configura una clave de operador hexadecimal antes de iniciar el portal.');
  }
  const db = await openDatabase(env);
  const server = createPortal(db, { writeToken }).listen(port, host, () => {
    const url = `http://${host}:${server.address().port}/`;
    console.log(`Portal de préstamos: ${url}`);
    if (process.argv.includes('--open')) openBrowser(url);
  });

  async function closeDatabase() {
    try {
      await db.close();
    } catch {
      console.error('No se pudo cerrar la conexión con PostgreSQL.');
      process.exitCode = 1;
    }
  }

  server.on('error', async error => {
    console.error(`No se pudo abrir el portal (${error.code || error.name}).`);
    process.exitCode = 1;
    await closeDatabase();
  });
  const stop = () => server.close(closeDatabase);
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
}

start().catch(error => {
  console.error(error.code ? `No se pudo iniciar PostgreSQL (${error.code}).` : error.message);
  process.exitCode = 1;
});
