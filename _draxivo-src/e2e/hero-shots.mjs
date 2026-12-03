// Capturas grandes de la ilustración principal de varios ejercicios. Uso: node e2e/hero-shots.mjs id1,id2 [dark]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const ids = (process.argv[2] ?? 'curl-mancuernas').split(',');
const theme = process.argv[3] === 'dark' ? 'dark' : 'light';
const OUT = 'e2e/screens/hero';
mkdirSync(OUT, { recursive: true });
const server = spawn('npx', ['vite', '--port', '4187', '--strictPort'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 1 });
p.on('pageerror', (e) => console.log('pageerror', e.message));
for (const id of ids) {
  await p.goto(`http://localhost:4187/dev/hero.html?id=${id}&theme=${theme}`);
  await p.waitForTimeout(600);
  await p.screenshot({ path: `${OUT}/${theme}-${id}.png` });
}
await b.close();
server.kill();
console.log('ok');
