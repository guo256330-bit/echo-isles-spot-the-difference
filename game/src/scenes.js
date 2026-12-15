// Scene painters for Echo Isles — every scene is drawn in code, no image files.
// paintScene(ctx, levelIndex, side) draws one panel; side 'L' is the original,
// side 'R' is the twin with the level's five differences applied. Decoration that
// is not a difference is drawn from a seed fixed per level, so both panels agree
// on every speck, star and snowflake.
import { LEVELS, PANEL_W, PANEL_H } from './levels.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function circle(ctx, x, y, r, fill, stroke, lw = 1) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function ellipse(ctx, x, y, rx, ry, fill, stroke, lw = 1) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function rect(ctx, x, y, w, h, fill, stroke, lw = 1) {
  ctx.beginPath(); ctx.rect(x, y, w, h);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function poly(ctx, pts, fill, stroke, lw = 1) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function line(ctx, x1, y1, x2, y2, color, w = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
function cloud(ctx, x, y, s) {
  ctx.fillStyle = '#ffffff';
  circle(ctx, x, y, 20 * s); circle(ctx, x + 20 * s, y - 8 * s, 16 * s);
  circle(ctx, x + 38 * s, y, 18 * s); circle(ctx, x + 18 * s, y + 8 * s, 18 * s);
}
function star5(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function sparkle(ctx, x, y, r, fill) {
  poly(ctx, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], fill);
}
function flower(ctx, x, y, petal, center) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 7, petal);
  }
  circle(ctx, x, y, 6, center);
}
function fishShape(ctx, x, y, s, color, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
  ellipse(ctx, 0, 0, 22, 12, color);
  poly(ctx, [[-20, 0], [-32, -10], [-32, 10]], color);
  circle(ctx, 10, -3, 2.5, '#ffffff'); circle(ctx, 10, -3, 1.2, '#222222');
  line(ctx, -6, -8, -14, -8, 'rgba(0,0,0,0.25)', 2);
  ctx.restore();
}

// True when the right panel must apply difference `id` of `levelIndex`.
function diffOn(levelIndex, id, side) {
  return side === 'R' && LEVELS[levelIndex].diffs.some((d) => d.id === id);
}

