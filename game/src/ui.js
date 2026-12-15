// ui.js — Echo Isles 的全部界面绘制：HUD、标题屏、关卡介绍、
// 暂停遮罩、过关卡片、胜利结算，以及找不同标记、提示脉冲、错点红叉。
// 所有文字都用系统字体，画面只用 Canvas 2D。

import {
  CANVAS_W,
  CANVAS_H,
  LEFT_X,
  RIGHT_X,
  PANEL_Y,
  PANEL_W,
  PANEL_H,
  formatTime,
  levelOf,
  foundCount,
  remainingCount,
} from './logic.js';
import { paintScene } from './scenes.js';

const HUD_H = 72;
const INK = '#10202e';
const PAPER = '#fdf8ec';
const TEAL = '#0f3d4d';
const TEAL_LIGHT = '#17708a';
const GOLD = '#f6b73c';
const GREEN = '#2f9e44';
const RED = '#e03131';

function text(ctx, s, x, y, font, fill, align = 'left') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  ctx.fillText(s, x, y);
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function button(ctx, b, hover) {
  roundRectPath(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = hover ? TEAL_LIGHT : TEAL;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = GOLD;
  ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 'bold 19px system-ui, sans-serif', '#ffffff', 'center');
}

// 各屏幕上的按钮（input.js 用它做点击命中检测）。
export function buttonsFor(screen, state, levels) {
  const cx = CANVAS_W / 2;
  if (screen === 'title') {
    return [{ id: 'start', x: cx - 110, y: 478, w: 220, h: 58, label: '开始游戏' }];
  }
  if (screen === 'intro') {
    return [
      { id: 'begin', x: cx - 120, y: 500, w: 240, h: 56, label: '开始找不同' },
      { id: 'title', x: cx - 120, y: 570, w: 240, h: 44, label: '返回标题' },
    ];
  }
  if (screen === 'playing') {
    return [
      { id: 'hint', x: 330, y: 560, w: 140, h: 48, label: '提示 (H)' },
      { id: 'pause', x: 490, y: 560, w: 140, h: 48, label: '暂停 (P)' },
      { id: 'restart', x: 650, y: 560, w: 140, h: 48, label: '重开 (R)' },
      { id: 'mute', x: 810, y: 560, w: 140, h: 48, label: '音效开/关' },
    ];
  }
  if (screen === 'paused') {
    return [
      { id: 'resume', x: cx - 150, y: 372, w: 300, h: 54, label: '继续游戏' },
      { id: 'restart', x: cx - 150, y: 442, w: 300, h: 54, label: '重开本关' },
      { id: 'title', x: cx - 150, y: 512, w: 300, h: 54, label: '返回标题' },
    ];
  }
  if (screen === 'clear') {
    const last = state.levelIndex + 1 >= levels.length;
    return [
      { id: 'next', x: cx - 120, y: 512, w: 240, h: 56, label: last ? '查看结算' : '下一关' },
      { id: 'retry', x: cx - 120, y: 584, w: 240, h: 44, label: '再玩一次本关' },
    ];
  }
  if (screen === 'victory') {
    return [
      { id: 'again', x: cx - 150, y: 566, w: 300, h: 54, label: '再玩一次' },
      { id: 'title', x: cx - 150, y: 634, w: 300, h: 44, label: '返回标题' },
    ];
  }
  return [];
}

// 画布坐标换算成面板内的场景坐标；不在面板内返回 null。
export function pointToPanel(px, py) {
  if (py >= PANEL_Y && py < PANEL_Y + PANEL_H) {
    if (px >= LEFT_X && px < LEFT_X + PANEL_W) {
      return { side: 'left', x: px - LEFT_X, y: py - PANEL_Y };
    }
    if (px >= RIGHT_X && px < RIGHT_X + PANEL_W) {
      return { side: 'right', x: px - RIGHT_X, y: py - PANEL_Y };
    }
  }
  return null;
}

