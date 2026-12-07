// ===== Ses efektleri: dosya gerektirmeyen WebAudio sentezi =====
const Sfx = (() => {
  let ctx = null, muted = false;

  function unlock() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch (e) { console.warn('Ses başlatılamadı', e); }
    } else if (ctx.state === 'suspended') ctx.resume();
  }

  function tone(freq, dur, type = 'square', vol = .08, slide = 0) {
    if (!ctx) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), gn = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(gn).connect(ctx.destination); o.start(t); o.stop(t + dur);
  }

  function noise(dur, vol = .05, freq = 0, sweep = 0) {
    if (!ctx) return;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource(), gn = ctx.createGain();
    src.buffer = buf; gn.gain.value = vol;
    if (freq) {
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
      f.frequency.setValueAtTime(freq, ctx.currentTime);
      if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(60, freq + sweep), ctx.currentTime + dur);
      src.connect(f).connect(gn);
    } else src.connect(gn);
    gn.connect(ctx.destination); src.start();
  }

  const SOUNDS = {
    plant:   () => { noise(.12, .06, 300); tone(330, .08, 'sine', .05, -80); },
    water:   () => noise(.3, .045, 2200, -1200),
    harvest: () => { tone(500, .06, 'sine', .07, 400); setTimeout(() => tone(880, .1, 'triangle', .06), 60); },
    weed:    () => { noise(.1, .06, 900, -500); tone(200, .08, 'square', .03, 200); },
    rare:    () => [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => tone(f, .16, 'triangle', .08), i * 80)),
    crow:    () => { tone(520, .14, 'sawtooth', .05, -260); setTimeout(() => tone(480, .16, 'sawtooth', .045, -240), 170); },
    shoo:    () => noise(.15, .05, 1500),
    jar:     () => { tone(1568, .05, 'sine', .05); setTimeout(() => tone(2093, .08, 'sine', .04), 50); },
    season:  () => [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, .25, 'sine', .06), i * 120)),
    sell:   () => [1046, 1318, 1568].forEach((f, i) => setTimeout(() => tone(f, .08, 'sine', .07), i * 60)),
    buy:    () => { tone(784, .08, 'triangle', .07); setTimeout(() => tone(1175, .14, 'triangle', .07), 80); },
    quest:  () => [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => tone(f, .14, 'sine', .08), i * 90)),
    click:  () => tone(640, .05, 'square', .04),
    fail:   () => tone(170, .25, 'sawtooth', .05, -60)};

  return {
    unlock,
    play: name => { if (!muted && SOUNDS[name]) SOUNDS[name](); },
    toggle: () => (muted = !muted),
    isMuted: () => muted};
})();
