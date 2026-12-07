// ===== Arayüz: HUD, tohumlar, sepet, siparişler, geliştirmeler =====
const cv = document.getElementById('c'), g = cv.getContext('2d');
let hover = null;                                        // fare konumu (main.js günceller)

const UPG_BTN = {x:W - 236, y:8, w:156, h:34}, MUTE_BTN = {x:W - 72, y:8, w:60, h:34};
const SEED_ROW = i => ({x:12, y:88 + i * 54, w:200, h:50});
const SELL_BTN = {x:744, y:262, w:198, h:32};
const ORDER_BOX = i => ({x:742, y:342 + i * 82, w:202, h:76});
const ORDER_BTN = i => { const b = ORDER_BOX(i); return {x:b.x + b.w - 74, y:b.y + 40, w:66, h:28}; };
const PANEL = {x:150, y:60, w:660, h:490};
const CLOSE = {x:PANEL.x + PANEL.w - 46, y:PANEL.y + 12, w:34, h:34};
const UPG_ROW = i => ({x:PANEL.x + 20 + (i % 2) * 315, y:PANEL.y + 66 + Math.floor(i / 2) * 84, w:305, h:76});
const RESET_BTN = {x:PANEL.x + 20, y:PANEL.y + PANEL.h - 50, w:170, h:34};
const ACTION_LABEL = {weed:'🌿 Otu yol', water:'💧 Sula', harvest:'🧺 Hasat et'};
const inR = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

