// shots.mjs — Echo Isles 截图脚本：用 Playwright 在真实浏览器里
// 玩出 4 个画面，存为 1280x720 JPEG 到 screenshots/。
//   1-play.jpg    第 1 关：找到 2 处、还剩 3 处（封面：双图 + 标记 + 计数器）
//   2-lagoon.jpg  第 2 关：找到 1 处 + 提示脉冲高亮
//   3-title.jpg   标题屏
//   4-victory.jpg 6 关通关后的胜利结算
// 每张 < 256 KiB。用法：node test/shots.mjs

import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, statSync, mkdirSync } from 'node:fs';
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
const SHOTS_DIR = join(ROOT, 'screenshots');
const PORT = 8932;
const URL = `http://127.0.0.1:${PORT}/index.html`;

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
  mkdirSync(SHOTS_DIR, { recursive: true });
  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', GAME_DIR], {
    stdio: 'ignore',
  });
  let browser = null;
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
    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.EchoIsles, null, { timeout: 10000 });

    const screen = () => page.evaluate(() => window.EchoIsles.state.screen);
    const st = () => page.evaluate(() => window.EchoIsles.state);
    const diffs = (level) => page.evaluate((lv) => window.EchoIsles.levels[lv].diffs, level);

    async function clickCanvas(cx, cy) {
      const box = await page.locator('#game').boundingBox();
      await page.mouse.click(box.x + (cx * box.width) / 1280, box.y + (cy * box.height) / 720);
    }
    async function clickDiff(level, i, side = 'left') {
      const ds = await diffs(level);
      const d = ds[i];
      const ox = side === 'left' ? 32 : 688;
      await clickCanvas(ox + d.x, 84 + d.y);
    }
    async function shot(name) {
      const path = join(SHOTS_DIR, name);
      await page.screenshot({ path, type: 'jpeg', quality: 80 });
      const bytes = statSync(path).size;
      console.log(`${name}: ${bytes} 字节${bytes > 262144 ? ' — 超过 256 KiB！' : ''}`);
      return bytes;
    }

    // 3-title.jpg：标题屏
    await shot('3-title.jpg');

    // 开始第 1 关，找到 2 处后截图做封面
    await clickCanvas(640, 507); // 开始游戏
    await clickCanvas(640, 528); // 开始找不同
    await clickDiff(0, 0);
    await clickDiff(0, 2);
    await sleep(400);
    const s1 = await st();
    console.log(`封面状态：已找 ${s1.found.length}/5，分数 ${s1.score}`);
    await shot('1-play.jpg');

    // 打完第 1 关，进第 2 关：找到 1 处 + 提示，截图
    for (let i = 1; i < 5; i++) {
      if (i === 2) continue; // 第 2 处已经找到了
      await clickDiff(0, i);
    }
    if ((await screen()) !== 'clear') throw new Error('第 1 关没进 clear');
    await clickCanvas(640, 540); // 下一关
    await clickCanvas(640, 528); // 开始找不同
    await clickDiff(1, 0);
    await page.keyboard.press('h');
    await sleep(400);
    await shot('2-lagoon.jpg');

    // 打通剩下 5 关，胜利结算截图
    for (let level = 1; level < 6; level++) {
      const ds = await diffs(level);
      const cur = await st();
      for (let i = 0; i < ds.length; i++) {
        if (cur.found.includes(i)) continue;
        await clickDiff(level, i);
      }
      if ((await screen()) !== 'clear') throw new Error(`第 ${level + 1} 关没进 clear`);
      await clickCanvas(640, 540); // 下一关 / 查看结算
      if (level < 5) await clickCanvas(640, 528); // 开始找不同
    }
    if ((await screen()) !== 'victory') throw new Error('没进 victory');
    await sleep(400);
    const sv = await st();
    console.log(`胜利结算：总分 ${sv.score}，点击 ${sv.totalClicks} 次`);
    await shot('4-victory.jpg');

    // 校验：4 张都在，每张 < 256 KiB
    const names = ['1-play.jpg', '2-lagoon.jpg', '3-title.jpg', '4-victory.jpg'];
    let ok = true;
    for (const n of names) {
      const p = join(SHOTS_DIR, n);
      if (!existsSync(p)) {
        console.log(`FAIL 缺少 ${n}`);
        ok = false;
        continue;
      }
      const bytes = statSync(p).size;
      if (bytes > 262144) {
        console.log(`FAIL ${n} 超过 256 KiB`);
        ok = false;
      }
    }
    console.log(ok ? '截图全部合格' : '截图有问题');
    process.exit(ok ? 0 : 1);
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
}

main().catch((err) => {
  console.error('shots 崩了:', err);
  process.exit(1);
});
