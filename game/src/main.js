// Echo Isles — Spot the Difference: the game itself.
// A campaign is 6 hand-drawn scenes. Each scene is painted twice, side by side;
// the right twin hides five differences. Click a difference on either panel to
// ring it, beat the clock, and clear all six scenes to win. Mouse and keyboard
// both play: arrows move a crosshair, Enter checks the spot, H hints, P pauses.
//
// ?shot=title|play|found|victory renders a fixed state for screenshots, and
// window.__game exposes the live state for the browser playtest.
import { LEVELS, PANEL_W, PANEL_H, MAX_STRIKES } from './levels.js';
import {
  createCampaign, newLevelState, clickAt, useHint, tickTimer,
  foundCount, totalDiffs, foundLabels, campaignSummary,
} from './logic.js';
import { paintScene } from './scenes.js';
import { Sfx } from './audio.js';
import { attachInput } from './input.js';
import { Ui } from './ui.js';

const GAP_PX = 40; // the divider between the two panels, in CSS pixels
const SCALE = 2; // canvas backing store is 2x the CSS size, for crisp art

export class Game {
  constructor(root) {
    this.root = root;
    this.gapPx = GAP_PX;
    this.left = root.querySelector('#leftCanvas');
    this.right = root.querySelector('#rightCanvas');
    for (const c of [this.left, this.right]) {
      c.width = PANEL_W * SCALE;
      c.height = PANEL_H * SCALE;
    }
    this.lctx = this.left.getContext('2d');
    this.rctx = this.right.getContext('2d');
    this.sfx = new Sfx();
    this.campaign = createCampaign();
    this.levelIndex = 0;
    this.levelState = newLevelState(this.campaign, 0);
    this.phase = 'title';
    this.cross = { panel: 'L', x: PANEL_W / 2, y: PANEL_H / 2 };
    this.wrongMarks = []; // { x, y, until }
    this.lastTs = 0;
    this.clearTimer = null;
    this.ui = new Ui(root, {
      start: () => this.startCampaign(),
      startLevel: () => this.startLevel(),
      nextLevel: () => this.nextLevel(),
      retryLevel: () => this.retryLevel(),
      restartCampaign: () => this.startCampaign(),
      togglePause: () => this.togglePause(),
      restartLevel: () => this.restartLevel(),
      toTitle: () => this.toTitle(),
      hint: () => this.hint(),
      toggleMute: () => this.toggleMute(),
    });
    attachInput(this, { leftCanvas: this.left, rightCanvas: this.right });
    this.renderScenes();
    this.ui.setHud(this.hudState());
    this.ui.showOverlay('ovTitle');
    this.shotMode = new URLSearchParams(window.location.search).get('shot');
    this.applyShot(this.shotMode);
    window.__game = this;
    requestAnimationFrame((ts) => this.frame(ts));
  }

  // ---- campaign flow ----

  startCampaign() {
    this.clearPendingTimer();
    this.campaign = createCampaign();
    this.campaign.startedAt = Date.now();
    this.levelIndex = 0;
    this.showIntro();
  }

  showIntro() {
    this.levelState = newLevelState(this.campaign, this.levelIndex);
    this.wrongMarks = [];
    this.renderScenes();
    this.phase = 'intro';
    this.ui.fillIntro({
      index: this.levelIndex,
      name: this.levelState.level.name,
      sub: this.levelState.level.sub,
      seconds: this.levelState.level.seconds,
      diffs: this.levelState.level.diffs,
    });
    this.ui.setHud(this.hudState());
    this.ui.showOverlay('ovIntro');
    this.ui.toast(`Level ${this.levelIndex + 1}: find ${this.levelState.level.diffs.length} differences. Click one on either picture.`);
  }

  startLevel() {
    this.phase = 'play';
    this.ui.hideOverlays();
    this.sfx.ensure();
    this.sfx.click();
    this.ui.toast('Go! Click a difference on either picture.');
  }