// ----- Çizim yardımcıları -----
function text(s, x, y, size, col = '#fff', align = 'left', weight = '700') {
  g.font = `${weight} ${size}px system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y);
}
function textS(s, x, y, size, col = '#fff', align = 'left', weight = '700') {
  g.font = `${weight} ${size}px system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
  g.lineWidth = Math.max(3, size / 6); g.strokeStyle = '#0009'; g.lineJoin = 'round'; g.strokeText(s, x, y);
  g.fillStyle = col; g.fillText(s, x, y); g.lineWidth = 1;
}
function emoji(e, x, y, size) { g.font = `${size}px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(e, x, y); }
function rrect(x, y, w, h, r, fill, stroke) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); g.lineWidth = 1; }
}
function button(r, label, on = true, col = '#4f772d') {
  rrect(r.x, r.y, r.w, r.h, 8, on ? col : '#a8a29e');
  text(label, r.x + r.w / 2, r.y + r.h / 2 + 1, 13, '#fff', 'center', '800');
}
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const card = (x, y, w, h, title) => { rrect(x, y, w, h, 14, '#fdf6e3f2', '#d4a373'); text(title, x + 12, y + 18, 15, '#283618', 'left', '900'); };

function plotAt(p) {
  for (let i = 0; i < S.plots.length; i++) if (inR(p, plotRect(i))) return i;
  return -1;
}

// ----- HUD -----
function drawHUD() {
  rrect(0, 0, W, 50, 0, '#283618e8');
  emoji('💰', 30, 26, 22);
  g.save(); const sc = FX.scoreScale(); g.translate(56, 26); g.scale(sc, sc);
  textS(`${fmt(S.money)} ₺`, 0, 0, 22, '#ffd166', 'left', '900'); g.restore();
  const s = season(), left = SEASON_LEN - S.clock % SEASON_LEN;
  text(`${s.e} ${s.n}  ${mmss(left)}`, 210, 19, 15, '#fefae0');
  text(`büyüme x${seasonGrow().toFixed(1)}${isRaining() ? ' · 🌧️ yağmur' : seasonIdx() === 3 ? ' · ❄️ kar' : ''}`, 210, 37, 11, '#ccd5ae', 'left', '600');
  if (S.hot) {
    text(`📈 Pazarda: ${CROPS[S.hot].e} ${CROPS[S.hot].n} x${HOT_MULT}`, 420, 19, 15, '#ffd166');
    text(`${mmss(S.hotT)} sonra değişir`, 420, 37, 11, '#ccd5ae', 'left', '600');
  }
  button(UPG_BTN, '🛠️ Geliştir (U)', true, panel === 'upg' ? '#bc6c25' : '#606c38');
  button(MUTE_BTN, Sfx.isMuted() ? '🔇' : '🔊', true, '#606c38');
}

// ----- Tohumlar -----
function drawSeeds() {
  card(6, 58, 212, 474, '🌱 Tohumlar');
  CROP_KEYS.forEach((k, i) => {
    const c = CROPS[k], r = SEED_ROW(i), sel = k === selected, afford = S.money >= c.seed;
    rrect(r.x, r.y, r.w, r.h, 10, sel ? '#e9f5db' : '#fff', sel ? '#4f772d' : '#e6dccd');
    emoji(c.e, r.x + 24, r.y + r.h / 2, 26);
    const tags = (c.fav === seasonIdx() ? ' ⭐' : '') + (k === S.hot ? ' 📈' : '');
    text(c.n + tags, r.x + 46, r.y + 16, 14, afford ? '#283618' : '#a8a29e', 'left', '800');
    text(`${c.seed} ₺ · ${c.grow} sn · ${c.sell} ₺`, r.x + 46, r.y + 35, 11, '#6c584c', 'left', '600');
    text(String(i + 1), r.x + r.w - 10, r.y + 12, 10, '#a8a29e', 'right', '700');
  });
  rrect(6, 538, 212, 56, 12, '#283618cc');
  text('Sürükle: toplu ek, sula, hasat et', 14, 554, 11, '#fefae0', 'left', '600');
  text('Kargalara tıkla · ⭐ mevsim ürünü x1.5', 14, 574, 11, '#fefae0', 'left', '600');
}

// ----- Sepet -----
function basketRows() {
  const entries = Object.entries(S.inv).filter(([, n]) => n > 0);
  const rank = k => (isJar(k) ? 2 : mutOf(k) ? 1 : 0);
  return entries.sort((a, b) => rank(a[0]) - rank(b[0]) || CROP_KEYS.indexOf(cropOf(a[0])) - CROP_KEYS.indexOf(cropOf(b[0]))).slice(0, 7);
}
const JAR_BTN = k => ({x:906, y:84 + k * 24, w:36, h:20});
const itemName = key => (isJar(key) ? `${CROPS[cropOf(key)].n} turşusu` : CROPS[cropOf(key)].n + (mutOf(key) ? ` ${MUTS[mutOf(key)].e}` : ''));

function drawBasket() {
  const total = basketValue();
  card(734, 58, 218, 244, `🧺 Sepet  ${fmt(total)} ₺`);
  const rows = basketRows(), canJar = S.jars.length < lv('kup');
  if (!rows.length) text('Henüz hasat yok', 744, 100, 12, '#a8a29e', 'left', '600');
  rows.forEach(([k, n], i) => {
    const y = 94 + i * 24;
    emoji(isJar(k) ? '🏺' : CROPS[cropOf(k)].e, 754, y, 16);
    text(`${itemName(k)} ×${n}`, 768, y, 12, '#283618', 'left', '700');
    const jarable = !isJar(k) && !mutOf(k) && n >= JAR_IN && canJar;
    if (jarable) button(JAR_BTN(i), '🏺', true, '#bc6c25');
    else text(`${fmt(itemValue(k) * n)} ₺`, 942, y, 12, '#6c584c', 'right', '700');
  });
  button(SELL_BTN, 'Pazarda hepsini sat (S)', total > 0, '#bc4749');
}

// ----- Siparişler -----
function drawOrders() {
  card(734, 308, 218, 286, '🏘️ Komşu istekleri');
  if (!S.orders.length) text('Komşular şimdilik idare ediyor…', 744, 352, 12, '#a8a29e', 'left', '600');
  S.orders.forEach((o, i) => {
    const b = ORDER_BOX(i), have = S.inv[o.crop] || 0, ok = have >= o.qty, npc = npcOf(o.npc);
    rrect(b.x, b.y, b.w, b.h, 10, ok ? '#e9f5db' : '#fff', ok ? '#4f772d' : '#e6dccd');
    emoji(npc.e, b.x + 18, b.y + 20, 20);
    text(o.npc, b.x + 34, b.y + 14, 12, '#283618', 'left', '800');
    text(`${o.qty} × ${CROPS[o.crop].e} ${CROPS[o.crop].n}`, b.x + 34, b.y + 30, 12, '#6c584c', 'left', '600');
    text(`${Math.min(have, o.qty)}/${o.qty}`, b.x + 10, b.y + 54, 13, ok ? '#2a9d8f' : '#bc4749', 'left', '900');
    const k = clamp01(o.t / ORDER_LIFE);
    rrect(b.x + 46, b.y + 50, 64, 7, 3, '#0002'); rrect(b.x + 46, b.y + 50, 64 * k, 7, 3, k < .25 ? '#e63946' : '#90be6d');
    button(ORDER_BTN(i), `+${o.reward} ₺`, ok, '#4f772d');
  });
}

// ----- Geliştirmeler paneli -----
function drawUpgrades() {
  g.fillStyle = '#0008'; g.fillRect(0, 0, W, H);
  rrect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 20, '#fdf6e3', '#d4a373');
  text(`🛠️ Geliştirmeler   ${fmt(S.money)} ₺`, PANEL.x + 24, PANEL.y + 32, 22, '#283618', 'left', '900');
  rrect(CLOSE.x, CLOSE.y, CLOSE.w, CLOSE.h, 10, '#bc4749'); text('✕', CLOSE.x + 17, CLOSE.y + 18, 18, '#fff', 'center', '900');
  UPGS.forEach((u, i) => {
    const r = UPG_ROW(i), l = lv(u.id), maxed = l >= u.max, c = upgCost(u), afford = S.money >= c;
    rrect(r.x, r.y, r.w, r.h, 12, maxed ? '#e9f5db' : afford ? '#fff' : '#efe7da', '#e6dccd');
    emoji(u.e, r.x + 30, r.y + 36, 28);
    text(u.n, r.x + 58, r.y + 18, 15, '#283618', 'left', '800');
    text(u.desc, r.x + 58, r.y + 38, 11, '#6c584c', 'left', '500');
    for (let k = 0; k < u.max; k++) rrect(r.x + 58 + k * 14, r.y + 54, 10, 8, 3, k < l ? '#4f772d' : '#e6dccd');
    text(maxed ? 'TAM' : `${fmt(c)} ₺`, r.x + r.w - 12, r.y + 58, 14, maxed ? '#4f772d' : afford ? '#bc6c25' : '#a8a29e', 'right', '900');
  });
  button(RESET_BTN, 'Bostanı sıfırla', true, '#9b2226');
  text(`Toplam hasat: ${fmt(S.harvested)}`, PANEL.x + PANEL.w - 24, RESET_BTN.y + 17, 13, '#6c584c', 'right', '700');
}

// ----- İpucu ve mesajlar -----
function drawHoverTip(hi) {
  if (hi < 0 || !hover || panel) return;
  const type = plotAction(hi);
  if (!type) return;
  const c = CROPS[selected];
  const label = type === 'plant' ? `${c.e} ${c.n} ek (${c.seed} ₺)` : ACTION_LABEL[type];
  g.font = '700 12px system-ui, sans-serif';
  const w = g.measureText(label).width + 16, x = Math.min(hover.x + 14, W - w - 4), y = hover.y + 18;
  rrect(x, y, w, 24, 8, '#283618e8'); text(label, x + 8, y + 12, 12, '#fefae0');
}

function drawMessages() {
  msgs.forEach((m, i) => {
    g.globalAlpha = Math.min(1, m.life * 2);
    g.font = '700 14px system-ui, sans-serif';
    const w = g.measureText(m.txt).width + 24, y = 62 + i * 32;
    rrect(468 - w / 2, y, w, 26, 13, '#283618e0'); text(m.txt, 468, y + 13, 14, m.c, 'center');
    g.globalAlpha = 1;
  });
  floats.forEach(f => { g.globalAlpha = Math.min(1, f.life * 2); textS(f.txt, f.x, f.y, 16, f.c, 'center', '900'); g.globalAlpha = 1; });
}

// ----- Ana çizim -----
function draw() {
  const hi = hover && !panel ? plotAt(hover) : -1;
  const [ox, oy] = FX.offset();
  g.save(); g.translate(ox, oy);
  drawScene(hi);
  FX.draw(g);
  g.restore();
  drawHUD(); drawSeeds(); drawBasket(); drawOrders(); drawMessages(); drawHoverTip(hi);
  if (panel === 'upg') drawUpgrades();
}

// ----- Tıklamalar: işlendiyse true -----
function hitPanel(p) {
  if (inR(p, CLOSE) || !inR(p, PANEL)) { panel = null; Sfx.play('click'); return true; }
  if (inR(p, RESET_BTN)) { if (confirm('Bostanı sıfırlamak istiyor musun? Bütün ilerleme silinir.')) resetGame(); return true; }
  UPGS.forEach((u, i) => { if (inR(p, UPG_ROW(i))) buyUpg(u.id); });
  return true;
}

function hitUI(p) {
  if (panel) return hitPanel(p);
  if (inR(p, UPG_BTN)) { panel = 'upg'; Sfx.play('click'); return true; }
  if (inR(p, MUTE_BTN)) { Sfx.toggle(); return true; }
  const seed = CROP_KEYS.findIndex((k, i) => inR(p, SEED_ROW(i)));
  if (seed >= 0) { selected = CROP_KEYS[seed]; Sfx.play('click'); return true; }
  if (inR(p, SELL_BTN)) { sellAll(); return true; }
  const rows = basketRows(), jarRow = rows.findIndex((r, i) => inR(p, JAR_BTN(i)));
  if (jarRow >= 0) { putJar(rows[jarRow][0]); return true; }
  const order = S.orders.findIndex((o, i) => inR(p, ORDER_BTN(i)));
  if (order >= 0) { fulfil(order); return true; }
  const jar = [0, 1, 2].find(i => inR(p, JAR_RECT(i)));
  if (jar !== undefined) { if (!collectJar(jar)) Sfx.play('click'); return true; }
  return false;
}
