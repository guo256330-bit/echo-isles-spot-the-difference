// scenes.js — Echo Isles 的全部画面：6 个热带小岛场景，全部用 Canvas 2D
// 形状手绘，不用任何外部图片。paintScene(ctx, levelId, variant) 画一幅：
// variant 0 是左图（原图），variant 1 是右图（带 5 处改动）。
// 每个改动的位置都和 levels.js 里同一关的 diffs 坐标一一对应。

export function paintScene(ctx, levelId, variant) {
  ctx.save();
  ctx.clearRect(0, 0, 560, 420);
  // 画面边缘留白描边由 ui 层画，这里只画场景本身。
  if (levelId === 'beach') paintBeach(ctx, variant);
  else if (levelId === 'lagoon') paintLagoon(ctx, variant);
  else if (levelId === 'grove') paintGrove(ctx, variant);
  else if (levelId === 'bay') paintBay(ctx, variant);
  else if (levelId === 'falls') paintFalls(ctx, variant);
  else if (levelId === 'night') paintNight(ctx, variant);
  ctx.restore();
}

// ---------- 小工具 ----------

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function star5(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}

function cloud(ctx, x, y, s, fill = 'rgba(255,255,255,0.92)') {
  circle(ctx, x, y, 20 * s, fill);
  circle(ctx, x + 20 * s, y + 4 * s, 15 * s, fill);
  circle(ctx, x - 20 * s, y + 5 * s, 14 * s, fill);
  ellipse(ctx, x, y + 8 * s, 34 * s, 12 * s, fill);
}

function palm(ctx, x, y, s, lean) {
  // 树干：从 (x,y) 向上弯
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 10 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * 20 * s, y - 60 * s, x + lean * 34 * s, y - 105 * s);
  ctx.stroke();
  const tx = x + lean * 34 * s;
  const ty = y - 105 * s;
  // 椰子
  circle(ctx, tx - 6 * s, ty + 4 * s, 6 * s, '#6b4423');
  circle(ctx, tx + 6 * s, ty + 5 * s, 6 * s, '#7d5228');
  // 叶子：6 片弧形
  ctx.strokeStyle = '#2e8b57';
  ctx.lineWidth = 7 * s;
  for (let i = 0; i < 6; i++) {
    const a = (-0.15 - i * 0.32) * Math.PI + (lean > 0 ? 0.15 : -0.15);
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(
      tx + Math.cos(a) * 34 * s,
      ty + Math.sin(a) * 34 * s - 8 * s,
      tx + Math.cos(a) * 52 * s,
      ty + Math.sin(a) * 52 * s + 16 * s,
    );
    ctx.stroke();
  }
}

function shell(ctx, x, y, color) {
  ctx.beginPath();
  ctx.arc(x, y, 12, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + i * 9, y - 11);
    ctx.stroke();
  }
}

function fish(ctx, x, y, color, dir = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ellipse(ctx, 0, 0, 16, 9, color);
  poly(ctx, [[-14, 0], [-26, -9], [-26, 9]], color);
  circle(ctx, 7, -2, 2.2, '#10202e');
  ctx.restore();
}

function flower(ctx, x, y, color) {
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 5.5, color);
  }
  circle(ctx, x, y, 4.5, '#ffd94d');
}

// ---------- 第 1 关：日出沙滩 ----------