  nextLevel() {
    if (this.levelIndex >= LEVELS.length - 1) {
      this.phase = 'victory';
      this.campaign.finishedAt = Date.now();
      this.sfx.victory();
      this.ui.fillVictory(this.campaign.score, campaignSummary(this.campaign));
      this.ui.showOverlay('ovVictory');
      this.ui.toast(`You cleared all ${LEVELS.length} scenes!`);
      return;
    }
    this.levelIndex += 1;
    this.showIntro();
  }

  retryLevel() {
    this.clearPendingTimer();
    this.campaign.score = this.levelState.scoreAtStart;
    this.showIntro();
  }

  // A level-clear shows its overlay 700ms after the last ring. If the player
  // restarts or leaves before that, drop the pending timeout: without this a
  // stale timer can pop the old clear card in the middle of the fresh level
  // if the player restarts and starts playing again inside the 700ms window.
  clearPendingTimer() {
    if (this.clearTimer !== null) {
      window.clearTimeout(this.clearTimer);
      this.clearTimer = null;
    }
  }

  restartLevel() {
    if (!['play', 'paused', 'over'].includes(this.phase)) return;
    this.retryLevel();
  }

  toTitle() {
    this.clearPendingTimer();
    this.phase = 'title';
    this.levelIndex = 0;
    this.campaign = createCampaign();
    this.levelState = newLevelState(this.campaign, 0);
    this.wrongMarks = [];
    this.renderScenes();
    this.ui.setHud(this.hudState());
    this.ui.showOverlay('ovTitle');
    this.ui.setPaused(false);
    this.ui.toast('Find the differences between the twin pictures.');
  }

  togglePause() {
    if (this.phase === 'play') {
      this.phase = 'paused';
      this.ui.showOverlay('ovPause');
      this.ui.setPaused(true);
    } else if (this.phase === 'paused') {
      this.phase = 'play';
      this.ui.hideOverlays();
      this.ui.setPaused(false);
    }
  }

  toggleMute() {
    this.ui.setMuted(this.sfx.toggleMute());
  }

  escape() {
    if (this.phase === 'paused') this.togglePause();
    else if (this.phase === 'play') this.togglePause();
  }

  // ---- playing ----

  checkSpot(x, y) {
    if (this.phase !== 'play') return;
    this.sfx.ensure();
    const res = clickAt(this.campaign, this.levelState, x, y);
    if (res.type === 'found') {
      this.sfx.found();
      const left = this.levelState.level.diffs.length - foundCount(this.levelState);
      this.ui.toast(`Found ${res.diff.label}! ${foundCount(this.levelState)} of ${this.levelState.level.diffs.length} — ${left} to go.`, 'good');
      if (res.cleared) {
        this.sfx.clear();
        this.ui.toast(`Level cleared! Time bonus +${res.bonus}.`, 'good');
        this.clearTimer = window.setTimeout(() => {
          this.clearTimer = null;
          if (this.phase !== 'play' && this.phase !== 'paused') return;
          this.ui.setPaused(false);
          this.phase = 'clear';
          this.ui.fillClear({
            levelName: this.levelState.level.name,
            foundLabels: foundLabels(this.levelState),
            bonus: res.bonus,
            score: this.campaign.score,
            last: this.levelIndex >= LEVELS.length - 1,
          });
          this.ui.setHud(this.hudState());
          this.ui.showOverlay('ovClear');
        }, 700);
      }
    } else if (res.type === 'wrong') {
      this.sfx.wrong();
      this.wrongMarks.push({ x, y, until: performance.now() + 700 });
      if (res.failed) {
        this.sfx.fail();
        this.phase = 'over';
        this.ui.fillOver('Three wrong clicks — the level got away from you.', this.campaign.score);
        this.ui.showOverlay('ovOver');
      } else {
        this.ui.toast(`Not a difference. ${MAX_STRIKES - res.strikes} ${MAX_STRIKES - res.strikes === 1 ? 'strike' : 'strikes'} left.`, 'bad');
      }
    }
    this.ui.setHud(this.hudState());
  }

