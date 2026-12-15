// test-game.mjs — Echo Isles 纯逻辑测试（Node 直接跑，不用浏览器）。
// 测找不同判定、计分、计时、提示、暂停、重开、通关等，共 16 项。

import {
  createGame,
  startGame,
  beginLevel,
  clickAt,
  useHint,
  tick,
  advance,
  restartLevel,
  togglePause,
  backToTitle,
  formatTime,
  accuracy,
  foundCount,
  remainingCount,
  LEVEL_TIME_SECONDS,
  POINTS_PER_FIND,
  WRONG_CLICK_PENALTY,
  HINT_COST,
} from '../game/src/logic.js';
import { LEVELS } from '../game/src/levels.js';

let passed = 0;
let failed = 0;

function check(name, cond) {
  if (cond) {
    passed += 1;
    console.log(`ok   ${name}`);
  } else {
    failed += 1;
    console.log(`FAIL ${name}`);
  }
}

function freshPlaying() {
  const s = createGame();
  startGame(s);
  beginLevel(s);
  return s;
}

// 1. 初始状态是标题屏
{
  const s = createGame();
  check('1 初始屏幕是 title', s.screen === 'title');
  check('1 初始分数为 0', s.score === 0);
}

// 2. 开始游戏进关卡介绍，再开始进游玩
{
  const s = createGame();
  startGame(s);
  check('2 startGame 后是 intro', s.screen === 'intro');
  beginLevel(s);
  check('2 beginLevel 后是 playing', s.screen === 'playing');
  check('2 开局 90 秒', s.timeLeft === LEVEL_TIME_SECONDS);
  check('2 开局 3 次提示', s.hintsLeft === 3);
}

// 3. 点中不同：+100 分，计入已找到
{
  const s = freshPlaying();
  const d = LEVELS[0].diffs[0];
  const res = clickAt(s, LEVELS, 'left', d.x, d.y);
  check('3 点中返回 hit', res.result === 'hit');
  check('3 得分 +100', s.score === POINTS_PER_FIND);
  check('3 已找到 1 处', foundCount(s) === 1);
  check('3 还剩 4 处', remainingCount(s) === 4);
}

// 4. 右图也能点中同一处不同
{
  const s = freshPlaying();
  const d = LEVELS[0].diffs[1]; // added 类：只在右图
  const res = clickAt(s, LEVELS, 'right', d.x, d.y);
  check('4 右图点中返回 hit', res.result === 'hit');
}

// 5. moved 类：点左图位置和右图位置都算
{
  const s = freshPlaying();
  const d = LEVELS[0].diffs[3]; // 太阳：左 (92,72)，右 (158,72)
  const r1 = clickAt(s, LEVELS, 'left', 92, 72);
  check('5 moved 左位置命中', r1.result === 'hit');
  const s2 = freshPlaying();
  const r2 = clickAt(s2, LEVELS, 'right', 158, 72);
  check('5 moved 右位置命中', r2.result === 'hit');
}

// 6. 重复点已找到的不同：不加分
{
  const s = freshPlaying();
  const d = LEVELS[0].diffs[0];
  clickAt(s, LEVELS, 'left', d.x, d.y);
  const before = s.score;
  const res = clickAt(s, LEVELS, 'left', d.x, d.y);
  check('6 重复点返回 already', res.result === 'already');
  check('6 重复点不加分', s.score === before);
}

// 7. 点错：扣 10 分，分数不跌破 0
{
  const s = freshPlaying();
  s.score = 5;
  const res = clickAt(s, LEVELS, 'left', 280, 60);
  check('7 点错返回 miss', res.result === 'miss');
  check('7 点错扣分但不低于 0', s.score === 0);
  const s2 = freshPlaying();
  s2.score = 100;
  clickAt(s2, LEVELS, 'left', 280, 60);
  check('7 点错扣 10 分', s2.score === 100 - WRONG_CLICK_PENALTY);
}

// 8. 找全 5 处：过关，时间奖励按剩余秒数算
{
  const s = freshPlaying();
  s.timeLeft = 62.4;
  for (const d of LEVELS[0].diffs) clickAt(s, LEVELS, 'left', d.x, d.y);
  check('8 找全后是 clear', s.screen === 'clear');
  const expected = 5 * POINTS_PER_FIND + Math.ceil(62.4) * 5;
  check('8 过关分 = 找分 + 时间奖励', s.score === expected);
  check('8 clearInfo 记录找到 5 处', s.clearInfo.foundCount === 5);
  check('8 clearInfo 不是超时', s.clearInfo.timedOut === false);
}

// 9. 倒计时：tick 扣时间，时间到自动结束本关且无奖励
{
  const s = freshPlaying();
  tick(s, 30);
  check('9 tick 30 秒剩 60 秒', Math.abs(s.timeLeft - 60) < 1e-9);
  tick(s, 60);
  check('9 时间到进 clear', s.screen === 'clear');
  check('9 超时无时间奖励', s.clearInfo.bonus === 0);
  check('9 超时标记', s.clearInfo.timedOut === true);
}