function garden(ctx, li, side) {
  const R = side === 'R';
  const sky = ctx.createLinearGradient(0, 0, 0, 280);
  sky.addColorStop(0, '#a8dcff'); sky.addColorStop(1, '#e6f6ff');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, 280);
  // Sun with rays
  ctx.save(); ctx.translate(525, 68);
  ctx.strokeStyle = '#ffcf3d'; ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    line(ctx, Math.cos(a) * 42, Math.sin(a) * 42, Math.cos(a) * 54, Math.sin(a) * 54, '#ffcf3d', 4);
  }
  ctx.restore();
  circle(ctx, 525, 68, 34, '#ffd94d', '#f5b81d', 2);
  // Clouds (one goes missing on the right)
  if (!diffOn(li, 'cloud', side)) cloud(ctx, 88, 62, 1);
  cloud(ctx, 300, 44, 0.8); cloud(ctx, 430, 128, 0.7);
  // Rolling hills
  ellipse(ctx, 130, 330, 260, 90, '#7ec850');
  ellipse(ctx, 480, 340, 280, 100, '#68b844');
  ctx.fillStyle = '#5da83e'; ctx.fillRect(0, 330, PANEL_W, 110);
  // Little house
  rect(ctx, 300, 190, 80, 80, '#ffe0b3', '#d9a86c', 2);
  poly(ctx, [[292, 192], [388, 192], [344, 148]], '#c96f4a', '#a85438', 2);
  rect(ctx, 332, 225, 24, 45, '#8b5a2b');
  rect(ctx, 308, 205, 20, 20, '#bfe8ff', '#8b5a2b', 2);
  rect(ctx, 352, 205, 20, 20, '#bfe8ff', '#8b5a2b', 2);
  line(ctx, 318, 205, 318, 225, '#8b5a2b', 2); line(ctx, 362, 205, 362, 225, '#8b5a2b', 2);
  // Stone path from the door
  for (let i = 0; i < 3; i++) ellipse(ctx, 344, 282 + i * 16, 14, 5, '#e8e0d0');
  // Tree with apples (one apple goes missing on the right)
  rect(ctx, 116, 210, 12, 92, '#7a4a21');
  circle(ctx, 120, 170, 55, '#3e9b4f'); circle(ctx, 80, 195, 38, '#57b368');
  circle(ctx, 160, 195, 38, '#57b368'); circle(ctx, 122, 140, 40, '#4aa85c');
  circle(ctx, 95, 160, 7, '#e23b3b'); circle(ctx, 132, 140, 7, '#e23b3b');
  circle(ctx, 168, 168, 7, '#e23b3b');
  if (!diffOn(li, 'apple', side)) circle(ctx, 150, 196, 7, '#e23b3b');
  // White picket fence
  ctx.fillStyle = '#f5f0e6';
  for (let x = 20; x <= 580; x += 55) { rect(ctx, x, 300, 10, 34, '#f5f0e6', '#d8d2c2', 1); poly(ctx, [[x, 300], [x + 10, 300], [x + 5, 290]], '#f5f0e6'); }
  rect(ctx, 0, 308, PANEL_W, 5, '#f5f0e6'); rect(ctx, 0, 324, PANEL_W, 5, '#f5f0e6');
  // Butterfly (its wings change colour on the right)
  const wing = R ? '#9b59d0' : '#ff9f43';
  ctx.save(); ctx.translate(432, 150); ctx.rotate(-0.3);
  ellipse(ctx, -10, -8, 12, 8, wing); ellipse(ctx, 10, -8, 12, 8, wing);
  ellipse(ctx, -8, 8, 9, 6, wing); ellipse(ctx, 8, 8, 9, 6, wing);
  ctx.restore();
  ellipse(ctx, 432, 150, 3, 9, '#5b3a1a');
  // Bee
  ellipse(ctx, 200, 120, 9, 6, '#ffd93d'); line(ctx, 197, 114, 197, 126, '#333', 2); line(ctx, 203, 114, 203, 126, '#333', 2);
  // Flower bed (one tulip goes missing on the right)
  ctx.fillStyle = '#6b4a2b'; ctx.fillRect(0, 368, PANEL_W, 72);
  const rng = mulberry32(li * 1000 + 7);
  const petals = ['#ff6b81', '#ffd93d', '#c084fc', '#ff9f43', '#ffffff'];
  for (let i = 0; i < 11; i++) {
    const x = 60 + i * 48, y = 384 + (rng() - 0.5) * 10;
    line(ctx, x, y + 6, x, y + 22, '#3e9b4f', 3);
    if (i === 4 && diffOn(li, 'flower', side)) continue; // the missing tulip
    flower(ctx, x, y, petals[i % petals.length], '#ffcf3d');
  }
  // Pond with a duck (the duck goes missing on the right)
  ellipse(ctx, 500, 362, 68, 24, '#6fc3e8', '#4aa8d8', 2);
  ellipse(ctx, 500, 362, 52, 16, '#8fd4f2');
  if (!diffOn(li, 'duck', side)) {
    ellipse(ctx, 498, 360, 14, 9, '#fff3b0');
    circle(ctx, 508, 350, 7, '#fff3b0');
    poly(ctx, [[514, 350], [521, 353], [514, 356]], '#ff9f43');
    circle(ctx, 510, 348, 1.5, '#222');
  }
  // Grass tufts
  ctx.strokeStyle = '#3e8f3e'; ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const x = 20 + rng() * 560, y = 344 + rng() * 18;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 8); ctx.moveTo(x + 3, y); ctx.lineTo(x + 6, y - 9); ctx.stroke();
  }
}

