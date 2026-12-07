// ===== Bostan: durum, kayıt, büyüme, kargalar, pazar, siparişler, küpler =====
let S, selected = 'domates', crows = [], crowT = 20, msgs = [], floats = [], panel = null, t = 0, saveT = 0;

const emptyPlot = () => ({crop:null, prog:0, water:0, mut:null, ripeFor:0, weed:false});
const fresh = () => ({money:25, clock:0, plots:Array.from({length:START_PLOTS}, emptyPlot), inv:{}, upg:{}, orders:[],
  rain:0, orderT:5, last:Date.now(), jars:[], hot:null, hotT:20, harvested:0});

// ----- Küçük yardımcılar -----
const num = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp01 = v => Math.max(0, Math.min(1, v));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const fmt = n => Math.floor(n).toLocaleString('tr-TR');
const cropOf = key => (key.startsWith('kavanoz:') ? key.slice(8) : key.split('|')[0]);
const mutOf = key => (key.startsWith('kavanoz:') ? null : key.split('|')[1] || null);
const isJar = key => key.startsWith('kavanoz:');
const validKey = key => { const c = cropOf(key), m = mutOf(key); return !!CROPS[c] && (key === c || isJar(key) || !!MUTS[m]); };
const npcOf = name => NPCS.find(n => n.n === name) || NPCS[0];

// ----- Kayıt (eski sürümün kaydı da okunur) -----
function cleanPlot(p) {
  const o = p && typeof p === 'object' ? p : {};
  const crop = CROPS[o.crop] ? o.crop : null;
  return {...emptyPlot(), crop, prog:crop ? clamp01(num(o.prog)) : 0, water:clamp01(num(o.water)),
    mut:crop && MUTS[o.mut] ? o.mut : null, ripeFor:Math.max(0, num(o.ripeFor)), weed:!!o.weed};
}
function cleanInv(inv) {
  if (!inv || typeof inv !== 'object') return {};
  return Object.fromEntries(Object.entries(inv).filter(([k, n]) => validKey(k) && num(n) > 0).map(([k, n]) => [k, Math.floor(n)]));
}
function cleanUpg(u) {
  const o = u && typeof u === 'object' ? u : {};
  return Object.fromEntries(UPGS.map(x => [x.id, Math.min(x.max, Math.max(0, Math.floor(num(o[x.id]))))]).filter(([, l]) => l > 0));
}
function cleanOrders(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(o => o && CROPS[o.crop] && num(o.qty) > 0).slice(0, MAX_ORDERS).map(o => ({
    npc:npcOf(o.npc).n, crop:o.crop, qty:Math.floor(o.qty), reward:Math.round(num(o.reward, 10)), t:Math.min(ORDER_LIFE, num(o.t, ORDER_LIFE))}));
}
function cleanJars(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(j => j && CROPS[j.crop]).slice(0, 3).map(j => ({crop:j.crop, t:Math.min(JAR_TIME, Math.max(0, num(j.t)))}));
}

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!d || typeof d.money !== 'number' || !Array.isArray(d.plots)) return fresh();
    const upg = cleanUpg(d.upg), count = Math.min(MAX_PLOTS, START_PLOTS + 3 * (upg.tarh || 0));
    const plots = Array.from({length:count}, (_, i) => cleanPlot(d.plots[i]));
    return {...fresh(), money:Math.max(0, d.money), clock:Math.max(0, num(d.clock)), plots, inv:cleanInv(d.inv), upg,
      orders:cleanOrders(d.orders), rain:Math.max(0, num(d.rain)), orderT:num(d.orderT, 5), last:num(d.last, Date.now()),
      jars:cleanJars(d.jars), hot:CROPS[d.hot] ? d.hot : null, hotT:num(d.hotT, 20), harvested:Math.max(0, num(d.harvested))};
  } catch (e) { console.warn('Kayıt bozuk, yeni bostan başlıyor', e); return fresh(); }
}
function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({...S, last:Date.now()})); } catch (e) { console.warn('Kaydedilemedi', e); }
}

