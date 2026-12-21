/* PartyPrint – Töne ohne Audiodateien, nur mit Web Audio erzeugt.
   Ist ein Fernseher-Fenster offen, spielt nur der Fernseher, damit es kein Echo gibt. */
window.PP_SOUND = (() => {
  let ctx = null, master = null, enabled = true, volume = .6;
  const TV = new URLSearchParams(location.search).get('tv') === '1';
  const HEART = 'pp.tv.alive';
  function audio() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      ctx = new A(); master = ctx.createGain(); master.gain.value = volume; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  /* Der Fernseher meldet sich jede Sekunde. Der Laptop schweigt, solange er das sieht. */
  const tvAlive = () => { try { return Date.now() - Number(localStorage.getItem(HEART) || 0) < 3500; } catch { return false; } };
  function heartbeat() { if (TV) try { localStorage.setItem(HEART, String(Date.now())); } catch { /* ohne Speicher */ } }
  const allowed = () => enabled && (TV || !tvAlive());

  function tone(freq, start, dur, { type = 'sine', gain = .3, to = null, attack = .01 } = {}) {
    const c = ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + start;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
  }
  function noise(start, dur, { gain = .25, from = 3000, to = 200 } = {}) {
    const c = ctx, len = Math.ceil(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + start;
    s.buffer = buf; f.type = 'lowpass'; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
  }
  const sounds = {
    /* Kasse: Code eingelöst */
    cash() { tone(1318, 0, .12, { type: 'triangle', gain: .25 }); tone(1760, .07, .35, { type: 'triangle', gain: .22 }); noise(0, .08, { gain: .08, from: 8000, to: 3000 }); },
    /* Fanfare: Volltreffer, Rallye, Duell-Sieg, Umschlag ×2/×3 */
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .5, { type: 'square', gain: .09 })); tone(1047, .36, .9, { type: 'triangle', gain: .2 }); },
    /* Absturz: tiefer Fall mit Rauschen */
    crash() { tone(440, 0, 1.1, { type: 'sawtooth', gain: .16, to: 55 }); tone(220, .05, 1.2, { type: 'square', gain: .08, to: 40 }); noise(0, .9, { gain: .3, from: 1800, to: 80 }); },
    /* Gong: Duell oder Auktion beginnt */
    gong() { [196, 392, 588, 784].forEach((f, i) => tone(f, 0, 2.4 - i * .4, { type: 'sine', gain: .22 / (i + 1), attack: .005 })); noise(0, .15, { gain: .1, from: 4000, to: 600 }); },
    /* Plopp: neutrale Meldung */
    pop() { tone(660, 0, .16, { type: 'sine', gain: .22, to: 990 }); },
    /* Countdown-Tick und Mitternacht */
    tick() { tone(880, 0, .12, { type: 'square', gain: .12 }); },
    tickBig() { tone(1320, 0, .25, { type: 'square', gain: .16 }); tone(660, 0, .25, { type: 'triangle', gain: .2 }); },
    midnight() { sounds.win(); [0, .5, 1.1, 1.6, 2.2].forEach(t => { noise(t, .6, { gain: .35, from: 2500, to: 100 }); tone(150, t, .5, { type: 'sine', gain: .3, to: 40 }); }); }
  };
  function play(name) {
    if (!allowed() || !sounds[name] || !audio()) return;
    try { sounds[name](); } catch { /* Ton ist nie wichtiger als das Spiel */ }
  }
  function setEnabled(v) { enabled = !!v; }
  function setVolume(v) { volume = { low: .3, mid: .6, high: 1 }[v] ?? .6; if (master) master.gain.value = volume; }
  /* Browser erlauben Ton erst nach einem Klick: der erste Klick weckt das Audio. */
  addEventListener('pointerdown', () => { if (enabled) audio(); }, { once: true });
  if (TV) { heartbeat(); setInterval(heartbeat, 1000); addEventListener('pagehide', () => { try { localStorage.removeItem(HEART); } catch { /* egal */ } }); }
  return { play, setEnabled, setVolume };
})();
