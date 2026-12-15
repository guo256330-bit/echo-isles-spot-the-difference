// Real browser playtest for Echo Isles: click through the actual UI and assert
// the game state changes. Usage: node test/playtest.mjs (game on http://localhost:8080)
import { chromium } from 'playwright-core';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const cache = join(process.env.HOME, '.cache', 'ms-playwright');
const shell = readdirSync(cache).find((d) => d.startsWith('chromium_headless_shell-'));
const exe = join(cache, shell, 'chrome-headless-shell-linux64', 'chrome-headless-shell');
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
const failedRequests = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
page.on('requestfailed', (r) => failedRequests.push(r.url()));

const state = () => page.evaluate(() => {
  const g = window.__game;
  return {
    phase: g.phase, levelIndex: g.levelIndex, score: g.campaign.score,
    found: g.levelState.found.size, strikes: g.levelState.strikes,
    hintsLeft: g.levelState.hintsLeft, timeLeft: Math.round(g.levelState.timeLeft),
    cross: g.cross,
  };
});
// Page coords of a point on the LEFT panel (canvas starts at 20,78 in the page).
const left = (x, y) => [20 + x, 78 + y];
const right = (x, y) => [20 + 600 + 40 + x, 78 + y];

await page.goto('http://localhost:8080/', { waitUntil: 'load' });
await page.waitForTimeout(600);
let s = await state();
console.log('title:', JSON.stringify(s));
if (s.phase !== 'title') throw new Error(`expected title, got ${s.phase}`);

await page.click('#startBtn'); // Start the voyage
await page.waitForTimeout(300);
s = await state();
console.log('after start:', JSON.stringify(s));
if (s.phase !== 'intro') throw new Error(`expected intro, got ${s.phase}`);

await page.click('#introStartBtn'); // Start level
await page.waitForTimeout(300);
s = await state();
console.log('after level start:', JSON.stringify(s));
if (s.phase !== 'play') throw new Error(`expected play, got ${s.phase}`);
const t0 = s.timeLeft;
await page.waitForTimeout(1200);
s = await state();
if (s.timeLeft >= t0) throw new Error(`timer did not tick: ${t0} -> ${s.timeLeft}`);
console.log('timer ticks:', t0, '->', s.timeLeft);

// Find the apple on the LEFT panel (garden diff 1 at 150,196).
await page.mouse.click(...left(150, 196));
await page.waitForTimeout(200);
s = await state();
console.log('after apple:', JSON.stringify(s));
if (s.found !== 1 || s.score !== 100) throw new Error(`apple not found: ${JSON.stringify(s)}`);

// A wrong click on empty grass (300,430) costs 20 and a strike.
await page.mouse.click(...left(300, 430));
await page.waitForTimeout(200);
s = await state();
console.log('after wrong click:', JSON.stringify(s));
if (s.strikes !== 1 || s.score !== 80) throw new Error(`wrong click wrong: ${JSON.stringify(s)}`);

// Keyboard: move the mouse over the butterfly, then Enter checks it.
await page.mouse.move(...left(432, 150));
await page.waitForTimeout(150);
await page.keyboard.press('Enter');
await page.waitForTimeout(200);
s = await state();
console.log('after keyboard Enter on butterfly:', JSON.stringify(s));
if (s.found !== 2 || s.score !== 180) throw new Error(`keyboard confirm failed: ${JSON.stringify(s)}`);

// Hint (H) rings an unfound difference and costs 15.
await page.keyboard.press('KeyH');
await page.waitForTimeout(200);
s = await state();
console.log('after hint:', JSON.stringify(s));
if (s.hintsLeft !== 2 || s.score !== 165) throw new Error(`hint wrong: ${JSON.stringify(s)}`);

// Pause with P, resume with P.
await page.keyboard.press('KeyP');
await page.waitForTimeout(200);
s = await state();
if (s.phase !== 'paused') throw new Error(`expected paused, got ${s.phase}`);
await page.keyboard.press('KeyP');
await page.waitForTimeout(200);
s = await state();
if (s.phase !== 'play') throw new Error(`expected play after resume, got ${s.phase}`);

// Find the last three on the RIGHT panel (same spots, twin side).
await page.mouse.click(...right(252, 384)); // tulip
await page.waitForTimeout(150);
await page.mouse.click(...right(498, 362)); // duck
await page.waitForTimeout(150);
await page.mouse.click(...right(88, 62)); // cloud
await page.waitForTimeout(1000); // clear card appears after 700ms
s = await state();
console.log('after level clear:', JSON.stringify(s));
if (s.phase !== 'clear') throw new Error(`expected clear, got ${s.phase}`);
if (s.score < 5 * 100 + 165 - 100) throw new Error(`unexpected score ${s.score}`);

// Next level: intro for level 2, then start it.
await page.click('#clearNextBtn');
await page.waitForTimeout(300);
s = await state();
console.log('level 2 intro:', JSON.stringify(s));
if (s.phase !== 'intro' || s.levelIndex !== 1) throw new Error(`expected intro level 2: ${JSON.stringify(s)}`);
await page.click('#introStartBtn');
await page.waitForTimeout(200);
s = await state();
if (s.phase !== 'play') throw new Error(`expected play on level 2, got ${s.phase}`);

// Restart the level with R: back to intro, score refunded to level start.
await page.keyboard.press('KeyR');
await page.waitForTimeout(200);
s = await state();
console.log('after restart:', JSON.stringify(s));
if (s.phase !== 'intro' || s.found !== 0) throw new Error(`restart wrong: ${JSON.stringify(s)}`);

console.log('console errors:', errors.length ? errors : 'none');
console.log('failed requests:', failedRequests.length ? failedRequests : 'none');
if (errors.length) throw new Error('console errors during playtest');
if (failedRequests.length) throw new Error('failed requests during playtest');
console.log('BROWSER PLAYTEST PASSED');
await browser.close();
