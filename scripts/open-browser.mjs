import { spawn } from 'node:child_process';

export function openBrowser(url) {
  const command = process.platform === 'win32' ? 'explorer.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const browser = spawn(command, [url], { stdio: 'ignore', detached: true });
  browser.on('error', () => console.log(`Abre ${url} en tu navegador.`));
  browser.unref();
}