  hint() {
    if (this.phase !== 'play') return;
    const pick = useHint(this.campaign, this.levelState, performance.now());
    if (!pick) {
      this.ui.toast('No hints left — trust your eyes.', 'bad');
      return;
    }
    this.sfx.hint();
    this.ui.toast(`Hint: look near the glowing ring… (−15)`, 'good');
    this.ui.setHud(this.hudState());
  }

  // ---- crosshair (keyboard play) ----

  moveCrosshairTo(globalX, y) {
    if (globalX < PANEL_W) {
      this.cross = { panel: 'L', x: Math.max(0, Math.min(PANEL_W, globalX)), y: this.clampY(y) };
    } else if (globalX > PANEL_W + GAP_PX) {
      this.cross = { panel: 'R', x: Math.max(0, Math.min(PANEL_W, globalX - PANEL_W - GAP_PX)), y: this.clampY(y) };
    }
    // Over the divider: leave the crosshair where it was.
  }

  clampY(y) { return Math.max(0, Math.min(PANEL_H, y)); }

  nudgeCrosshair(dx, dy) {
    let { panel, x, y } = this.cross;
    x += dx; y = this.clampY(y + dy);
    if (panel === 'L' && x > PANEL_W) { panel = 'R'; x -= PANEL_W; }
    else if (panel === 'R' && x < 0) { panel = 'L'; x += PANEL_W; }
    x = Math.max(0, Math.min(PANEL_W, x));
    this.cross = { panel, x, y };
  }

  jumpCrosshairPanel() {
    this.cross.panel = this.cross.panel === 'L' ? 'R' : 'L';
  }

  confirm() {
    if (this.phase === 'title') { this.startCampaign(); return; }
    if (this.phase === 'intro') { this.startLevel(); return; }
    if (this.phase === 'clear') { this.nextLevel(); return; }
    if (this.phase === 'over') { this.retryLevel(); return; }
    if (this.phase === 'victory') { this.startCampaign(); return; }
    if (this.phase === 'play') this.checkSpot(this.cross.x, this.cross.y);
  }

  // ---- rendering ----

  renderScenes() {
    this.cache = {};
    for (const side of ['L', 'R']) {
      const c = document.createElement('canvas');
      c.width = PANEL_W * SCALE;
      c.height = PANEL_H * SCALE;
      const ctx = c.getContext('2d');
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      paintScene(ctx, this.levelIndex, side);
      this.cache[side] = c;
    }
  }

  hudState() {
    return {
      levelName: `Level ${this.levelIndex + 1} · ${this.levelState.level.name}`,
      levelSub: this.levelState.level.sub,
      seconds: this.levelState.timeLeft,
      total: this.levelState.level.seconds,
      score: this.campaign.score,
      found: foundCount(this.levelState),
      diffs: totalDiffs(this.levelState),
      strikes: this.levelState.strikes,
      hintsLeft: this.levelState.hintsLeft,
    };
  }

  frame(ts) {
    const dt = this.lastTs ? Math.min(0.25, (ts - this.lastTs) / 1000) : 0;
    this.lastTs = ts;
    if (this.phase === 'play') {
      if (tickTimer(this.levelState, dt) === 'timeout') {
        this.sfx.fail();
        this.phase = 'over';
        this.ui.fillOver('Time ran out — the differences slipped away.', this.campaign.score);
        this.ui.showOverlay('ovOver');
      }
      this.ui.setHud(this.hudState());
    }
    this.draw();
    // The screenshot script waits on this flag: set it only after a real draw.
    if (this.shotMode && !window.__shotReady) window.__shotReady = true;
    requestAnimationFrame((t) => this.frame(t));
  }