function beach(ctx, li, side) {
  const R = side === 'R';
  const sky = ctx.createLinearGradient(0, 0, 0, 180);
  sky.addColorStop(0, '#ffd9a0'); sky.addColorStop(0.6, '#ff9e7d'); sky.addColorStop(1, '#ff8fa3');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, 180);
  circle(ctx, 520, 90, 28, '#fff3b0', '#ffd93d', 2);
  // Seagulls (one goes missing on the right)
  const gull = (x, y) => {
    ctx.beginPath(); ctx.arc(x - 8, y, 8, Math.PI, 0); ctx.arc(x + 8, y, 8, Math.PI, 0);
    ctx.strokeStyle = '#5b4a3a'; ctx.lineWidth = 2.5; ctx.stroke();
  };
  if (!diffOn(li, 'gull', side)) gull(182, 72);
  gull(262, 52); gull(352, 92);
  // Sea
  const sea = ctx.createLinearGradient(0, 165, 0, 300);
  sea.addColorStop(0, '#3fa7d6'); sea.addColorStop(1, '#2b7fb8');
  ctx.fillStyle = sea; ctx.fillRect(0, 165, PANEL_W, 135);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
  for (const y of [200, 240, 275]) {
    ctx.beginPath();
    for (let x = 0; x <= PANEL_W; x += 20) ctx.lineTo(x, y + Math.sin(x / 40 + y) * 4);
    ctx.stroke();
  }
  // Distant boat (its sail changes colour on the right)
  poly(ctx, [[408, 168], [448, 168], [440, 180], [416, 180]], '#8b5a2b');
  line(ctx, 428, 168, 428, 118, '#6b4423', 3);
  poly(ctx, [[428, 120], [428, 166], [450, 166]], R ? '#1abc9c' : '#e74c3c');
  // Sand
  ctx.fillStyle = '#f7dc9a'; ctx.fillRect(0, 300, PANEL_W, 140);
  const rng = mulberry32(li * 1000 + 7);
  ctx.fillStyle = '#e8c87e';
  for (let i = 0; i < 40; i++) circle(ctx, rng() * PANEL_W, 305 + rng() * 130, 1.5, '#e8c87e');
  // Palm tree
  ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(92, 302); ctx.quadraticCurveTo(84, 240, 70, 186); ctx.stroke();
  ctx.strokeStyle = '#3e9b4f'; ctx.lineWidth = 7;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * 0.85 + (i / 5) * Math.PI * 0.7;
    ctx.beginPath(); ctx.moveTo(70, 186);
    ctx.quadraticCurveTo(70 + Math.cos(a) * 34, 186 + Math.sin(a) * 30 - 12, 70 + Math.cos(a) * 62, 186 + Math.sin(a) * 46);
    ctx.stroke();
  }
  circle(ctx, 78, 192, 8, '#7a4a21'); circle(ctx, 62, 196, 8, '#7a4a21');
  // Umbrella (one stripe changes colour on the right)
  line(ctx, 320, 300, 320, 175, '#8b5a2b', 5);
  ctx.beginPath(); ctx.moveTo(260, 182); ctx.quadraticCurveTo(320, 138, 380, 182); ctx.closePath();
  ctx.fillStyle = '#ff6b6b'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(300, 182); ctx.quadraticCurveTo(320, 148, 340, 182); ctx.closePath();
  ctx.fillStyle = R ? '#ff8fb3' : '#ffd93d'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(320, 182); ctx.quadraticCurveTo(320, 138, 380, 182); ctx.lineTo(320, 182); ctx.closePath();
  ctx.fillStyle = '#ff6b6b'; ctx.fill();
  circle(ctx, 320, 140, 5, '#ffd93d');
  // Sandcastle
  rect(ctx, 120, 350, 60, 50, '#f0c98a', '#d9a86c', 2);
  rect(ctx, 125, 320, 18, 35, '#f0c98a', '#d9a86c', 2);
  rect(ctx, 157, 320, 18, 35, '#f0c98a', '#d9a86c', 2);
  poly(ctx, [[125, 320], [143, 320], [134, 304]], '#e74c3c');
  poly(ctx, [[157, 320], [175, 320], [166, 304]], '#e74c3c');
  line(ctx, 134, 304, 134, 288, '#6b4423', 2);
  poly(ctx, [[134, 288], [148, 292], [134, 296]], '#ffd93d');
  circle(ctx, 150, 372, 4, '#8b5a2b'); circle(ctx, 132, 388, 4, '#8b5a2b'); circle(ctx, 168, 386, 4, '#8b5a2b');
  // Crab (one claw goes missing on the right)
  ellipse(ctx, 300, 378, 22, 14, '#ff7f50');
  line(ctx, 292, 368, 290, 360, '#ff7f50', 3); line(ctx, 308, 368, 310, 360, '#ff7f50', 3);
  circle(ctx, 292, 358, 3, '#fff'); circle(ctx, 308, 358, 3, '#fff');
  circle(ctx, 292, 358, 1.5, '#222'); circle(ctx, 308, 358, 1.5, '#222');
  for (const s of [-1, 1]) {
    line(ctx, 300 + s * 18, 382, 300 + s * 30, 390, '#ff7f50', 3);
    line(ctx, 300 + s * 18, 384, 300 + s * 30, 392, '#ff7f50', 3);
  }
  circle(ctx, 278, 370, 8, '#ff7f50');
  if (!diffOn(li, 'claw', side)) circle(ctx, 322, 370, 8, '#ff7f50');
  // Starfish (goes missing on the right)
  if (!diffOn(li, 'starfish', side)) star5(ctx, 520, 392, 16, '#ff9f43');
  // Bucket and spade
  poly(ctx, [[440, 372], [466, 372], [461, 398], [445, 398]], '#e74c3c');
  line(ctx, 466, 372, 486, 344, '#8b5a2b', 4);
  poly(ctx, [[486, 344], [498, 344], [492, 360]], '#ffd93d');
  // Beach ball
  circle(ctx, 118, 402, 16, '#ffffff', '#ddd', 1);
  poly(ctx, [[118, 386], [132, 396], [128, 414], [118, 418]], '#ff6b6b');
  poly(ctx, [[118, 386], [104, 396], [108, 414], [118, 418]], '#3fa7d6');
}