function drawPanels(ctx, state, levels, fx, now) {
  const level = levelOf(state, levels);
  // 左图
  ctx.save();
  ctx.translate(LEFT_X, PANEL_Y);
  paintScene(ctx, level.id, 0);
  ctx.restore();
  // 右图
  ctx.save();
  ctx.translate(RIGHT_X, PANEL_Y);
  paintScene(ctx, level.id, 1);
  ctx.restore();
  // 面板边框和角标
  for (const [x, tag] of [[LEFT_X, 'A'], [RIGHT_X, 'B']]) {
    roundRectPath(ctx, x - 3, PANEL_Y - 3, PANEL_W + 6, PANEL_H + 6, 10);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    circleBadge(ctx, x + 22, PANEL_Y + 22, 15, TEAL, tag);
  }
  // 中间关卡徽章
  circleBadge(ctx, CANVAS_W / 2, PANEL_Y + PANEL_H / 2, 26, GOLD, `${state.levelIndex + 1}/6`);
  // 已找到的标记：左图画在 A 位置，右图画在 B 位置
  for (const i of state.found) {
    const d = level.diffs[i];
    drawFoundMark(ctx, LEFT_X + d.x, PANEL_Y + d.y);
    const bx = d.bx !== undefined ? d.bx : d.x;
    const by = d.by !== undefined ? d.by : d.y;
    drawFoundMark(ctx, RIGHT_X + bx, PANEL_Y + by);
  }
  // 提示脉冲：金色呼吸圈
  if (state.hintPulse) {
    const d = level.diffs[state.hintPulse.diffIndex];
    const pulse = 1 + 0.18 * Math.sin(now / 130);
    const r = (d.r ?? 34) * pulse + 6;
    for (const [px, py] of [
      [LEFT_X + d.x, PANEL_Y + d.y],
      [RIGHT_X + (d.bx !== undefined ? d.bx : d.x), PANEL_Y + (d.by !== undefined ? d.by : d.y)],
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = GOLD;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px, py, r + 7, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(246,183,60,0.55)';
      ctx.stroke();
    }
  }
  // 错点红叉（短暂淡出）
  for (const w of fx.wrong) {
    const age = (now - w.at) / 800;
    if (age >= 1) continue;
    const px = (w.side === 'left' ? LEFT_X : RIGHT_X) + w.x;
    const py = PANEL_Y + w.y;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = RED;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px - 13, py - 13);
    ctx.lineTo(px + 13, py + 13);
    ctx.moveTo(px + 13, py - 13);
    ctx.lineTo(px - 13, py + 13);
    ctx.stroke();
    ctx.restore();
  }
}

function circleBadge(ctx, x, y, r, fill, label) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  text(ctx, label, x, y + 1, `bold ${r > 20 ? 17 : 15}px system-ui, sans-serif`, '#ffffff', 'center');
}

function drawFoundMark(ctx, x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 24, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(47,158,68,0.28)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = GREEN;
  ctx.stroke();
  ctx.strokeStyle = GREEN;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 10, y);
  ctx.lineTo(x - 3, y + 8);
  ctx.lineTo(x + 11, y - 8);
  ctx.stroke();
}

function drawHud(ctx, state, levels) {
  ctx.fillStyle = TEAL;
  ctx.fillRect(0, 0, CANVAS_W, HUD_H);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, HUD_H - 4, CANVAS_W, 4);
  text(ctx, 'ECHO ISLES', 32, 38, 'bold 30px system-ui, sans-serif', '#ffffff');
  text(ctx, '找不同', 232, 38, 'bold 18px system-ui, sans-serif', GOLD);
  const level = levelOf(state, levels);
  text(
    ctx,
    `第 ${state.levelIndex + 1} 关 · ${level.name}`,
    CANVAS_W / 2,
    30,
    'bold 22px system-ui, sans-serif',
    '#ffffff',
    'center',
  );
  // 关卡进度点
  for (let i = 0; i < levels.length; i++) {
    ctx.beginPath();
    ctx.arc(CANVAS_W / 2 - 50 + i * 20, 56, 5, 0, Math.PI * 2);
    ctx.fillStyle = i < state.levelIndex ? GREEN : i === state.levelIndex ? GOLD : 'rgba(255,255,255,0.35)';
    ctx.fill();
  }
  const low = state.timeLeft <= 15 && state.screen === 'playing';
  text(ctx, `⏱ ${formatTime(state.timeLeft)}`, 900, 38, 'bold 24px system-ui, sans-serif', low ? '#ff8787' : '#ffffff');
  text(ctx, `分数 ${state.score}`, 1040, 38, 'bold 20px system-ui, sans-serif', '#ffffff');
  text(
    ctx,
    `已找 ${foundCount(state)}/5 · 还剩 ${remainingCount(state)}`,
    1248,
    38,
    'bold 20px system-ui, sans-serif',
    GOLD,
    'right',
  );
}

