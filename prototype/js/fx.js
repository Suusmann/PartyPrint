/* ==========================================================================
   PartyPrint – FX-Layer (ein einziges Canvas, keine Bibliotheken)
   - Ambient-Partikel (dezent, Dichte einstellbar)
   - Feuerwerk (Rakete → Explosion), Funken-Burst, Konfetti
   Performance: DPR auf 1.5 gedeckelt, Partikel-Obergrenzen, Pause bei
   verborgenem Fenster, komplett abschaltbar (setEnabled(false)).
   WPF-Port: siehe docs/ANIMATIONEN.md → "FxLayer" (CompositionTarget.Rendering).
   ========================================================================== */
window.PPFX = (() => {
  const canvas = document.getElementById('fx');
  const ctx = canvas.getContext('2d');
  const PALETTES = {
    classic: ['#F7C548', '#5CE1FF', '#FFE3A0', '#FFFFFF'],
    vag:     ['#9A5BFF', '#C9A6FF', '#5CE1FF', '#FFFFFF'],
    mixed:   ['#F7C548', '#9A5BFF', '#5CE1FF', '#FFE3A0']
  };
  const LIMITS = { sparks: 700, confetti: 220 };
  const DENSITY = { low: .45, mid: 1, high: 1.7 };

  let W = 0, H = 0, enabled = true, density = 1, tone = 'mixed';
  let ambient = [], rockets = [], sparks = [], confetti = [];
  let raf = 0, last = 0, showUntil = 0, nextLaunch = 0, confettiUntil = 0;

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[(Math.random() * arr.length) | 0];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedAmbient();
  }

  function seedAmbient() {
    const n = Math.min(90, Math.round((W * H) / 26000 * density));
    ambient = Array.from({ length: n }, () => makeMote(true));
  }
  function makeMote(anywhere) {
    return {
      x: rand(0, W), y: anywhere ? rand(0, H) : H + 10,
      r: rand(.4, 1.9), vx: rand(-.08, .08), vy: -rand(.03, .2),
      a: rand(.15, .6), tw: rand(0, 6.28), c: pick(PALETTES[tone])
    };
  }

  function burst(x, y, opts = {}) {
    if (!enabled) return;
    const n = opts.n || 70, pal = opts.colors || PALETTES[tone], speed = opts.speed || 4.2;
    const main = pick(pal);
    for (let i = 0; i < n && sparks.length < LIMITS.sparks; i++) {
      const ang = (i / n) * Math.PI * 2 + rand(-.05, .05), sp = rand(.35, 1) * speed;
      sparks.push({ x, y, px: x, py: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        life: 1, decay: rand(.010, .02), c: Math.random() < .75 ? main : pick(pal), g: opts.gravity ?? .045 });
    }
    start();
  }

  function launch() {
    const pal = PALETTES[tone];
    rockets.push({ x: rand(W * .15, W * .85), y: H + 10, vx: rand(-.6, .6), vy: -rand(9, 12.5),
      ty: rand(H * .12, H * .42), c: pick(pal) });
  }

  function rainConfetti(n = 160) {
    const pal = ['#F7C548', '#5CE1FF', '#9A5BFF', '#FF7AB6', '#FFE3A0', '#FFFFFF'];
    for (let i = 0; i < n && confetti.length < LIMITS.confetti; i++) {
      confetti.push({ x: rand(0, W), y: rand(-H * .6, -10), w: rand(6, 11), h: rand(10, 16),
        vx: rand(-.6, .6), vy: rand(1.4, 3), rot: rand(0, 6.28), vr: rand(-.12, .12),
        sw: rand(0, 6.28), c: pick(pal) });
    }
  }

  /** Feuerwerk-Show für `ms` Millisekunden (Siegerehrung). */
  function show(ms = 7000, withConfetti = true) {
    if (!enabled) return;
    showUntil = performance.now() + ms; nextLaunch = 0;
    if (withConfetti) { rainConfetti(180); confettiUntil = performance.now() + Math.min(ms, 4500); }
    start();
  }
  function stopShow() { showUntil = 0; confettiUntil = 0; rockets = []; }

  function step(now) {
    const dt = Math.min(2, (now - last) / 16.67 || 1); last = now;
    ctx.clearRect(0, 0, W, H);

    /* Ambient-Partikel */
    for (const m of ambient) {
      m.x += m.vx * dt; m.y += m.vy * dt; m.tw += .03 * dt;
      if (m.y < -10 || m.x < -10 || m.x > W + 10) Object.assign(m, makeMote(false));
      ctx.globalAlpha = m.a * (.55 + .45 * Math.sin(m.tw));
      ctx.fillStyle = m.c;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.283); ctx.fill();
    }

    /* Show-Steuerung */
    if (now < showUntil && now > nextLaunch) { launch(); if (Math.random() < .35) launch(); nextLaunch = now + rand(380, 720); }
    if (now < confettiUntil && confetti.length < 90) rainConfetti(12);

    ctx.globalCompositeOperation = 'lighter';
    /* Raketen */
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.x += r.vx * dt; r.y += r.vy * dt; r.vy += .14 * dt;
      ctx.globalAlpha = .9; ctx.strokeStyle = r.c; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.vx * 3, r.y - r.vy * 3); ctx.stroke();
      if (r.y <= r.ty || r.vy >= -1.2) { rockets.splice(i, 1); burst(r.x, r.y, { n: 80, colors: [r.c, '#FFFFFF', r.c] }); }
    }
    /* Funken */
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.px = s.x; s.py = s.y;
      s.vx *= .985; s.vy = s.vy * .985 + s.g * dt;
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= s.decay * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.strokeStyle = s.c; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(s.px, s.py); ctx.lineTo(s.x, s.y); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    /* Konfetti */
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.sw += .05 * dt; c.x += (c.vx + Math.sin(c.sw) * .6) * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
      if (c.y > H + 20) { confetti.splice(i, 1); continue; }
      ctx.globalAlpha = .95; ctx.fillStyle = c.c;
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
      ctx.fillRect(-c.w / 2, -c.h / 2 * Math.abs(Math.cos(c.sw * 2)), c.w, c.h * Math.abs(Math.cos(c.sw * 2)) + 1);
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    raf = enabled ? requestAnimationFrame(step) : 0;
  }

  function start() { if (enabled && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(step); } }
  function halt() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  function setEnabled(on) {
    enabled = !!on;
    if (!enabled) { halt(); stopShow(); sparks = []; confetti = []; ctx.clearRect(0, 0, W, H); }
    else start();
  }
  function setDensity(level) { density = DENSITY[level] ?? 1; seedAmbient(); }
  function setTone(t) { if (PALETTES[t] && t !== tone) { tone = t; for (const m of ambient) m.c = pick(PALETTES[t]); } }

  /** Lässt ein Element vom Klickpunkt aus in Dreiecke zerspringen. Die Splitter sind nur Bild, nicht bedienbar. */
  function shatter(el, at, { cols = 3, rows = 4, force = 260, ms = 850, hide = false } = {}) {
    if (!enabled || document.hidden) return;
    const box = el.getBoundingClientRect(), w = box.width, h = box.height;
    if (!w || !h) return;
    /* Tastatur-Klicks haben keine Mausposition: dann aus der Mitte. */
    const fromKeys = !at?.clientX && !at?.clientY;
    const cx = fromKeys ? w / 2 : at.clientX - box.left, cy = fromKeys ? h / 2 : at.clientY - box.top;
    const layer = document.createElement('div');
    layer.className = 'shards'; layer.inert = true; layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = `left:${box.left}px;top:${box.top}px;width:${w}px;height:${h}px`;
    const model = el.cloneNode(true);
    for (const n of [model, ...model.querySelectorAll('*')]) for (const a of [...n.attributes]) if (a.name === 'id' || a.name.startsWith('data-')) n.removeAttribute(a.name);
    model.querySelector('.scan')?.remove();
    const grid = Array.from({ length: rows + 1 }, (_, r) => Array.from({ length: cols + 1 }, (_, c) => [
      (c + (c && c < cols ? rand(-.28, .28) : 0)) * w / cols,
      (r + (r && r < rows ? rand(-.28, .28) : 0)) * h / rows
    ]));
    const pieces = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = grid[r][c], b = grid[r][c + 1], d = grid[r + 1][c], e = grid[r + 1][c + 1];
      pieces.push(...(Math.random() < .5 ? [[a, b, d], [b, e, d]] : [[a, b, e], [a, e, d]]));
    }
    for (const p of pieces) {
      const mx = (p[0][0] + p[1][0] + p[2][0]) / 3, my = (p[0][1] + p[1][1] + p[2][1]) / 3;
      const piece = model.cloneNode(true), ang = Math.atan2(my - cy, mx - cx), far = force * rand(.55, 1.2);
      piece.style.clipPath = `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
      piece.style.transformOrigin = `${mx.toFixed(1)}px ${my.toFixed(1)}px`;
      layer.append(piece);
      piece.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${Math.cos(ang) * far * .7}px, ${Math.sin(ang) * far * .7}px) rotate(${rand(-70, 70)}deg) scale(.9)`, opacity: 1, offset: .45, easing: 'ease-in' },
        { transform: `translate(${Math.cos(ang) * far}px, ${Math.sin(ang) * far + force * .9}px) rotate(${rand(-200, 200)}deg) scale(.45)`, opacity: 0 }
      ], { duration: ms * rand(.8, 1), easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'forwards' });
    }
    document.body.append(layer);
    if (hide) { el.style.visibility = 'hidden'; setTimeout(() => { el.style.visibility = ''; }, 320); }
    setTimeout(() => layer.remove(), ms + 50);
    burst(box.left + cx, box.top + cy, { n: hide ? 60 : 24, speed: hide ? 6 : 3.5 });
  }

  document.addEventListener('visibilitychange', () => (document.hidden ? halt() : start()));
  window.addEventListener('resize', resize);
  resize();

  return { setEnabled, setDensity, setTone, burst, shatter, show, stopShow, start };
})();
