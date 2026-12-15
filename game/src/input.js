// input.js — Echo Isles 的输入：鼠标点击 + 键盘。
// 鼠标：点面板找不同，点按钮做操作。键盘：方向键移动光标，
// Enter/空格在光标处确认，H 提示，P 暂停，R 重开，M 静音。

import {
  clickAt,
  useHint,
  togglePause,
  restartLevel,
  beginLevel,
  startGame,
  advance,
  backToTitle,
  levelOf,
} from './logic.js';
import { buttonsFor, pointToPanel } from './ui.js';
import {
  ensureAudio,
  playClick,
  playFound,
  playWrong,
  playHint,
  setMuted,
  isMuted,
} from './audio.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function hitButton(buttons, x, y) {
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}

// 在指定画布坐标执行一次“确认”：先看按钮，再看面板。
export function confirmAt(canvas, state, levels, fx, x, y, now) {
  const buttons = buttonsFor(state.screen, state, levels);
  const b = hitButton(buttons, x, y);
  if (b) {
    handleButton(b.id, state, levels, fx, now);
    return;
  }
  if (state.screen !== 'playing') return;
  const p = pointToPanel(x, y);
  if (!p) return;
  const res = clickAt(state, levels, p.side, p.x, p.y);
  if (res.result === 'hit') {
    playFound();
    fx.toast = { text: `找到：${res.diff.label}！+100`, until: now + 1600 };
  } else if (res.result === 'miss') {
    playWrong();
    fx.wrong.push({ x: p.x, y: p.y, side: p.side, at: now });
    fx.toast = { text: '这里没有不同，−10 分', until: now + 1200 };
  } else if (res.result === 'already') {
    fx.toast = { text: '这处已经找到啦', until: now + 1000 };
  }
}

function handleButton(id, state, levels, fx, now) {
  ensureAudio();
  if (id === 'start') {
    playClick();
    startGame(state);
  } else if (id === 'begin') {
    playClick();
    beginLevel(state);
  } else if (id === 'title') {
    playClick();
    backToTitle(state);
  } else if (id === 'hint') {
    const pick = useHint(state, levels);
    if (pick !== null) {
      playHint();
      const d = levelOf(state, levels).diffs[pick];
      fx.toast = { text: `提示：看看「${d.label}」附近`, until: now + 1600 };
    } else {
      playClick();
      fx.toast = { text: state.hintsLeft <= 0 ? '提示用完了' : '已经找全了', until: now + 1200 };
    }
  } else if (id === 'pause' || id === 'resume') {
    playClick();
    togglePause(state);
  } else if (id === 'restart') {
    playClick();
    restartLevel(state);
  } else if (id === 'mute') {
    setMuted(!isMuted());
    fx.toast = { text: isMuted() ? '音效已关' : '音效已开', until: now + 1000 };
  } else if (id === 'next') {
    playClick();
    advance(state, levels);
  } else if (id === 'retry') {
    playClick();
    // 重玩本关：扣掉本关刚得的分数，回到开局状态。
    const earned = state.levelScores.pop() ?? 0;
    state.levelTimes.pop();
    state.score -= earned;
    beginLevel(state);
  } else if (id === 'again') {
    playClick();
    startGame(state);
  }
}

export function attachInput(canvas, state, levels, fx) {
  canvas.addEventListener('pointerdown', (event) => {
    ensureAudio();
    const p = canvasPoint(canvas, event);
    confirmAt(canvas, state, levels, fx, p.x, p.y, performance.now());
  });

  window.addEventListener('keydown', (event) => {
    const now = performance.now();
    const key = event.key;
    if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault();
      ensureAudio();
      const step = event.shiftKey ? 64 : 24;
      if (!fx.cursor.visible) {
        fx.cursor.visible = true;
        fx.cursor.x = 312;
        fx.cursor.y = 294;
      }
      if (key === 'ArrowUp') fx.cursor.y -= step;
      if (key === 'ArrowDown') fx.cursor.y += step;
      if (key === 'ArrowLeft') fx.cursor.x -= step;
      if (key === 'ArrowRight') fx.cursor.x += step;
      fx.cursor.x = Math.max(8, Math.min(1272, fx.cursor.x));
      fx.cursor.y = Math.max(8, Math.min(712, fx.cursor.y));
      return;
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      ensureAudio();
      if (state.screen === 'title') {
        handleButton('start', state, levels, fx, now);
      } else if (state.screen === 'intro') {
        handleButton('begin', state, levels, fx, now);
      } else if (state.screen === 'clear') {
        handleButton('next', state, levels, fx, now);
      } else if (state.screen === 'victory') {
        handleButton('again', state, levels, fx, now);
      } else if (state.screen === 'paused') {
        handleButton('resume', state, levels, fx, now);
      } else if (fx.cursor.visible) {
        confirmAt(canvas, state, levels, fx, fx.cursor.x, fx.cursor.y, now);
      } else {
        fx.cursor.visible = true;
        fx.cursor.x = 312;
        fx.cursor.y = 294;
      }
      return;
    }
    if (key === 'h' || key === 'H') {
      if (state.screen === 'playing') handleButton('hint', state, levels, fx, now);
      return;
    }
    if (key === 'p' || key === 'P' || key === 'Escape') {
      if (state.screen === 'playing' || state.screen === 'paused') {
        handleButton('pause', state, levels, fx, now);
      }
      return;
    }
    if (key === 'r' || key === 'R') {
      if (state.screen === 'playing' || state.screen === 'paused') {
        handleButton('restart', state, levels, fx, now);
      }
      return;
    }
    if (key === 'm' || key === 'M') {
      handleButton('mute', state, levels, fx, now);
    }
  });
}