// ----- Türetilmiş değerler -----
const lv = id => S.upg[id] || 0;
const seasonIdx = () => Math.floor(S.clock / SEASON_LEN) % 4;
const season = () => SEASONS[seasonIdx()];
const upgCost = u => Math.round(u.base * Math.pow(1.7, lv(u.id)));
const seasonGrow = () => (lv('sera') ? Math.max(1, season().grow) : season().grow);
const growRate = c => seasonGrow() * (1 + .2 * lv('gubre')) * (1 + .1 * lv('kovan')) * (CROPS[c].fav === seasonIdx() ? 1.5 : 1);
const isRaining = () => S.rain > 0 && seasonIdx() !== 3;
function baseValue(key) {
  const c = CROPS[cropOf(key)];
  if (isJar(key)) return c.sell * JAR_IN * JAR_MULT;
  const m = mutOf(key);
  return c.sell * (m && MUTS[m] ? MUTS[m].mult : 1);
}
const itemValue = key => Math.round(baseValue(key) * (cropOf(key) === S.hot ? HOT_MULT : 1) * (1 + .2 * lv('tezgah')));
const basketValue = () => Object.entries(S.inv).reduce((a, [k, n]) => a + itemValue(k) * n, 0);

const plotRect = i => ({x:GRID.x + (i % COLS) * (GRID.size + GRID.gap), y:GRID.y + Math.floor(i / COLS) * (GRID.size + GRID.gap), w:GRID.size, h:GRID.size});
const plotCenter = i => { const r = plotRect(i); return {x:r.x + r.w / 2, y:r.y + r.h / 2}; };
const setPlot = (i, p) => { S = {...S, plots:S.plots.map((q, j) => (j === i ? p : q))}; };

function say(txt, c = '#fefae0') { msgs = [...msgs.slice(-3), {txt, c, life:2.8}]; }
function floatText(txt, x, y, c = '#fff') { floats = [...floats, {txt, x, y, c, life:1.2}]; }

// ----- Büyüme -----
function rollMut() {
  if (Math.random() < MUTS.altın.chance + .01 * lv('kovan')) return 'altın';
  if (isRaining() && Math.random() < MUTS.ıslak.chance) return 'ıslak';
  if (Math.random() < MUTS.dev.chance) return 'dev';
  return null;
}

// live=false: çevrimdışı hesap (ot çıkmaz)
function tickPlot(p, dt, live) {
  if (!p.crop) return live && !p.weed && Math.random() < dt * WEED_RATE * .5 ? {...p, weed:true} : p;
  const raining = isRaining();
  const piped = lv('hortum') ? Math.min(1, p.water + dt * lv('hortum') / 60) : p.water;
  const water = raining ? 1 : Math.max(0, piped - season().drain / 90 * dt);
  const ripe = p.prog >= 1;
  const speed = growRate(p.crop) * (water > 0 ? 1 : DRY_SLOW) * (p.weed ? WEED_SLOW : 1);
  const prog = ripe ? 1 : Math.min(1, p.prog + dt / CROPS[p.crop].grow * speed);
  const mut = !ripe && prog >= 1 && !p.mut ? rollMut() : p.mut;
  const weed = p.weed || (live && !ripe && Math.random() < dt * WEED_RATE);
  return {...p, water, prog, mut, weed, ripeFor:prog >= 1 ? p.ripeFor + dt : 0};
}

// ----- Kargalar -----
function spawnCrow() {
  const taken = new Set(crows.filter(c => c.state !== 'flee').map(c => c.plot));
  const ripe = S.plots.map((p, i) => i).filter(i => S.plots[i].crop && S.plots[i].prog >= 1 && !taken.has(i));
  if (!ripe.length) return false;
  const left = Math.random() < .5;
  crows = [...crows, {x:left ? -30 : W + 30, y:40 + Math.random() * 60, plot:pick(ripe), state:'in', t:0, tMax:1, ph:Math.random() * 6}];
  Sfx.play('crow');
  return true;
}

