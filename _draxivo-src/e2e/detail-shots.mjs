// Capturas de la ficha de varios ejercicios (revisión visual). Uso: node e2e/detail-shots.mjs id1,id2 [dark]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const ids = (process.argv[2] ?? 'sentadilla,press-banca').split(',');
const OUT = 'e2e/screens/detail';
mkdirSync(OUT, { recursive: true });
const server = spawn('npx', ['vite', 'preview', '--port', '4186', '--strictPort'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 2500));
const b = await chromium.launch();
const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'es-ES', colorScheme: process.argv[3] === 'dark' ? 'dark' : 'light', reducedMotion: 'reduce' });
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('pageerror', e.message));
await p.goto('http://localhost:4186/');
await p.getByRole('button', { name: 'Empezar' }).click();
await p.getByPlaceholder('Cómo quieres que te llamemos').fill('Ana');
await p.getByRole('button', { name: 'Continuar' }).click();
await p.getByRole('heading', { name: 'Hoy' }).waitFor();
for (const id of ids) {
  await p.goto(`http://localhost:4186/#/exercises/ex-${id}`);
  await p.getByRole('heading', { name: 'Cómo se hace' }).waitFor();
  await p.locator('.howto').scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  await p.locator('.howto').screenshot({ path: `${OUT}/${id}.png` });
}
await b.close();
server.kill();
console.log('ok');