function drawBottomBar(ctx, state) {
  text(
    ctx,
    '在左右两幅图里找出 5 处不同，点击标记 · 方向键移动光标，Enter 确认 · H 提示 · P 暂停 · R 重开',
    CANVAS_W / 2,
    540,
    '16px system-ui, sans-serif',
    'rgba(16,32,46,0.65)',
    'center',
  );
  for (const b of buttonsFor('playing', state, [])) button(ctx, b, false);
}

function dim(ctx, alpha = 0.55) {
  ctx.fillStyle = `rgba(10,25,35,${alpha})`;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

function card(ctx, x, y, w, h) {
  roundRectPath(ctx, x, y, w, h, 18);
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = TEAL;
  ctx.stroke();
}

// 主绘制入口：fx 是 main.js 维护的瞬时特效
// { wrong: [{x, y, side, at}], toast: { text, until } | null,
//   cursor: { x, y, visible } }
export function drawFrame(ctx, state, levels, fx, now) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#e8f4f6';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const screen = state.screen;

  if (screen === 'title') {
    drawTitle(ctx, state, levels, now);
    return;
  }

  drawPanels(ctx, state, levels, fx, now);
  drawHud(ctx, state, levels);

  if (screen === 'playing' || screen === 'paused') {
    drawBottomBar(ctx, state);
    if (fx.toast && now < fx.toast.until) {
      text(ctx, fx.toast.text, CANVAS_W / 2, 636, 'bold 22px system-ui, sans-serif', GREEN, 'center');
    }
    // 键盘光标
    if (fx.cursor.visible) {
      ctx.strokeStyle = '#10202e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(fx.cursor.x, fx.cursor.y, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(fx.cursor.x - 20, fx.cursor.y);
      ctx.lineTo(fx.cursor.x + 20, fx.cursor.y);
      ctx.moveTo(fx.cursor.x, fx.cursor.y - 20);
      ctx.lineTo(fx.cursor.x, fx.cursor.y + 20);
      ctx.stroke();
    }
  }

  if (screen === 'intro') drawIntro(ctx, state, levels);
  else if (screen === 'paused') drawPaused(ctx, state);
  else if (screen === 'clear') drawClear(ctx, state, levels);
  else if (screen === 'victory') drawVictory(ctx, state, levels);
}

function drawTitle(ctx, state, levels, now) {
  // 背景：第一关的两幅图
  const ghost = { ...state, levelIndex: 0, found: [], hintPulse: null };
  drawPanels(ctx, ghost, levels, { wrong: [] }, now);
  dim(ctx, 0.62);
  text(ctx, 'ECHO ISLES', CANVAS_W / 2, 168, 'bold 84px system-ui, sans-serif', '#ffffff', 'center');
  text(ctx, '回 声 群 岛 · 找 不 同', CANVAS_W / 2, 248, 'bold 34px system-ui, sans-serif', GOLD, 'center');
  text(ctx, '6 座小岛 · 每关 5 处不同 · 90 秒倒计时', CANVAS_W / 2, 316, '22px system-ui, sans-serif', '#e8f4f6', 'center');
  text(ctx, '鼠标点击，或用方向键 + Enter 游玩', CANVAS_W / 2, 352, '18px system-ui, sans-serif', '#cfe3e8', 'center');
  // 标题屏示例标记：让第一眼就看懂玩法
  drawFoundMark(ctx, LEFT_X + 430, PANEL_Y + 368);
  drawFoundMark(ctx, RIGHT_X + 148, PANEL_Y + 388);
  for (const b of buttonsFor('title', state, levels)) button(ctx, b, false);
  text(ctx, '热带群岛主题 · 全部画面 Canvas 手绘 · 无需联网', CANVAS_W / 2, 580, '15px system-ui, sans-serif', 'rgba(255,255,255,0.75)', 'center');
}

