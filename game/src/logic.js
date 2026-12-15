// logic.js — Echo Isles 的纯游戏逻辑：不碰 DOM、不碰 Canvas，
// 所以 Node 测试可以直接 import 它。所有计时都用秒做单位。

export const PANEL_W = 560;
export const PANEL_H = 420;
export const PANEL_Y = 84;
export const LEFT_X = 32;
export const RIGHT_X = 688;
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const DIFFS_PER_LEVEL = 5;
export const LEVEL_TIME_SECONDS = 90;
export const POINTS_PER_FIND = 100;
export const WRONG_CLICK_PENALTY = 10;
export const HINT_COST = 20;
export const TIME_BONUS_PER_SECOND = 5;
export const HINTS_PER_LEVEL = 3;
export const DEFAULT_HIT_RADIUS = 34;
export const HINT_PULSE_SECONDS = 2;

// 屏幕：title 标题 / intro 关卡介绍 / playing 游玩 / paused 暂停
//       clear 过关结算 / victory 通关结算
export function createGame() {
  return {
    screen: 'title',
    levelIndex: 0,
    score: 0,
    levelStartScore: 0,
    found: [],
    hintsLeft: HINTS_PER_LEVEL,
    timeLeft: LEVEL_TIME_SECONDS,
    totalClicks: 0,
    correctClicks: 0,
    levelClicks: 0,
    levelCorrect: 0,
    hintPulse: null, // { diffIndex, timeLeft }
    clearInfo: null, // { timedOut, foundCount, bonus }
    totalTimeUsed: 0,
    levelTimes: [],
    levelScores: [],
  };
}

export function levelOf(state, levels) {
  return levels[state.levelIndex];
}

export function foundCount(state) {
  return state.found.length;
}

export function remainingCount(state) {
  return DIFFS_PER_LEVEL - state.found.length;
}

export function accuracy(state) {
  if (state.totalClicks === 0) return 1;
  return state.correctClicks / state.totalClicks;
}

export function startGame(state) {
  state.screen = 'intro';
  state.levelIndex = 0;
  state.score = 0;
  state.totalClicks = 0;
  state.correctClicks = 0;
  state.totalTimeUsed = 0;
  state.levelTimes = [];
  state.levelScores = [];
  state.clearInfo = null;
}

export function beginLevel(state) {
  state.screen = 'playing';
  state.found = [];
  state.hintsLeft = HINTS_PER_LEVEL;
  state.timeLeft = LEVEL_TIME_SECONDS;
  state.levelClicks = 0;
  state.levelCorrect = 0;
  state.hintPulse = null;
  state.clearInfo = null;
  state.levelStartScore = state.score;
}

// 在某一侧面板的场景坐标 (x, y) 点一下。返回判定结果。
// side: 'left' | 'right'；坐标是场景本地坐标 (0..560, 0..420)。
export function clickAt(state, levels, side, x, y) {
  if (state.screen !== 'playing') return { result: 'ignored' };
  if (side !== 'left' && side !== 'right') return { result: 'ignored' };
  if (x < 0 || x > PANEL_W || y < 0 || y > PANEL_H) return { result: 'ignored' };
  const level = levelOf(state, levels);
  // 先看是不是点中了已经找到的不同：不计点击，不扣分。
  for (const i of state.found) {
    const d = level.diffs[i];
    const r = d.r ?? DEFAULT_HIT_RADIUS;
    if (hitDiff(d, x, y, r)) return { result: 'already', diffIndex: i, diff: d };
  }
  state.totalClicks += 1;
  state.levelClicks += 1;
  for (let i = 0; i < level.diffs.length; i++) {
    if (state.found.includes(i)) continue;
    const d = level.diffs[i];
    const r = d.r ?? DEFAULT_HIT_RADIUS;
    if (hitDiff(d, x, y, r)) {
      state.found.push(i);
      state.score += POINTS_PER_FIND;
      state.correctClicks += 1;
      state.levelCorrect += 1;
      if (state.found.length >= DIFFS_PER_LEVEL) finishLevel(state, false);
      return { result: 'hit', diffIndex: i, diff: d };
    }
  }
  state.score = Math.max(0, state.score - WRONG_CLICK_PENALTY);
  return { result: 'miss', x, y, side };
}

// 一个不同可能有两个位置（moved 类：A 图一个位置，B 图挪过的位置），
// 点中任意一个都算找到。
export function hitDiff(d, x, y, r) {
  const dx = x - d.x;
  const dy = y - d.y;
  if (dx * dx + dy * dy <= r * r) return true;
  if (d.bx !== undefined && d.by !== undefined) {
    const dx2 = x - d.bx;
    const dy2 = y - d.by;
    if (dx2 * dx2 + dy2 * dy2 <= r * r) return true;
  }
  return false;
}

// 提示：高亮一处还没找到的不同，扣 20 分，返回它的下标；
// 没有剩余提示或已经找全时返回 null。
export function useHint(state, levels) {
  if (state.screen !== 'playing') return null;
  if (state.hintsLeft <= 0) return null;
  const level = levelOf(state, levels);
  const remaining = level.diffs.map((_, i) => i).filter((i) => !state.found.includes(i));
  if (remaining.length === 0) return null;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - HINT_COST);
  state.hintPulse = { diffIndex: pick, timeLeft: HINT_PULSE_SECONDS };
  return pick;
}

// 每帧推进：倒计时、提示脉冲衰减；时间到则结束本关。
export function tick(state, dt) {
  if (state.screen !== 'playing') return;
  if (dt <= 0) return;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  state.totalTimeUsed += dt;
  if (state.hintPulse) {
    state.hintPulse.timeLeft -= dt;
    if (state.hintPulse.timeLeft <= 0) state.hintPulse = null;
  }
  if (state.timeLeft <= 0) finishLevel(state, true);
}

export function finishLevel(state, timedOut) {
  const bonus = timedOut ? 0 : Math.ceil(state.timeLeft) * TIME_BONUS_PER_SECOND;
  state.score += bonus;
  state.clearInfo = { timedOut, foundCount: state.found.length, bonus };
  state.levelTimes.push(LEVEL_TIME_SECONDS - state.timeLeft);
  state.levelScores.push(state.score - state.levelStartScore);
  state.screen = 'clear';
}

// 过关卡片之后：下一关的介绍，或全部通关后的胜利结算。
export function advance(state, levels) {
  if (state.screen !== 'clear') return;
  if (state.levelIndex + 1 >= levels.length) {
    state.screen = 'victory';
  } else {
    state.levelIndex += 1;
    state.screen = 'intro';
  }
}

export function restartLevel(state) {
  if (state.screen !== 'playing' && state.screen !== 'paused') return;
  state.score = state.levelStartScore;
  state.totalClicks -= state.levelClicks;
  state.correctClicks -= state.levelCorrect;
  beginLevel(state);
}

export function togglePause(state) {
  if (state.screen === 'playing') state.screen = 'paused';
  else if (state.screen === 'paused') state.screen = 'playing';
}

export function backToTitle(state) {
  state.screen = 'title';
  state.clearInfo = null;
  state.hintPulse = null;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}
