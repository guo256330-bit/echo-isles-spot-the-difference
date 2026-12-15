// DOM side of Echo Isles: the HUD, the toast line and the overlay cards.
// The game logic never touches the DOM directly; it calls these methods and
// passes callbacks for the overlay buttons.
export class Ui {
  constructor(root, callbacks) {
    this.root = root;
    this.cb = callbacks;
    this.el = {};
    for (const id of [
      'levelName', 'levelSub', 'timerFill', 'timerText', 'score', 'foundDots',
      'strikes', 'hintBtn', 'muteBtn', 'pauseBtn', 'message',
      'ovTitle', 'ovIntro', 'ovClear', 'ovPause', 'ovOver', 'ovVictory',
      'introName', 'introSub', 'introTime', 'introDiffs',
      'clearTitle', 'clearFound', 'clearBonus', 'clearScore',
      'overReason', 'overScore', 'victoryScore', 'victoryStats',
    ]) this.el[id] = root.querySelector(`#${id}`);
    this.bindButtons();
  }

  bindButtons() {
    const on = (id, fn) => {
      const b = this.root.querySelector(`#${id}`);
      if (b) b.addEventListener('click', fn);
    };
    on('startBtn', () => this.cb.start());
    on('introStartBtn', () => this.cb.startLevel());
    on('clearNextBtn', () => this.cb.nextLevel());
    on('retryBtn', () => this.cb.retryLevel());
    on('againBtn', () => this.cb.restartCampaign());
    on('resumeBtn', () => this.cb.togglePause());
    on('pauseRestartBtn', () => this.cb.restartLevel());
    on('pauseTitleBtn', () => this.cb.toTitle());
    on('hintBtn', () => this.cb.hint());
    on('muteBtn', () => this.cb.toggleMute());
    on('pauseBtn', () => this.cb.togglePause());
    on('titleBtn', () => this.cb.toTitle());
  }

  showOverlay(name) {
    for (const key of ['ovTitle', 'ovIntro', 'ovClear', 'ovPause', 'ovOver', 'ovVictory']) {
      const el = this.el[key];
      if (el) el.classList.toggle('hidden', key !== name);
    }
    this.root.classList.toggle('has-overlay', name !== null);
  }

  hideOverlays() { this.showOverlay(null); }

  setHud({ levelName, levelSub, seconds, total, score, found, diffs, strikes, hintsLeft }) {
    if (levelName !== undefined) this.el.levelName.textContent = levelName;
    if (levelSub !== undefined) this.el.levelSub.textContent = levelSub;
    if (seconds !== undefined) {
      const s = Math.max(0, Math.ceil(seconds));
      this.el.timerText.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      this.el.timerFill.style.width = `${Math.max(0, (seconds / total) * 100)}%`;
      this.el.timerFill.classList.toggle('low', seconds <= 15);
    }
    if (score !== undefined) this.el.score.textContent = String(score);
    if (found !== undefined && diffs !== undefined) {
      this.el.foundDots.textContent = '●'.repeat(found) + '○'.repeat(diffs - found);
    }
    if (strikes !== undefined) {
      this.el.strikes.textContent = '✕'.repeat(strikes) + '·'.repeat(3 - strikes);
      this.el.strikes.classList.toggle('bad', strikes > 0);
    }
    if (hintsLeft !== undefined) {
      this.el.hintBtn.textContent = `💡 Hint (${hintsLeft})`;
      this.el.hintBtn.disabled = hintsLeft <= 0;
    }
  }

  toast(msg, kind = '') {
    this.el.message.textContent = msg;
    this.el.message.className = kind;
  }

  fillIntro(level) {
    this.el.introName.textContent = `Level ${level.index + 1} · ${level.name}`;
    this.el.introSub.textContent = level.sub;
    this.el.introTime.textContent = `${level.seconds}s on the clock`;
    this.el.introDiffs.textContent = `Find ${level.diffs.length} differences`;
  }

  fillClear({ levelName, foundLabels, bonus, score, last }) {
    this.el.clearTitle.textContent = `${levelName} cleared!`;
    this.el.clearFound.textContent = `You found: ${foundLabels.join(', ')}.`;
    this.el.clearBonus.textContent = `Time bonus: +${bonus}`;
    this.el.clearScore.textContent = `Score: ${score}`;
    this.root.querySelector('#clearNextBtn').textContent = last ? 'See your results →' : 'Next level →';
  }

  fillOver(reason, score) {
    this.el.overReason.textContent = reason;
    this.el.overScore.textContent = `Score: ${score} — the level restarts with the points you had when it began.`;
  }

  fillVictory(score, stats) {
    this.el.victoryScore.textContent = String(score);
    this.el.victoryStats.textContent =
      `${stats.cleared} of ${stats.levels} levels cleared · ${stats.found} differences found · ` +
      `${stats.wrong} wrong clicks · ${stats.hints} hints used`;
  }

  setMuted(muted) {
    this.el.muteBtn.textContent = muted ? '🔇 Muted' : '🔊 Sound';
  }

  setPaused(paused) {
    this.el.pauseBtn.textContent = paused ? '▶ Resume' : '⏸ Pause';
  }
}