  draw() {
    const now = performance.now();
    // Wrong clicks: a fading red X. Filter once per frame, not once per panel.
    this.wrongMarks = this.wrongMarks.filter((m) => now < m.until);
    for (const [side, ctx] of [['L', this.lctx], ['R', this.rctx]]) {
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      ctx.clearRect(0, 0, PANEL_W, PANEL_H);
      ctx.drawImage(this.cache[side], 0, 0, PANEL_W, PANEL_H);
      // Found differences: a gold ring on both panels.
      for (const d of this.levelState.level.diffs) {
        if (!this.levelState.found.has(d.id)) continue;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 5, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 4; ctx.stroke();
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 9, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,217,61,0.4)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(d.x - 7, d.y); ctx.lineTo(d.x - 2, d.y + 6); ctx.lineTo(d.x + 8, d.y - 6);
        ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
      }
      // Hint ring: a pulsing dashed circle on both panels.
      const ring = this.levelState.hintRing;
      if (ring && now < ring.until) {
        const pulse = 1 + 0.12 * Math.sin(now / 130);
        ctx.beginPath(); ctx.arc(ring.x, ring.y, (ring.r + 8) * pulse, 0, Math.PI * 2);
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 3; ctx.stroke();
        ctx.setLineDash([]);
      }
      // Wrong clicks: a fading red X.
      for (const m of this.wrongMarks) {
        const a = (m.until - now) / 700;
        ctx.globalAlpha = a;
        ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x - 10, m.y - 10); ctx.lineTo(m.x + 10, m.y + 10);
        ctx.moveTo(m.x + 10, m.y - 10); ctx.lineTo(m.x - 10, m.y + 10);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      // Crosshair, only while playing.
      if (this.phase === 'play' && this.cross.panel === side) {
        const { x, y } = this.cross;
        ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(x - 19, y); ctx.lineTo(x - 8, y); ctx.moveTo(x + 8, y); ctx.lineTo(x + 19, y);
        ctx.moveTo(x, y - 19); ctx.lineTo(x, y - 8); ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 19);
        ctx.stroke();
      }
    }
  }

  // ---- fixed states for screenshots (?shot=...) ----

  applyShot(shot) {
    if (!shot) return;
    const setFound = (ids) => {
      for (const id of ids) {
        const d = this.levelState.level.diffs.find((x) => x.id === id);
        if (d) this.levelState.found.add(d.id);
      }
    };
    if (shot === 'title') {
      this.phase = 'title';
      this.ui.showOverlay('ovTitle');
    } else if (shot === 'play') {
      this.levelIndex = 0;
      this.campaign.score = 200;
      this.campaign.foundTotal = 2;
      this.levelState = newLevelState(this.campaign, 0);
      this.levelState.timeLeft = 62;
      setFound(['apple', 'cloud']);
      this.phase = 'play';
      this.ui.hideOverlays();
      this.ui.setHud(this.hudState());
      this.renderScenes();
      this.ui.toast('Found the missing apple! 2 of 5 — 3 to go.', 'good');
    } else if (shot === 'found') {
      this.levelIndex = 2;
      this.campaign.score = 385;
      this.campaign.foundTotal = 4;
      this.campaign.hintsUsed = 1;
      this.levelState = newLevelState(this.campaign, 2);
      this.levelState.timeLeft = 41;
      this.levelState.hintsLeft = 2;
      setFound(['clock', 'apple', 'leaf', 'steam']);
      this.levelState.hintRing = { x: 452, y: 202, r: 24, until: performance.now() + 60000 };
      this.phase = 'play';
      this.ui.hideOverlays();
      this.ui.setHud(this.hudState());
      this.renderScenes();
      this.ui.toast('Hint: look near the glowing ring… (−15)', 'good');
    } else if (shot === 'victory') {
      this.campaign.score = 2845;
      this.campaign.foundTotal = 30;
      this.campaign.wrongTotal = 2;
      this.campaign.hintsUsed = 3;
      this.campaign.levelsCleared = 6;
      this.levelIndex = 5;
      this.levelState = newLevelState(this.campaign, 5);
      this.levelState.level.diffs.forEach((d) => this.levelState.found.add(d.id));
      this.phase = 'victory';
      this.renderScenes();
      this.ui.setHud(this.hudState());
      this.ui.fillVictory(this.campaign.score, campaignSummary(this.campaign));
      this.ui.showOverlay('ovVictory');
    }
    // The screenshot script waits on this flag (set in frame() after a draw).
  }
}

new Game(document.getElementById('app'));
