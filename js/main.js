// ===== Giriş ve ana döngü =====
const MAX_DT = .05;
let drag = null;                                         // {type, done:Set} sürükleyerek toplu işlem

function canvasPoint(e) {
  const r = cv.getBoundingClientRect();
  return {x:(e.clientX - r.left) * W / r.width, y:(e.clientY - r.top) * H / r.height};
}

function press(p) {
  Sfx.unlock();
  if (hitUI(p)) return;
  const crow = crowAt(p);
  if (crow) return shooCrow(crow);
  const i = plotAt(p);
  if (i < 0) return;
  const type = plotAction(i);
  if (!type) return;
  if (doPlot(i, type)) drag = {type, done:new Set([i])};
}

function dragOver(p) {
  if (!drag || panel) return;
  const crow = crowAt(p);
  if (crow) shooCrow(crow);
  const i = plotAt(p);
  if (i < 0 || drag.done.has(i)) return;
  drag = {...drag, done:new Set([...drag.done, i])};
  if (plotAction(i) === drag.type && !doPlot(i, drag.type)) drag = null;
}

cv.addEventListener('pointerdown', e => { e.preventDefault(); press(canvasPoint(e)); });
cv.addEventListener('pointermove', e => { hover = canvasPoint(e); if (e.buttons & 1) dragOver(hover); });
cv.addEventListener('pointerleave', () => { hover = null; });
window.addEventListener('pointerup', () => { drag = null; });
cv.addEventListener('contextmenu', e => e.preventDefault());

window.addEventListener('keydown', e => {
  if (e.repeat) return;
  Sfx.unlock();
  const n = Number(e.key);
  if (n >= 1 && n <= CROP_KEYS.length) { selected = CROP_KEYS[n - 1]; Sfx.play('click'); return; }
  if (e.code === 'KeyU') { panel = panel ? null : 'upg'; Sfx.play('click'); }
  else if (e.code === 'Escape') panel = null;
  else if (e.code === 'KeyS' && !panel) sellAll();
  else if (e.code === 'KeyM') Sfx.toggle();
});
window.addEventListener('beforeunload', save);
// Sekme arka plandayken döngü durur: dönüşte geçen zamanı hesapla
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { S = {...S, last:Date.now()}; save(); return; }
  const away = applyOffline();
  if (away > 0) say(`${Math.round(away / 60)} dakika geçti, bostan büyüdü 🌱`);
});

// ----- Başlat -----
S = load();
const awayFor = applyOffline();
if (awayFor > 0) say(`Sen yokken ${Math.round(awayFor / 60)} dakika geçti, bostan büyüdü 🌱`);

let last = performance.now(), crashed = false;
function frame(now) {
  const dt = Math.min(MAX_DT, Math.max(0, (now - last) / 1000)); last = now;
  try {
    update(dt); FX.update(dt); draw();
  } catch (err) {
    if (!crashed) { crashed = true; console.error('Oyun döngüsü hatası', err); }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
