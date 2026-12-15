// Take the 4 dossier screenshots with headless Chromium (playwright-core + the
// chromium-headless-shell in ~/.cache/ms-playwright).
// Usage: node test/shots.mjs (game must already be on http://localhost:8080)
import { chromium } from 'playwright-core';
import { readFileSync, statSync } from 'node:fs';
import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const cache = join(process.env.HOME, '.cache', 'ms-playwright');
const shell = readdirSync(cache).find((d) => d.startsWith('chromium_headless_shell-'));
if (!shell) { console.error('chromium-headless-shell not installed yet'); process.exit(1); }
const exe = join(cache, shell, 'chrome-headless-shell-linux64', 'chrome-headless-shell');

const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
for (const shot of shots) {
  await page.goto(`http://localhost:8080/${shot.query}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  await page.waitForTimeout(150);
  const out = join(root, 'screenshots', shot.name);
  await page.screenshot({ path: out, type: 'jpeg', quality: 78 });
  const size = statSync(out).size;
  console.log(`${shot.name}: ${size} bytes${size > 262144 ? '  *** OVER 256 KiB CAP ***' : ''}`);
  if (size > 262144) throw new Error(`${shot.name} over the 256 KiB cap`);
}
console.log('console errors:', errors.length ? errors : 'none');
if (errors.length) throw new Error('console errors while taking screenshots');
await browser.close();
console.log('SHOTS DONE');
