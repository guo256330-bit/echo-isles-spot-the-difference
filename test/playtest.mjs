// playtest.mjs — Echo Isles 真实浏览器通关测试（Playwright）。
// 全流程：标题 → 介绍 → 游玩 → 找到 → 点错 → 提示 → 通关 →
// 下一关 → 暂停/继续 → 重开 → 键盘游玩 → 6 关通关 → 胜利结算。
// 要求：零 console 报错、零失败请求。
// 用法：node test/playtest.mjs
//   （需要 playwright-core：优先按 Node 解析，其次用
//   PLAYWRIGHT_CORE_PATH，默认 /tmp/ei-pw/node_modules/playwright-core）

import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const CORE_PATH = process.env.PLAYWRIGHT_CORE_PATH || '/tmp/ei-pw/node_modules/playwright-core';
let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch {
  ({ chromium } = require(CORE_PATH));
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GAME_DIR = join(ROOT, 'game');
const PORT = 8931;
const URL = `http://127.0.0.1:${PORT}/index.html`;

let passed = 0;
let failed = 0;
function check(name, cond) {
  if (cond) {
    passed += 1;
    console.log(`ok   ${name}`);
  } else {
    failed += 1;
    console.log(`FAIL ${name}`);
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitServer() {
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(URL);
      if (res.ok) return;
    } catch {
      // 还没起来
    }
    await sleep(200);
  }
  throw new Error('静态服务器没有起来');
}

async function main() {
  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', GAME_DIR], {
    stdio: 'ignore',
  });
  let browser = null;
  const consoleErrors = [];
  const failedRequests = [];
  try {
    await waitServer();
    const exeCandidates = [
      `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell`,
      '/opt/meta-chromium/chrome',
    ];
    const exe = exeCandidates.find((p) => existsSync(p));
    browser = await chromium.launch({
      ...(exe ? { executablePath: exe } : {}),
      headless: true,
      args: ['--no-sandbox', '--disable-gpu'],
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(String(err)));
    page.on('requestfailed', (req) => failedRequests.push(`${req.url()} ${req.failure()?.errorText}`));
    page.on('response', (res) => {
      if (res.status() >= 400) failedRequests.push(`${res.url()} HTTP ${res.status()}`);
    });

    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.EchoIsles, null, { timeout: 10000 });

    const screen = () => page.evaluate(() => window.EchoIsles.state.screen);
    const st = () => page.evaluate(() => window.EchoIsles.state);
    const diffs = (level) =>
      page.evaluate((lv) => window.EchoIsles.levels[lv].diffs, level);

    // 画布坐标换算：画布逻辑 1280x720，页面里按比例缩放显示。
    async function clickCanvas(cx, cy) {
      const box = await page.locator('#game').boundingBox();
      await page.mouse.click(box.x + (cx * box.width) / 1280, box.y + (cy * box.height) / 720);
    }
    async function clickScene(side, x, y) {
      const ox = side === 'left' ? 32 : 688;
      await clickCanvas(ox + x, 84 + y);
    }
    async function clickDiff(level, i, side = 'left') {
      const ds = await diffs(level);
      const d = ds[i];
      await clickScene(side, d.x, d.y);
    }

    check('标题屏', (await screen()) === 'title');
    await clickCanvas(640, 507); // 开始游戏
    check('进关卡介绍', (await screen()) === 'intro');
    await clickCanvas(640, 528); // 开始找不同
    check('进游玩', (await screen()) === 'playing');
    let s = await st();
    check('开局分数 0', s.score === 0);

    // 点中一处
    await clickDiff(0, 0);
    s = await st();
    check('找到 1 处', s.found.length === 1);
    check('得分 100', s.score === 100);

    // 重复点同一处：不加分
    await clickDiff(0, 0);
    s = await st();
    check('重复点不加分', s.found.length === 1 && s.score === 100);

    // 点错
    await clickScene('left', 280, 60);
    s = await st();
    check('点错扣 10 分', s.score === 90);

    // 提示
    await page.keyboard.press('h');
    s = await st();
    check('提示后剩 2 次', s.hintsLeft === 2);
    check('提示脉冲出现', s.hintPulse !== null);

    // 找全第 1 关
    for (let i = 1; i < 5; i++) await clickDiff(0, i);
    check('第 1 关找全进 clear', (await screen()) === 'clear');
    s = await st();
    check('第 1 关 clearInfo 找到 5 处', s.clearInfo.foundCount === 5);

    // 下一关
    await clickCanvas(640, 540); // 下一关
    check('第 2 关介绍', (await screen()) === 'intro' && (await st()).levelIndex === 1);
    await clickCanvas(640, 528);
    check('第 2 关游玩', (await screen()) === 'playing');

    // 暂停 / 继续
    await page.keyboard.press('p');
    check('暂停', (await screen()) === 'paused');
    await page.keyboard.press('p');
    check('继续', (await screen()) === 'playing');

    // 重开
    await page.keyboard.press('r');
    s = await st();
    check('重开后已找到清零', s.found.length === 0 && s.screen === 'playing');

    // 键盘游玩：光标移到海龟处（左图 280,235 → 画布 312,319），Enter 确认
    await page.keyboard.press('ArrowDown'); // 光标出现并下移 24
    await page.keyboard.press('Enter');
    s = await st();
    check('键盘 Enter 找到海龟', s.found.length === 1);

    // 打通第 2 关到第 6 关
    for (let level = 1; level < 6; level++) {
      const ds = await diffs(level);
      const cur = await st();
      for (let i = 0; i < ds.length; i++) {
        if (cur.found.includes(i)) continue;
        await clickDiff(level, i);
      }
      check(`第 ${level + 1} 关找全进 clear`, (await screen()) === 'clear');
      await clickCanvas(640, 540); // 下一关 / 查看结算
      if (level < 5) {
        await clickCanvas(640, 528); // 开始找不同
        check(`第 ${level + 2} 关游玩`, (await screen()) === 'playing');
      }
    }
    check('6 关后进 victory', (await screen()) === 'victory');
    s = await st();
    check('胜利结算总分 > 0', s.score > 0);
    check('胜利结算有点击记录', s.totalClicks > 0);

    // 再玩一次回到介绍
    await clickCanvas(640, 593); // 再玩一次
    check('再玩一次回介绍', (await screen()) === 'intro');

    check('零 console 报错', consoleErrors.length === 0);
    if (consoleErrors.length > 0) console.log('  console errors:', consoleErrors.slice(0, 5));
    check('零失败请求', failedRequests.length === 0);
    if (failedRequests.length > 0) console.log('  failed requests:', failedRequests.slice(0, 5));
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
}

main()
  .then(() => {
    console.log(`\n${passed} passed, ${failed} failed`);
    process.exit(failed === 0 ? 0 : 1);
  })
  .catch((err) => {
    console.error('playtest 崩了:', err);
    process.exit(1);
  });
