// Node tests for Echo Isles' pure logic — no browser needed.
// Run: node test/test-game.mjs
import assert from 'node:assert/strict';
import { LEVELS, PANEL_W, PANEL_H } from '../game/src/levels.js';
import {
  createCampaign, newLevelState, clickAt, useHint, tickTimer,
  foundCount, totalDiffs, campaignSummary,
} from '../game/src/logic.js';

let passed = 0;
function ok(name, fn) { fn(); passed += 1; console.log(`ok ${passed} - ${name}`); }

ok('six levels, five differences each, all targets inside the panel', () => {
  assert.equal(LEVELS.length, 6);
  for (const level of LEVELS) {
    assert.equal(level.diffs.length, 5, `${level.id} diffs`);
    const ids = new Set(level.diffs.map((d) => d.id));
    assert.equal(ids.size, 5, `${level.id} ids unique`);
    for (const d of level.diffs) {
      assert.ok(d.x - d.r >= 0 && d.x + d.r <= PANEL_W, `${level.id}/${d.id} x in panel`);
      assert.ok(d.y - d.r >= 0 && d.y + d.r <= PANEL_H, `${level.id}/${d.id} y in panel`);
    }
  }
});

ok('no two differences on one level overlap', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < level.diffs.length; i++) {
      for (let j = i + 1; j < level.diffs.length; j++) {
        const a = level.diffs[i], b = level.diffs[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        assert.ok(d > a.r + b.r - 8, `${level.id}: ${a.id} vs ${b.id} only ${d.toFixed(1)} apart`);
      }
    }
  }
});

ok('clicking a difference finds it and pays 100', () => {
  const c = createCampaign();
  const s = newLevelState(c, 0);
  const d = LEVELS[0].diffs[0];
  const res = clickAt(c, s, d.x, d.y);
  assert.equal(res.type, 'found');
  assert.equal(res.diff.id, d.id);
  assert.equal(foundCount(s), 1);
  assert.equal(c.score, 100);
});

ok('clicking the same difference twice counts once', () => {
  const c = createCampaign();
  const s = newLevelState(c, 0);
  const d = LEVELS[0].diffs[1];
  clickAt(c, s, d.x, d.y);
  const res = clickAt(c, s, d.x, d.y);
  assert.equal(res.type, 'wrong'); // already found: no difference there any more
  assert.equal(foundCount(s), 1);
});

ok('a wrong click costs 20 and a strike', () => {
  const c = createCampaign();
  const s = newLevelState(c, 0);
  c.score = 100;
  const res = clickAt(c, s, 300, 430); // empty sand at the garden's foot
  assert.equal(res.type, 'wrong');
  assert.equal(res.failed, false);
  assert.equal(c.score, 80);
  assert.equal(s.strikes, 1);
});

ok('three strikes fail the level and refund its points', () => {
  const c = createCampaign();
  const s = newLevelState(c, 0);
  clickAt(c, s, LEVELS[0].diffs[0].x, LEVELS[0].diffs[0].y); // +100
  assert.equal(c.score, 100);
  clickAt(c, s, 300, 430);
  clickAt(c, s, 310, 430);
  const res = clickAt(c, s, 320, 430);
  assert.equal(res.type, 'wrong');
  assert.equal(res.failed, true);
  assert.equal(s.over, true);
  assert.equal(c.score, 0); // the level's points are refunded
});

ok('finding all five clears the level with a time bonus', () => {
  const c = createCampaign();
  const s = newLevelState(c, 0);
  s.timeLeft = 42;
  let last;
  for (const d of LEVELS[0].diffs) last = clickAt(c, s, d.x, d.y);
  assert.equal(last.type, 'found');
  assert.equal(last.cleared, true);
  assert.equal(last.bonus, 42 * 5);
  assert.equal(c.score, 5 * 100 + 42 * 5);
  assert.equal(s.cleared, true);
  assert.equal(s.over, true);
});

ok('a hint rings an unfound difference and costs 15', () => {
  const c = createCampaign();
  const s = newLevelState(c, 0);
  c.score = 100;
  clickAt(c, s, LEVELS[0].diffs[0].x, LEVELS[0].diffs[0].y);
  const pick = useHint(c, s, 1000);
  assert.ok(pick);
  assert.ok(!s.found.has(pick.id));
  assert.equal(c.score, 100 + 100 - 15);
  assert.equal(s.hintsLeft, 2);
  assert.equal(s.hintRing.x, pick.x);
  const none = useHint(c, { ...s, hintsLeft: 0 }, 2000);
  assert.equal(none, null);
});

ok('the timer runs out and the level ends', () => {
  const c = createCampaign();
  const s = newLevelState(c, 0);
  s.timeLeft = 1;
  assert.equal(tickTimer(s, 0.5), null);
  assert.equal(tickTimer(s, 0.6), 'timeout');
  assert.equal(s.over, true);
  assert.equal(clickAt(c, s, LEVELS[0].diffs[0].x, LEVELS[0].diffs[0].y).type, 'over');
});

ok('a full campaign can be won: 30 differences, 6 bonuses', () => {
  const c = createCampaign();
  let score = 0;
  for (let li = 0; li < LEVELS.length; li++) {
    const s = newLevelState(c, li);
    s.timeLeft = 30;
    for (const d of LEVELS[li].diffs) clickAt(c, s, d.x, d.y);
    assert.equal(s.cleared, true);
    score += 500 + 150;
  }
  assert.equal(c.score, score);
  assert.equal(c.levelsCleared, 6);
  assert.equal(c.foundTotal, 30);
  const sum = campaignSummary(c);
  assert.equal(sum.found, 30);
  assert.equal(sum.levels, 6);
});

console.log(`\nAll ${passed} logic tests passed.`);