function paintBeach(ctx, v) {
  ctx.fillStyle = vgrad(ctx, 0, 240, [[0, '#ffe3ae'], [1, '#bfe8ff']]);
  ctx.fillRect(0, 0, 560, 240);
  // 太阳：左图在 (92,72)，右图挪到 (158,72)
  const sunX = v === 0 ? 92 : 158;
  ctx.strokeStyle = 'rgba(255,190,60,0.7)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(a) * 42, 72 + Math.sin(a) * 42);
    ctx.lineTo(sunX + Math.cos(a) * 54, 72 + Math.sin(a) * 54);
    ctx.stroke();
  }
  circle(ctx, sunX, 72, 34, '#ffdf5e');
  circle(ctx, sunX, 72, 26, '#ffe98a');
  // 云：右图少了 (432,62) 那朵
  cloud(ctx, 250, 52, 0.9);
  if (v === 0) cloud(ctx, 432, 62, 1.0);
  // 海
  ctx.fillStyle = vgrad(ctx, 235, 332, [[0, '#45b8d9'], [1, '#1e7f9e']]);
  ctx.fillRect(0, 235, 560, 97);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  for (const [wx, wy, wl] of [[80, 262, 60], [300, 282, 80], [470, 258, 55], [180, 308, 70], [400, 312, 60]]) {
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + wl / 2, wy - 8, wx + wl, wy);
    ctx.stroke();
  }
  // 沙滩
  ctx.fillStyle = '#f2d49b';
  ctx.fillRect(0, 332, 560, 88);
  ctx.fillStyle = 'rgba(190,150,90,0.5)';
  for (const [sx, sy] of [[60, 360], [260, 352], [360, 402], [500, 350], [40, 400], [320, 372]]) {
    circle(ctx, sx, sy, 2.5, 'rgba(190,150,90,0.5)');
  }
  // 棕榈
  palm(ctx, 70, 336, 1.0, -0.6);
  // 木船：帆的颜色左黄右红
  const sail = v === 0 ? '#f6d365' : '#e74c3c';
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(332, 226);
  ctx.lineTo(332, 282);
  ctx.stroke();
  poly(ctx, [[336, 232], [336, 272], [378, 272]], sail);
  poly(ctx, [[328, 240], [328, 272], [298, 272]], '#fff3c4');
  poly(ctx, [[296, 280], [372, 280], [356, 296], [312, 296]], '#8a5a2b');
  // 贝壳
  shell(ctx, 205, 372, '#ffb6c1');
  shell(ctx, 300, 396, '#fff');
  shell(ctx, 482, 392, '#ffd1a1');
  // 螃蟹：只在左图
  if (v === 0) crab(ctx, 430, 368);
  // 海星：只在右图
  if (v === 1) star5(ctx, 148, 388, 15, '#ff8c69');
}

function crab(ctx, x, y) {
  ctx.strokeStyle = '#d94f2b';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 8, y + 6);
    ctx.lineTo(x + i * 16, y + 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + i * 8, y - 4);
    ctx.lineTo(x + i * 18, y - 12);
    ctx.stroke();
  }
  ellipse(ctx, x, y, 16, 11, '#e85d3d');
  circle(ctx, x - 16, y - 10, 5, '#e85d3d');
  circle(ctx, x + 16, y - 10, 5, '#e85d3d');
  circle(ctx, x - 6, y - 10, 2.5, '#1c1c1c');
  circle(ctx, x + 6, y - 10, 2.5, '#1c1c1c');
}

// ---------- 第 2 关：蓝色泻湖 ----------

function paintLagoon(ctx, v) {
  ctx.fillStyle = vgrad(ctx, 0, 420, [[0, '#0e7fb0'], [1, '#0a4a72']]);
  ctx.fillRect(0, 0, 560, 420);
  // 阳光
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (const [rx, rw] of [[90, 46], [250, 60], [410, 40]]) {
    poly(ctx, [[rx, 0], [rx + rw, 0], [rx + rw + 50, 420], [rx + 50, 420]], 'rgba(255,255,255,0.08)');
  }
  // 沙底
  ctx.fillStyle = '#e8d5a4';
  ctx.fillRect(0, 362, 560, 58);
  ctx.strokeStyle = 'rgba(160,130,80,0.5)';
  ctx.lineWidth = 2;
  for (const wy of [378, 396]) {
    ctx.beginPath();
    for (let x = 0; x <= 560; x += 28) ctx.lineTo(x, wy + Math.sin(x / 40) * 4);
    ctx.stroke();
  }
  // 珊瑚（左）
  coral(ctx, 62, 330, '#ff7f9e', 1.0);
  coral(ctx, 96, 345, '#ff9f43', 0.7);
  // 海龟：只在左图
  if (v === 0) turtle(ctx, 280, 235);
  // 鱼群：中间那条左橙右紫
  fish(ctx, 120, 118, '#4aa8ff', 1);
  fish(ctx, 150, 148, v === 0 ? '#ff9f43' : '#a55eea', 1);
  fish(ctx, 210, 108, '#4aa8ff', -1);
  fish(ctx, 380, 130, '#7ed6a5', 1);
  fish(ctx, 420, 168, '#4aa8ff', -1);
  // 海草
  seaweed(ctx, 470, 250, 120, '#2e8b57');
  if (v === 0) seaweed(ctx, 502, 205, 150, '#3aa76d');
  seaweed(ctx, 30, 300, 90, '#2e8b57');
  // 贝壳：左图 (92,382)，右图挪到 (142,382)
  shell(ctx, v === 0 ? 92 : 142, 382, '#fff');
  shell(ctx, 300, 396, '#ffb6c1');
  // 粉珊瑚：只在右图
  if (v === 1) coral(ctx, 482, 302, '#ff6fa5', 0.85);
  // 气泡
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1.5;
  for (const [bx, by, br] of [[330, 200, 5], [345, 175, 4], [318, 160, 3.5], [500, 120, 4]]) {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.stroke();
  }
  // 沙地上的海星
  star5(ctx, 250, 398, 11, '#ff8c69');
}

