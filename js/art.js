// ===== Sanat: mevsimli manzara, tarhlar, bitkiler, kargalar, küpler =====
const JAR_RECT = i => ({x:236 + i * 96, y:466, w:84, h:118});
const srand = s => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lerpCol = (a, b, k) => { const A = hexRgb(a), B = hexRgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * clamp01(k))).join(',')})`; };

function ellipse(x, y, rx, ry, fill, rot = 0) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, 7); g.fill(); }
function leaf(x, y, len, ang, col) {
  g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = col;
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .5, -len * .32, len, 0); g.quadraticCurveTo(len * .5, len * .32, 0, 0); g.fill();
  g.restore();
}
function stem(x1, y1, x2, y2, col = '#3a5a40', w = 2) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.lineWidth = 1; }

// ----- Arka plan -----
function drawBackground() {
  const s = season(), wi = seasonIdx() === 3;
  const sky = g.createLinearGradient(0, 0, 0, 140); sky.addColorStop(0, s.sky[0]); sky.addColorStop(1, s.sky[1]);
  g.fillStyle = sky; g.fillRect(0, 0, W, 140);
  if (!isRaining()) ellipse(600, 70, 22, 22, wi ? '#f8f9fa' : '#fff3b0');
  for (let i = 0; i < 4; i++) {                       // bulutlar
    const x = ((srand(i) * W + t * (6 + i * 2)) % (W + 160)) - 80, y = 62 + srand(i + 7) * 30;
    const c = isRaining() ? '#adb5bd' : '#ffffffd0';
    ellipse(x, y, 34, 12, c); ellipse(x + 18, y - 8, 20, 12, c); ellipse(x - 16, y - 4, 16, 10, c);
  }
  g.fillStyle = lerpCol(s.grass, '#2d6a4f', .35);        // uzak tepeler
  g.beginPath(); g.moveTo(0, 140);
  for (let x = 0; x <= W; x += 40) g.lineTo(x, 112 + Math.sin(x / 90) * 12 + Math.sin(x / 33) * 4);
  g.lineTo(W, 140); g.fill();
  g.fillStyle = s.grass; g.fillRect(0, 130, W, H - 130);
  for (let i = 0; i < 140; i++) {                     // çimen dokusu
    const x = srand(i) * W, y = 140 + srand(i + 99) * (H - 140);
    g.fillStyle = wi ? '#c9d6df' : '#00000018'; g.fillRect(x, y, 2, 5);
  }
  drawHouse(258, 76); drawTree(700, 98);
}

function drawHouse(x, y) {
  const wi = seasonIdx() === 3;
  g.fillStyle = '#f1e3d3'; g.fillRect(x, y, 70, 40);
  g.fillStyle = '#bc4749'; g.beginPath(); g.moveTo(x - 8, y + 2); g.lineTo(x + 35, y - 24); g.lineTo(x + 78, y + 2); g.fill();
  if (wi) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 4, y - 2); g.lineTo(x + 35, y - 24); g.lineTo(x + 74, y - 2); g.lineTo(x + 35, y - 16); g.fill(); }
  g.fillStyle = '#6f4518'; g.fillRect(x + 28, y + 16, 14, 24);
  g.fillStyle = '#a2d2ff'; g.fillRect(x + 8, y + 12, 12, 10); g.fillRect(x + 50, y + 12, 12, 10);
  g.fillStyle = '#8d5524'; g.fillRect(x + 54, y - 18, 8, 14);
  if (Math.random() < .05) FX.smoke(x + 58, y - 20);
}

function drawTree(x, y) {
  const s = season();
  g.fillStyle = '#6f4518'; g.fillRect(x - 5, y - 10, 10, 34);
  if (!s.tree) {                                       // kış: çıplak dallar ve kar
    stem(x, y - 6, x - 22, y - 34, '#6f4518', 3); stem(x, y - 6, x + 20, y - 38, '#6f4518', 3); stem(x, y - 10, x + 2, y - 46, '#6f4518', 3);
    ellipse(x - 20, y - 36, 7, 3, '#fff'); ellipse(x + 18, y - 40, 7, 3, '#fff'); ellipse(x + 2, y - 48, 6, 3, '#fff');
    return;
  }
  ellipse(x, y - 30, 36, 30, lerpCol(s.tree, '#000000', .15));
  ellipse(x - 14, y - 38, 22, 20, s.tree); ellipse(x + 14, y - 36, 22, 20, s.tree);
  if (seasonIdx() === 1) for (let i = 0; i < 5; i++) ellipse(x - 20 + srand(i) * 40, y - 44 + srand(i + 3) * 26, 3, 3, '#e63946');
}

// ----- Çit ve dekor -----
function drawFence() {
  const x1 = GRID.x - 12, y1 = GRID.y - 14, x2 = GRID.x + COLS * (GRID.size + GRID.gap) + 6, y2 = GRID.y + 4 * (GRID.size + GRID.gap) + 6;
  g.fillStyle = '#5c3d22'; g.beginPath(); g.roundRect(x1, y1, x2 - x1, y2 - y1, 10); g.fill();
  g.strokeStyle = '#c8a27a'; g.lineWidth = 4;
  g.strokeRect(x1, y1, x2 - x1, y2 - y1);
  for (let x = x1; x <= x2; x += 24) { g.fillStyle = '#e0c097'; g.fillRect(x - 3, y1 - 12, 6, 14); g.fillRect(x - 3, y2 - 2, 6, 14); }
  g.lineWidth = 1;
  if (lv('hortum')) { g.strokeStyle = '#3a86ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x1 + 4, y2 - 4); g.lineTo(x2 - 4, y2 - 4); g.stroke(); g.lineWidth = 1; }
  if (lv('sera')) {                                    // seranın cam çatısı
    g.fillStyle = '#e0fbfc22'; g.fillRect(x1, y1, x2 - x1, y2 - y1);
    g.strokeStyle = '#ffffff66'; g.lineWidth = 2;
    for (let x = x1; x <= x2; x += 82) { g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y2); g.stroke(); }
    g.lineWidth = 1;
  }
}

function drawScarecrow(x, y) {
  stem(x, y, x, y - 70, '#6f4518', 4); stem(x - 26, y - 50, x + 26, y - 50, '#6f4518', 4);
  g.fillStyle = '#bc4749'; g.fillRect(x - 14, y - 56, 28, 30);
  g.fillStyle = '#e9c46a'; for (let i = -2; i <= 2; i++) stem(x + i * 11, y - 50, x + i * 13, y - 44, '#e9c46a', 2);
  ellipse(x, y - 68, 11, 11, '#f4d58d');
  g.fillStyle = '#6f4518'; g.beginPath(); g.moveTo(x - 18, y - 74); g.lineTo(x + 18, y - 74); g.lineTo(x, y - 94); g.fill();
  ellipse(x - 4, y - 69, 1.5, 1.5, '#222'); ellipse(x + 4, y - 69, 1.5, 1.5, '#222');
}

function drawHive(x, y) {
  stem(x, y, x, y - 24, '#6f4518', 3);
  for (let i = 0; i < 4; i++) ellipse(x, y - 30 - i * 9, 20 - i * 3, 6, i % 2 ? '#e9c46a' : '#f4a261');
  ellipse(x, y - 30, 3, 3, '#3d2a1e');
  for (let i = 0; i < lv('kovan') * 2; i++) {          // arılar
    const a = t * (1.5 + i * .3) + i * 2, bx = x + Math.cos(a) * (30 + i * 12), by = y - 50 + Math.sin(a * 1.3) * 20;
    ellipse(bx, by, 3.5, 2.5, '#ffd166'); ellipse(bx, by - 2, 2, 1.5, '#ffffffaa');
  }
}

// ----- Bitkiler -----
function fruitCol(cr, k) { return lerpCol('#8ac926', cr.col, k); }

const PLANT = {
  bush(cr, x, y, k) {
    const n = 6 + Math.round(k * 6), len = 10 + k * 14;
    for (let i = 0; i < n; i++) leaf(x, y, len * (.7 + srand(i) * .3), -Math.PI / 2 + (i / (n - 1) - .5) * 2.4, i % 2 ? cr.col : cr.col2);
  },
  vine(cr, x, y, k, f) {
    stem(x + 10, y, x + 10, y - 50, '#8d6e63', 2);
    stem(x, y, x + 2, y - 44, '#3a5a40', 2);
    for (let i = 0; i < 4; i++) leaf(x + 1, y - 10 - i * 10, 14, i % 2 ? -.4 : -2.7, '#40916c');
    if (f > 0) [[-8, -20], [8, -30], [-5, -38]].forEach(([dx, dy]) => ellipse(x + dx, y + dy, 3 + 5 * f, 3 + 5 * f, fruitCol(cr, f)));
  },
  hang(cr, x, y, k, f) {
    for (let i = 0; i < 6; i++) leaf(x, y - 4, 16 + k * 6, -Math.PI / 2 + (i / 5 - .5) * 2.6, '#40916c');
    stem(x, y, x, y - 30, '#3a5a40', 2);
    if (f > 0) [[-10, -20], [10, -18], [0, -12]].forEach(([dx, dy]) => ellipse(x + dx, y + dy + 6 * f, 3 + 3 * f, 5 + 8 * f, fruitCol(cr, f)));
  },
  long(cr, x, y, k, f) {
    for (let i = 0; i < 5; i++) ellipse(x - 20 + i * 10, y - 10 - (i % 2) * 8, 8 + k * 4, 6 + k * 3, i % 2 ? '#52b788' : '#40916c');
    if (f > 0) [[-12, -4, .3], [10, -6, -.4]].forEach(([dx, dy, r]) => ellipse(x + dx, y + dy, 5 + 9 * f, 3 + 2 * f, fruitCol(cr, f), r));
  },
  stalk(cr, x, y, k, f) {
    const h = 30 + k * 30;
    stem(x, y, x, y - h, '#55a630', 4);
    for (let i = 0; i < 3; i++) leaf(x, y - 10 - i * 14, 20, i % 2 ? -.5 : -2.6, '#80b918');
    if (f > 0) { ellipse(x + 6, y - h * .65, 4 + 2 * f, 9 + 5 * f, fruitCol(cr, f)); leaf(x + 3, y - h * .5, 16, -1.3, '#aacc00'); }
  },
  big(cr, x, y, k, f) {
    for (let i = 0; i < 4; i++) ellipse(x - 18 + i * 12, y - 16 - (i % 2) * 6, 10 + k * 4, 8 + k * 3, i % 2 ? '#52b788' : '#2d6a4f');
    if (f <= 0) return;
    const r = 8 + 14 * f, c = fruitCol(cr, f);
    ellipse(x, y - r * .7, r * 1.15, r * .85, c);
    g.strokeStyle = '#00000030'; g.lineWidth = 1.5;
    for (const dx of [-.45, 0, .45]) { g.beginPath(); g.ellipse(x + dx * r, y - r * .7, r * .3, r * .82, 0, 0, 7); g.stroke(); }
    g.lineWidth = 1; stem(x, y - r * 1.5, x + 3, y - r * 1.8, '#6f4518', 3);
  },
  melon(cr, x, y, k, f) {
    for (let i = 0; i < 4; i++) leaf(x - 16 + i * 10, y - 6, 14, -1 - i * .4, '#40916c');
    if (f <= 0) return;
    const rx = 9 + 16 * f, ry = 7 + 11 * f;
    ellipse(x, y - ry, rx, ry, lerpCol('#8ac926', cr.col, f));
    g.strokeStyle = lerpCol('#b5e48c', cr.col2, f); g.lineWidth = 2;
    for (const dx of [-.5, 0, .5]) { g.beginPath(); g.ellipse(x + dx * rx, y - ry, rx * .18, ry * .9, 0, 0, 7); g.stroke(); }
    g.lineWidth = 1;
  }};

function drawSprout(x, y, k) {
  const s = .6 + k * 1.6;
  stem(x, y, x, y - 10 * s, '#55a630', 2);
  leaf(x, y - 9 * s, 9 * s, -.5, '#80b918'); leaf(x, y - 9 * s, 9 * s, -2.64, '#80b918');
}

function drawPlant(key, x, y, prog, mut) {
  const cr = CROPS[key], dev = mut === 'dev' ? 1.3 : 1;
  g.save(); g.translate(x, y); g.scale(dev, dev);
  if (prog < .25) drawSprout(0, 0, prog / .25);
  else {
    const k = Math.min(1, (prog - .25) / .55), f = prog < .6 ? 0 : (prog - .6) / .4;
    const shown = mut === 'altın' && prog >= 1 ? {...cr, col:'#ffd60a'} : cr;
    PLANT[cr.shape](shown, 0, 0, k, f);
  }
  g.restore();
  if (prog < 1 || !mut) return;
  if (mut === 'altın') for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; ellipse(x + Math.cos(a) * 22, y - 24 + Math.sin(a) * 14, 2, 2, '#fff3b0'); }
  if (mut === 'ıslak') for (let i = 0; i < 3; i++) ellipse(x - 14 + i * 14, y - 30 + ((t * 30 + i * 9) % 20), 2, 3, '#4cc9f0');
}

function drawWeed(x, y) {
  for (let i = 0; i < 5; i++) leaf(x, y, 12 + srand(i + x) * 6, -Math.PI / 2 + (i - 2) * .45, '#606c38');
  ellipse(x + 6, y - 16, 4, 4, '#ffd60a'); ellipse(x + 6, y - 16, 1.6, 1.6, '#e85d04');
}

// ----- Tarhlar -----
function drawPlot(i, hoverI) {
  const p = S.plots[i], r = plotRect(i), wi = seasonIdx() === 3 && !lv('sera');
  if (!p) {
    g.strokeStyle = '#ffffff40'; g.setLineDash([6, 5]); g.lineWidth = 2;
    g.beginPath(); g.roundRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6, 10); g.stroke(); g.setLineDash([]); g.lineWidth = 1;
    if (i === S.plots.length) emoji('🔒', r.x + r.w / 2, r.y + r.h / 2, 22);
    return;
  }
  const wet = p.crop ? p.water : .2;
  g.fillStyle = lerpCol('#b08155', '#5c3d22', wet); g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, 10); g.fill();
  g.strokeStyle = '#00000022'; g.lineWidth = 3;
  for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(r.x + 8, r.y + k * r.h / 4); g.lineTo(r.x + r.w - 8, r.y + k * r.h / 4); g.stroke(); }
  g.lineWidth = 1;
  if (wi && !p.crop) { ellipse(r.x + 20, r.y + 18, 12, 5, '#ffffffcc'); ellipse(r.x + 54, r.y + 52, 14, 5, '#ffffffcc'); }
  const ripe = p.crop && p.prog >= 1;
  if (ripe) {
    g.strokeStyle = `rgba(255,209,102,${.6 + .4 * Math.sin(t * 5)})`; g.lineWidth = 3;
    g.beginPath(); g.roundRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, 11); g.stroke(); g.lineWidth = 1;
  }
  if (i === hoverI) { g.fillStyle = '#ffffff22'; g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, 10); g.fill(); }
  if (p.crop) drawPlant(p.crop, r.x + r.w / 2, r.y + r.h - 14, p.prog, p.mut);
  if (p.weed) drawWeed(r.x + 16, r.y + r.h - 8);
  if (!p.crop || ripe) return;
  g.fillStyle = '#0005'; g.fillRect(r.x + 6, r.y + r.h - 8, r.w - 12, 4);
  g.fillStyle = '#90be6d'; g.fillRect(r.x + 6, r.y + r.h - 8, (r.w - 12) * p.prog, 4);
  g.fillStyle = '#4cc9f0'; g.fillRect(r.x + 6, r.y + 4, (r.w - 12) * p.water, 3);
  if (p.water <= 0 && Math.sin(t * 6) > 0) emoji('💧', r.x + r.w - 12, r.y + 16, 14);
}

// ----- Kargalar -----
function drawCrow(c) {
  const eating = c.state === 'eat', f = eating ? 0 : Math.sin(c.ph) * 9, dir = c.state === 'flee' ? (c.x < W / 2 ? -1 : 1) : 1;
  const bob = eating ? Math.abs(Math.sin(c.ph * 2)) * 4 : 0;
  g.strokeStyle = '#1b1b1e'; g.lineWidth = 4; g.lineCap = 'round';
  if (eating) { g.beginPath(); g.moveTo(c.x - 10, c.y - 2); g.lineTo(c.x + 4, c.y + 4); g.stroke(); }
  else { g.beginPath(); g.moveTo(c.x - 22, c.y - f); g.quadraticCurveTo(c.x - 8, c.y - 10, c.x, c.y); g.quadraticCurveTo(c.x + 8, c.y - 10, c.x + 22, c.y - f); g.stroke(); }
  g.lineWidth = 1; g.lineCap = 'butt';
  ellipse(c.x, c.y + 2, 12, 7, '#22223b');
  ellipse(c.x + dir * 10, c.y - 2 + bob, 6, 6, '#22223b');
  ellipse(c.x + dir * 12, c.y - 4 + bob, 1.4, 1.4, '#fff');
  g.fillStyle = '#ffb703'; g.beginPath(); g.moveTo(c.x + dir * 15, c.y - 3 + bob); g.lineTo(c.x + dir * 23, c.y + bob); g.lineTo(c.x + dir * 15, c.y + 1 + bob); g.fill();
  if (!eating) return;
  g.fillStyle = '#0008'; g.fillRect(c.x - 18, c.y - 22, 36, 5);
  g.fillStyle = '#e63946'; g.fillRect(c.x - 18, c.y - 22, 36 * (1 - c.t / c.tMax), 5);
}

// ----- Turşu küpleri -----
function drawJars() {
  const n = lv('kup');
  for (let i = 0; i < 3; i++) {
    const r = JAR_RECT(i), cx = r.x + r.w / 2, j = S.jars[i];
    if (i >= n) { g.globalAlpha = .35; }
    ellipse(cx, r.y + r.h - 8, 30, 6, '#0003');
    g.fillStyle = '#b5651d'; g.beginPath();
    g.moveTo(cx - 16, r.y + 30); g.quadraticCurveTo(cx - 40, r.y + 70, cx - 20, r.y + r.h - 10);
    g.lineTo(cx + 20, r.y + r.h - 10); g.quadraticCurveTo(cx + 40, r.y + 70, cx + 16, r.y + 30); g.fill();
    g.fillStyle = '#8a4b14'; g.fillRect(cx - 18, r.y + 24, 36, 8);
    g.fillStyle = '#e9c46a'; g.fillRect(cx - 24, r.y + 62, 48, 4);
    if (i >= n) { g.globalAlpha = 1; textS('🔒 Küp', cx, r.y + 12, 12, '#fff', 'center'); continue; }
    if (!j) { textS('Boş küp', cx, r.y + 12, 12, '#fefae0', 'center'); continue; }
    emoji(CROPS[j.crop].e, cx, r.y + 82, 22);
    const k = j.t / JAR_TIME, ready = k >= 1;
    g.strokeStyle = '#0006'; g.lineWidth = 5; g.beginPath(); g.arc(cx, r.y + 14, 10, 0, 7); g.stroke();
    g.strokeStyle = ready ? '#ffd166' : '#90be6d'; g.beginPath(); g.arc(cx, r.y + 14, 10, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); g.stroke();
    g.lineWidth = 1;
    if (ready) textS('Hazır!', cx, r.y - 4 + Math.sin(t * 5) * 2, 13, '#ffd166', 'center', '900');
  }
}

// ----- Hava -----
function drawWeather() {
  const si = seasonIdx();
  if (isRaining()) {
    g.strokeStyle = '#a5d8ff99'; g.lineWidth = 1.5;
    for (let i = 0; i < 90; i++) {
      const x = (srand(i) * W + t * 120) % W, y = (srand(i + 50) * H + t * 520) % H;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 12); g.stroke();
    }
    g.lineWidth = 1; g.fillStyle = '#1d355718'; g.fillRect(0, 0, W, H);
    return;
  }
  const cols = [['#ffafcc', 14], null, ['#e76f51', 14], ['#ffffff', 60]][si];
  if (!cols) return;
  for (let i = 0; i < cols[1]; i++) {
    const x = (srand(i) * W + t * 30 + Math.sin(t + i) * 20) % W, y = (srand(i + 20) * H + t * (si === 3 ? 40 : 28)) % H;
    if (si === 3) ellipse(x, y, 2.4, 2.4, '#ffffffcc');
    else ellipse(x, y, 4, 2.2, cols[0], t + i);
  }
}

// ----- Tüm sahne -----
function drawScene(hoverI) {
  drawBackground();
  drawFence();
  for (let i = 0; i < MAX_PLOTS; i++) drawPlot(i, hoverI);
  drawJars();
  if (lv('korkuluk')) drawScarecrow(600, 584);
  if (lv('kovan')) drawHive(676, 584);
  crows.forEach(drawCrow);
  drawWeather();
}