function crowStep(c, dt) {
  const ph = c.ph + dt * (c.state === 'eat' ? 4 : 12);
  if (c.state === 'flee') {
    const n = {...c, ph, x:c.x + (c.x < W / 2 ? -1 : 1) * 200 * dt, y:c.y - 150 * dt};
    return n.y < -40 || n.x < -60 || n.x > W + 60 ? {...n, state:'gone'} : n;
  }
  const p = S.plots[c.plot];
  if (!p || !p.crop || p.prog < 1) return {...c, ph, state:'flee'};
  const tgt = plotCenter(c.plot), tx = tgt.x, ty = tgt.y - 16;
  if (c.state === 'in') {
    const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
    if (d < 6) { const tMax = CROW_EAT + CROW_EAT_PER_LV * lv('korkuluk'); return {...c, ph, x:tx, y:ty, state:'eat', t:tMax, tMax}; }
    const s = Math.min(d, CROW_SPEED * dt);
    return {...c, ph, x:c.x + dx / d * s, y:c.y + dy / d * s};
  }
  return c.t - dt > 0 ? {...c, ph, t:c.t - dt} : {...c, ph, state:'flee', ate:true};
}

function updateCrows(dt) {
  crowT -= dt;
  if (crowT <= 0) crowT = spawnCrow() ? (16 + Math.random() * 14) * (1 + .6 * lv('korkuluk')) : 5;
  const next = crows.map(c => crowStep(c, dt));
  next.filter(c => c.ate).forEach(c => {
    const p = S.plots[c.plot];
    if (p && p.crop) { say(`🐦‍⬛ Karga ${CROPS[p.crop].n} yedi!`, '#ffadad'); setPlot(c.plot, emptyPlot()); }
  });
  crows = next.map(c => (c.ate ? {...c, ate:false} : c)).filter(c => c.state !== 'gone');
}

function shooCrow(c) {
  crows = crows.map(o => (o === c ? {...o, state:'flee'} : o));
  Sfx.play('shoo'); floatText('Hoşt!', c.x, c.y - 10);
}
const crowAt = p => crows.find(c => c.state !== 'flee' && Math.hypot(c.x - p.x, c.y - p.y) < 30);

// ----- Tarh eylemleri -----
function plotAction(i) {
  const p = S.plots[i];
  if (!p) return null;
  if (p.weed) return 'weed';
  if (!p.crop) return 'plant';
  if (p.prog >= 1) return 'harvest';
  return p.water < .95 ? 'water' : null;
}

function harvest(i) {
  const p = S.plots[i], c = plotCenter(i), key = p.mut ? `${p.crop}|${p.mut}` : p.crop;
  S = {...S, inv:{...S.inv, [key]:(S.inv[key] || 0) + 1}, harvested:S.harvested + 1};
  setPlot(i, emptyPlot());
  floatText(`${CROPS[p.crop].e} +1`, c.x, c.y - 20);
  crows = crows.map(cw => (cw.plot === i && cw.state !== 'flee' ? {...cw, state:'flee'} : cw));
  if (!p.mut) return Sfx.play('harvest');
  Sfx.play('rare'); FX.sparkle(c.x, c.y);
  say(`${MUTS[p.mut].e} ${MUTS[p.mut].n} ${CROPS[p.crop].n}! (x${MUTS[p.mut].mult} değer)`, '#ffd166');
}