function coral(ctx, x, y, color, s) {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = 7 * s;
  for (const [dx, dy, len] of [[-14, -30, 34], [0, -44, 46], [16, -28, 32], [-6, -58, 30]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + dx * 0.4, y + dy * 0.6, x + dx, y + dy);
    ctx.stroke();
  }
  circle(ctx, x - 14, y - 30, 5 * s, color);
  circle(ctx, x, y - 44, 5 * s, color);
  circle(ctx, x + 16, y - 28, 5 * s, color);
}

function turtle(ctx, x, y) {
  ellipse(ctx, x - 34, y + 6, 16, 7, '#5aa469');
  ellipse(ctx, x + 34, y + 6, 16, 7, '#5aa469');
  ellipse(ctx, x - 30, y - 14, 13, 6, '#5aa469');
  ellipse(ctx, x + 30, y - 14, 13, 6, '#5aa469');
  ellipse(ctx, x, y, 40, 26, '#4e9a51');
  ctx.strokeStyle = '#2f6b33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 24, y);
  ctx.lineTo(x + 24, y);
  ctx.stroke();
  circle(ctx, x + 46, y - 4, 11, '#6fbf73');
  circle(ctx, x + 52, y - 8, 2, '#10202e');
}

function seaweed(ctx, x, y, h, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x - 12, y + h / 2, x + 6, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 12, y + h);
  ctx.quadraticCurveTo(x + 22, y + h / 2, x + 10, y + 8);
  ctx.stroke();
}

// ---------- 第 3 关：棕榈林 ----------

function paintGrove(ctx, v) {
  ctx.fillStyle = vgrad(ctx, 0, 420, [[0, '#3f9d63'], [1, '#1e5c38']]);
  ctx.fillRect(0, 0, 560, 420);
  // 远处树影
  ctx.fillStyle = 'rgba(20,70,40,0.55)';
  for (const [tx, ty, tr] of [[40, 300, 60], [180, 320, 70], [340, 305, 62], [520, 315, 66]]) {
    circle(ctx, tx, ty - tr, tr, 'rgba(20,70,40,0.55)');
  }
  ctx.fillStyle = '#7a9a52';
  ctx.fillRect(0, 342, 560, 78);
  ctx.fillStyle = 'rgba(60,110,60,0.6)';
  ellipse(ctx, 120, 400, 90, 14, 'rgba(60,110,60,0.6)');
  ellipse(ctx, 420, 392, 100, 14, 'rgba(60,110,60,0.6)');
  // 两棵棕榈
  palm(ctx, 180, 348, 1.15, -0.5);
  palm(ctx, 470, 348, 1.05, 0.6);
  // 香蕉：左图 (198,182)，右图挪到 (242,182)
  banana(ctx, v === 0 ? 198 : 242, 182);
  // 鹦鹉：只在左图，站在右棕榈枝头
  if (v === 0) parrot(ctx, 402, 132);
  // 野花：中间那朵左红右黄
  flower(ctx, 252, 362, v === 0 ? '#e74c3c' : '#f6d365');
  flower(ctx, 122, 372, '#ffffff');
  flower(ctx, 382, 376, '#ff9ff3');
  flower(ctx, 320, 352, '#ff9f43');
  // 蝴蝶：只在右图
  if (v === 1) butterfly(ctx, 122, 222, '#ff9ff3');
  // 椰子
  circle(ctx, 160, 382, 9, '#6b4423');
  circle(ctx, 186, 386, 9, '#7d5228');
  circle(ctx, 440, 384, 9, '#6b4423');
  // 小棕榈苗：只在左图
  if (v === 0) sprout(ctx, 502, 352);
  // 透过叶子的光斑
  ctx.fillStyle = 'rgba(255,240,170,0.20)';
  for (const [lx, ly] of [[90, 300], [300, 320], [480, 300]]) {
    ellipse(ctx, lx, ly, 26, 10, 'rgba(255,240,170,0.20)');
  }
}