// 10. 提示：扣 20 分，次数减 1，高亮一处未找到的不同
{
  const s = freshPlaying();
  s.score = 100;
  const d0 = LEVELS[0].diffs[0];
  clickAt(s, LEVELS, 'left', d0.x, d0.y);
  const pick = useHint(s, LEVELS);
  check('10 提示返回一个下标', typeof pick === 'number');
  check('10 提示不指已找到的', pick !== 0);
  check('10 提示扣 20 分', s.score === 100 + POINTS_PER_FIND - HINT_COST);
  check('10 提示次数剩 2', s.hintsLeft === 2);
  check('10 提示脉冲已设置', s.hintPulse !== null && s.hintPulse.diffIndex === pick);
  tick(s, 2.5);
  check('10 提示脉冲 2 秒后消失', s.hintPulse === null);
}

// 11. 提示用完返回 null
{
  const s = freshPlaying();
  useHint(s, LEVELS);
  useHint(s, LEVELS);
  useHint(s, LEVELS);
  check('11 3 次提示后次数为 0', s.hintsLeft === 0);
  check('11 第 4 次提示返回 null', useHint(s, LEVELS) === null);
}

// 12. 暂停 / 继续
{
  const s = freshPlaying();
  togglePause(s);
  check('12 暂停后是 paused', s.screen === 'paused');
  tick(s, 10);
  check('12 暂停时不计时', s.timeLeft === LEVEL_TIME_SECONDS);
  togglePause(s);
  check('12 再按回到 playing', s.screen === 'playing');
}

// 13. 重开本关：分数、已找到、时间、提示全部复位
{
  const s = freshPlaying();
  const d = LEVELS[0].diffs[0];
  clickAt(s, LEVELS, 'left', d.x, d.y);
  useHint(s, LEVELS);
  tick(s, 20);
  restartLevel(s);
  check('13 重开后分数复位', s.score === 0);
  check('13 重开后已找到清零', foundCount(s) === 0);
  check('13 重开后时间复位', s.timeLeft === LEVEL_TIME_SECONDS);
  check('13 重开后提示复位', s.hintsLeft === 3);
  check('13 重开后仍在 playing', s.screen === 'playing');
}

// 14. 通关流程：6 关依次过完进 victory
{
  const s = freshPlaying();
  for (let level = 0; level < LEVELS.length; level++) {
    for (const d of LEVELS[level].diffs) clickAt(s, LEVELS, 'left', d.x, d.y);
    check(`14 第 ${level + 1} 关找全进 clear`, s.screen === 'clear');
    advance(s, LEVELS);
    if (level < LEVELS.length - 1) {
      check(`14 第 ${level + 1} 关后进下一关介绍`, s.screen === 'intro' && s.levelIndex === level + 1);
      beginLevel(s);
    }
  }
  check('14 6 关后进 victory', s.screen === 'victory');
}

// 15. 准确率
{
  const s = freshPlaying();
  check('15 没点过准确率 100%', accuracy(s) === 1);
  const d = LEVELS[0].diffs[0];
  clickAt(s, LEVELS, 'left', d.x, d.y);
  clickAt(s, LEVELS, 'left', 280, 60);
  clickAt(s, LEVELS, 'left', 280, 60);
  check('15 3 点 1 中准确率 1/3', Math.abs(accuracy(s) - 1 / 3) < 1e-9);
}

// 16. 关卡数据完整：6 关，每关 5 处不同，坐标都在画面内且互不重叠
{
  check('16 共 6 关', LEVELS.length === 6);
  let ok = true;
  for (const level of LEVELS) {
    if (level.diffs.length !== 5) ok = false;
    for (const d of level.diffs) {
      if (d.x < 20 || d.x > 540 || d.y < 20 || d.y > 400) ok = false;
      if (d.bx !== undefined && (d.bx < 20 || d.bx > 540 || d.by < 20 || d.by > 400)) ok = false;
    }
    for (let i = 0; i < level.diffs.length; i++) {
      for (let j = i + 1; j < level.diffs.length; j++) {
        const a = level.diffs[i];
        const b = level.diffs[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 55) ok = false;
      }
    }
  }
  check('16 每关 5 处不同，位置合法且间距足够', ok);
}

// 17. 标题返回与 formatTime
{
  const s = freshPlaying();
  backToTitle(s);
  check('17 backToTitle 回到 title', s.screen === 'title');
  check('17 formatTime 90 秒 = 1:30', formatTime(90) === '1:30');
  check('17 formatTime 5 秒 = 0:05', formatTime(5) === '0:05');
  check('17 formatTime 0 秒 = 0:00', formatTime(0) === '0:00');
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