// true: eylem yapıldı
function doPlot(i, type) {
  const p = S.plots[i], c = plotCenter(i);
  if (!p || plotAction(i) !== type) return false;
  if (type === 'weed') { setPlot(i, {...p, weed:false}); Sfx.play('weed'); FX.splash(c.x, c.y + 10, 8, '#6f4518'); return true; }
  if (type === 'harvest') { harvest(i); return true; }
  if (type === 'water') { setPlot(i, {...p, water:1}); Sfx.play('water'); FX.splash(c.x, c.y, 10); return true; }
  const cr = CROPS[selected];
  if (S.money < cr.seed) { Sfx.play('fail'); say(`${cr.n} tohumu için ${cr.seed} ₺ lazım`, '#ffadad'); return false; }
  S = {...S, money:S.money - cr.seed}; setPlot(i, {...emptyPlot(), crop:selected, water:.6});
  Sfx.play('plant'); FX.splash(c.x, c.y + 14, 6, '#7f5539');
  return true;
}

// ----- Pazar, siparişler, küpler, geliştirmeler -----
const SELL_FX = {x:843, y:285};

function sellAll() {
  const total = basketValue();
  if (!total) { Sfx.play('fail'); return say('Sepet boş', '#ffadad'); }
  S = {...S, money:S.money + total, inv:{}};
  Sfx.play('sell'); FX.coins(SELL_FX.x, SELL_FX.y, Math.min(14, 3 + Math.floor(total / 40))); FX.bump();
  say(`Pazarda ${fmt(total)} ₺ kazandın 🧺`, '#ffd166'); save();
}

function makeOrder() {
  const keys = CROP_KEYS.filter(k => CROPS[k].seed <= Math.max(10, S.money / 2 + 10));
  const crop = pick(keys), qty = 2 + Math.floor(Math.random() * 4);
  return {npc:pick(NPCS).n, crop, qty, reward:Math.round(CROPS[crop].sell * qty * 1.6 + 10), t:ORDER_LIFE};
}

function fulfil(i) {
  const o = S.orders[i];
  if (!o) return;
  if ((S.inv[o.crop] || 0) < o.qty) { Sfx.play('fail'); return say(`${o.qty} ${CROPS[o.crop].n} lazım`, '#ffadad'); }
  S = {...S, money:S.money + o.reward, inv:{...S.inv, [o.crop]:S.inv[o.crop] - o.qty}, orders:S.orders.filter((_, j) => j !== i)};
  Sfx.play('quest'); FX.coins(SELL_FX.x, 360 + i * 80, 6); FX.bump();
  say(`${npcOf(o.npc).e} ${o.npc}: "Eline sağlık evladım!" +${o.reward} ₺`, '#b7e4c7'); save();
}

function updateOrders(dt) {
  const aged = S.orders.map(o => ({...o, t:o.t - dt}));
  aged.filter(o => o.t <= 0).forEach(o => say(`${o.npc} beklemekten vazgeçti.`, '#ffd6a5'));
  const orderT = S.orderT - dt, alive = aged.filter(o => o.t > 0);
  const add = orderT <= 0 && alive.length < MAX_ORDERS;
  S = {...S, orders:add ? [...alive, makeOrder()] : alive, orderT:orderT <= 0 ? ORDER_EVERY : orderT};
}

function updateMarket(dt) {
  const hotT = S.hotT - dt;
  if (hotT > 0) { S = {...S, hotT}; return; }
  const hot = pick(CROP_KEYS.filter(k => k !== S.hot));
  S = {...S, hot, hotT:HOT_LEN};
  say(`📈 Pazarda bugün ${CROPS[hot].e} ${CROPS[hot].n} aranıyor: fiyat x${HOT_MULT}!`, '#ffd166');
}

function putJar(crop) {
  if (S.jars.length >= lv('kup')) { Sfx.play('fail'); return say(lv('kup') ? 'Boş küp yok' : 'Önce turşu küpü al', '#ffadad'); }
  if ((S.inv[crop] || 0) < JAR_IN) { Sfx.play('fail'); return say(`Küp için ${JAR_IN} ${CROPS[crop].n} lazım`, '#ffadad'); }
  S = {...S, inv:{...S.inv, [crop]:S.inv[crop] - JAR_IN}, jars:[...S.jars, {crop, t:0}]};
  Sfx.play('jar'); say(`🏺 ${CROPS[crop].n} küpe basıldı`, '#e9edc9');
}