function banana(ctx, x, y) {
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + i * 10, y + 16, x + i * 6, y + 30);
    ctx.stroke();
  }
  circle(ctx, x, y - 2, 3, '#8a5a2b');
}

function parrot(ctx, x, y) {
  ellipse(ctx, x, y + 8, 13, 20, '#e74c3c');
  ellipse(ctx, x - 8, y + 4, 7, 14, '#3498db');
  circle(ctx, x + 4, y - 16, 10, '#e74c3c');
  poly(ctx, [[x + 12, y - 18], [x + 24, y - 13], [x + 12, y - 10]], '#f6d365');
  circle(ctx, x + 6, y - 18, 2, '#10202e');
  poly(ctx, [[x - 4, y + 26], [x - 10, y + 44], [x + 2, y + 28]], '#3498db');
}

function butterfly(ctx, x, y, color) {
  ctx.fillStyle = color;
  ellipse(ctx, x - 8, y - 6, 9, 11, color);
  ellipse(ctx, x + 8, y - 6, 9, 11, color);
  ellipse(ctx, x - 6, y + 8, 6, 8, color);
  ellipse(ctx, x + 6, y + 8, 6, 8, color);
  ctx.strokeStyle = '#5b2d8e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 8);
  ctx.lineTo(x, y + 10);
  ctx.stroke();
}

function sprout(ctx, x, y) {
  ctx.strokeStyle = '#2e8b57';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const a of [-0.9, -0.3, 0.4, 1.0]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * 12, y - 16, x + Math.cos(a) * 22, y - 26);
    ctx.stroke();
  }
}

// ---------- 第 4 关：岩石湾灯塔 ----------

function paintBay(ctx, v) {
  ctx.fillStyle = vgrad(ctx, 0, 260, [[0, '#ff9a76'], [0.55, '#8a6bb0'], [1, '#3a3a6e']]);
  ctx.fillRect(0, 0, 560, 260);
  // 海
  ctx.fillStyle = vgrad(ctx, 260, 420, [[0, '#4a6a96'], [1, '#2c4a6e']]);
  ctx.fillRect(0, 260, 560, 160);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2.5;
  for (const [wx, wy, wl] of [[220, 290, 70], [380, 320, 90], [120, 350, 60], [300, 380, 80], [460, 360, 60]]) {
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + wl / 2, wy - 6, wx + wl, wy);
    ctx.stroke();
  }
  // 晚霞云
  cloud(ctx, 300, 58, 1.0, 'rgba(255,190,170,0.85)');
  cloud(ctx, 480, 92, 0.8, 'rgba(255,190,170,0.75)');
  // 岩石基座
  poly(ctx, [[0, 420], [0, 330], [60, 300], [150, 306], [210, 340], [210, 420]], '#4a4a58');
  poly(ctx, [[30, 420], [60, 352], [120, 348], [150, 420]], '#5d5d6e');
  // 灯塔
  ctx.fillStyle = '#f5f0e6';
  ctx.fillRect(78, 150, 36, 160);
  ctx.fillStyle = '#e74c3c';
  ctx.fillRect(78, 190, 36, 26);
  ctx.fillRect(78, 250, 36, 26);
  ctx.fillStyle = '#33415c';
  ctx.fillRect(74, 138, 44, 14);
  ctx.fillStyle = '#ffd94d';
  // 窗：(96,182) 只在左图
  if (v === 0) rr(ctx, 90, 174, 12, 16, 3, '#ffd94d');
  rr(ctx, 90, 232, 12, 16, 3, '#ffd94d');
  // 灯光：左暖黄，右红
  const light = v === 0 ? '#ffd94d' : '#ff5e5e';
  circle(ctx, 96, 118, 14, light);
  ctx.fillStyle = v === 0 ? 'rgba(255,217,77,0.25)' : 'rgba(255,94,94,0.25)';
  poly(ctx, [[110, 112], [300, 70], [300, 160], [110, 126]], v === 0 ? 'rgba(255,217,77,0.25)' : 'rgba(255,94,94,0.25)');
  ctx.fillStyle = '#33415c';
  ctx.fillRect(88, 100, 16, 8);
  // 海鸥：(352,82) 只在左图
  if (v === 0) gull(ctx, 352, 82);
  gull(ctx, 250, 112);
  gull(ctx, 430, 142);
  gull(ctx, 180, 66);
  // 浮标：只在右图
  if (v === 1) buoy(ctx, 452, 302);
  // 岩石：左图 (482,362)，右图挪到 (428,372)
  rock(ctx, v === 0 ? 482 : 428, v === 0 ? 362 : 372, 1.0);
  rock(ctx, 250, 392, 0.8);
  rock(ctx, 540, 392, 0.7);
}

