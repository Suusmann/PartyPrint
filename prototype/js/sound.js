/* PartyPrint – Töne ohne Audiodateien, nur mit Web Audio erzeugt.
   Ist ein Fernseher-Fenster offen, spielt nur der Fernseher, damit es kein Echo gibt. */
window.PP_SOUND = (() => {
  let ctx = null, master = null, musicGain = null, enabled = true, volume = .6, musicVolume = .5, musicOn = false, beatT = 0, bar = 0;
  const LEVEL = { low: .3, mid: .6, high: 1 };
  /* Jede Tongruppe lässt sich einzeln abschalten (Einstellungen → Sound). */
  const groups = { click: true, game: true, alarm: true, countdown: true, midnight: true };
  const GROUP = { click: 'click', cash: 'game', pop: 'game', timeup: 'game', gong: 'alarm', win: 'alarm', crash: 'alarm', tick: 'countdown', tickBig: 'countdown', midnight: 'midnight' };
  const TV = new URLSearchParams(location.search).get('tv') === '1';
  const HEART = 'pp.tv.alive';
  function audio() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      ctx = new A(); master = ctx.createGain(); master.gain.value = volume; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = musicVolume; musicGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  /* Der Fernseher meldet sich jede Sekunde. Der Laptop schweigt, solange er das sieht. */
  const tvAlive = () => { try { return Date.now() - Number(localStorage.getItem(HEART) || 0) < 3500; } catch { return false; } };
  function heartbeat() { if (TV) try { localStorage.setItem(HEART, String(Date.now())); } catch { /* ohne Speicher */ } }
  const allowed = () => enabled && (TV || !tvAlive());

  function tone(freq, start, dur, { type = 'sine', gain = .3, to = null, attack = .01, out = master } = {}) {
    const c = ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + start;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05);
  }
  function noise(start, dur, { gain = .25, from = 3000, to = 200, out = master } = {}) {
    const c = ctx, len = Math.ceil(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + start;
    s.buffer = buf; f.type = 'lowpass'; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur);
  }
  const sounds = {
    /* Klick auf Knöpfe und Schalter: kurz und leise */
    click() { tone(1500, 0, .035, { type: 'triangle', gain: .1, to: 900, attack: .002 }); },
    /* Classic: Zeit abgelaufen */
    timeup() { tone(392, 0, .22, { type: 'square', gain: .1 }); tone(262, .2, .5, { type: 'square', gain: .1 }); },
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
  /* force: Probehören in den Einstellungen, auch wenn die Gruppe aus ist. */
  function play(name, force = false) {
    if (!sounds[name] || !(force || (allowed() && groups[GROUP[name]])) || !audio()) return;
    try { sounds[name](); } catch { /* Ton ist nie wichtiger als das Spiel */ }
  }
  /* Hintergrundmusik: ruhige Akkorde mit leisem Bass, live erzeugt. Alle 4 Sekunden werden nur eine Handvoll Töne geplant. */
  const CHORDS = [[220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [130.8, 196, 246.9, 329.6], [196, 246.9, 293.7, 392]];
  function playBar() {
    const c = CHORDS[bar++ % CHORDS.length], out = musicGain;
    c.forEach((f, i) => tone(f, i * .04, 4.4, { type: 'sine', gain: .055, attack: .9, out }));
    [0, 1.5, 2].forEach(t => tone(c[0] / 2, t, .5, { type: 'triangle', gain: .12, out }));
    [2, 0, 3, 1, 2, 3].forEach((n, i) => tone(c[n] * 2, .5 + i * .5, .7, { type: 'sine', gain: .028, out }));
    [1, 3].forEach(t => noise(t, .07, { gain: .018, from: 9000, to: 4000, out }));
  }
  function musicLoop() {
    beatT = 0;
    if (!musicOn) return;
    if (allowed() && ctx?.state === 'running') try { playBar(); } catch { /* egal */ }
    beatT = setTimeout(musicLoop, 4000);
  }
  function configure(o) {
    enabled = !!o.sound; volume = LEVEL[o.volume] ?? .6; musicVolume = (LEVEL[o.musicVolume] ?? .3) * .8;
    for (const g of Object.keys(groups)) groups[g] = o[g] !== false;
    musicOn = enabled && !!o.music;
    if (master) master.gain.value = volume;
    if (musicGain) musicGain.gain.value = musicOn ? musicVolume : 0;
    if (musicOn && !beatT) musicLoop();
    if (!musicOn) { clearTimeout(beatT); beatT = 0; }
  }
  /* Browser erlauben Ton erst nach einem Klick: der erste Klick weckt das Audio. */
  addEventListener('pointerdown', () => { if (enabled) audio(); }, { once: true });
  if (TV) { heartbeat(); setInterval(heartbeat, 1000); addEventListener('pagehide', () => { try { localStorage.removeItem(HEART); } catch { /* egal */ } }); }
  addEventListener('click', e => {
    const el = e.target.closest?.('button, input[type="checkbox"], summary');
    if (el && !el.disabled && !el.dataset.sound) play('click');
  }, true);
  return { play, configure, get music() { return !!beatT; } };
})();