function collectJar(i) {
  const j = S.jars[i];
  if (!j || j.t < JAR_TIME) return false;
  const key = `kavanoz:${j.crop}`;
  S = {...S, jars:S.jars.filter((_, k) => k !== i), inv:{...S.inv, [key]:(S.inv[key] || 0) + 1}};
  Sfx.play('jar'); FX.sparkle(JAR_FX(i).x, JAR_FX(i).y);
  return true;
}
const JAR_FX = i => ({x:278 + i * 96, y:520});

function buyUpg(id) {
  const u = UPGS.find(x => x.id === id), c = upgCost(u);
  if (lv(id) >= u.max) return;
  if (S.money < c) { Sfx.play('fail'); return say('Paran yetmiyor', '#ffadad'); }
  const plots = id === 'tarh' ? [...S.plots, emptyPlot(), emptyPlot(), emptyPlot()] : S.plots;
  S = {...S, money:S.money - c, upg:{...S.upg, [id]:lv(id) + 1}, plots};
  Sfx.play('buy'); say(`${u.e} ${u.n} alındı!`, '#b7e4c7'); save();
}

function resetGame() { S = fresh(); crows = []; msgs = []; floats = []; panel = null; save(); }

// ----- Zaman akışı -----
function step(dt, live) {
  const before = seasonIdx(), wasRipe = S.plots.map(p => p.crop && p.prog >= 1), jarReady = S.jars.map(j => j.t >= JAR_TIME);
  S = {...S, clock:S.clock + dt, rain:Math.max(0, S.rain - dt), plots:S.plots.map(p => tickPlot(p, dt, live)),
    jars:S.jars.map(j => ({...j, t:Math.min(JAR_TIME, j.t + dt)}))};
  if (!live) return;
  S.plots.forEach((p, i) => { if (p.crop && p.prog >= 1 && !wasRipe[i]) { const c = plotCenter(i); FX.sparkle(c.x, c.y); } });
  S.jars.forEach((j, i) => { if (j.t >= JAR_TIME && !jarReady[i]) say(`🏺 ${CROPS[j.crop].n} turşusu hazır! Küpe tıkla.`, '#e9edc9'); });
  if (seasonIdx() !== before) { const s = season(); Sfx.play('season'); say(`${s.e} ${s.n} geldi!`); }
  if (S.rain <= 0 && seasonIdx() !== 3 && Math.random() < dt / 90) { S = {...S, rain:RAIN_LEN}; say('🌧️ Yağmur başladı! Tarhlar kendiliğinden sulanıyor.', '#a5d8ff'); }
  updateMarket(dt); updateOrders(dt);
}

// Sen yokken geçen zaman (en fazla 8 saat, 10 sn'lik adımlarla); geçen saniyeyi döndürür
function applyOffline() {
  const away = Math.min(MAX_OFFLINE, Math.max(0, (Date.now() - S.last) / 1000));
  S = {...S, last:Date.now()};
  if (away < 30) return 0;
  const rain = S.rain;
  for (let left = away; left > 0; left -= 10) step(Math.min(10, left), false);
  S = {...S, rain};
  return away;
}

function update(dt) {
  t += dt;
  msgs = msgs.map(m => ({...m, life:m.life - dt})).filter(m => m.life > 0);
  floats = floats.map(f => ({...f, life:f.life - dt, y:f.y - 30 * dt})).filter(f => f.life > 0);
  if (panel) return;
  step(dt, true);
  updateCrows(dt);
  saveT += dt;
  if (saveT > 5) { saveT = 0; save(); }
}