function gull(ctx, x, y) {
  ctx.strokeStyle = '#2c2c3a';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 4);
  ctx.quadraticCurveTo(x - 5, y + 4, x, y);
  ctx.quadraticCurveTo(x + 5, y + 4, x + 12, y - 4);
  ctx.stroke();
}

function buoy(ctx, x, y) {
  ctx.fillStyle = '#e74c3c';
  ctx.fillRect(x - 10, y - 8, 20, 16);
  ctx.fillStyle = '#fff';
  ctx.fillRect(x - 10, y - 2, 20, 5);
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 8);
  ctx.lineTo(x, y - 24);
  ctx.stroke();
  circle(ctx, x, y - 26, 4, '#ffd94d');
  ellipse(ctx, x, y + 10, 14, 4, 'rgba(255,255,255,0.35)');
}

function rock(ctx, x, y, s) {
  poly(
    ctx,
    [[x - 26 * s, y + 8], [x - 18 * s, y - 12 * s], [x + 4 * s, y - 20 * s], [x + 22 * s, y - 8 * s], [x + 26 * s, y + 8]],
    '#6b6b7a',
  );
  poly(ctx, [[x - 18 * s, y - 12 * s], [x + 4 * s, y - 20 * s], [x + 10 * s, y - 4 * s]], '#7d7d8e');
}

// ---------- 第 5 关：瀑布水潭 ----------

function paintFalls(ctx, v) {
  // 崖壁
  ctx.fillStyle = vgrad(ctx, 0, 420, [[0, '#8a7a66'], [1, '#6b5d4c']]);
  ctx.fillRect(0, 0, 560, 420);
  ctx.fillStyle = 'rgba(90,130,70,0.55)';
  for (const [mx, my, mr] of [[60, 90, 40], [500, 60, 46], [40, 260, 36], [520, 300, 40], [150, 40, 34]]) {
    circle(ctx, mx, my, mr, 'rgba(90,130,70,0.55)');
  }
  // 蕨叶：右边那丛只在左图
  fern(ctx, 60, 150);
  if (v === 0) fern(ctx, 502, 182);
  fern(ctx, 90, 60);
  // 瀑布
  ctx.fillStyle = vgrad(ctx, 0, 300, [[0, '#dff4ff'], [1, '#7cc7e8']]);
  ctx.fillRect(252, 0, 56, 300);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const wx of [262, 276, 292]) {
    ctx.fillRect(wx, 20, 5, 260);
  }
  ellipse(ctx, 280, 302, 52, 14, 'rgba(255,255,255,0.8)');
  // 水潭
  ctx.fillStyle = vgrad(ctx, 300, 420, [[0, '#3fae9c'], [1, '#1f7a6e']]);
  ctx.fillRect(0, 300, 560, 120);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2.5;
  for (const [wx, wy, wl] of [[80, 330, 60], [380, 350, 80], [200, 390, 70], [460, 395, 60]]) {
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + wl / 2, wy - 6, wx + wl, wy);
    ctx.stroke();
  }
  // 潭边岩石
  rock(ctx, 430, 352, 1.1);
  rock(ctx, 120, 392, 0.9);
  // 青蛙：只在左图
  if (v === 0) frog(ctx, 422, 352);
  // 鱼：中间那条左蓝右橙
  fish(ctx, 282, 332, v === 0 ? '#4aa8ff' : '#ff8c42', 1);
  fish(ctx, 200, 362, '#7ed6a5', -1);
  fish(ctx, 360, 382, '#4aa8ff', 1);
  // 花：(102,382) 只在右图
  flower(ctx, 60, 372, '#ffd94d');
  flower(ctx, 152, 396, '#ffffff');
  if (v === 1) flower(ctx, 102, 382, '#ff7f9e');
  // 蜻蜓：左图 (202,122)，右图挪到 (252,102)
  dragonfly(ctx, v === 0 ? 202 : 252, v === 0 ? 122 : 102);
}

