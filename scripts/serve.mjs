import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';

const root = new URL('../', import.meta.url);
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', txt: 'text/plain' };
const port = Number(process.env.TI3062_PORT || 8060);
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  const file = path === '/' ? 'index.html' : path.slice(1);
  if (!/^(?:index\.html|assets\/(?:vendor\/)?[\w.-]+|data\/proyecto-06\.json)$/.test(file)) {
    response.writeHead(404).end('Archivo no encontrado');
    return;
  }
  try {
    const contents = await readFile(new URL(file, root));
    const type = types[file.split('.').at(-1)] || 'application/octet-stream';
    response.writeHead(200, { 'Content-Type': `${type}; charset=utf-8`, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' }).end(contents);
  } catch {
    response.writeHead(404).end('Archivo no encontrado');
  }
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `El puerto ${port} ya está en uso.` : error.message);
  process.exitCode = 1;
});

server.listen(port, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${server.address().port}`;
  console.log(`Sistema TI3062-06 abierto en ${url}`);
  if (!process.argv.includes('--open')) return;
  const command = process.platform === 'win32' ? 'explorer.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const browser = spawn(command, [url], { stdio: 'ignore', detached: true });
  browser.on('error', () => console.log('Abre la dirección anterior en tu navegador.'));
  browser.unref();
});