function kitchen(ctx, li, side) {
  const R = side === 'R';
  ctx.fillStyle = '#f7e8c8'; ctx.fillRect(0, 0, PANEL_W, 360);
  ctx.fillStyle = '#c89b6a'; ctx.fillRect(0, 360, PANEL_W, 80);
  ctx.strokeStyle = '#a87c4f'; ctx.lineWidth = 2;
  for (const y of [385, 412]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke(); }
  // Window with moonlit night
  rect(ctx, 112, 72, 116, 120, '#ffffff', '#d9c8a8', 3);
  rect(ctx, 120, 80, 100, 104, '#2c3e70');
  circle(ctx, 152, 108, 14, '#fdf6d8'); circle(ctx, 148, 104, 3, '#e8ddb0'); circle(ctx, 156, 112, 2, '#e8ddb0');
  const rng = mulberry32(li * 1000 + 7);
  for (let i = 0; i < 8; i++) sparkle(ctx, 128 + rng() * 84, 88 + rng() * 88, 2.5, '#ffffff');
  line(ctx, 170, 80, 170, 184, '#ffffff', 4); line(ctx, 120, 132, 220, 132, '#ffffff', 4);
  poly(ctx, [[104, 66], [122, 66], [112, 200], [102, 200]], '#c96f4a');
  poly(ctx, [[228, 66], [246, 66], [248, 200], [238, 200]], '#c96f4a');
  // Wall clock (its hands move on the right)
  circle(ctx, 482, 92, 30, '#ffffff', '#8b5a2b', 4);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 482 + Math.cos(a) * 24, 92 + Math.sin(a) * 24, 1.5, '#333');
  }
  if (R) { // 6:30
    line(ctx, 482, 92, 482 + 4, 92 + 13, '#222', 3);
    line(ctx, 482, 92, 482, 92 - 20, '#222', 2);
  } else { // 3:00
    line(ctx, 482, 92, 482 + 14, 92, '#222', 3);
    line(ctx, 482, 92, 482, 92 - 20, '#222', 2);
  }
  circle(ctx, 482, 92, 3, '#e74c3c');
  // Shelf with jars (the middle jar's jam changes colour on the right)
  rect(ctx, 380, 190, 160, 10, '#8b5a2b');
  const jar = (x, fill) => {
    rect(ctx, x - 14, 166, 28, 26, fill, '#8b5a2b', 2);
    rect(ctx, x - 10, 160, 20, 8, '#d9c8a8', '#8b5a2b', 1);
  };
  jar(410, '#e74c3c'); jar(452, R ? '#57b368' : '#e74c3c'); jar(494, '#f5b81d');
  // Stove and kettle (its steam goes missing on the right)
  rect(ctx, 60, 320, 480, 40, '#e8dcc8', '#cbb896', 2);
  rect(ctx, 270, 300, 120, 22, '#5b5b6b', '#333', 2);
  circle(ctx, 292, 311, 6, '#e74c3c'); circle(ctx, 368, 311, 6, '#e74c3c');
  ellipse(ctx, 305, 288, 22, 20, '#7fb3d5', '#4a7a9c', 2);
  poly(ctx, [[283, 282], [268, 268], [272, 262], [286, 272]], '#7fb3d5');
  line(ctx, 322, 272, 334, 262, '#4a7a9c', 3);
  circle(ctx, 305, 266, 4, '#4a7a9c');
  if (!diffOn(li, 'steam', side)) {
    ctx.strokeStyle = 'rgba(180,180,180,0.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(302, 256); ctx.quadraticCurveTo(296, 244, 302, 234); ctx.quadraticCurveTo(308, 224, 302, 214); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(314, 256); ctx.quadraticCurveTo(320, 246, 314, 236); ctx.stroke();
  }
  // Table with fruit bowl (one apple goes missing on the right)
  rect(ctx, 60, 335, 280, 12, '#a87c4f');
  rect(ctx, 76, 347, 12, 93, '#8b5a2b'); rect(ctx, 312, 347, 12, 93, '#8b5a2b');
  ellipse(ctx, 202, 306, 34, 12, '#7fb3d5', '#4a7a9c', 2);
  circle(ctx, 188, 292, 10, '#e23b3b'); circle(ctx, 218, 294, 9, '#e23b3b');
  if (!diffOn(li, 'apple', side)) circle(ctx, 205, 284, 10, '#e23b3b');
  circle(ctx, 120, 322, 12, '#ffffff', '#8b5a2b', 2); // mug
  line(ctx, 132, 318, 140, 322, '#8b5a2b', 3);
  // Chair with sleeping cat
  rect(ctx, 375, 360, 70, 10, '#a87c4f'); rect(ctx, 378, 370, 8, 70, '#8b5a2b'); rect(ctx, 434, 370, 8, 70, '#8b5a2b');
  rect(ctx, 375, 320, 8, 44, '#8b5a2b'); rect(ctx, 434, 320, 8, 44, '#8b5a2b');
  ellipse(ctx, 410, 352, 28, 12, '#ff9f43');
  circle(ctx, 436, 346, 9, '#ff9f43');
  poly(ctx, [[430, 340], [434, 330], [438, 340]], '#ff9f43');
  line(ctx, 384, 352, 372, 344, '#ff9f43', 4);
  line(ctx, 398, 344, 404, 344, '#d97b2b', 2); line(ctx, 414, 344, 420, 344, '#d97b2b', 2);
  // Potted plant (one leaf goes missing on the right)
  poly(ctx, [[78, 392], [106, 392], [100, 414], [84, 414]], '#c96f4a');
  ctx.strokeStyle = '#3e9b4f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(92, 392); ctx.quadraticCurveTo(84, 360, 76, 340); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(92, 392); ctx.quadraticCurveTo(100, 356, 110, 338); ctx.stroke();
  if (!diffOn(li, 'leaf', side)) {
    ctx.beginPath(); ctx.moveTo(92, 392); ctx.quadraticCurveTo(92, 352, 92, 322); ctx.stroke();
  }
  // Rug and hanging pan
  ellipse(ctx, 300, 420, 120, 14, '#d94f4f'); ellipse(ctx, 300, 420, 92, 9, '#f7e8c8');
  circle(ctx, 550, 190, 22, '#5b5b6b', '#333', 2); line(ctx, 550, 168, 550, 150, '#333', 4);
  circle(ctx, 550, 190, 12, '#7a7a8a');
}