function fern(ctx, x, y) {
  ctx.strokeStyle = '#3f9d63';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const a of [-1.1, -0.55, 0, 0.55, 1.1]) {
    ctx.beginPath();
    ctx.moveTo(x, y + 18);
    ctx.quadraticCurveTo(x + Math.sin(a) * 14, y - 8, x + Math.sin(a) * 30, y - 26);
    ctx.stroke();
  }
}

function frog(ctx, x, y) {
  ellipse(ctx, x, y, 15, 10, '#58b368');
  circle(ctx, x - 8, y - 10, 6, '#58b368');
  circle(ctx, x + 8, y - 10, 6, '#58b368');
  circle(ctx, x - 8, y - 11, 2.5, '#10202e');
  circle(ctx, x + 8, y - 11, 2.5, '#10202e');
  ctx.strokeStyle = '#2f6b33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y + 2, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function dragonfly(ctx, x, y) {
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ellipse(ctx, x - 12, y - 6, 12, 5, 'rgba(255,255,255,0.65)');
  ellipse(ctx, x + 12, y - 6, 12, 5, 'rgba(255,255,255,0.65)');
  ellipse(ctx, x - 10, y + 6, 10, 4, 'rgba(255,255,255,0.5)');
  ellipse(ctx, x + 10, y + 6, 10, 4, 'rgba(255,255,255,0.5)');
  ctx.strokeStyle = '#2f80ed';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - 8);
  ctx.lineTo(x, y + 12);
  ctx.stroke();
  circle(ctx, x, y - 10, 3.5, '#2f80ed');
}

// ---------- 第 6 关：月夜小岛 ----------

function paintNight(ctx, v) {
  ctx.fillStyle = vgrad(ctx, 0, 420, [[0, '#0d1b3a'], [1, '#1c3a6e']]);
  ctx.fillRect(0, 0, 560, 420);
  // 星星（固定位置）
  ctx.fillStyle = '#ffffff';
  for (const [sx, sy, sr] of [
    [60, 50, 2], [140, 90, 1.6], [220, 40, 2.2], [300, 110, 1.5], [360, 45, 2],
    [500, 130, 1.8], [40, 160, 1.5], [180, 150, 2], [260, 70, 1.6], [520, 60, 2.2],
    [330, 180, 1.5], [90, 210, 1.6], [440, 190, 2], [150, 200, 1.4],
  ]) {
    circle(ctx, sx, sy, sr, '#ffffff');
  }
  // 月亮
  circle(ctx, 470, 80, 34, '#fdf6c9');
  circle(ctx, 458, 70, 7, '#e8dd9e');
  circle(ctx, 482, 92, 5, '#e8dd9e');
  circle(ctx, 472, 62, 4, '#e8dd9e');
  // 流星：只在右图
  if (v === 1) shootingStar(ctx, 402, 72);
  // 海
  ctx.fillStyle = vgrad(ctx, 280, 420, [[0, '#16355f'], [1, '#0c2140']]);
  ctx.fillRect(0, 280, 560, 140);
  // 月光倒影
  ctx.fillStyle = 'rgba(253,246,201,0.28)';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(452 + i * 4, 286 + i * 24, 44 - i * 6, 7);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  for (const [wx, wy, wl] of [[120, 310, 60], [300, 340, 80], [420, 380, 60], [80, 380, 50]]) {
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + wl / 2, wy - 5, wx + wl, wy);
    ctx.stroke();
  }
  // 沙滩
  ctx.fillStyle = '#33415e';
  ctx.fillRect(0, 362, 560, 58);
  // 棕榈剪影
  palmNight(ctx, 110, 366);
  // 猫头鹰：只在左图
  if (v === 0) owl(ctx, 112, 132);
  // 独木舟：左图 (302,302)，右图挪到 (352,302)
  canoe(ctx, v === 0 ? 302 : 352, 302);
  // 灯笼：光色左暖橙右绿
  lantern(ctx, 452, 362, v === 0 ? '#ffb347' : '#7dff8a');
  // 萤火虫：草丛那群只在左图
  fireflies(ctx, 202, 252, v === 0);
  fireflies(ctx, 320, 200, true);
  fireflies(ctx, 420, 220, true);
  // 远处小岛
  poly(ctx, [[500, 282], [530, 250], [556, 282]], '#0a1830');
}

