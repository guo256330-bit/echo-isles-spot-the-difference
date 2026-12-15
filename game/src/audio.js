// audio.js — Echo Isles 的音效：全部用 WebAudio OscillatorNode 合成，
// 不加载任何音频文件。AudioContext 在第一次用户操作时才创建，
// 这样浏览器不会拦截；没有操作时保持静默。

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

export function setMuted(m) {
  muted = m;
}

export function isMuted() {
  return muted;
}

// 一段音：频率序列，每段 [频率(Hz), 持续秒, 类型, 音量]。
function playNotes(notes, gap = 0.02) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  let t = ac.currentTime + 0.01;
  for (const [freq, dur, type, vol] of notes) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
    t += dur + gap;
  }
}

// 找到一处不同：清脆的两音上行
export function playFound() {
  playNotes([
    [880, 0.1, 'sine', 0.22],
    [1318, 0.18, 'sine', 0.22],
  ]);
}

// 点错：低沉的嗡鸣
export function playWrong() {
  playNotes([[160, 0.22, 'sawtooth', 0.12]]);
}

// 提示：轻柔的单音
export function playHint() {
  playNotes([[1046, 0.16, 'triangle', 0.18]]);
}

// 按钮点击：短促的滴答
export function playClick() {
  playNotes([[660, 0.06, 'sine', 0.12]]);
}

// 过关：三音上行
export function playLevelClear() {
  playNotes([
    [523, 0.12, 'triangle', 0.2],
    [659, 0.12, 'triangle', 0.2],
    [784, 0.22, 'triangle', 0.2],
  ]);
}

// 通关：五音琶音
export function playVictory() {
  playNotes([
    [523, 0.14, 'triangle', 0.2],
    [659, 0.14, 'triangle', 0.2],
    [784, 0.14, 'triangle', 0.2],
    [1046, 0.14, 'triangle', 0.2],
    [1318, 0.4, 'triangle', 0.22],
  ]);
}

// 时间快到了：提醒的滴答
export function playTick() {
  playNotes([[1200, 0.05, 'square', 0.05]]);
}