function space(ctx, li, side) {
  const R = side === 'R';
  const bg = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  bg.addColorStop(0, '#0b1030'); bg.addColorStop(1, '#1a2350');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  const rng = mulberry32(li * 1000 + 7);
  for (let i = 0; i < 60; i++) {
    const x = rng() * PANEL_W, y = rng() * PANEL_H, r = rng() * 1.6 + 0.5;
    circle(ctx, x, y, r, 'rgba(255,255,255,' + (0.4 + rng() * 0.6) + ')');
  }
  // One bright star goes missing on the right
  if (!diffOn(li, 'star', side)) sparkle(ctx, 92, 82, 12, '#fff7ae');
  sparkle(ctx, 560, 60, 9, '#fff7ae'); sparkle(ctx, 180, 60, 7, '#ffffff');
  // Ringed planet (its ring goes missing on the right)
  circle(ctx, 428, 122, 46, '#e8a87c', '#c98a5e', 2);
  ctx.save(); ctx.clip(); ctx.beginPath(); ctx.arc(428, 122, 46, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#d18a5e'; ctx.fillRect(390, 108, 76, 8); ctx.fillRect(390, 132, 76, 6);
  ctx.restore();
  if (!diffOn(li, 'ring', side)) {
    ctx.save(); ctx.translate(428, 122); ctx.rotate(-0.35);
    ctx.beginPath(); ctx.ellipse(0, 0, 72, 15, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#f5d0a9'; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  }
  // Moon
  circle(ctx, 120, 330, 40, '#e8e8e8', '#b8b8b8', 2);
  circle(ctx, 108, 318, 7, '#c8c8c8'); circle(ctx, 132, 340, 5, '#c8c8c8'); circle(ctx, 126, 316, 4, '#c8c8c8');
  // Rocket
  ctx.save(); ctx.translate(300, 180); ctx.rotate(0.5);
  ellipse(ctx, 0, 0, 16, 42, '#f2f2f2', '#b8b8b8', 2);
  poly(ctx, [[-16, -28], [0, -58], [16, -28]], '#e74c3c');
  circle(ctx, 0, -12, 8, '#7fd4ff', '#4a7a9c', 2);
  poly(ctx, [[-16, 30], [-30, 48], [-12, 40]], '#e74c3c');
  poly(ctx, [[16, 30], [30, 48], [12, 40]], '#e74c3c');
  poly(ctx, [[-8, 42], [0, 66], [8, 42]], '#ff9f43');
  poly(ctx, [[-4, 42], [0, 56], [4, 42]], '#ffd93d');
  ctx.restore();
  // Satellite
  rect(ctx, 330, 74, 34, 18, '#c8d4e8', '#8a9ab8', 2);
  rect(ctx, 296, 78, 30, 10, '#3fa7d6', '#2b7fb8', 1);
  rect(ctx, 368, 78, 30, 10, '#3fa7d6', '#2b7fb8', 1);
  line(ctx, 347, 74, 356, 58, '#c8d4e8', 3); circle(ctx, 357, 56, 6, '#e8e8e8', '#8a9ab8', 1);
  // Astronaut with a flag (the flag changes colour on the right)
  line(ctx, 200, 305, 200, 262, '#d8d2c2', 3);
  poly(ctx, [[200, 264], [226, 272], [200, 280]], R ? '#57b368' : '#e74c3c');
  circle(ctx, 200, 306, 4, '#ffd93d');
  ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(196, 296); ctx.quadraticCurveTo(180, 280, 164, 286); ctx.stroke();
  ellipse(ctx, 186, 306, 14, 18, '#f2f2f2', '#b8b8b8', 2); // suit
  circle(ctx, 186, 282, 12, '#f2f2f2', '#b8b8b8', 2); // helmet
  circle(ctx, 189, 282, 8, '#1a2350');
  circle(ctx, 191, 280, 2, '#ffffff');
  rect(ctx, 172, 298, 10, 18, '#c8d4e8', '#8a9ab8', 1); // backpack
  line(ctx, 178, 322, 170, 336, '#f2f2f2', 5); line(ctx, 194, 322, 202, 336, '#f2f2f2', 5);
  // Comet (its tail goes missing on the right)
  if (!diffOn(li, 'comet', side)) {
    const tail = ctx.createLinearGradient(520, 222, 460, 176);
    tail.addColorStop(0, 'rgba(255,255,255,0.9)'); tail.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = tail; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(516, 218); ctx.lineTo(462, 178); ctx.stroke();
  }
  circle(ctx, 522, 224, 11, '#ffffff'); circle(ctx, 522, 224, 6, '#fff7ae');
  // Alien on its asteroid (its antenna goes missing on the right)
  circle(ctx, 500, 372, 30, '#9ab87a', '#6b8f4f', 2);
  circle(ctx, 488, 364, 5, '#7a9a5e'); circle(ctx, 512, 372, 4, '#7a9a5e');
  ellipse(ctx, 500, 348, 13, 16, '#7ec850');
  circle(ctx, 500, 328, 12, '#7ec850');
  circle(ctx, 495, 326, 3, '#222'); circle(ctx, 505, 326, 3, '#222');
  if (!diffOn(li, 'antenna', side)) {
    line(ctx, 500, 316, 500, 302, '#7ec850', 2);
    circle(ctx, 500, 299, 4, '#ffd93d');
  }
  line(ctx, 490, 360, 482, 372, '#7ec850', 3); line(ctx, 510, 360, 518, 372, '#7ec850', 3);
}

function winter(ctx, li, side) {
  const R = side === 'R';
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#dfe9f5'); sky.addColorStop(1, '#f5f8ff');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, 300);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 300, PANEL_W, 140);
  ellipse(ctx, 120, 380, 150, 26, '#eef4ff'); ellipse(ctx, 480, 400, 160, 28, '#eef4ff');
  const rng = mulberry32(li * 1000 + 7);
  for (let i = 0; i < 36; i++) circle(ctx, rng() * PANEL_W, rng() * 300, rng() * 2 + 1, 'rgba(255,255,255,0.95)');
  // Distant pines
  const pine = (x, y, s, col) => {
    poly(ctx, [[x - 26 * s, y], [x + 26 * s, y], [x, y - 52 * s]], col);
    poly(ctx, [[x - 20 * s, y - 30 * s], [x + 20 * s, y - 30 * s], [x, y - 78 * s]], col);
    rect(ctx, x - 4 * s, y, 8 * s, 14 * s, '#6b4a2b');
  };
  pine(60, 300, 1.1, '#2f6b4f'); pine(540, 290, 1.0, '#2f6b4f'); pine(120, 320, 0.7, '#3a7d5e');
  // Bare branch with an owl (the owl goes missing on the right)
  line(ctx, 90, 300, 96, 210, '#6b4a2b', 6);
  line(ctx, 94, 240, 130, 200, '#6b4a2b', 4); line(ctx, 94, 260, 60, 220, '#6b4a2b', 4);
  line(ctx, 130, 200, 150, 168, '#6b4a2b', 3);
  if (!diffOn(li, 'owl', side)) {
    ellipse(ctx, 122, 122, 15, 19, '#8b6f47');
    circle(ctx, 116, 114, 5, '#fff'); circle(ctx, 128, 114, 5, '#fff');
    circle(ctx, 116, 114, 2.5, '#222'); circle(ctx, 128, 114, 2.5, '#222');
    poly(ctx, [[120, 118], [124, 118], [122, 124]], '#ff9f43');
    poly(ctx, [[108, 104], [114, 94], [118, 104]], '#8b6f47');
    poly(ctx, [[126, 104], [132, 94], [136, 104]], '#8b6f47');
  }
  // Cabin with chimney smoke (the smoke goes missing on the right)
  rect(ctx, 270, 180, 120, 100, '#8b5a2b', '#6b4423', 2);
  for (const y of [205, 230, 255]) { line(ctx, 270, y, 390, y, '#6b4423', 2); }
  poly(ctx, [[258, 182], [402, 182], [335, 138]], '#ffffff', '#d8d2c2', 2);
  rect(ctx, 320, 225, 30, 55, '#5b3a1a', '#3a2410', 2);
  circle(ctx, 344, 252, 2.5, '#ffd93d');
  rect(ctx, 355, 210, 24, 24, '#ffd93d', '#8b5a2b', 2);
  line(ctx, 367, 210, 367, 234, '#8b5a2b', 2); line(ctx, 355, 222, 379, 222, '#8b5a2b', 2);
  rect(ctx, 350, 118, 24, 40, '#a85438', '#7a3a28', 2);
  if (!diffOn(li, 'smoke', side)) {
    ctx.fillStyle = 'rgba(190,190,200,0.85)';
    circle(ctx, 352, 112, 9); circle(ctx, 360, 96, 11); circle(ctx, 346, 80, 8);
  }
  // Snowman (one button goes missing on the right)
  circle(ctx, 200, 330, 34, '#ffffff', '#d8e2f0', 2);
  circle(ctx, 200, 290, 26, '#ffffff', '#d8e2f0', 2);
  circle(ctx, 200, 258, 18, '#ffffff', '#d8e2f0', 2);
  circle(ctx, 194, 254, 2.5, '#222'); circle(ctx, 206, 254, 2.5, '#222');
  poly(ctx, [[200, 260], [218, 264], [200, 266]], '#ff9f43');
  rect(ctx, 188, 272, 24, 7, '#e74c3c'); rect(ctx, 194, 279, 12, 8, '#e74c3c');
  circle(ctx, 200, 282, 3, '#222');
  if (!diffOn(li, 'button', side)) circle(ctx, 202, 302, 3, '#222');
  circle(ctx, 200, 318, 3, '#222');
  line(ctx, 176, 292, 152, 272, '#6b4a2b', 3); line(ctx, 224, 292, 248, 272, '#6b4a2b', 3);
  // Deer (one antler goes missing on the right)
  ellipse(ctx, 480, 330, 34, 20, '#a87c4f');
  line(ctx, 458, 346, 454, 372, '#a87c4f', 4); line(ctx, 472, 348, 472, 372, '#a87c4f', 4);
  line(ctx, 492, 348, 496, 372, '#a87c4f', 4); line(ctx, 504, 344, 510, 370, '#a87c4f', 4);
  circle(ctx, 452, 288, 14, '#a87c4f');
  poly(ctx, [[442, 280], [448, 268], [454, 280]], '#a87c4f');
  circle(ctx, 448, 286, 2, '#222');
  ctx.strokeStyle = '#8b6f47'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(444, 276); ctx.lineTo(436, 258); ctx.moveTo(444, 276); ctx.lineTo(430, 264); ctx.stroke();
  if (!diffOn(li, 'antler', side)) {
    ctx.beginPath(); ctx.moveTo(462, 272); ctx.lineTo(470, 252); ctx.moveTo(462, 272); ctx.lineTo(478, 260); ctx.stroke();
  }
  // Lantern post (its glow changes colour on the right)
  rect(ctx, 449, 200, 6, 82, '#3a3a3a');
  line(ctx, 452, 200, 452, 188, '#3a3a3a', 3);
  rect(ctx, 442, 188, 20, 26, R ? '#2dd4bf' : '#ff5a5a', '#333', 2);
  circle(ctx, 452, 201, 18, R ? 'rgba(45,212,191,0.25)' : 'rgba(255,90,90,0.3)');
  // Frozen pond and sled
  ellipse(ctx, 300, 400, 110, 20, '#bfe3f5', '#8fc3e0', 2);
  line(ctx, 280, 396, 300, 404, '#8fc3e0', 2); line(ctx, 320, 394, 306, 406, '#8fc3e0', 2);
  rect(ctx, 505, 396, 44, 8, '#e74c3c', '#a83a2c', 2);
  line(ctx, 505, 404, 549, 404, '#8b5a2b', 3);
  line(ctx, 549, 404, 560, 388, '#8b5a2b', 2);
}

function reef(ctx, li, side) {
  const R = side === 'R';
  const water = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  water.addColorStop(0, '#1e90d6'); water.addColorStop(1, '#0b5e9e');
  ctx.fillStyle = water; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  poly(ctx, [[80, 0], [140, 0], [60, 380], [10, 380]]);
  poly(ctx, [[300, 0], [340, 0], [300, 380], [250, 380]]);
  poly(ctx, [[480, 0], [510, 0], [520, 380], [480, 380]]);
  // Sand
  ctx.fillStyle = '#f2e2b6'; ctx.fillRect(0, 380, PANEL_W, 60);
  ellipse(ctx, 150, 400, 90, 14, '#e8d49a'); ellipse(ctx, 450, 415, 110, 16, '#e8d49a');
  // Coral and seaweed
  ctx.strokeStyle = '#ff7fa5'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(80, 396); ctx.quadraticCurveTo(70, 360, 84, 336); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(80, 396); ctx.quadraticCurveTo(96, 368, 104, 344); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(80, 396); ctx.quadraticCurveTo(60, 372, 52, 352); ctx.stroke();
  ctx.strokeStyle = '#3e9b4f'; ctx.lineWidth = 5;
  for (const [x, h] of [[548, 60], [560, 74], [572, 56]]) {
    ctx.beginPath(); ctx.moveTo(x, 396); ctx.quadraticCurveTo(x + 8, 396 - h / 2, x - 4, 396 - h); ctx.stroke();
  }
  // Fish school (one fish changes colour on the right)
  fishShape(ctx, 202, 152, 1, R ? '#ff7fa5' : '#ffd93d');
  fishShape(ctx, 260, 120, 0.8, '#7fb3d5', -1);
  fishShape(ctx, 150, 200, 0.9, '#ff9f43');
  fishShape(ctx, 330, 175, 0.7, '#c084fc', -1);
  fishShape(ctx, 120, 90, 0.7, '#7fb3d5');
  // Octopus (one arm goes missing on the right)
  ctx.fillStyle = '#9b59d0';
  ctx.beginPath(); ctx.arc(300, 228, 30, Math.PI, 0); ctx.fill();
  ellipse(ctx, 300, 228, 30, 12, '#9b59d0');
  const arm = (x, curl) => {
    ctx.strokeStyle = '#9b59d0'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 236); ctx.quadraticCurveTo(x + curl, 262, x + curl * 0.6, 288); ctx.stroke();
  };
  arm(272, -14); arm(284, -8);
  if (!diffOn(li, 'arm', side)) arm(302, 4);
  arm(314, 10); arm(326, 16); arm(260, -20);
  circle(ctx, 290, 220, 4, '#fff'); circle(ctx, 310, 220, 4, '#fff');
  circle(ctx, 290, 220, 2, '#222'); circle(ctx, 310, 220, 2, '#222');
  // Diver
  ctx.save(); ctx.translate(420, 180); ctx.rotate(0.35);
  ellipse(ctx, 0, 0, 26, 12, '#2b3a55');
  circle(ctx, 24, -4, 8, '#f2c89b'); circle(ctx, 26, -6, 5, '#7fd4ff');
  rect(ctx, -18, -16, 22, 10, '#c8d4e8', '#8a9ab8', 1);
  poly(ctx, [[-26, -4], [-40, -12], [-40, 6]], '#ffd93d');
  poly(ctx, [[-26, 6], [-38, 12], [-38, 0]], '#ffd93d');
  ctx.restore();
  // Turtle (goes missing on the right)
  if (!diffOn(li, 'turtle', side)) {
    ellipse(ctx, 522, 142, 26, 18, '#57b368', '#3e8f3e', 2);
    circle(ctx, 550, 138, 8, '#57b368');
    circle(ctx, 552, 136, 1.5, '#222');
    ellipse(ctx, 510, 128, 10, 5, '#57b368'); ellipse(ctx, 514, 158, 10, 5, '#57b368');
    ellipse(ctx, 534, 128, 10, 5, '#57b368'); ellipse(ctx, 536, 158, 10, 5, '#57b368');
  }
  // Clam with bubbles (the bubbles go missing on the right)
  ellipse(ctx, 150, 344, 24, 12, '#ff9f43', '#d97b2b', 2);
  ellipse(ctx, 150, 336, 24, 10, '#ffb27a', '#d97b2b', 2);
  circle(ctx, 150, 332, 6, '#fff7fa', '#e8b8d0', 1);
  if (!diffOn(li, 'bubbles', side)) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
    circle(ctx, 152, 302, 6, null, 'rgba(255,255,255,0.8)', 2);
    circle(ctx, 146, 280, 5, null, 'rgba(255,255,255,0.8)', 2);
    circle(ctx, 156, 258, 4, null, 'rgba(255,255,255,0.8)', 2);
  }
  // Treasure chest (open on the left, closed on the right)
  rect(ctx, 420, 350, 64, 40, '#8b5a2b', '#5b3a1a', 2);
  rect(ctx, 420, 350, 64, 10, '#a87c4f');
  line(ctx, 452, 350, 452, 390, '#ffd93d', 4);
  if (R) {
    rect(ctx, 420, 338, 64, 14, '#8b5a2b', '#5b3a1a', 2);
    line(ctx, 452, 338, 452, 352, '#ffd93d', 4);
    circle(ctx, 452, 352, 5, '#ffd93d', '#a87c4f', 1);
  } else {
    ctx.save(); ctx.translate(420, 350); ctx.rotate(-0.9);
    rect(ctx, 0, -14, 64, 14, '#a87c4f', '#5b3a1a', 2); ctx.restore();
    circle(ctx, 436, 342, 5, '#ffd93d'); circle(ctx, 446, 336, 4, '#ffd93d'); circle(ctx, 458, 344, 5, '#ffd93d');
    circle(ctx, 428, 348, 4, '#ffd93d');
  }
  // Starfish on the sand
  star5(ctx, 300, 412, 13, '#ff9f43');
}

const PAINTERS = { garden, beach, kitchen, space, winter, reef };

export function paintScene(ctx, levelIndex, side) {
  const level = LEVELS[levelIndex];
  ctx.save();
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  PAINTERS[level.id](ctx, levelIndex, side);
  ctx.restore();
}