function drawIntro(ctx, state, levels) {
  dim(ctx, 0.45);
  const level = levelOf(state, levels);
  card(ctx, 340, 140, 600, 380);
  text(ctx, `第 ${state.levelIndex + 1} 关 / 共 6 关`, 640, 196, 'bold 20px system-ui, sans-serif', TEAL_LIGHT, 'center');
  text(ctx, level.name, 640, 258, 'bold 46px system-ui, sans-serif', INK, 'center');
  text(ctx, level.en, 640, 306, '20px system-ui, sans-serif', 'rgba(16,32,46,0.6)', 'center');
  text(ctx, level.blurb, 640, 352, '19px system-ui, sans-serif', INK, 'center');
  text(ctx, '找出 5 处不同 · 每处 +100 分 · 限时 90 秒', 640, 402, 'bold 19px system-ui, sans-serif', GREEN, 'center');
  text(ctx, '提示每关 3 次（每次 −20 分）· 点错 −10 分', 640, 436, '17px system-ui, sans-serif', 'rgba(16,32,46,0.65)', 'center');
  for (const b of buttonsFor('intro', state, levels)) button(ctx, b, false);
}

function drawPaused(ctx, state) {
  dim(ctx, 0.6);
  card(ctx, 440, 140, 400, 440);
  text(ctx, '已暂停', 640, 210, 'bold 44px system-ui, sans-serif', INK, 'center');
  text(ctx, `当前分数 ${state.score} · 已找 ${foundCount(state)}/5`, 640, 268, '19px system-ui, sans-serif', 'rgba(16,32,46,0.7)', 'center');
  text(ctx, `剩余时间 ${formatTime(state.timeLeft)}`, 640, 302, '19px system-ui, sans-serif', 'rgba(16,32,46,0.7)', 'center');
  for (const b of buttonsFor('paused', state, [])) button(ctx, b, false);
}

function drawClear(ctx, state, levels) {
  dim(ctx, 0.45);
  const info = state.clearInfo || { timedOut: false, foundCount: 0, bonus: 0 };
  const level = levelOf(state, levels);
  card(ctx, 340, 120, 600, 420);
  text(
    ctx,
    info.timedOut ? '时间到！' : info.foundCount >= 5 ? '全部找到！' : '本关结束',
    640,
    186,
    'bold 44px system-ui, sans-serif',
    info.timedOut ? RED : GREEN,
    'center',
  );
  text(ctx, `${level.name} · 找到 ${info.foundCount}/5 处不同`, 640, 248, '21px system-ui, sans-serif', INK, 'center');
  text(ctx, `时间奖励 +${info.bonus} 分`, 640, 296, 'bold 22px system-ui, sans-serif', TEAL, 'center');
  text(ctx, `总分 ${state.score}`, 640, 344, 'bold 30px system-ui, sans-serif', INK, 'center');
  text(
    ctx,
    state.levelIndex + 1 >= levels.length ? '6 座小岛全部完成！' : `下一关：第 ${state.levelIndex + 2} 关 · ${levels[state.levelIndex + 1].name}`,
    640,
    392,
    '19px system-ui, sans-serif',
    'rgba(16,32,46,0.7)',
    'center',
  );
  for (const b of buttonsFor('clear', state, levels)) button(ctx, b, false);
}

function drawVictory(ctx, state, levels) {
  dim(ctx, 0.45);
  card(ctx, 290, 96, 700, 540);
  text(ctx, '群岛征服者！', 640, 168, 'bold 48px system-ui, sans-serif', TEAL, 'center');
  text(ctx, '6 座小岛的 30 处不同，全部找到', 640, 216, '20px system-ui, sans-serif', INK, 'center');
  text(ctx, `总分 ${state.score}`, 640, 282, 'bold 40px system-ui, sans-serif', GOLD, 'center');
  const mins = Math.floor(state.totalTimeUsed / 60);
  const secs = Math.round(state.totalTimeUsed % 60);
  const acc = Math.round((state.correctClicks / Math.max(1, state.totalClicks)) * 100);
  text(ctx, `用时 ${mins} 分 ${secs} 秒 · 点击 ${state.totalClicks} 次 · 准确率 ${acc}%`, 640, 330, '20px system-ui, sans-serif', INK, 'center');
  // 各关得分
  let y = 372;
  text(ctx, '各关得分', 640, y, 'bold 18px system-ui, sans-serif', TEAL_LIGHT, 'center');
  y += 30;
  for (let i = 0; i < levels.length; i++) {
    const s = state.levelScores[i] ?? 0;
    text(ctx, `${levels[i].name}`, 480, y, '18px system-ui, sans-serif', INK, 'left');
    text(ctx, `${s} 分`, 800, y, 'bold 18px system-ui, sans-serif', INK, 'right');
    y += 28;
  }
  for (const b of buttonsFor('victory', state, levels)) button(ctx, b, false);
}
