// main.js — Echo Isles 的入口：建画布、跑游戏循环、接输入和音效。
// 循环每帧：先按真实时间推进逻辑（倒计时、提示脉冲），再按当前
// 屏幕画一帧。屏幕切换时补一声过关 / 通关音效。

import { createGame, tick, CANVAS_W, CANVAS_H, LEFT_X, RIGHT_X, PANEL_Y } from './logic.js';
import { LEVELS } from './levels.js';
import { drawFrame } from './ui.js';
import { attachInput } from './input.js';
import { playLevelClear, playVictory, playTick } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const state = createGame();

// 瞬时特效：错点红叉、提示文字、键盘光标。逻辑层不管这些。
const fx = {
  wrong: [],
  toast: null,
  cursor: { x: 312, y: 294, visible: false },
};

attachInput(canvas, state, LEVELS, fx);

// 供测试用的调试接口：Playwright 用它精确定位每个不同，
// 也用来确认当前屏幕和分数。游戏本身不依赖它。
window.EchoIsles = {
  state,
  levels: LEVELS,
  panels: {
    left: { x: LEFT_X, y: PANEL_Y },
    right: { x: RIGHT_X, y: PANEL_Y },
  },
  version: 2,
};

let lastNow = performance.now();
let lastScreen = state.screen;
let lastWholeSecond = -1;

function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;

  // 只在游玩时推进倒计时
  if (state.screen === 'playing') {
    tick(state, dt);
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 5 && whole >= 1 && whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      playTick();
    }
  }

  // 屏幕切换时的音效
  if (state.screen !== lastScreen) {
    if (state.screen === 'clear') playLevelClear();
    if (state.screen === 'victory') playVictory();
    lastScreen = state.screen;
  }

  // 过期的红叉清掉
  if (fx.wrong.length > 0) {
    fx.wrong = fx.wrong.filter((w) => now - w.at < 800);
  }

  drawFrame(ctx, state, LEVELS, fx, now);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
