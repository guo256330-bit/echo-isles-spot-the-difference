// Pure game logic for Echo Isles — no DOM, no canvas, so Node tests can import it.
// A campaign is 6 levels. Each level: find every difference before the timer runs
// out. A found difference is +100, a wrong click is −20 and a strike (3 strikes fail
// the level), a hint costs 15 and rings an unfound difference, and clearing a level
// pays 5 points per second left on the clock.
import {
  LEVELS, FOUND_POINTS, WRONG_PENALTY, HINT_COST, HINTS_PER_LEVEL,
  MAX_STRIKES, CLEAR_BONUS_PER_SECOND,
} from './levels.js';

export function createCampaign() {
  return {
    levelIndex: 0,
    score: 0,
    foundTotal: 0,
    wrongTotal: 0,
    hintsUsed: 0,
    levelsCleared: 0,
    startedAt: null,
    finishedAt: null,
  };
}

// Fresh per-level state. `scoreAtStart` is the campaign score when the level began,
// so a failed level can be retried without keeping points earned inside it.
export function newLevelState(campaign, levelIndex) {
  const level = LEVELS[levelIndex];
  return {
    levelIndex,
    level,
    found: new Set(),
    strikes: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintRing: null, // { x, y, r, until } in ms, set by useHint
    scoreAtStart: campaign.score,
    timeLeft: level.seconds,
    over: false,
    cleared: false,
  };
}

function dist2(x1, y1, x2, y2) {
  const dx = x1 - x2;
  const dy = y1 - y2;
  return dx * dx + dy * dy;
}

// Click at panel coordinates (x, y). Returns what happened.
export function clickAt(campaign, state, x, y) {
  if (state.over) return { type: 'over' };
  for (const d of state.level.diffs) {
    if (state.found.has(d.id)) continue;
    if (dist2(x, y, d.x, d.y) <= d.r * d.r) {
      state.found.add(d.id);
      campaign.score += FOUND_POINTS;
      campaign.foundTotal += 1;
      if (state.found.size === state.level.diffs.length) {
        state.cleared = true;
        state.over = true;
        const bonus = Math.max(0, Math.ceil(state.timeLeft)) * CLEAR_BONUS_PER_SECOND;
        campaign.score += bonus;
        campaign.levelsCleared += 1;
        return { type: 'found', diff: d, cleared: true, bonus };
      }
      return { type: 'found', diff: d, cleared: false };
    }
  }
  campaign.score = Math.max(0, campaign.score - WRONG_PENALTY);
  campaign.wrongTotal += 1;
  state.strikes += 1;
  if (state.strikes >= MAX_STRIKES) {
    state.over = true;
    campaign.score = state.scoreAtStart; // a failed level keeps none of its points
    return { type: 'wrong', failed: true, strikes: state.strikes };
  }
  return { type: 'wrong', failed: false, strikes: state.strikes };
}

// Spend a hint: returns the unfound difference it rings, or null when none is left
// or no hints remain. The ring is only a visual aid; it never finds the difference.
export function useHint(campaign, state, nowMs) {
  if (state.over || state.hintsLeft <= 0) return null;
  const rest = state.level.diffs.filter((d) => !state.found.has(d.id));
  if (rest.length === 0) return null;
  const pick = rest[Math.floor(Math.random() * rest.length)];
  state.hintsLeft -= 1;
  campaign.hintsUsed += 1;
  campaign.score = Math.max(0, campaign.score - HINT_COST);
  state.hintRing = { x: pick.x, y: pick.y, r: pick.r, until: nowMs + 2500 };
  return pick;
}

// One timer tick (dt in seconds). Returns 'timeout' when the clock hits zero.
export function tickTimer(state, dt) {
  if (state.over) return null;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft <= 0) {
    state.over = true;
    return 'timeout';
  }
  return null;
}

export function foundCount(state) {
  return state.found.size;
}

export function totalDiffs(state) {
  return state.level.diffs.length;
}

// The differences a shot or a recap lists, in level order.
export function foundLabels(state) {
  return state.level.diffs.filter((d) => state.found.has(d.id)).map((d) => d.label);
}

export function campaignSummary(campaign) {
  return {
    score: campaign.score,
    found: campaign.foundTotal,
    wrong: campaign.wrongTotal,
    hints: campaign.hintsUsed,
    cleared: campaign.levelsCleared,
    levels: LEVELS.length,
  };
}