function palmNight(ctx, x, y) {
  ctx.strokeStyle = '#0a1830';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 8, y - 60, x - 26, y - 100);
  ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 5; i++) {
    const a = (-0.2 - i * 0.36) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 100);
    ctx.quadraticCurveTo(
      x - 26 + Math.cos(a) * 30,
      y - 100 + Math.sin(a) * 30 - 6,
      x - 26 + Math.cos(a) * 48,
      y - 100 + Math.sin(a) * 48 + 14,
    );
    ctx.stroke();
  }
}

function owl(ctx, x, y) {
  ellipse(ctx, x, y, 14, 18, '#8a6d4b');
  ellipse(ctx, x, y + 8, 11, 12, '#a8855f');
  circle(ctx, x - 6, y - 6, 5, '#fdf6c9');
  circle(ctx, x + 6, y - 6, 5, '#fdf6c9');
  circle(ctx, x - 6, y - 6, 2.2, '#10202e');
  circle(ctx, x + 6, y - 6, 2.2, '#10202e');
  poly(ctx, [[x - 2, y], [x + 2, y], [x, y + 5]], '#f6d365');
  poly(ctx, [[x - 14, y - 16], [x - 8, y - 24], [x - 6, y - 14]], '#8a6d4b');
  poly(ctx, [[x + 14, y - 16], [x + 8, y - 24], [x + 6, y - 14]], '#8a6d4b');
}

function canoe(ctx, x, y) {
  ctx.fillStyle = '#7d5228';
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.quadraticCurveTo(x, y + 14, x + 34, y);
  ctx.quadraticCurveTo(x + 26, y + 4, x - 34, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 30, y + 2);
  ctx.lineTo(x + 30, y + 2);
  ctx.stroke();
  // 船桨
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 6);
  ctx.lineTo(x + 26, y - 24);
  ctx.stroke();
  ellipse(ctx, x + 28, y - 26, 4, 7, '#8a5a2b');
}

function lantern(ctx, x, y, glow) {
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + 22);
  ctx.lineTo(x, y - 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 18);
  ctx.lineTo(x + 12, y - 18);
  ctx.stroke();
  ctx.fillStyle = glow;
  ctx.globalAlpha = 0.25;
  circle(ctx, x, y, 26, glow);
  ctx.globalAlpha = 1;
  rr(ctx, x - 8, y - 14, 16, 20, 4, glow);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 8, y - 14, 16, 3);
  ctx.fillRect(x - 8, y + 3, 16, 3);
}

function fireflies(ctx, x, y, show) {
  if (!show) return;
  for (const [dx, dy] of [[-14, -8], [0, 4], [14, -4]]) {
    ctx.fillStyle = 'rgba(190,255,120,0.3)';
    circle(ctx, x + dx, y + dy, 8, 'rgba(190,255,120,0.3)');
    circle(ctx, x + dx, y + dy, 2.5, '#c8ff7a');
  }
}

function shootingStar(ctx, x, y) {
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 14);
  ctx.lineTo(x + 6, y + 6);
  ctx.stroke();
  circle(ctx, x + 8, y + 7, 3, '#ffffff');
}
