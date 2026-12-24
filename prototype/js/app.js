/* ==========================================================================
   PartyPrint – Prototyp-Logik (Routing, Zustand, Rendering). Keine echte Spiellogik.
   Routen per Hash: #menu #classic #classic-setup #classic-play #classic-mole #classic-scores
                    #vag-setup #vag-dash #vag-eval #bingo #bingo-check #boerse #ceremony #templates
   Query: ?motion=0 schaltet Animationen ab (z. B. für Screenshots).
   ========================================================================== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = window.PP_DATA, FX = window.PPFX, E = window.PP_ENGINE;
  const TONES = ['gold', 'ice', 'violet', 'pink', 'mint', 'amber'];
  const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${D.icons[n] || ''}"/></svg>`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initial = n => esc((n || '?').trim().charAt(0).toUpperCase() || '?');
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pad = n => String(n).padStart(2, '0');
  const fillIcons = (root = document) => $$('[data-icon]', root).forEach(el => { if (!el.firstChild) el.innerHTML = icon(el.dataset.icon); });

  /* ---------- Einstellungen ---------- */
  const store = {
    load() { try { return JSON.parse(localStorage.getItem('pp.settings')) || {}; } catch { return {}; } },
    save(v) { try { localStorage.setItem('pp.settings', JSON.stringify(v)); } catch { /* file:// ohne Storage */ } }
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const defaultState = () => ({
    settings: { vaganten: false, extras: false, motion: !reduced, fireworks: true, liveAuto: true, marketAuto: false, previewOnly: false, bingoVerify: false, auctionMode: 'loud', sound: true, volume: 'mid', countdown: true, oracleFrom: '', eventTitle: 'Silvester 2026',
      sndClick: true, sndGame: true, sndAlarm: true, sndCountdown: true, sndMidnight: true, music: false, musicVolume: 'low',
      alerts: true, shake: true, flash: true, homeCount: true, homeLive: true,
      raffle: false, raffleAuto: true, bingo: true, custom: true, classicMarket: true, classicJoin: true, cooldown: true, autoNews: true, autoTrade: true,
      vagWrong: true, riskLoss: true, duelLoss: true, auctionBlank: true, autoLoss: false },
    classic: {
      gameId: 'erklaer', mode: 'single',
      players: D.classicPlayers.map((n, i) => ({ id: 'p' + i, name: n, tone: TONES[i % 6] })),
      teams: D.classicTeams.map((t, i) => ({ id: 't' + i, name: t.name, tone: t.tone, members: [...t.members] })),
      rounds: 3, turnTime: 60, round: 1, turnIdx: 0, scores: {}, turnPoints: 0, deck: [], card: null, cardNo: 0,
      timer: { left: 60, running: false, raf: 0, last: 0 }, finished: false, seen: []
    },
    vag: { count: 0, names: [], roster: [], perPlayer: 10, levels: [1,2,3,4,5], expose: true, risk: false, caught: {}, wrong: {}, end: '2027-01-01T00:00', missions: null, results: {}, startedAt: Date.now(), demoEnded: false, interval: 0, tick: 0 },
    champ: {roster:[],mode:null,history:[],gameSerial:0,finished:false},
    bingo: { players: [], open: null },
    market: { stocks: [], events: [], nextNews: 0 },
    customGame: null,
    guests: [], guestsAsked: false,
    ceremony: { source: 'classic', ranking: null }
  });
  const S = defaultState();
  Object.assign(S.settings, store.load());
  /* Dazuschaltbar: Vaganten und Börsen-Extras. Ausgeschaltet zählen sie nirgends mit, der Spielstand bleibt aber erhalten. */
  const vagPacks = () => S.settings.vaganten ? S.vag.missions || [] : [];
  const autoOn = () => S.settings.extras && S.settings.marketAuto;
  const modeOff = v => (v.startsWith('vag-') && !S.settings.vaganten) || (v.startsWith('bingo') && !S.settings.bingo) || (v === 'custom-game' && !S.settings.custom);
  function applyModes() {
    const root = document.documentElement.classList;
    root.toggle('no-vag', !S.settings.vaganten); root.toggle('no-extras', !S.settings.extras);
    root.toggle('no-bingo', !S.settings.bingo); root.toggle('no-custom', !S.settings.custom);
    root.toggle('no-home-count', !S.settings.homeCount); root.toggle('no-home-live', !S.settings.homeLive);
    E.NOISE.on = !!autoOn();
    for (const k of Object.keys(E.RULES)) E.RULES[k] = S.settings[k] !== false;
    E.MARKET.cooldown = S.settings.cooldown ? 5 * 60000 : 0;
  }
  const SESSION_KEY='pp.session.v3';
  /* Fernseher-Fenster: zeigt nur die Börse, liest den Spielstand mit und speichert selbst nie etwas. */
  const TV = new URLSearchParams(location.search).has('tv');
  /* Gespeichert wird nur, wenn sich wirklich etwas geändert hat. Das spart auch dem Fernseher-Fenster Arbeit. */
  let savedRaw='';
  function persist(){if(TV)return;try{
    const {classic,vag,champ,bingo,market,customGame,ceremony,guests,guestsAsked}=S;
    const raw=JSON.stringify({classic:{...classic,timer:{...classic.timer,running:false,raf:0}},vag:{...vag,interval:0,tick:0},champ,bingo,market,customGame,ceremony,guests,guestsAsked});
    if(raw!==savedRaw){localStorage.setItem(SESSION_KEY,raw);savedRaw=raw;}
  }catch(e){console.warn('Session konnte nicht gespeichert werden',e);}}
  function loadSession(){try {const saved=JSON.parse(localStorage.getItem(SESSION_KEY));if(saved?.classic?.players?.length&&saved?.vag){Object.assign(S.classic,saved.classic);Object.assign(S.vag,saved.vag);if(saved.vag.missions&&!('expose' in saved.vag))S.vag.expose=false;if(S.classic.mole)S.classic.mole.shown=false;S.ceremony=saved.ceremony||S.ceremony; if(saved.champ)Object.assign(S.champ,saved.champ);if(saved.bingo)Object.assign(S.bingo,saved.bingo);if(saved.market)Object.assign(S.market,saved.market);S.customGame=saved.customGame||null;S.guests=saved.guests||[];S.guestsAsked=!!saved.guestsAsked;S.classic.timer.running=false;}}catch{}}
  loadSession();
  /* Version 1.9.0 kannte nur Vaganten-Aktien und führte sie unter der Agenten-Nummer. */
  if (S.vag.missions?.length && !S.market.stocks.length) {
    const ids = new Map(S.vag.missions.map(p => [p.id, E.stockId(p.name)]));
    S.market.stocks = S.vag.missions.map(p => ({ id: ids.get(p.id), name: p.name, joined: p.joined || S.vag.startedAt, modes: ['vag'] }));
    for (const e of S.market.events) e.agent = ids.get(e.agent) ?? e.agent;
  }
  /* Ein Spiel aus einer älteren Version bekommt die aktuellen Karten. */
  if (S.classic.started && !S.classic.finished && S.classic.deck.some(c => !D.cards[c.gameId]?.some(x => x.term === c.term))) {
    S.classic.deck = E.freshFirst(E.cardDeck(D, S.classic.gameId), S.classic.seen);
  }
  for (const pack of S.vag.missions || []) {
    if (pack.printState === 'pending') pack.printState = 'unknown';
  }
  window.addEventListener('pagehide',persist);
  if (new URLSearchParams(location.search).get('motion') === '0') S.settings.motion = false;

  /* ---------- Router ---------- */
  const VIEWS = {
    menu: { crumb: '' },
    classic: { crumb: 'Classic · Spielauswahl', back: 'menu', world: 'classic' },
    'classic-setup': { crumb: 'Classic · Spieler & Regeln', back: 'classic', world: 'classic' },
    'classic-play': { crumb: 'Classic · Spiel läuft', back: 'classic', world: 'classic' },
    'classic-mole': { crumb: 'Classic · Runde am Tisch', back: 'classic', world: 'classic' },
    'classic-scores': { crumb: 'Classic · Punktestand', back: 'classic-play', world: 'classic' },
    'classic-champ': { crumb: 'Classic · Meisterschaft', back: 'classic', world: 'classic' },
    'vag-setup': { crumb: 'Vaganten · Vorbereitung', back: 'menu', world: 'vag' },
    'vag-dash': { crumb: 'Vaganten · Öffentliches Dashboard', back: 'vag-setup', world: 'vag' },
    'vag-eval': { crumb: 'Vaganten · Auswertung', back: 'vag-dash', world: 'vag' },
    bingo: { crumb: 'Party-Bingo · Karten', back: 'menu', world: 'bingo' },
    'bingo-check': { crumb: 'Party-Bingo · Karte prüfen', back: 'bingo', world: 'bingo' },
    boerse: { crumb: 'Silvester-Börse · Kurse', back: 'menu', world: 'boerse' },
    'custom-game': { crumb: 'Eigenes Spiel', back: 'menu', world: 'boerse' },
    ceremony: { crumb: 'Siegerehrung', back: 'menu', world: 'classic' },
    templates: { crumb: 'Druckvorlagen', back: 'menu' }
  };
  let current = null, marketReturnView = null;
  const go = v => { if (location.hash.slice(1) === v) show(v); else location.hash = v; };
  window.addEventListener('hashchange', () => show(location.hash.slice(1) || 'menu'));

  function show(v) {
    if (!VIEWS[v]) v = 'menu';
    if (TV) v = 'boerse';
    if(v==='classic-setup'&&S.classic.started&&!S.classic.finished)v='classic-play';
    if(v==='classic-play'&&isTable())v='classic-mole';
    else if(v==='classic-mole'&&!isTable())v='classic-play';
    if (modeOff(v)) v = 'menu';
    if ((v==='vag-dash'||v==='vag-eval')&&(!S.vag.missions||S.vag.missions.length<2)) v='vag-setup';
    if(v==='vag-eval'&&Date.now()<new Date(S.vag.end).getTime())v='vag-dash';
    if((v==='classic-play'||v==='classic-mole'||v==='classic-scores')&&!S.classic.started)v='classic-setup';
    if((v==='classic-play'||v==='classic-mole')&&S.classic.finished)v='classic-scores';
    if(v==='bingo-check'&&!bingoOpen())v='bingo';
    if(v==='ceremony'&&!S.ceremony.ranking?.length)v='menu';
    if (current === 'boerse' && v !== 'boerse') marketReturnView = null;
    if (current) LEAVE[current]?.();
    const prev = $('.view.active'), next = $(`.view[data-view="${v}"]`);
    RENDER[v]?.();
    if (prev && prev !== next) {
      prev.classList.remove('active'); prev.classList.add('leaving');
      setTimeout(() => prev.classList.remove('leaving'), S.settings.motion ? 300 : 0);
    }
    next.classList.remove('active'); void next.offsetWidth; next.classList.add('active');
    current = v;
    renderMarketShortcut();
    document.body.dataset.view = v;
    document.body.dataset.world = VIEWS[v].world || 'none';
    $('#crumb').textContent = VIEWS[v].crumb;
    FX.setTone(VIEWS[v].world === 'vag' ? 'vag' : VIEWS[v].world === 'classic' ? 'classic' : 'mixed');
    ENTER[v]?.();
  }

  function renderMarketShortcut() {
    const button = $('#marketShortcut');
    const onMarket = current === 'boerse', live = S.market.live;
    button.hidden = TV || (onMarket && !marketReturnView);
    const active = !onMarket && Date.now() < marketEnd() && live;
    button.classList.toggle('has-live', !!active);
    const label = onMarket ? 'Zurück zum Spiel' : active ? ({ duel: 'Duell', raffle: 'Tombola' }[live.kind] || 'Auktion') + ' · Zur Börse' : 'Zur Börse';
    if (button.textContent !== label) button.textContent = label;
  }

  /* ---------- Hilfen ---------- */
  let toastT = 0;
  function toast(msg, ic = 'printer') {
    const t = $('#toast'); t.innerHTML = icon(ic) + esc(msg); t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function flash(kind) { if (!S.settings.flash) return; const f = document.createElement('div'); f.className = 'flash ' + kind; document.body.appendChild(f); setTimeout(() => f.remove(), 650); }
  function bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  const getPath = p => p.split('.').reduce((o, k) => o[k], S.classic.hasOwnProperty(p) ? S.classic : S);
  function setPath(p, v) { if (S.classic.hasOwnProperty(p)) { S.classic[p] = v; return; } const ks = p.split('.'); const last = ks.pop(); ks.reduce((o, k) => o[k], S)[last] = v; }
  function renderSteppers(root) {
    $$('.stepper', root).forEach(st => {
      const p = st.dataset.step, unit = st.dataset.unit || '';
      st.innerHTML = `<button data-action="step" data-d="-1" aria-label="Weniger">${icon('minus')}</button><output>${getPath(p)}${unit ? `<small>${unit}</small>` : ''}</output><button data-action="step" data-d="1" aria-label="Mehr">${icon('plus')}</button>`;
    });
  }

  /* ---------- Classic ---------- */
  const game = () => D.games.find(g => g.id === S.classic.gameId) || D.games[0];
  const isMole = () => S.classic.gameId === 'maulwurf';
  /* „Wer bin ich?“ als eigenes Spiel: Alle am Tisch raten gleichzeitig. Im Zufallschaos bleibt es ein einzelner Zug mit Countdown. */
  const isWho = () => S.classic.gameId === 'werbin';
  const isTable = () => isMole() || isWho();
  /* Im Zufallschaos steht das nächste Spiel schon vor dem Drucken fest, damit klar ist, wer für wen druckt. */
  const activeGame=()=>D.games.find(g=>g.id===(S.classic.card?.gameId||(S.classic.gameId==='random'?S.classic.upcoming:null)))||game();
  const classicRules = {
    erklaer: 'Erkläre den Begriff ohne Tabuwörter oder Wortteile. Ein richtiger Treffer der Mitspieler zählt.',
    panto: 'Stelle den Begriff allein mit Bewegungen dar. Ein richtiger Treffer ohne Worte oder Geräusche zählt.',
    kritzel: 'Zeichne den Begriff ohne Buchstaben, Zahlen oder gesprochene Hinweise. Die Mitspieler raten.',
    quiz: 'Die nächste Person im Uhrzeigersinn liest die Frage vor und sieht die Lösung auf der Karte. Nur die aktive Person antwortet, ohne auf die Karte zu schauen.',
    summ: 'Summe die Melodie. Ein richtig erkannter Titel zählt. Worte und gesprochene Hinweise sind aus.',
    werbin: 'Die nächste Person im Uhrzeigersinn druckt die Karte und klebt sie der aktiven Person verdeckt an die Stirn. Die stellt Ja/Nein-Fragen. Die richtige Lösung zählt.',
    challenge: 'Versuche die gedruckte Aufgabe. Die anderen entscheiden, ob sie erfüllt ist. Jede Aufgabe ist freiwillig.',
    reim: 'Die aktive Person nennt drei verschiedene Wörter, die sich auf das Startwort reimen.',
    oneword: 'Gib ein einziges Hinweiswort ohne Bestandteile des Zielbegriffs. Ein richtiger Treffer der Mitspieler zählt.',
    sound: 'Stelle den Begriff nur mit Geräuschen dar. Worte und Gesten sind aus. Ein richtiger Treffer zählt.',
    drei: 'Nenne drei unterschiedliche, passende Beispiele zur Kategorie.',
    rueckwaerts: 'Die nächste Person im Uhrzeigersinn druckt die Karte und liest das Wort vor. Die aktive Person buchstabiert es rückwärts, ohne auf die Karte zu schauen. Beispiel: LAMPE → E – P – M – A – L.',
    merkduell: 'Die nächste Person im Uhrzeigersinn liest die fünf Wörter einmal vor und hält die Karte verdeckt. Dann startet der Countdown. Die aktive Person bekommt einen Punkt für mindestens drei richtige Wörter in beliebiger Reihenfolge.',
    maulwurf: 'Alle sehen nacheinander verdeckt ein Wort am Bildschirm. Eine Person bekommt ein leicht anderes Wort und weiß es selbst nicht. Jeder gibt reihum kurze Hinweise, dann zeigen alle gleichzeitig auf den Verdächtigen. Es wird nichts gedruckt.',
    random: 'Die Karten wechseln zwischen den Minispielen. Die Regel des gezogenen Kartentyps gilt für den Zug.'
  };
  const classicTimes = { erklaer:75, panto:75, kritzel:120, quiz:45, summ:60, werbin:150, challenge:90, reim:60, oneword:45, sound:60, drei:45, rueckwaerts:45, merkduell:60, random:75 };
  const classicOptions = id => S.settings.classicOptions?.[id] || {};
  const defaultClassicTime = id => classicTimes[id] ?? game().time;
  let focusClassicOptions = false;
  const participants = () => (S.classic.mode === 'single' ? S.classic.players : S.classic.teams);
  /* SECRET: Die Lösung steht auf der Karte, also druckt jemand anderes. GUESS: Die anderen raten. TASK: Die Aufgabe hören alle. */
  const SECRET = ['quiz', 'merkduell', 'rueckwaerts', 'werbin'], GUESS = ['erklaer', 'panto', 'kritzel', 'summ', 'oneword', 'sound'], TASK = ['quiz', 'merkduell', 'rueckwaerts', 'challenge', 'reim', 'drei'];
  function classicTurn(g = activeGame()) {
    const roster = participants(), index = S.classic.turnIdx % roster.length;
    /* Wer am Zug ist, darf diese Karten nicht sehen: Immer die nächste Person druckt und hält sie. */
    return { solver: roster[index], reader: SECRET.includes(g.id) ? roster[(index + 1) % roster.length] : null };
  }
  function participantVoice(participant) {
    const members = participant.members;
    return S.classic.mode === 'teams' && members?.length
      ? members[(S.classic.round - 1) % members.length]
      : participant.name;
  }
  const score = id => S.classic.scores[id] || 0;
  const rankingClassic = () => E.ranked(participants().map(p => ({ id: p.id, name: p.name, tone: p.tone, points: score(p.id) })));

  function renderGameGrid() {
    const c = S.classic, live = c.started && !c.finished, known = live || c.seen.length > 0;
    $('#quickRow').innerHTML = `<button class="btn btn-gold" data-action="surprise">${icon('sparkle')}Überrasch uns</button>` +
      (known ? `<button class="btn btn-ghost" data-action="pick-game" data-id="${c.gameId}">${icon(live ? 'play' : 'reset')}${live ? 'Weiterspielen' : 'Nochmal'}: ${esc(game().name)}</button>` : '');
    $('#gameGrid').innerHTML = D.games.map((g, i) => {
      const options = classicOptions(g.id);
      return `<div class="game-choice">
      <button class="tile tone-${g.tone}${known && g.id === c.gameId ? ' is-selected' : ''}" style="--i:${i}" data-action="pick-game" data-id="${g.id}">
        <span class="tile-icon">${icon(g.icon)}</span>
        <span class="tile-kind">${esc(g.kind)}</span>
        <h3>${esc(g.name)}</h3><p>${esc(g.desc)}</p>
        <span class="tile-meta"><span>${icon('users')}${esc(g.players)}</span><span>${icon('clock')}${g.untimed || options.untimed ? 'Ohne Limit' : (options.time ?? defaultClassicTime(g.id)) + ' s'}</span></span>
        ${known && g.id === c.gameId ? '<span class="tile-sel">Zuletzt</span>' : ''}
      </button>
      <button class="icon-btn game-options" data-action="open-guide" data-game="${g.id}" aria-label="Anleitung und Einstellungen für ${esc(g.name)}" title="Anleitung und Einstellungen">${icon('info')}</button>
      </div>`;
    }).join('');
  }
  /* Zufälliges Spiel, das zur Gruppengröße passt und nicht gerade dran war. */
  function surprise() {
    const n = S.champ.roster.length || S.classic.players.length, teams = S.champ.roster.length > 0 && S.champ.mode === 'teams';
    const fits = D.games.filter(g => g.id !== 'random' && g.id !== S.classic.gameId && (S.classic.mode === 'teams' ? !(teams && g.id === 'maulwurf') : (parseInt(String(g.players).replace(/\D+/, ''), 10) || 2) <= n));
    pickClassic(fits[Math.floor(Math.random() * fits.length)].id);
  }
  function pickClassic(id, configure = false) {
    const c = S.classic;
    if (S.champ.finished) { go('classic-champ'); return; }
    if (c.started && !c.finished) {
      if (id === c.gameId) { go('classic-play'); return; }
      if (!confirm('Laufendes Classic-Spiel beenden und Spiel wechseln?')) return;
      c.started = false;
    }
    if (id === 'maulwurf') {
      if (S.champ.roster.length && S.champ.mode === 'teams') { toast('Der Maulwurf geht nur mit Einzelspielern. Eure Meisterschaft läuft in Teams.', 'users'); return; }
      c.mode = 'single';
    }
    const options = classicOptions(id), before = c.gameId;
    c.gameId = id;
    c.turnTime = options.time ?? defaultClassicTime(id);
    /* „Wer bin ich?“ dauert länger: ab Werk eine Runde. Danach gilt wieder die Rundenzahl von vorher. */
    if (id === 'werbin' && before !== 'werbin') c.roundsBefore = c.rounds;
    c.rounds = options.rounds ?? (id === 'werbin' ? 1 : before === 'werbin' ? c.roundsBefore ?? c.rounds : c.rounds);
    c.untimed = game().untimed || (options.untimed ?? false);
    c.houseRules = options.rules ?? '';
    focusClassicOptions = configure;
    /* Zufallschaos: ein Klick, und das erste Zufallsspiel ist offen. Ohne eingetragene Namen erst zur Einrichtung. */
    if (id === 'random' && !configure && (S.guests.length || S.champ.roster.length)) { renderSetup(); startClassic(); if (c.started) return; }
    go('classic-setup');
  }
  function saveClassicOptions() {
    const c = S.classic;
    S.settings.classicOptions ||= {};
    S.settings.classicOptions[c.gameId] = {time:c.turnTime, rounds:c.rounds, untimed:c.untimed, rules:c.houseRules};
    store.save(S.settings);
  }

  function lockRoster(){
    if(!S.champ.roster.length)return;
    const c=S.classic;c.mode=S.champ.mode;
    const roster=S.champ.roster.map(p=>({...p,members:p.members?[...p.members]:undefined}));
    if(c.mode==='single')c.players=roster;else c.teams=roster;
  }
  function ensureChamp(){
    if(!S.champ.roster.length){
      S.champ.roster=participants().map(p=>({...p,members:p.members?[...p.members]:undefined}));S.champ.mode=S.classic.mode;
    }
  }
  function renderChamp(){
    const rk=E.championshipRanking(S.champ.roster,S.champ.history);
    $('#champInfo').textContent=S.champ.history.length+' gewertete Runden · '+(S.champ.finished?'Meisterschaft abgeschlossen':'3 Punkte für jeden Rundensieger; bei Gleichstand gemeinsam. Keine Punkte bei null richtigen Antworten.');
    $('#champRanking').replaceChildren(...rk.map(v=>{
      const li=document.createElement('li');li.className='rank-row tone-'+v.tone;const pos=document.createElement('span');pos.className='rank-pos';pos.textContent=v.rank;
      const av=document.createElement('span');av.className='avatar tone-'+v.tone;av.textContent=v.name.slice(0,1).toUpperCase();
      const name=document.createElement('span');name.className='rank-name';name.textContent=v.name;
      const bar=document.createElement('span');bar.className='rank-bar';const fill=document.createElement('i');fill.style.setProperty('--w',Math.max(3,100*v.points/Math.max(1,...rk.map(x=>x.points)))+'%');bar.append(fill);
      const pts=document.createElement('span');pts.className='rank-pts';pts.textContent=v.points;
      li.append(pos,av,name,bar,pts);return li;
    }));
    $('#champHistory').replaceChildren(...S.champ.history.slice().reverse().map(v=>{
      const row=document.createElement('p');const names=v.winners.map(id=>S.champ.roster.find(p=>p.id===id)?.name||id).join(', ');
      row.textContent=(v.label||v.gameId)+' · Runde '+v.round+' · '+(names?names+' (je +'+v.award+')':'Keine Punkte');return row;
    }));
    $('[data-action="finish-champ"]').textContent=S.champ.finished?'Siegerehrung öffnen':'Meister küren';
    $('[data-action="finish-champ"]').disabled=!S.champ.history.length||(!S.champ.finished&&S.classic.started&&!S.classic.finished);
  }
  function finishChamp(){
    if(!S.champ.history.length||S.classic.started&&!S.classic.finished)return;
    if(S.champ.finished){S.ceremony={source:'classic-champ',ranking:E.championshipRanking(S.champ.roster,S.champ.history)};persist();go('ceremony');return;}
    if(!confirm('Classic-Meisterschaft jetzt abschließen? Die Agentenwertung bleibt getrennt.'))return;
    S.champ.finished=true;S.ceremony={source:'classic-champ',ranking:E.championshipRanking(S.champ.roster,S.champ.history)};persist();go('ceremony');
  }
  function resetChamp(){
    if(!confirm('Classic-Meisterschaft samt bisherigen Punkten und laufendem Classic-Spiel zurücksetzen? Agenten bleiben unverändert.'))return;
    S.champ={roster:[],mode:null,history:[],gameSerial:0,finished:false};S.classic.started=false;S.classic.finished=false;
    if(S.ceremony.source!=='vag')S.ceremony={source:'classic',ranking:null};persist();go('classic');
  }
  function seatControls(person, index, length) {
    const name = esc(person.name);
    return `<span class="seat-buttons"><button class="icon-btn" data-action="move-seat" data-i="${index}" data-dir="-1" aria-label="${name} früher setzen" ${index === 0 ? 'disabled' : ''}>↑</button><button class="icon-btn" data-action="move-seat" data-i="${index}" data-dir="1" aria-label="${name} später setzen" ${index === length-1 ? 'disabled' : ''}>↓</button></span>`;
  }
  function moveClassicSeat(button) {
    if (S.champ.roster.length) return;
    const roster = participants(), from = Number(button.dataset.i), dir = Number(button.dataset.dir), to = from + dir;
    if (!roster[from] || !roster[to]) return;
    [roster[from],roster[to]] = [roster[to],roster[from]];
    renderSetup();
    const selector = `[data-action="move-seat"][data-i="${to}"]`;
    ($(`${selector}[data-dir="${dir}"]:enabled`) || $(`${selector}:enabled`))?.focus();
  }
  /* ---------- Namensvorschläge: wer schon in einem Spiel steht, ist überall mit einem Klick dabei ---------- */
  const nameKey = n => String(n || '').trim().toLocaleLowerCase('de');
  const isPlaceholder = n => !n.trim() || n === 'Neu' || /^Spieler \d+$/.test(n) || D.classicPlayers.includes(n) || D.classicTeams.some(t => t.members.includes(n));
  function knownNames() {
    const c = S.classic, all = [...S.guests, ...S.market.stocks.map(s => s.name), ...vagPacks().map(p => p.name), ...S.bingo.players.map(p => p.name)];
    if (c.started) all.push(...(c.mode === 'teams' ? c.teams.flatMap(t => t.members) : c.players.map(p => p.name)));
    const seen = new Set();
    return all.map(n => String(n).trim()).filter(n => n && !seen.has(nameKey(n)) && seen.add(nameKey(n)));
  }
  /* ---------- Wer spielt mit? Einmal eintragen, dann stehen die Namen in allen Spielen ---------- */
  const GUEST_MAX = 20, VAG_MAX = 12;
  let guestDraft = [];
  const sameGuest = (a, b) => E.stockId(a) === E.stockId(b);
  /* Fragt nur bei einem leeren Abend: erster Start oder zurückgesetzt. */
  function askGuests() {
    if (TV || S.guestsAsked || S.guests.length || S.market.stocks.length || S.bingo.players.length || S.vag.missions || S.vag.roster.length || S.classic.started || S.champ.roster.length || S.customGame) return;
    openGuests();
  }
  function openGuests() {
    guestDraft = [...S.guests]; $('#guestName').value = ''; renderGuests();
    $('#guests').classList.add('open'); $('#guests').setAttribute('aria-hidden', 'false');
    setTimeout(() => { if ($('#guests').classList.contains('open')) $('#guestName').focus(); }, 60);
  }
  function closeGuests() {
    if (!$('#guests').classList.contains('open')) return;
    $('#guests').classList.remove('open'); $('#guests').setAttribute('aria-hidden', 'true');
    S.guestsAsked = true; persist();
  }
  function renderGuests() {
    $('#guestList').innerHTML = guestDraft.map((name, i) => `<li><span class="seat-number">${i + 1}.</span><span class="avatar tone-${TONES[i % 6]}">${initial(name)}</span><b>${esc(name)}</b><button class="icon-btn" data-action="guest-del" data-i="${i}" aria-label="${esc(name)} entfernen">${icon('x')}</button></li>`).join('') || '<li class="empty">Noch niemand. Tippe den ersten Namen ein und drücke Enter.</li>';
    renderGuestSave();
  }
  const splitNames = text => text.split(/[,;\n]+/).map(n => n.trim().slice(0, 24)).filter(Boolean);
  /* Ein getippter Name zählt schon mit, auch ohne Enter. */
  function renderGuestSave() {
    const all = [...guestDraft];
    for (const name of splitNames($('#guestName').value)) if (all.length < GUEST_MAX && !all.some(n => sameGuest(n, name))) all.push(name);
    const n = all.length;
    $('#guestSave').disabled = n < 2;
    $('#guestSaveText').textContent = n < 2 ? 'Mindestens 2 Namen' : `Mit ${n} Spielern los`;
    $('#guestLater').textContent = S.guests.length ? 'Abbrechen' : 'Später';
  }
  /* Mehrere Namen auf einmal gehen auch, mit Komma getrennt. */
  function addGuest() {
    const field = $('#guestName'), names = splitNames(field.value);
    field.value = '';
    for (const name of names) {
      if (guestDraft.some(n => sameGuest(n, name))) { toast(`${name} steht schon in der Liste`, 'x'); continue; }
      if (guestDraft.length >= GUEST_MAX) { toast(`Höchstens ${GUEST_MAX} Spieler`, 'x'); break; }
      guestDraft.push(name);
    }
    renderGuests(); field.focus(); $('#guestList').lastElementChild?.scrollIntoView({ block: 'nearest' });
    return names.length;
  }
  function saveGuests() {
    if ($('#guestName').value.trim()) addGuest();
    if (guestDraft.length < 2) { $('#guestName').focus(); return; }
    const c = S.classic, names = [...guestDraft], gone = S.guests.filter(n => !names.some(x => sameGuest(x, n)));
    S.guests = names;
    /* Laufende Spiele behalten ihre Liste. */
    const busy = [];
    if (S.champ.roster.length || (c.started && !c.finished)) busy.push('Classic');
    else {
      c.players = names.map((name, i) => ({ id: 'p' + i, name, tone: TONES[i % 6] }));
      const teams = c.teams.slice(0, Math.max(2, Math.min(c.teams.length, Math.floor(names.length / 2))));
      c.teams = teams.map((t, k) => ({ ...t, members: names.filter((_, i) => i % teams.length === k) }));
    }
    if (S.vag.missions) busy.push('Vaganten');
    else { S.vag.roster = names.length <= VAG_MAX ? [...names] : []; }
    /* Wer gestrichen wurde und noch nichts gebucht hat, verschwindet auch von der Börse. */
    const drop = s => gone.some(n => E.stockId(n) === s.id) && (s.modes || []).every(m => m === 'guest') && !S.market.events.some(e => e.agent === s.id);
    S.market.stocks = S.market.stocks.filter(s => !drop(s));
    joinMarket(names, 'guest');
    closeGuests(); persist(); show(current);
    toast(busy.length ? `Gespeichert. ${busy.join(' und ')} läuft schon und behält die alte Liste.` : `${names.length} Spieler sind in allen Spielen eingetragen`, 'check');
  }
  /* Knöpfe mit Namen, die in diesem Spiel noch fehlen. */
  function namePicks(box, taken, target) {
    const used = new Set(taken.map(nameKey)), names = knownNames().filter(n => !used.has(nameKey(n)));
    box.hidden = !names.length;
    box.innerHTML = names.length ? `<span>Schon dabei – antippen:</span>${names.map(n => `<button class="name-pick" data-action="pick-name" data-for="${target}" data-name="${esc(n)}">${esc(n)}</button>`).join('')}` : '';
  }
  function pickName(el) {
    const name = el.dataset.name, c = S.classic, known = new Set(knownNames().map(nameKey));
    /* Ein Platz ist frei, wenn dort noch ein Beispielname steht, der zu keinem Gast gehört. */
    const free = n => isPlaceholder(n) && !known.has(nameKey(n));
    if (el.dataset.for === 'custom') { const f = $$('#customNames input').find(x => !x.value.trim()) || $('#customWinner'); f.value = name; f.focus(); renderCustomGame(); return; }
    if (el.dataset.for !== 'classic') { const input = $('#' + el.dataset.for); input.value = name; input.focus(); return; }
    if (c.mode === 'single') {
      const slot = c.players.find(p => free(p.name));
      if (slot) slot.name = name; else c.players.push({ id: 'p' + Date.now(), name, tone: TONES[c.players.length % 6] });
    } else {
      const team = [...c.teams].sort((a, b) => a.members.filter(m => !free(m)).length - b.members.filter(m => !free(m)).length)[0];
      const slot = team.members.findIndex(free);
      if (slot >= 0) team.members[slot] = name; else team.members.push(name);
    }
    renderSetup();
  }
  function renderSetup() { lockRoster();
    const c = S.classic;
    $('#setupGameName').textContent = 'Classic · ' + game().name;
    $$('[data-action="mode"]').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === c.mode));
    let html;
    const seatHelp = S.champ.roster.length
      ? 'Die Sitzreihenfolge ist für diese Meisterschaft gespeichert.'
      : 'Ordnet die Plätze mit den Pfeilen im Uhrzeigersinn. Mit Platz 1 beginnt die Runde.';
    if (c.mode === 'single') {
      html = `<label class="label-sm" style="margin-top:0">Sitzreihenfolge · ${c.players.length} Spieler</label><p class="muted small seat-help">${seatHelp}</p><div class="player-list">` +
        c.players.map((p, i) => `<div class="player-row" style="--i:${i}"><span class="seat-number" aria-hidden="true">${i+1}.</span><span class="avatar tone-${p.tone}">${initial(p.name)}</span>
          <input class="input" value="${esc(p.name)}" data-edit="player" data-i="${i}" aria-label="Name auf Platz ${i + 1}">
          ${seatControls(p,i,c.players.length)}
          <button class="icon-btn" data-action="del-player" data-i="${i}" aria-label="Entfernen">${icon('x')}</button></div>`).join('') +
        `</div><button class="btn btn-ghost add-row" data-action="add-player">${icon('plus')}Spieler hinzufügen</button>`;
    } else {
      html = `<label class="label-sm" style="margin-top:0">Reihenfolge · ${c.teams.length} Teams</label><p class="muted small seat-help">${seatHelp}</p><div class="team-cols">` +
        c.teams.map((t, ti) => `<div class="team-col tone-${t.tone}">
          <div class="seat-heading"><span class="seat-number">Platz ${ti+1}</span>${seatControls(t,ti,c.teams.length)}</div>
          <input class="input input-team" value="${esc(t.name)}" data-edit="team" data-t="${ti}" aria-label="Teamname">
          ${t.members.map((m, mi) => `<div class="member"><span class="avatar tone-${t.tone}" style="width:36px;height:36px;font-size:15px">${initial(m)}</span>
            <input class="input" value="${esc(m)}" data-edit="member" data-t="${ti}" data-m="${mi}" aria-label="Mitglied">
            <button class="icon-btn" data-action="del-member" data-t="${ti}" data-m="${mi}" aria-label="Entfernen">${icon('x')}</button></div>`).join('')}
          <button class="link-btn" data-action="add-member" data-t="${ti}">${icon('plus')}Mitglied</button></div>`).join('') +
        `</div><button class="btn btn-ghost add-row" data-action="add-team" ${c.teams.length >= 4 ? 'disabled' : ''}>${icon('plus')}Team hinzufügen</button>`;
    }
    $('#setupMain').innerHTML = `<div class="name-picks" id="classicPicks"></div>` + html;
    if (S.champ.roster.length) $('#classicPicks').hidden = true;
    else namePicks($('#classicPicks'), c.mode === 'teams' ? c.teams.flatMap(t => t.members) : c.players.map(p => p.name), 'classic');
    if(S.champ.roster.length){$$('#setupMain input,#setupMain button,[data-action="mode"]').forEach(el=>el.disabled=true);}
    else $$('[data-action="mode"]').forEach(el=>el.disabled=isMole());
    $('#classicSeconds').closest('.field').hidden = $('.classic-untimed').hidden = isTable();
    renderSteppers($('.setup-side'));
    $('#classicDefaultRules').textContent = isWho() ? 'Jeder bekommt eine Karte an die Stirn. Reihum druckt immer die nächste Person für die vorige. Dann raten alle gemeinsam mit Ja/Nein-Fragen. Erster 3 Punkte, Zweiter 2, alle weiteren 1.' : classicRules[c.gameId];
    $('#classicSeconds').value = c.turnTime;
    $('#classicSeconds').disabled = !!c.untimed;
    $('#classicUntimed').checked = c.untimed ?? false;
    $('#classicHouseRules').value = c.houseRules ?? '';
    renderSummary();
  }
  function renderSummary() {
    const c = S.classic, n = participants().length;
    $('#classicNamesTitle').textContent = `${n} ${c.mode === 'single' ? 'Spieler' : 'Teams'}`;
    $('#classicNamesSum').innerHTML = participants().map(p => `<i>${esc(p.name)}${p.members ? `: ${esc(p.members.join(', '))}` : ''}</i>`).join('');
    const duration = c.untimed ? 'Ohne Zeitlimit' : 'Geschätzte Dauer: ~'+Math.ceil(n*c.rounds*c.turnTime/60*1.3)+' min';
    $('#setupSummary').innerHTML = `<span>Spiel: <b>${esc(game().name)}</b></span><span>${c.mode === 'single' ? 'Spieler' : 'Teams'}: <b>${n}</b> · Runden: <b>${c.rounds}</b></span><span>${duration}</span>`;
  }

  function startClassic() {
    const c = S.classic;
    if(S.champ.finished){toast('Meisterschaft abgeschlossen. Starte eine neue in der Gesamtwertung.','trophy');return;}
    if (!c.untimed && (!$('#classicSeconds').checkValidity() || !$('#classicSeconds').value)) $('#classicMore').open = true;
    if (!c.untimed && !$('#classicSeconds').checkValidity()) { $('#classicSeconds').reportValidity(); return; }
    if (!c.untimed && !$('#classicSeconds').value) { $('#classicSeconds').focus(); toast('Bitte 10–600 Sekunden eingeben.','clock'); return; }
    lockRoster();
    if(participants().some(p=>!p.name.trim())||new Set(participants().map(p=>p.name.trim().toLowerCase())).size!==participants().length){$('#classicNames').open=true;toast('Bitte eindeutige Namen eintragen','x');return;}
    if(isMole()&&participants().length<3){toast('Der Maulwurf braucht mindestens 3 Spieler.','users');return;}
    const deck=isMole()?[]:E.freshFirst(E.cardDeck(D,c.gameId),c.seen);
    if(!isMole()&&participants().length*c.rounds>deck.length){toast('Nicht genug einmalige Karten – bitte weniger Runden wählen.','x');return;}
    if(c.started&&!c.finished&&!confirm('Ein laufendes Classic-Spiel wird ersetzt. Fortfahren?'))return;
    ensureChamp();
    c.gameSerial='G'+(++S.champ.gameSerial);c.roundScores={};
    saveClassicOptions();
    Object.assign(c, { round: 1, turnIdx: 0, scores: {}, turnPoints: 0, card: null, cardNo: 0, lastRandomGame: null, finished: false, started:true, mole:null, who:null, pick:null, upcoming:null });
    c.deck = deck;
    joinMarket(marketNames(participants()), 'classic');
    resetTimer();
    go('classic-play');
  }

  /* Zufallschaos: Spiel für den nächsten Zug auslosen. Die passende Karte kommt oben auf den Stapel. */
  function prepareRandom() {
    const c = S.classic;
    if (c.gameId !== 'random' || !c.started || c.finished || c.card || c.upcoming || !c.deck.length) return;
    const available = [...new Set(c.deck.map(x => x.gameId))], choices = available.length > 1 ? available.filter(id => id !== c.lastRandomGame) : available;
    c.upcoming = choices[Math.floor(Math.random() * choices.length)];
    c.deck.push(...c.deck.splice(c.deck.findLastIndex(x => x.gameId === c.upcoming), 1));
    persist();
  }
  /* Ein Satz über dem großen Knopf: Wer druckt für wen, und was machen die anderen? */
  function renderCall() {
    const c = S.classic, g = activeGame(), { solver, reader } = classicTurn(g), me = `<span class="who-target">${esc(participantVoice(solver))}</span>`, by = reader && `<span class="who-printer">${esc(participantVoice(reader))}</span>`;
    const phase = $('#playBar').dataset.phase, others = c.mode === 'teams' ? 'Das eigene Team' : 'Alle anderen', guess = GUESS.includes(g.id), who = g.id === 'werbin';
    const text = phase === 'draw' ? (reader ? [`${by} druckt für ${me}`, `${esc(participantVoice(solver))} schaut weg`] : guess ? [`${me} druckt selbst`, `${others} ${c.mode === 'teams' ? 'schaut' : 'schauen'} weg`] : [`${me} druckt selbst`, 'Die Aufgabe dürfen alle hören'])
      : phase === 'pick' ? (c.pick.kind === 'guess' ? ['Wer hat es erraten?', `${esc(participantVoice(solver))} hat schon einen Punkt`] : ['Schafft es jemand anderes?', 'Wer es zuerst kann, bekommt den Punkt'])
      : reader ? (who ? [`${me} fragt`, 'Alle anderen antworten mit Ja oder Nein'] : [`${by} liest vor`, `${esc(participantVoice(solver))} ${{ quiz: 'antwortet', merkduell: 'merkt sich die Wörter', rueckwaerts: 'buchstabiert rückwärts' }[g.id]}`])
      : guess ? [`${me} ist dran`, `${others} ${c.mode === 'teams' ? 'rät' : 'raten'}`] : [`${me} liest vor und legt los`, 'Alle anderen passen auf, ob es stimmt'];
    const html = `<b>${text[0]}</b><span>${text[1]}</span>`, el = $('#playCall');
    if (el.innerHTML !== html) el.innerHTML = html;
  }
  function renderPick() {
    const c = S.classic, box = $('#pickBar');
    if (!c.pick) { box.replaceChildren(); return; }
    box.innerHTML = c.pick.ids.map(id => { const p = participants().find(x => x.id === id); return p ? `<button class="mole-chip" data-action="pick" data-id="${esc(id)}">${esc(p.name)}</button>` : ''; }).join('')
      + `<button class="mole-chip pick-none" data-action="pick" data-id="">${c.pick.kind === 'guess' ? 'Weiß nicht' : 'Niemand'}</button>`;
  }
  function renderPlay() {
    prepareRandom();
    const c = S.classic, g = activeGame(), {solver:p, reader} = classicTurn(g);
    $('#playGame').innerHTML = icon(g.icon) + esc(g.name);
    $('#playRound').textContent = c.round; $('#playRounds').textContent = c.rounds;
    $('#turnDots').innerHTML = participants().map((_, i) => `<i class="${i < c.turnIdx ? 'done' : i === c.turnIdx ? 'now' : ''}"></i>`).join('');
    const av = $('#curAvatar'); av.className = 'avatar avatar-xl tone-' + p.tone; av.textContent = (p.name || '?').charAt(0).toUpperCase();
    $('#curName').textContent = p.name;
    const soloTask = ['challenge','reim','drei'].includes(g.id);
    $('#curRole').textContent = g.id === 'rueckwaerts' ? 'Buchstabiert' : g.id === 'merkduell' ? 'Merkt sich die Wörter' : g.id === 'quiz' ? 'Antwortet' : g.id === 'werbin' ? 'Rät' : 'Am Zug';
    $('#curSub').textContent = reader
      ? (c.mode === 'teams' ? participantVoice(p) + ' · ' : '') + participantVoice(reader) + (g.id === 'werbin' ? ' druckt die Karte. Nicht hinschauen!' : ' druckt die Karte und liest vor')
      : c.mode === 'teams' ? 'Für das Team am Zug: ' + participantVoice(p) : soloTask ? 'Die anderen passen auf, ob es stimmt' : 'Alle anderen raten mit';
    $('#turnPoints').textContent = score(p.id);
    $('#miniRank').innerHTML = rankingClassic().slice(0, 6).map((r, i) => `<li class="${r.id === p.id ? 'me' : ''}"><span class="muted">${r.rank}.</span><span class="avatar tone-${r.tone}">${initial(r.name)}</span>${esc(r.name)}<b>${r.points}</b></li>`).join('');
    $('#cardHint').textContent=c.card?'Karte #'+pad(c.cardNo)+' · '+(g.id==='werbin'?'Nur Mitspieler ansehen':p.name):'Noch keine Karte';
    $('#playCard').dataset.state=c.card?'printing':'empty';
    $('#classicTurnRules').textContent = classicRules[g.id];
    const rules = [g.id === c.gameId ? '' : classicOptions(g.id).rules, c.houseRules].filter(Boolean).join('\n');
    $('#classicTurnHouseRules').textContent = rules ? 'Hausregeln: ' + rules : '';
    $('#classicTurnHouseRules').hidden = !rules;
    renderPick(); updateTimer();
  }

  /* Timer: zehnmal pro Sekunde statt bei jedem Bild, Ring über stroke-dashoffset */
  const RING_C = 2 * Math.PI * 150;
  function resetTimer() { const t = S.classic.timer; stopTimer(); t.left = S.classic.turnTime; updateTimer(); }
  function stopTimer() { const t = S.classic.timer; t.running = false; clearTimeout(t.raf); }
  function updateTimer() {
    const t = S.classic.timer, ring = $('#timerRing'); if (!ring) return;
    const frac = Math.max(0, t.left / S.classic.turnTime);
    ring.style.strokeDasharray = RING_C; ring.style.strokeDashoffset = RING_C * (1 - frac);
    const untimed = !!S.classic.untimed;
    const sec = untimed ? '∞' : Math.ceil(t.left), num = $('#timerNum');
    if (num.textContent !== String(sec)) { num.textContent = sec; const tm = $('#timer'); tm.classList.remove('tick'); void tm.offsetWidth; if (t.running) tm.classList.add('tick'); }
    $('#timer').dataset.state = t.left <= 0 ? 'over' : !t.running ? 'idle' : t.left <= 10 ? 'danger' : 'running';
    const label = t.running ? 'Pause' : t.left < S.classic.turnTime && t.left > 0 ? 'Weiter' : 'Start', btn = $('#btnTimer');
    if (btn.dataset.k !== label) { btn.dataset.k = label; btn.innerHTML = icon(t.running ? 'pause' : 'play') + label; }
    $('#timerUnit').textContent = untimed ? 'Ohne Limit' : 'Sekunden';
    $('#btnTimer').disabled = untimed;
    $('[data-action="timer-reset"]').disabled = untimed;
    /* Nächster Schritt: Karte ziehen, Zeit starten, werten. */
    const fresh = !untimed && !t.running && t.left === S.classic.turnTime, phase = !S.classic.card ? 'draw' : S.classic.pick ? 'pick' : fresh ? 'start' : 'answer';
    const bar = $('#playBar'); if (bar.dataset.phase !== phase) bar.dataset.phase = phase;
    if (!t.running) renderCall();
    $('.timer-ctl').classList.toggle('is-idle', phase !== 'answer' || untimed);
    $('#cardLinks').hidden = !S.classic.card;
  }
  function toggleTimer() {
    const t = S.classic.timer;
    if (S.classic.untimed) return;
    if (t.running) { stopTimer(); updateTimer(); return; }
    if(!S.classic.card){toast('Zuerst eine Karte ziehen','file');return;}
    if(S.classic.pick)return;
    if(t.left<=0){toast('Zeit abgelaufen – Zug beenden','clock');return;}
    t.running = true; t.last = performance.now();
    const loop = () => {
      if (!t.running) return;
      const now = performance.now();
      t.left -= (now - t.last) / 1000; t.last = now;
      if (t.left <= 0) { t.left = 0; stopTimer(); updateTimer(); persist(); flash('bad'); PP_SOUND.play('timeup'); toast('Zeit abgelaufen!', 'clock'); return; }
      updateTimer(); t.raf = setTimeout(loop, 100);
    };
    t.raf = setTimeout(loop, 100); updateTimer();
  }

  function drawCard() {
    const c=S.classic;
    if(c.finished||!c.started)return;
    if(!c.card){
      if(!c.deck.length){toast('Alle Karten wurden bereits gespielt','flag');return;}
      prepareRandom();
      c.card=c.deck.pop();
      if(c.gameId==='random'){c.lastRandomGame=c.card.gameId;c.upcoming=null;}
      c.cardNo++;c.seen=E.markSeen(D,c.seen,c.card);persist();renderPlay();
    }
    secretPrint(PRINT.card(),'Classic-Karte #'+pad(c.cardNo));
  }
  function answer(kind) {
    const c=S.classic;if(!c.started||c.finished||!c.card){toast('Zuerst eine Karte ziehen','file');return;}
    if(c.pick)return;
    if(kind==='ok'){
      if(!c.untimed&&c.timer.left<=0){toast('Zeit abgelaufen – kein Punkt','clock');return;}
      if(!c.untimed&&c.timer.left===c.turnTime&&!c.timer.running){toast('Zuerst den Countdown starten','clock');return;}
      const {solver:p}=classicTurn(),id='c'+Date.now();
      classicPoint(p,id);flash('ok');
      if(GUESS.includes(c.card.gameId)&&askOthers('guess',[p.id],id))return;
    }else if(kind==='bad'){
      flash('bad');
      const {solver:p,reader}=classicTurn();
      if(TASK.includes(c.card.gameId)&&askOthers('steal',[p.id,reader?.id]))return;
    }
    endTurn();persist();
  }
  function classicPoint(p,id){const c=S.classic;c.scores[p.id]=score(p.id)+1;c.roundScores||={};c.roundScores[p.id]=(c.roundScores[p.id]||0)+1;marketClassic(p,1,id);}
  /* Alle spielen mit: Wer errät oder es besser weiß, bekommt auch einen Punkt. Nur für Einzelspieler, abschaltbar. */
  function askOthers(kind, without, id = null) {
    const c = S.classic, ids = participants().map(p => p.id).filter(x => !without.includes(x));
    if (!S.settings.classicJoin || c.mode !== 'single' || !ids.length) return false;
    stopTimer();
    if (kind === 'guess' && ids.length === 1) { classicPoint(participants().find(p => p.id === ids[0]), id); return false; }
    c.pick = { kind, ids, id }; persist(); renderPlay(); return true;
  }
  function pickOther(pid) {
    const c = S.classic; if (!c.pick || c.finished) return;
    const p = c.pick.ids.includes(pid) && participants().find(x => x.id === pid);
    if (p) { classicPoint(p, c.pick.id || undefined); PP_SOUND.play('pop'); }
    endTurn(); persist();
  }
  function endTurn() {
    const c = S.classic;
    if(!c.started||c.finished)return; stopTimer(); c.turnPoints = 0; c.card = null; c.pick = null; c.upcoming = null; c.turnIdx++;
    $('#playCard').dataset.state = 'empty'; $('#cardHint').textContent = 'Noch keine Karte';
    if (c.turnIdx >= participants().length && finishRound()) return;
    resetTimer(); renderPlay();
    const cp = $('.current-player'); cp.classList.remove('swap'); void cp.offsetWidth; cp.classList.add('swap');
  }
  /* Wertet die Runde für die Meisterschaft. Liefert true, wenn das Spiel damit zu Ende ist. */
  function finishRound() {
      const c = S.classic;
      ensureChamp();
      c.gameSerial||=('G'+(++S.champ.gameSerial));
      const prev=S.champ.history;
      S.champ.history=E.awardRound(prev,c.gameSerial,c.round,participants(),c.roundScores||{});
      if(S.champ.history!==prev)S.champ.history.at(-1).label=game().name;
      const winners=S.champ.history.at(-1)?.winners||[];
      c.roundScores={};
      if(winners.length)toast('Rundensieger: '+winners.map(id=>participants().find(p=>p.id===id)?.name||id).join(', ')+' · je +3','trophy');
      c.turnIdx = 0; c.round++;
      if (c.round > c.rounds) { c.round = c.rounds; c.finished = true; persist(); go('classic-scores'); return true; }
      if(!winners.length)toast(`Runde ${c.round} beginnt`, 'flag');
      return false;
  }

  /* Der Maulwurf: erklären → Wort zeigen (reihum) → Hinweise → Abstimmung → Auflösung */
  function renderMole() {
    const c = S.classic, players = c.players;
    if (!c.mole) {
      const used = S.champ.moleUsed ||= [];
      const round = E.moleRound(players, D.molePairs, used);
      if (used.length >= D.molePairs.length) used.length = 0;
      used.push(round.pair);
      c.mole = { ...round, phase: c.round === 1 ? 'intro' : 'pass', i: 0, shown: false, again: false, accused: undefined };
      persist();
    }
    const m = c.mole, nameOf = id => esc(players.find(p => p.id === id)?.name);
    $('#moleRound').textContent = c.round; $('#moleRounds').textContent = c.rounds;
    const btn = (action, label, ic, cls = 'btn-gold', extra = '') => `<button class="btn ${cls} btn-lg" data-action="${action}" ${extra}>${icon(ic)}${label}</button>`;
    const house = c.houseRules ? `<p class="muted small">Hausregeln: ${esc(c.houseRules)}</p>` : '';
    const chips = (action, selected) => `<div class="mole-chips">${m.order.map(id => `<button class="mole-chip${selected === id ? ' on' : ''}" data-action="${action}" data-id="${esc(id)}" aria-pressed="${selected === id}">${nameOf(id)}</button>`).join('')}</div>`;
    const phases = {
      intro: () => `<h2 class="h1">So funktioniert’s</h2>
        <ol class="steps">
          <li><b>Wort ansehen.</b> Der Laptop geht reihum. Jeder sieht sein Wort allein und merkt es sich.</li>
          <li><b>Einer ist der Maulwurf.</b> Er hat ein leicht anderes Wort und weiß es selbst nicht.</li>
          <li><b>Hinweise geben.</b> Jeder sagt reihum ein Wort oder einen kurzen Satz dazu, zwei Durchgänge lang. Nicht zu deutlich: Sonst verrätst du dem Maulwurf euer Wort.</li>
          <li><b>Abstimmen.</b> Auf drei zeigen alle gleichzeitig auf ihren Verdächtigen.</li>
        </ol>
        <p class="mole-example"><b>Beispiel:</b> Alle haben „Meer“, einer hat „Pool“. Hinweise: „Urlaub“, „nass“, „salzig“, „Bademeister“. Wer war’s?</p>
        <p class="muted">Erwischt: alle anderen je 1 Punkt. Nicht erwischt: 2 Punkte für den Maulwurf.</p>${house}
        ${btn('mole-start', 'Verstanden, los geht’s', 'play')}`,
      pass: () => {
        const p = players[m.i];
        return m.shown
          ? `<span class="eyebrow">Nur für ${esc(p.name)}</span><div class="mole-word">${esc(p.id === m.moleId ? m.moleWord : m.word)}</div><p class="lead">Merk dir dein Wort und sag es niemandem.</p>${btn('mole-hide', 'Gemerkt, verstecken', 'eyeoff')}`
          : `<span class="avatar avatar-xl tone-${p.tone}">${initial(p.name)}</span><h2 class="h1">${esc(p.name)} ist dran</h2><p class="lead">Nimm den Laptop so, dass nur du den Bildschirm siehst.</p>${btn('mole-show', 'Mein Wort zeigen', 'eye')}`;
      },
      talk: () => `<h2 class="h1">Hinweise geben</h2><p class="lead">${nameOf(m.order[0])} fängt an. Reihum, zwei Durchgänge, jeder nur ein Wort oder ein kurzer Satz.</p>
        <ol class="mole-order">${m.order.map(id => `<li>${nameOf(id)}</li>`).join('')}</ol>
        ${btn('mole-vote', 'Zur Abstimmung', 'arrow')}
        <details class="mole-forgot"><summary>Wort vergessen?</summary><p class="muted small">Tippe auf deinen Namen. Nur du darfst hinsehen.</p>${chips('mole-again')}</details>`,
      vote: () => `<h2 class="h1">Wer ist der Maulwurf?</h2><p class="lead">Auf drei zeigen alle gleichzeitig. Wer hat die meisten Stimmen?</p>
        ${chips('mole-accuse', m.accused)}
        <button class="mole-chip${m.accused === null ? ' on' : ''}" data-action="mole-accuse" data-id="" aria-pressed="${m.accused === null}">Gleichstand</button>
        ${btn('mole-reveal', 'Auflösen', 'mask', 'btn-gold', m.accused === undefined ? 'disabled' : '')}`,
      result: () => {
        const caught = m.accused === m.moleId;
        return `<span class="eyebrow">${caught ? 'Erwischt!' : 'Nicht erwischt!'}</span><h2 class="h1">${nameOf(m.moleId)} war der Maulwurf</h2>
          <div class="mole-words"><div><small>Alle anderen</small><b>${esc(m.word)}</b></div><div><small>Maulwurf</small><b>${esc(m.moleWord)}</b></div></div>
          <p class="lead">${caught ? 'Alle anderen bekommen je 1 Punkt.' : nameOf(m.moleId) + ' bekommt 2 Punkte.'}</p>
          ${btn('mole-next', c.round < c.rounds ? 'Nächste Runde' : 'Zum Endstand', 'arrow')}`;
      }
    };
    $('#moleStage').innerHTML = phases[m.phase]();
  }
  /* Wer bin ich?: Reihum druckt immer die nächste Person die Karte (deal), dann raten alle gemeinsam (play), dann wird gewertet (result). */
  const whoPoints = place => Math.max(1, 3 - place);
  function renderWho() {
    const c = S.classic, all = participants();
    if (!c.who) {
      const cards = all.map(() => c.deck.pop());
      for (const card of cards) c.seen = E.markSeen(D, c.seen, card);
      c.card = null; c.turnIdx = 0;
      c.who = { phase: 'deal', i: 0, cards, solved: [] };
      persist();
    }
    const w = c.who, voice = i => esc(participantVoice(all[i % all.length])), team = i => c.mode === 'teams' ? ` <small class="muted">(${esc(all[i].name)})</small>` : '';
    $('#moleRound').textContent = c.round; $('#moleRounds').textContent = c.rounds;
    const btn = (action, label, ic, cls = 'btn-gold') => `<button class="btn ${cls} btn-lg" data-action="${action}">${icon(ic)}${label}</button>`;
    const house = c.houseRules ? `<p class="muted small">Hausregeln: ${esc(c.houseRules)}</p>` : '';
    const reprint = list => `<details class="mole-forgot"><summary>Karte verloren?</summary><p class="muted small">Für wen neu drucken? Diese Person schaut weg.</p><div class="mole-chips">${list.map(i => `<button class="mole-chip" data-action="who-reprint" data-i="${i}">${voice(i)}</button>`).join('')}</div></details>`;
    const phases = {
      deal: () => `<span class="eyebrow">Karte ${w.i + 1} von ${all.length}</span>
        <h2 class="h1"><span class="who-printer">${voice(w.i + 1)}</span> druckt für <span class="who-target">${voice(w.i)}</span></h2>${team(w.i)}
        <p class="lead">${voice(w.i)} schaut weg. ${voice(w.i + 1)} nimmt die Karte und klebt sie ${voice(w.i)} an die Stirn.</p>
        ${btn('who-deal', `Karte für ${voice(w.i)} ${S.settings.previewOnly ? 'zeigen' : 'drucken'}`, 'printer')}${w.i ? reprint([...Array(w.i).keys()]) : house}`,
      play: () => `<h2 class="h1">Wer bin ich?</h2>
        <p class="lead">${voice(c.round - 1)} fängt an. Stellt reihum Ja/Nein-Fragen. Bei „Ja“ fragst du weiter, bei „Nein“ ist der Nächste dran.</p>
        <p class="muted">Wer es weiß, wird hier angetippt. Erster 3 Punkte, Zweiter 2, alle weiteren 1.</p>
        <div class="mole-chips">${all.map((p, i) => { const place = w.solved.indexOf(p.id); return `<button class="mole-chip${place >= 0 ? ' on' : ''}" data-action="who-solved" data-id="${esc(p.id)}" aria-pressed="${place >= 0}">${voice(i)}${place >= 0 ? ` · ${place + 1}. · +${whoPoints(place)}` : ''}</button>`; }).join('')}</div>
        ${btn('who-finish', 'Runde beenden', 'flag', w.solved.length >= all.length - 1 ? 'btn-gold' : 'btn-ghost')}${house}${reprint(all.map((_, i) => i))}`,
      result: () => `<h2 class="h1">Das wart ihr</h2>
        <div class="mole-words">${all.map((p, i) => { const place = w.solved.indexOf(p.id); return `<div><small>${voice(i)}${place >= 0 ? ` · +${whoPoints(place)}` : ''}</small><b>${esc(w.cards[i].term)}</b></div>`; }).join('')}</div>
        ${btn('who-next', c.round < c.rounds ? 'Nächste Runde' : 'Zum Endstand', 'arrow')}`
    };
    $('#moleStage').innerHTML = phases[w.phase]();
  }
  function renderTable() {
    $('#moleGame').innerHTML = icon(game().icon) + esc(game().name);
    if (isWho()) renderWho(); else renderMole();
  }
  function whoPrint(i) {
    const c = S.classic, all = participants(), solver = all[i], reader = all[(i + 1) % all.length];
    secretPrint(PRINT.card(c.who.cards[i], { solver, reader }, i + 1), 'Karte für ' + participantVoice(solver));
  }
  function whoDeal() {
    const c = S.classic, w = c.who; if (w?.phase !== 'deal' || c.finished) return;
    const i = w.i; w.i++;
    if (w.i >= participants().length) w.phase = 'play';
    persist(); renderWho(); whoPrint(i);
  }
  function whoSolved(id) {
    const c = S.classic, w = c.who; if (w?.phase !== 'play' || c.finished) return;
    if (w.solved.includes(id)) w.solved = w.solved.filter(x => x !== id); else { w.solved.push(id); PP_SOUND.play('pop'); }
    persist(); renderWho();
  }
  function whoFinish() {
    const c = S.classic, w = c.who; if (w?.phase !== 'play' || c.finished) return;
    if (!w.solved.length && !confirm('Noch hat niemand richtig geraten. Runde trotzdem beenden?')) return;
    const id = 'c' + Date.now(); c.roundScores = {};
    w.solved.forEach((pid, place) => { const p = participants().find(x => x.id === pid), n = whoPoints(place); c.roundScores[pid] = n; c.scores[pid] = score(pid) + n; marketClassic(p, n, id); });
    w.phase = 'result'; persist(); renderWho(); if (w.solved.length) flash('ok');
  }
  function whoNext() {
    const c = S.classic; if (c.who?.phase !== 'result') return;
    c.who = null; if (!finishRound()) renderWho();
  }
  const moleStep = change => { const m = S.classic.mole; if (!m || S.classic.finished) return; change(m); renderMole(); };
  function moleHide(m) {
    m.shown = false;
    if (m.again || m.i + 1 >= S.classic.players.length) { m.phase = 'talk'; m.again = false; }
    else m.i++;
  }
  function moleReveal() {
    const c = S.classic, m = c.mole;
    if (m?.phase !== 'vote' || m.accused === undefined) return;
    const won = E.moleScores(c.players, m.moleId, m.accused);
    c.roundScores = won;
    const id = 'c' + Date.now();
    for (const p of c.players) { c.scores[p.id] = score(p.id) + won[p.id]; marketClassic(p, won[p.id], id); }
    m.phase = 'result'; persist(); renderMole();
    flash(m.accused === m.moleId ? 'ok' : 'bad');
  }
  function moleNext() {
    const c = S.classic;
    if (c.mole?.phase !== 'result') return;
    c.mole = null;
    if (!finishRound()) renderMole();
  }

  function renderScores() {
    const rk = rankingClassic(), max = Math.max(1, ...rk.map(r => r.points));
    $('[data-view="classic-scores"] [data-to="classic-play"]').disabled=S.classic.finished;
    $('#scoresEyebrow').textContent = S.classic.finished ? 'Endstand · ' + game().name : `Zwischenstand · Runde ${S.classic.round}/${S.classic.rounds}`;
    $('#ranking').innerHTML = rk.map((r, i) => `<li class="rank-row tone-${r.tone}${i === 0 ? ' first' : ''}" style="--i:${i}">
      <span class="rank-pos">${r.rank}</span><span class="avatar tone-${r.tone}">${initial(r.name)}</span><span class="rank-name">${esc(r.name)}</span>
      <span class="rank-bar"><i style="--w:${Math.max(3, r.points / max * 100)}%"></i></span><span class="rank-pts">${r.points}</span></li>`).join('');
  }

  /* ---------- Vaganten ---------- */
  function missionPlan() {
    const agents = (S.vag.missions || []).length + S.vag.roster.length;
    if (agents < 2 || agents > VAG_MAX) throw Error(`Bitte 2 bis ${VAG_MAX} Agenten eintragen.`);
    const count = Number($('#vagMissionCount').value);
    const levels = $$('[name="vagLevel"]:checked').map(input => Number(input.value));
    const mix = E.mix(count, levels);
    const pool = D.missions.filter(m => E.missionFits(m, agents));
    const short = mix.findIndex((perAgent, i) => perAgent * agents > pool.filter(m => m.d === i + 1).length);
    if (short !== -1) throw Error((short === 5 ? 'Hardcore' : 'Stufe ' + (short + 1)) + ' reicht für diese Gruppengröße nicht aus. Wähle weniger Missionen oder weitere Stufen.');
    return { agents, count, levels, mix, pool, expose: $('#vagExpose').checked, risk: $('#vagRisk').checked };
  }
  function renderPlan() {
    try {
      const {mix} = missionPlan();
      const counts = mix.map((n,i) => n ? n + (i === 5 ? ' × Hardcore' : ' × Stufe ' + (i+1)) : '').filter(Boolean);
      $('#vagMix').textContent = counts.join(' · ') + ' pro Agent';
    } catch (error) {
      $('#vagMix').textContent = error.message;
    }
    const v = S.vag, end = new Date(v.end);
    $('#vagMoreSum').textContent = [`${$('#vagMissionCount').value} Missionen`, Number.isFinite(end.getTime()) ? 'bis ' + clock(end) + ' Uhr' : 'Endzeit fehlt', v.levels.includes(6) ? 'mit Hardcore' : '', v.expose ? 'Enttarnen an' : 'Enttarnen aus', v.risk ? 'Risiko an' : ''].filter(Boolean).join(' · ');
  }
  function renderVagSetup() {
    $('#vagEnd').value=S.vag.end;
    const packs=S.vag.missions||[];
    $('#vagEnd').disabled=packs.length>0;
    $('#vagMissionCount').value = packs[0]?.items.length ?? S.vag.perPlayer;
    $('#vagMissionCount').disabled = packs.length > 0;
    for (const input of $$('[name="vagLevel"]')) {
      input.checked = S.vag.levels.includes(Number(input.value));
      input.disabled = packs.length > 0;
    }
    $('#vagExpose').checked = S.vag.expose;
    $('#vagExpose').disabled = packs.length > 0;
    $('#vagRisk').checked = S.vag.risk === true;
    $('#vagRisk').disabled = packs.length > 0;
    renderVagRoster();
    $('[data-action="new-vag"]').hidden=!packs.length;
    renderPlan();
    renderEnvelopes();
  }
  function renderVagRoster() {
    const packs = S.vag.missions || [], roster = S.vag.roster;
    const n = roster.length, running = packs.length > 0;
    const add = $('[data-action="add-vag-agent"]'), start = $('[data-action="prepare-vag-start"]');
    add.disabled = running || n >= VAG_MAX;
    $('#agentName').disabled = add.disabled;
    start.hidden = $('#vagNames').hidden = running;
    start.disabled = n < 2;
    $('.view[data-view="vag-setup"] .setup-grid').classList.toggle('is-running', running);
    $('#vagNamesSum').innerHTML = n ? roster.map(x => `<i>${esc(x)}</i>`).join('') : 'Noch niemand';
    namePicks($('#agentPicks'), add.disabled ? knownNames() : [...packs.map(p => p.name), ...roster], 'agentName');
    $('#agentList').innerHTML = roster.map((name, i) => `<div class="agent-roster-row"><b>${esc(name)}</b><button class="link-btn" data-action="remove-vag-agent" data-i="${i}" aria-label="${esc(name)} entfernen">Entfernen</button></div>`).join('');
  }
  function addVagAgent() {
    const field = $('#agentName'), name = field.value.trim(), roster = S.vag.roster, packs = S.vag.missions || [];
    if (!name) { field.focus(); return; }
    if (packs.length || roster.length >= VAG_MAX) return;
    if ([...packs.map(p => p.name), ...roster].some(n => nameKey(n) === nameKey(name))) {
      toast('Dieser Name steht bereits auf der Teilnehmerliste', 'x'); field.select(); return;
    }
    roster.push(name);
    field.value = '';
    persist();
    renderVagRoster(); renderPlan(); renderEnvelopes();
    (field.disabled ? $('[data-action="prepare-vag-start"]') : field).focus();
  }
  function renderEnvelopes() {
    const m=S.vag.missions||[];
    $('#envelopes').innerHTML=m.map((pk,i)=>{
      const state = {pending:'Druck angefordert',submitted:'An Windows übergeben',failed:'Druck nicht gestartet',unknown:'Druckausgang prüfen',preview:'Vorschau geöffnet',browser:'Druckdialog angefordert'}[pk.printState] || 'versiegelt';
      const preview = `<button class="btn btn-ghost btn-sm" data-action="preview-pack" data-i="${i}">${icon('eye')}Vorschau</button>`;
      const print = !S.settings.previewOnly && (!pk.printState || ['failed', 'preview'].includes(pk.printState)) ? `<button class="btn btn-ghost btn-sm" data-action="retry-pack" data-i="${i}">${icon('printer')}Drucken</button>` : '';
      const fresh = pk.items.length - (pk.printFrom || 0), done = packDone(pk), open = Date.now() < new Date(S.vag.end).getTime();
      const refill = done && open ? `<button class="btn btn-gold btn-sm" data-action="refill-pack" data-i="${i}">${icon('plus')}Neue Missionen</button>` : '';
      const info = (pk.round > 1 ? `Runde ${pk.round} · ${fresh} neue` : `${fresh} ${fresh === 1 ? 'Mission' : 'Missionen'}`) + ' · ' + (done ? 'alle erledigt' : state);
      return `<div class="envelope${done ? ' is-done' : ''}" style="--i:${i}"><span class="seal">${icon(done ? 'check' : 'lock')}</span><b>${esc(pk.name)}</b><small>${info}</small><div class="bingo-actions"><div class="btn-group">${preview}${print}</div>${refill}</div></div>`;
    }).join('');
    $('#packCount').textContent=(m.length||S.vag.roster.length)+' Agenten';
    $('#btnDash').disabled=m.length<2;$('#btnDash').hidden=!m.length;
  }
  function briefing(start = false) {
    const expose = $('#vagExpose').checked, hardcore = $('[name="vagLevel"][value="6"]').checked, risk = $('#vagRisk').checked;
    const end = new Date(S.vag.end), time = Number.isFinite(end.getTime()) ? end.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr' : 'Missionsende';
    $('#briefingTitle').textContent = start ? 'Gemeinsam starten' : 'So funktioniert’s';
    $('#briefingBody').innerHTML = `<ol class="steps">
      <li><b>Geheim halten.</b> Du bekommst deine Agentenkarte und deine Missionskarten. Jede Mission ist ein geheimer Auftrag. Zeig sie niemandem.</li>
      <li><b>Unauffällig erfüllen.</b> Geschafft? Deck die Karte sofort auf, zeig sie den anderen und kreuz sie an. Erst dann zählt sie.</li>
      ${expose ? `<li><b>Andere enttarnen.</b> Verhält sich jemand verdächtig? Ruf „Enttarnt!“ und sag, was die Person gerade erreichen will.
        <ul><li><b class="ok">Stimmt es,</b> muss sie dir die Karte geben. Ihre Mission ist verloren, du bekommst die Punkte. An der Börse tippst du ihren Code ein und drückst „Enttarnt“: Das Geld der Mission geht an dich.</li>
        <li><b class="bad">Stimmt es nicht,</b> ${S.settings.vagWrong ? 'verlierst du 1 Punkt. Mach einen Strich auf deiner Agentenkarte.' : 'passiert nichts. Das Spiel geht einfach weiter.'}</li></ul></li>
      <li><b>Ehrlich bleiben.</b> Der genaue Wortlaut ist egal. Trifft jemand den Kern deiner Mission, musst du es zugeben.</li>` : ''}
      ${risk ? `<li><b>Risiko oder nicht?</b> Zwei deiner Karten tragen den Stempel „Risiko“. Ihr Börsencode ist eine Wette: ${S.settings.riskLoss ? 'Mit Glück gibt es das Dreifache plus 2 €. Es kann aber auch abwärts gehen, für dich oder für alle.' : 'Mit Glück gibt es das Dreifache plus 2 €, sonst den normalen Gewinn.'} Du entscheidest, ob du ihn einlöst.</li>` : ''}
      <li><b>Auswerten.</b> Ende ist um ${time}. Dann kommen alle Karten auf den Tisch.</li>
    </ol>
    ${expose ? '<p class="briefing-example"><b>Beispiel:</b> Nico klopft dauernd auf den Tisch. Lisa ruft: „Enttarnt! Du willst, dass jemand mittrommelt!“ Es stimmt. Nico zeigt die Karte und Lisa bekommt die Punkte.</p>' : ''}
    ${hardcore ? '<p class="briefing-hard"><b>Hardcore ist an:</b> Diese Missionen sind richtig schwer und bringen je 10 Punkte.</p>' : ''}`;
    $('#briefingConfirm').hidden = !start;
    $('#briefingClose').textContent = start ? 'Zurück' : 'Schließen';
    $('#briefingNote').textContent = start ? 'Die Teilnehmer starten gemeinsam. Jede Akte ist danach einzeln verfügbar.' : '';
    $('#briefing').classList.add('open'); $('#briefing').setAttribute('aria-hidden', 'false');
    (start ? $('#briefingConfirm') : $('#briefingClose')).focus();
  }
  /* Ausführliche Spielanleitung (guides.js). Ohne data-game gilt das gerade gewählte Spiel. */
  let guideGame = null;
  function openGuide(id) {
    const g = D.games.find(x => x.id === id) || game(), G = D.guides?.[g.id], C = D.guideCommon || {};
    if (!G) return;
    guideGame = g.id;
    const opt = classicOptions(g.id), list = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const time = g.untimed || opt.untimed ? 'ohne Zeitlimit' : `${opt.time ?? defaultClassicTime(g.id)} Sekunden pro Zug`;
    $('#guideKind').textContent = `${g.kind} · ${g.players} Personen`;
    $('#guideTitle').textContent = g.name;
    $('#guideMeta').textContent = `Eingestellt: ${opt.rounds ?? (g.id === 'werbin' ? 1 : 3)} ${(opt.rounds ?? (g.id === 'werbin' ? 1 : 3)) === 1 ? 'Runde' : 'Runden'} · ${time}`;
    $('#guideBody').innerHTML = `
      <p class="guide-goal">${esc(G.goal)}</p>
      <section><h4>So läuft ein Zug</h4><ol class="steps">${G.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>
      <section class="guide-foul"><h4>Das gilt nicht</h4><p>${esc(G.fouls)}</p></section>
      <section><h4>Punkte</h4><p>${esc(G.points || C.points)}</p></section>
      ${G.tips?.length ? `<section><h4>Tipps</h4>${list(G.tips)}</section>` : ''}
      <section class="guide-house"><h4>Hausregeln (optional)</h4><p>${esc(C.house)}</p>
        ${opt.rules ? `<p class="guide-own"><b>Eure Hausregeln:</b> ${esc(opt.rules)}</p>` : ''}
        ${G.house?.length ? `<p class="muted small">Beliebte Beispiele:</p>${list(G.house)}` : ''}</section>
      <p class="muted small">${esc(C.settings)}</p>`;
    $('#guideOptions').hidden = $('#guidePlay').hidden = current === 'classic-setup' || current === 'classic-play';
    $('#guide').classList.add('open'); $('#guide').setAttribute('aria-hidden', 'false');
    $('#guideBody').scrollTop = 0;
  }
  function closeGuide() { $('#guide').classList.remove('open'); $('#guide').setAttribute('aria-hidden', 'true'); }
  function closeBriefing() { $('#briefing').classList.remove('open'); $('#briefing').setAttribute('aria-hidden', 'true'); }
  function vagStartPlan() {
    const end = new Date(S.vag.end).getTime();
    if (!Number.isFinite(end) || end <= Date.now()) throw Error('Bitte eine zukünftige Endzeit wählen.');
    const plan = missionPlan();
    const existing = S.vag.missions || [], names = S.vag.roster;
    if (!names.length) throw Error('Bitte die Teilnehmerliste vervollständigen.');
    return { plan, existing, names };
  }
  function prepareVagStart() {
    try { vagStartPlan(); briefing(true); }
    catch (error) { toast(error.message, 'x'); }
  }
  function startVagGroup() {
    if (!$('#briefing').classList.contains('open') || $('#briefingConfirm').hidden) return;
    try {
      const {plan, existing, names} = vagStartPlan();
      const packs = [...existing], used = codePacks(true);
      const codenames = E.shuffled(D.codenames.filter(code => !existing.some(p => p.codename === code)));
      for (const [i, name] of names.entries()) {
        const index = packs.length;
        const pack = E.allocateOne({id:'a'+index, name, tone:TONES[(index+2)%6], codename:codenames[i]}, plan.pool, packs, Math.random, plan);
        pack.items = E.missionCodes(plan.risk ? E.markRisk(pack.items) : pack.items, used);
        packs.push(pack);
        used.push(pack);
      }
      const at = Date.now();
      if (at >= new Date(S.vag.end).getTime()) throw Error('Bitte eine zukünftige Endzeit wählen.');
      enterMarket(names, 'vag', at);
      Object.assign(S.vag, {
        perPlayer: plan.count, levels: plan.levels, expose: plan.expose, risk: plan.risk,
        missions: packs, count: packs.length, names: packs.map(p => p.name), roster: []
      });
      if (!existing.length) Object.assign(S.vag, {results:{},caught:{},wrong:{},startedAt:at,demoEnded:false});
      closeBriefing(); persist(); renderVagSetup();
      toast('Vaganten gestartet. Die Akten sind einzeln verfügbar.', 'check');
    } catch (error) { closeBriefing(); toast(error.message, 'x'); }
  }
  function printAgent(i) {
    if (printRequest) { toast('Bitte warte auf den aktuellen Druckauftrag.','printer'); return; }
    const pack = S.vag.missions?.[i];
    if (!pack) return;
    if (S.settings.previewOnly) {
      if (!pack.printState) pack.printState = 'preview';
      persist();
      renderEnvelopes();
      openPrint(PRINT.pack(i), 'Agentenakte · ' + pack.name);
      return;
    }
    if (pack.printState && !['failed', 'preview'].includes(pack.printState)) return;
    pack.printState = nativePrinter ? 'pending' : 'browser';
    persist();
    renderEnvelopes();
    secretPrint(PRINT.pack(i), 'Agentenakte · '+pack.name, result => {
      pack.printState = result.ok ? 'submitted' : result.status === 'unknown' ? 'unknown' : 'failed';
      persist();
      renderEnvelopes();
    });
  }
  /* Alle Codes einer Akte sind gebucht (eingelöst oder enttarnt): Dann gibt es Nachschub. */
  const packDone = pk => pk.items.length > 0 && pk.items.every(m => m.code && S.market.events.some(e => e.code === m.code));
  function refillPack(i) {
    if (printRequest) { toast('Bitte warte auf den aktuellen Druckauftrag.', 'printer'); return; }
    const pk = S.vag.missions?.[i];
    if (!pk || !packDone(pk)) return;
    if (Date.now() >= new Date(S.vag.end).getTime()) { toast('Das Missionsende ist schon vorbei.', 'clock'); return; }
    if (!confirm(`${pk.name} hat alle Missionen erledigt. Neue Missionen zuteilen?\nGedruckt werden nur die neuen Missionskarten, keine neue Agentenkarte.`)) return;
    try {
      const pool = D.missions.filter(m => E.missionFits(m, S.vag.missions.length));
      let items = E.refillItems(S.vag.missions, pool, Math.random, { count: S.vag.perPlayer, levels: S.vag.levels });
      if (S.vag.risk) items = E.markRisk(items);
      items = E.missionCodes(items, codePacks(true));
      pk.printFrom = pk.items.length; pk.round = (pk.round || 1) + 1; pk.items.push(...items); pk.printState = null;
      persist(); renderEnvelopes();
      toast(`${pk.name}: ${items.length} neue Missionen bereit. Jetzt drucken.`, 'printer');
    } catch (error) { toast(error.message, 'x'); }
  }
  function resetVag(){if(printRequest){toast('Bitte warte auf den aktuellen Druckauftrag.','printer');return;}if(!S.vag.missions)return;if(!confirm('Alle bisherigen Zuteilungen und Ergebnisse endgültig verwerfen?'))return;S.vag.missions=null;S.vag.count=0;S.vag.names=[];S.vag.roster=[];S.vag.results={};S.vag.caught={};S.vag.wrong={};S.vag.demoEnded=false;S.market=E.leaveMarket(S.market,'vag');if(S.ceremony.source==='vag')S.ceremony.ranking=null;persist();renderVagSetup();}
  /* Öffentliches Dashboard: liest NUR Namen + Anzahl, niemals Missionstexte. */
  function renderDash() {
    $('#dashRoster').innerHTML = S.vag.missions.map((p, i) => `<div class="agent-chip" style="--i:${i}"><span class="avatar tone-${p.tone}">${initial(p.name)}</span><span><b>${esc(p.name)}</b><small>${p.items.length} ${p.items.length === 1 ? 'Mission' : 'Missionen'} · aktiv</small></span></div>`).join('');
    $('.view-dash').classList.remove('ended');$('.chip-live').textContent='Missionen laufen';
    const end = new Date(S.vag.end);
    $('#dashEndLabel').textContent = 'bis ' + end.toLocaleDateString('de-DE') + ', ' + end.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr';
    updateDash();
  }
  function updateDash() {
    const end = new Date(S.vag.end).getTime(), now = Date.now();
    let ms = Math.max(0, end - now);
    const s = Math.floor(ms / 1000), vals = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const [u, v] of Object.entries(vals)) { const b = $(`#dashCount [data-u="${u}"]`); const t = pad(v); if (b.textContent !== t) { b.textContent = t; b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip'); } }
    const total = Math.max(1, end - S.vag.startedAt);
    $('#dashBar').style.width = (ms === 0 ? 100 : Math.min(100, (1 - ms / total) * 100)) + '%';
    const ended = ms === 0, v = $('.view-dash');
    if (ended && !v.classList.contains('ended')) { v.classList.add('ended'); $('.chip-live').innerHTML = '<i class="dot"></i>Missionsende'; FX.show(3500, false); }
    $('#btnEval').disabled = !ended;
  }
  function startTicker() {
    let i = 0; const t = $('#ticker');
    const next = () => { t.textContent = D.tickerLines[i++ % D.tickerLines.length]; t.classList.remove('swap'); void t.offsetWidth; t.classList.add('swap'); };
    next(); S.vag.tick = setInterval(next, 6000);
  }

  const agentTotals = () => E.agentTotals(S.vag.missions, S.vag.results, S.vag.expose ? S.vag.caught : {}, S.vag.expose && S.settings.vagWrong ? S.vag.wrong : {});
  function setCaught(agent, index, by) {
    const caught = S.vag.caught[agent] ||= {};
    if (by) { caught[index] = by; S.vag.results[agent] = (S.vag.results[agent] || []).filter(i => i !== index); }
    else delete caught[index];
  }
  function renderEval() {
    if(!S.vag.missions||Date.now()<new Date(S.vag.end).getTime())return;
    const packs = S.vag.missions, expose = S.vag.expose;
    const max = Math.max(...packs.map(p => p.items.reduce((sum,m) => sum + E.missionPoints(m), 0)));
    $('#vagMaxPoints').textContent = (expose ? 'Eigene Missionen: maximal ' : 'Maximal ') + max + ' Punkte';
    const totals = agentTotals();
    $('#evalGrid').innerHTML = packs.map((p, i) => {
      const done = S.vag.results[p.id] || [];
      const caught = S.vag.caught[p.id] || {}, total = totals[i];
      const parts = [total.exposed ? '+' + total.exposed + ' durch Enttarnen' : '', total.wrong ? '−' + total.wrong + ' falsch verdächtigt' : ''].filter(Boolean).join(' · ');
      return `<div class="panel eval-card" style="--i:${i}">
        <div class="eval-head"><span class="avatar tone-${p.tone}">${initial(p.name)}</span><div><b>${esc(p.name)}</b><small>Deckname ${esc(p.codename)}</small></div><span class="eval-sum">${total.points}</span></div>
        ${parts ? `<p class="eval-parts">${total.own} aus Missionen · ${parts}</p>` : ''}
        ${p.items.map((m, j) => `<div class="mission${caught[j] ? ' caught' : done.includes(j) ? ' done' : ''}" data-action="toggle-mission" data-p="${p.id}" data-j="${j}">
          <span class="box">${icon('check')}</span><p>${esc(m.t)}</p>
          ${m.d === 6 ? '<span class="hard-tag">Hardcore</span>' : `<span class="stars">${[1, 2, 3, 4, 5].map(k => `<svg class="ic${k > m.d ? ' off' : ''}" viewBox="0 0 24 24"><path d="${D.icons.star}"/></svg>`).join('')}</span>`}
          ${expose ? `<label class="caught-by" data-action="ignore">Enttarnt von <select data-caught="${p.id}" data-j="${j}" aria-label="Mission ${j + 1} von ${esc(p.name)} enttarnt von"><option value="">niemandem</option>${packs.filter(o => o.id !== p.id).map(o => `<option value="${o.id}"${caught[j] === o.id ? ' selected' : ''}>${esc(o.name)}</option>`).join('')}</select></label>` : ''}</div>`).join('')}
        ${expose && S.settings.vagWrong ? `<div class="wrong-row"><span>Falsch verdächtigt<small>Striche auf der Agentenkarte, je −1</small></span><button class="icon-btn" data-action="wrong" data-p="${p.id}" data-d="-1" aria-label="${esc(p.name)}: ein Strich weniger" ${total.wrong ? '' : 'disabled'}>${icon('minus')}</button><output>${total.wrong}</output><button class="icon-btn" data-action="wrong" data-p="${p.id}" data-d="1" aria-label="${esc(p.name)}: ein Strich mehr">${icon('plus')}</button></div>` : ''}
      </div>`;
    }).join('');
  }
  function evaluate() {
    if(!S.vag.missions||Date.now()<new Date(S.vag.end).getTime())return;
    const rk = E.ranked(agentTotals().map(({ name, tone, points }) => ({ name, tone, points })));
    S.ceremony = { source: 'vag', ranking: rk }; go('ceremony');
  }

  /* ---------- Party-Bingo ---------- */
  const bingoOpen = () => S.bingo.players.find(p => p.id === S.bingo.open);
  function renderBingo() {
    const players = S.bingo.players;
    $('#bingoCodeRule').textContent = S.settings.bingoVerify
      ? 'Zeigt die Reihe der Spielleitung und löst den Code nach der Prüfung in der Börse ein.'
      : 'Löse den Code auf deiner Karte direkt in der Börse ein.';
    $('#bingoCount').textContent = players.length + (players.length === 1 ? ' Karte' : ' Karten');
    $('#bingoList').innerHTML = players.map((p, i) => `<div class="envelope bingo-player${p.place ? ' won' : ''}" style="--i:${i}">
      <b>${esc(p.name)}</b><small>${p.place ? `${p.place}. Bingo um ${p.time} Uhr · +${E.bingoPct(p.place)} € an der Börse` : S.settings.bingoVerify && p.checked ? 'Reihe bestätigt · Code kann eingelöst werden' : 'spielt mit'}</small>
      <div class="bingo-actions">${p.place || p.checked || (p.code && !S.settings.bingoVerify) ? '' : `<button class="btn btn-mint btn-sm" data-action="bingo-open" data-id="${p.id}">${icon('check')}Bingo prüfen</button>`}<button class="btn btn-ghost btn-sm" data-action="bingo-print" data-id="${p.id}" aria-label="Karte von ${esc(p.name)} ${S.settings.previewOnly ? 'anzeigen' : 'drucken'}">${icon(S.settings.previewOnly ? 'eye' : 'printer')}${S.settings.previewOnly ? 'Karte anzeigen' : p.fresh ? 'Neue Karte drucken' : 'Nochmal drucken'}</button></div></div>`).join('');
    $('[data-action="bingo-reset"]').hidden = !players.length;
    const open = bingoMissing().length;
    $('#bingoAll').hidden = !open;
    $('#bingoSingleTitle').textContent = open ? 'Lieber einzeln drucken' : players.length ? 'Noch jemand dazu' : 'Karte drucken';
    $('#bingoAllText').textContent = `${S.settings.previewOnly ? 'Karten erstellen' : 'Karten drucken'} für alle (${open})`;
    namePicks($('#bingoPicks'), players.map(p => p.name), 'bingoName');
  }
  /* Karte anlegen, noch ohne Druck. */
  function newBingo(name) {
    const players = S.bingo.players;
    const player = { id: 'b' + players.length + '-' + Date.now(), name, tone: TONES[players.length % 6], cells: E.bingoCard(D.bingo, Math.random, players.flatMap(x => x.cells)), marked: [], place: 0, time: '', code: E.missionCodes([{}], codePacks(true))[0].code };
    players.push(player); return player;
  }
  const bingoMissing = () => S.guests.filter(n => !S.bingo.players.some(p => sameGuest(p.name, n)));
  /* Alle eingetragenen Spieler bekommen ihre Karte in einem Druckauftrag. */
  function bingoAll() {
    if (printRequest) { toast('Bitte warte auf den aktuellen Druckauftrag.', 'printer'); return; }
    const names = bingoMissing(); if (!names.length) return;
    const cards = names.map(newBingo);
    joinMarket(names, 'bingo'); persist(); renderBingo();
    secretPrint(PRINT.bingoAll(cards), `${cards.length} Bingokarten`);
  }
  function addBingo() {
    if (printRequest) { toast('Bitte warte auf den aktuellen Druckauftrag.', 'printer'); return; }
    const input = $('#bingoName'), name = input.value.trim(), players = S.bingo.players;
    if (!name) { input.focus(); toast('Bitte einen Namen eingeben', 'x'); return; }
    if (players.some(p => p.name.toLowerCase() === name.toLowerCase())) { toast('Diesen Namen gibt es schon', 'x'); return; }
    const player = newBingo(name); joinMarket([name], 'bingo'); input.value = ''; persist(); renderBingo(); printBingo(player); input.focus();
  }
  const printBingo = p => { p.fresh = false; renderBingo(); secretPrint(PRINT.bingo(p), 'Bingokarte · ' + p.name); };
  const JOKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 13.5C7 9.5 5.5 8 2.6 11.5 2.4 5 7 3 9.6 7.2 10 5 10.8 3.8 12 2.8c1.2 1 2 2.2 2.4 4.4C17 3 21.6 5 21.4 11.5 18.5 8 17 9.5 17.5 13.5z"/><circle cx="2.6" cy="12.6" r="1.5"/><circle cx="12" cy="2.2" r="1.5"/><circle cx="21.4" cy="12.6" r="1.5"/><path class="face" d="M7 15.2c0 4.6 2.2 7.3 5 7.3s5-2.7 5-7.3"/><path class="face" d="M9.6 19.2c1.4 1.3 3.4 1.3 4.8 0"/><circle cx="10" cy="16.6" r=".9"/><circle cx="14" cy="16.6" r=".9"/></svg>';
  function renderBingoCheck() {
    const p = bingoOpen(); if (!p) return;
    const line = E.bingoLine(p.marked);
    $('#bingoCheckName').textContent = p.name;
    $('#bingoGrid').innerHTML = p.cells.map((text, i) => text === null
      ? `<div class="bingo-cell free${line?.includes(i) ? ' line' : ''}">${JOKER}<span>Joker</span></div>`
      : `<button class="bingo-cell${p.marked.includes(i) ? ' on' : ''}${line?.includes(i) ? ' line' : ''}" data-action="bingo-mark" data-i="${i}" aria-pressed="${p.marked.includes(i)}">${esc(text)}</button>`).join('');
    $('#bingoState').textContent = line ? 'Die Reihe ist voll!' : 'Noch keine volle Reihe';
    $('[data-action="bingo-confirm"]').disabled = !line;
  }
  function confirmBingo() {
    const p = bingoOpen(); if (!p || p.place || p.checked || !E.bingoLine(p.marked)) return;
    if (p.code) {
      p.checked = true;
    } else {
      /* Karten aus älteren Versionen ohne Code werden direkt gewertet. */
      p.place = S.bingo.players.filter(x => x.place).length + 1;
      p.time = clock(Date.now());
      moveMarket([p.name], 'bingo', E.bingoPct(p.place), `${p.name} hat ein Bingo.`);
    }
    S.bingo.open = null; flash('ok'); toast('Bingo für ' + p.name + '!' + (p.code ? ' Der Börsencode gilt jetzt.' : ''), 'trophy'); go('bingo');
  }
  /* ---------- Silvester-Börse: wer mitspielt, ist eine Aktie – egal in welchem Modus ---------- */
  /* Nur die Vaganten haben ein festes Ende. Ohne sie bleibt die Börse offen. */
  const marketEnd = () => vagPacks().length ? new Date(S.vag.end).getTime() : Infinity;
  const joinMarket = (names, mode) => { if (Date.now() < marketEnd()) enterMarket(names, mode, Date.now()); };
  /* Beginnt dabei ein neuer Börsenabend, bleiben alle mit Akte oder Bingokarte trotzdem an der Börse. */
  function enterMarket(names, mode, at) {
    S.market = E.joinMarket(S.market, names, mode, at);
    S.market = E.joinMarket(S.market, vagPacks().map(p => p.name), 'vag', at);
    S.market = E.joinMarket(S.market, S.bingo.players.map(p => p.name), 'bingo', at);
    S.market = E.joinMarket(S.market, S.guests, 'guest', at);
  }
  function updateCustomMarketStatus() {
    const closed = Date.now() >= marketEnd();
    $('#customMarketClosed').hidden = !closed;
    $('#customSetup button[type="submit"]').disabled = closed;
    $('#customResult button[type="submit"]').disabled = closed;
  }
  /* Eigenes Spiel: frei einstellbare Plätze (1., 2., 3. …) und optional ein Verlierer, jeder mit eigenen Börsenpunkten. */
  let customDraft = [{ kind: 'place', reward: '' }];
  const placeLabel = (pz, i) => pz.kind === 'loser' ? 'Verlierer' : (i + 1) + '. Platz';
  const customPrizes = round => round.prizes || [{ kind: 'place', reward: round.reward }];
  function readDraft() { $$('#customPlaces input').forEach((f, i) => { if (customDraft[i]) customDraft[i].reward = f.value; }); }
  function renderCustomDraft() {
    const places = customDraft.filter(p => p.kind === 'place').length;
    $('#customPlaces').innerHTML = customDraft.map((pz, i) => `<div class="place-row${pz.kind === 'loser' ? ' is-loser' : ''}"><span class="place-tag">${placeLabel(pz, i)}</span><input class="input" ${i === 0 ? 'id="customReward" required min="1"' : ''} type="number" step="1" inputmode="numeric" placeholder="${pz.kind === 'loser' ? 'z. B. -2' : 'Punkte'}" value="${esc(String(pz.reward))}" aria-label="Börsenpunkte ${placeLabel(pz, i)}">${i ? `<button class="icon-btn" type="button" data-action="custom-del-place" data-i="${i}" aria-label="${placeLabel(pz, i)} entfernen">${icon('x')}</button>` : '<span></span>'}</div>`).join('');
    $('[data-action="custom-add-place"]').disabled = places >= 8;
    $('[data-action="custom-add-loser"]').disabled = customDraft.some(p => p.kind === 'loser');
  }
  function renderCustomGame() {
    const round = S.customGame;
    $('#customTitle').textContent = round?.title || 'Eigenes Spiel';
    $('#customSetup').hidden = !!round;
    $('#customResult').hidden = !round || !!round.winner;
    $('#customDone').hidden = !round?.winner;
    if (!round) renderCustomDraft();
    else if (round.winner) {
      const rest = (round.results || []).slice(1).map(r => `${r.label}: ${r.name} (${signed(r.reward)})`).join(', ');
      $('#customOutcome').textContent = round.winner + ' gewinnt. ' + signed(round.reward) + (rest ? '. ' + rest : '') + '. Alles an der Börse gebucht.';
    } else {
      const prizes = customPrizes(round);
      $('#customPrize').textContent = prizes.map((pz, i) => placeLabel(pz, i) + ' ' + signed(pz.reward)).join(' · ');
      const box = $('#customNames');
      if (box.dataset.k !== round.id) {
        box.dataset.k = round.id;
        box.innerHTML = prizes.map((pz, i) => `<label class="place-row${pz.kind === 'loser' ? ' is-loser' : ''}"><span class="place-tag">${placeLabel(pz, i)}</span><input class="input" ${i === 0 ? 'id="customWinner" required' : ''} data-place="${i}" autocomplete="off" maxlength="60" placeholder="${i === 0 ? 'Gewinner eingeben oder antippen' : 'optional'}"><span class="place-pts">${signed(pz.reward)}</span></label>`).join('');
      }
      const taken = $$('#customNames input').map(f => f.value.trim()).filter(Boolean);
      namePicks($('#customPicks'), taken, 'custom');
    }
    updateCustomMarketStatus();
  }
  function createCustomGame() {
    if (S.customGame || Date.now() >= marketEnd()) return;
    readDraft();
    const field = $('#customName'), title = field.value.trim();
    if (!title) { toast('Bitte einen Spielnamen eingeben', 'x'); field.focus(); return; }
    const prizes = customDraft.map(pz => ({ kind: pz.kind, reward: Number(pz.reward) }));
    if (!Number.isSafeInteger(prizes[0].reward) || prizes[0].reward < 1) { toast('Bitte für den 1. Platz eine positive ganze Punktzahl eingeben', 'x'); $('#customReward').focus(); return; }
    const bad = prizes.findIndex(pz => !Number.isSafeInteger(pz.reward));
    if (bad > 0) { toast(`Bitte für ${placeLabel(prizes[bad], bad)} eine ganze Zahl eintragen`, 'x'); $$('#customPlaces input')[bad].focus(); return; }
    S.customGame = { id: 'custom-' + newRequestId(), title, reward: prizes[0].reward, prizes, winner: null };
    persist();
    renderCustomGame();
    $('#customWinner').focus();
  }
  function finishCustomGame() {
    const round = S.customGame, now = Date.now();
    if (!round || round.winner || now >= marketEnd()) return;
    const prizes = customPrizes(round), fields = $$('#customNames input');
    if (!fields[0].value.trim()) { toast('Bitte den Gewinner eingeben', 'x'); fields[0].focus(); return; }
    const results = [], seen = new Set();
    for (const [i, f] of fields.entries()) {
      const typed = f.value.trim(); if (!typed) continue;
      const agent = E.stockId(typed);
      if (seen.has(agent)) { toast(`${typed} steht doppelt in der Liste`, 'x'); f.focus(); return; }
      seen.add(agent);
      results.push({ agent, name: knownNames().find(n => E.stockId(n) === agent) || typed, reward: prizes[i].reward, label: placeLabel(prizes[i], i), kind: prizes[i].kind, place: i + 1 });
    }
    enterMarket(results.map(r => r.name), 'custom', now);
    results.forEach((r, k) => {
      if (k && !r.reward) return;
      const text = k === 0 ? r.name + ' gewinnt „' + round.title + '“.' : r.kind === 'loser' ? r.name + ' verliert „' + round.title + '“.' : r.name + ' wird ' + r.place + '. bei „' + round.title + '“.';
      S.market.events.push({ at: now, type: 'custom', agent: r.agent, pct: r.reward, grp: round.id, lead: k === 0, text });
    });
    round.winner = results[0].name; round.results = results;
    persist();
    renderCustomGame();
    PP_SOUND.play('cash');
  }
  function clearCustomGame() {
    if (S.customGame && !S.customGame.winner && !confirm('Eigenes Spiel abbrechen?')) return;
    S.customGame = null;
    $('#customSetup').reset();
    $('#customResult').reset(); $('#customNames').dataset.k = '';
    renderCustomGame();
    $('#customName').focus();
  }
  const marketNames = list => list.flatMap(p => S.classic.mode === 'teams' ? (p.members || []).filter(m => m.trim()) : [p.name]);
  /* Nach der Kartenprüfung bestimmt die Reihenfolge der Einlösung die Bingo-Plätze. */
  /* all: für neue Codes. Auch ausgeschaltete Vaganten und schon eingelöste Codes sind vergeben. */
  const codePacks = (all = false) => [...(all ? [...S.vag.missions || [], { name: '', items: S.market.events.filter(e => e.code).map(e => ({ code: e.code })) }] : vagPacks()), ...S.bingo.players.filter(p => p.code).map(p => ({ name: p.name, items: [{ code: p.code, type: 'bingo', locked: S.settings.bingoVerify && !p.checked && !p.place, pct: E.bingoPct(p.place || S.bingo.players.filter(x => x.place).length + 1), text: `${p.name} hat ein Bingo eingelöst.` }] }))];
  const codeOpen = id => codePacks().some(p => E.stockId(p.name) === id && p.items.some(m => m.code && !m.locked && !S.market.events.some(e => e.code === m.code)));
  function marketRanking() {
    const now = Math.min(Date.now(), marketEnd());
    const {stocks, events} = S.market;
    return E.ranked(stocks.map((p, i) => {
      return { name: p.name, tone: TONES[i % 6], points: Math.round(E.marketPrice(p.id, events, now, p.joined) * 100) / 100 };
    }));
  }
  function moveMarket(names, type, pct, text, extra = {}) {
    const at = Date.now(); if (!pct || at >= marketEnd()) return;
    enterMarket(names, type, at);
    for (const name of names) S.market.events.push({ at, type, agent: E.stockId(name), pct, text, ...extra });
  }
  /* pt merkt sich Spiel, Runde und Person, damit „Letzte Buchung zurücknehmen“ auch den Classic-Punkt zurücknimmt. */
  const marketClassic = (p, points, id = 'c' + Date.now()) => S.settings.classicMarket && moveMarket(marketNames([p]), 'classic', points * E.MARKET.classicPoint, `${p.name} punktet bei ${game().name}.`,
    { pt: { id, game: S.classic.gameSerial, round: S.classic.round, pid: p.id, points } });
  const clock = t => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  /* Börsenbeträge sind Euro. Ganze Beträge ohne Nachkommastellen, sonst mit zwei. */
  const signed = v => { const r = Math.round(v * 100) / 100, a = Math.abs(r); return (r > 0 ? '+' : r < 0 ? '−' : '±') + (Number.isInteger(a) ? String(a) : a.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })) + ' €'; };
  const signedRound = v => signed(Math.round(v));
  function tickMarket() {
    if (TV) { const raw = localStorage.getItem(SESSION_KEY); if (raw !== tvRaw) { tvRaw = raw; loadSession(); marketAt = 0; } if (current === 'boerse' && !document.hidden && marketDue()) renderMarket(); return; }
    const stocks = S.market.stocks, now = Date.now();
    if (autoOn() && S.settings.autoNews && stocks.length >= 2 && now < marketEnd() && now >= S.market.nextNews) {
      if (S.market.nextNews) {
        const news = E.marketNews(stocks, S.market.events, D.marketNews, now);
        S.market.events.push(news);
        if (current === 'boerse') flash(news.pct > 0 ? 'ok' : 'bad');
      }
      S.market.nextNews = now + (S.market.nextNews ? 15 * 60000 + Math.random() * 10 * 60000 : E.MARKET.firstNews);
      persist();
    }
    tickLive(now);
    renderMarketShortcut();
    if (autoOn() && S.settings.autoTrade && stocks.length >= 2 && now < marketEnd()) {
      const nextTradeIn = () => E.TRADE.every[0] + Math.random() * (E.TRADE.every[1] - E.TRADE.every[0]);
      if (!S.market.nextTrade) { S.market.nextTrade = now + nextTradeIn(); persist(); }
      else if (now >= S.market.nextTrade) {
        const t = E.marketTrade(stocks, S.market.events, now, Math.random, S.market.live);
        if (t) S.market.events.push(t);
        S.market.nextTrade = now + nextTradeIn();
        persist();
      }
    }
    if (document.hidden) return;
    if (current === 'boerse' && marketDue()) renderMarket();
    if (current === 'custom-game') updateCustomMarketStatus();
  }
  let tvRaw = null, marketAt = 0, marketCount = -1, moveAt = -1e9;
  /* Die Kurse werden nur neu gezeichnet, wenn sich etwas tut: neue Buchung, laufende Uhr (Sperre, Duell, Börsenschluss)
     oder eine frische Kursbewegung. Sonst reicht alle 10 Sekunden. */
  function marketDue(now = Date.now()) {
    const m = S.market, wait = oracleFrom() - now;
    return m.events.length !== marketCount || m.live || vagPacks().length || performance.now() - moveAt < 4000
      || (wait > -2000 && wait < 3600e3) || m.stocks.some(p => E.nextRedeem(p.id, m.events, marketEnd()) > now - 2000)
      || Math.abs(now - marketAt) >= (E.NOISE.on ? 2000 : 10000);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && current === 'boerse') renderMarket(); });
  /* Live-Aktionen: Der Laptop steuert die Zeit, der Fernseher zeigt nur an. */
  const nextLiveIn = () => E.LIVE.every[0] + Math.random() * (E.LIVE.every[1] - E.LIVE.every[0]);
  function startLive(kind) {
    const stocks = S.market.stocks, now = Date.now();
    if (!S.settings.extras || S.market.live || now >= marketEnd() || stocks.length < 2) return;
    const envelope = kind === 'auction' ? E.nextEnvelope(S.market.envelope) : null;
    const live = E.startLive(kind, stocks, S.market.events, D.duels, now, E.trueRandom, kind === 'auction' && S.settings.auctionMode === 'sealed', envelope?.value);
    if (!live) return;
    if (envelope) S.market.envelope = envelope.state;
    S.market.live = live; S.market.liveCount = (S.market.liveCount || 0) + 1; S.market.nextLive = now + nextLiveIn();
    persist(); renderMarket();
  }
  /* Tombola: gehört nicht zu den Extras und hat einen eigenen Schalter. */
  const nextRaffleIn = () => E.RAFFLE.every[0] + Math.random() * (E.RAFFLE.every[1] - E.RAFFLE.every[0]);
  function startRaffle() {
    const now = Date.now();
    if (TV || !S.settings.raffle || S.market.live || now >= marketEnd() || S.market.stocks.length < E.RAFFLE.min) return;
    S.market.live = E.startRaffle(now); S.market.nextRaffle = now + nextRaffleIn();
    persist();
    if (current === 'boerse') renderMarket(); else toast('Die Tombola ist offen. Lose gibt es in der Börse.', 'envelope');
  }
  function raffleTicket(el) {
    const L = S.market.live; if (L?.kind !== 'raffle') return;
    const r = E.raffleTicket(L, el.dataset.id, S.market.stocks, S.market.events, Date.now());
    if (r.error) return;
    S.market.live = r.live; persist(); PP_SOUND.play('pop'); renderMarket();
  }
  /* Erst rattern die Namen, dann wird gebucht. So verrät kein Kurs vorher den Gewinner. */
  function drawRaffle() {
    const L = S.market.live, now = Date.now(); if (L?.kind !== 'raffle' || L.spin) return;
    if (E.raffleEntries(L, S.market.stocks, S.market.events, now).length < E.RAFFLE.min) { toast('Für die Ziehung brauchen mindestens zwei Leute ein Los', 'x'); return; }
    L.spin = now; persist(); renderMarket();
  }
  function tickRaffle(L, now) {
    if (!S.settings.raffle) { S.market.live = null; persist(); if (current === 'boerse') renderMarket(); return; }
    if (!L.spin) {
      if (now < L.end) return;
      if (E.raffleEntries(L, S.market.stocks, S.market.events, now).length >= E.RAFFLE.min) { drawRaffle(); return; }
    } else if (now < L.spin + E.RAFFLE.spinMs) return;
    const r = E.raffleResult(L, S.market.stocks, S.market.events, now);
    S.market.live = null;
    if (r) S.market.events.push(...r.events);
    persist();
    if (current === 'boerse') renderMarket();
    if (!r) toast('Tombola ohne Ziehung beendet. Niemand zahlt etwas.', 'clock');
    else if (current !== 'boerse') toast(r.events[0].text, 'trophy');
  }
  function tickLive(now) {
    const L = S.market.live, stocks = S.market.stocks, open = now < marketEnd();
    if (L?.kind === 'raffle' && open) { tickRaffle(L, now); return; }
    if (!L && S.settings.raffle && S.settings.raffleAuto && stocks.length >= E.RAFFLE.min && now + E.RAFFLE.saleMs < marketEnd()) {
      /* Verpasst, weil die App zu war: nicht sofort nachholen. */
      if (!S.market.nextRaffle || now - S.market.nextRaffle > E.RAFFLE.saleMs) { S.market.nextRaffle = now + nextRaffleIn(); persist(); }
      else if (now >= S.market.nextRaffle) { startRaffle(); return; }
    }
    if (L) {
      const gone = L.kind === 'duel' ? !(stocks.some(s => s.id === L.a) && stocks.some(s => s.id === L.b)) : false;
      if (!open || gone) { S.market.live = null; persist(); }
      else if (L.kind === 'duel' && L.acceptedAt == null && now >= L.end) endUnacceptedDuel(now);
      else if (L.kind === 'auction' && L.sealed && now >= L.end) revealAuction();
      else if (L.kind === 'auction' && now >= L.end + E.LIVE.auctionClaim) { S.market.live = null; persist(); toast('Auktion ohne Zuschlag beendet', 'clock'); }
      return;
    }
    if (stocks.length < 2 || !open || !autoOn() || !S.settings.liveAuto) return;
    if (!S.market.nextLive) { S.market.nextLive = now + nextLiveIn(); persist(); return; }
    if (now >= S.market.nextLive) startLive((S.market.liveCount || 0) % 3 === 2 ? 'auction' : 'duel');
  }
  function endUnacceptedDuel(now, declined = false) {
    const live = S.market.live;
    if (live?.kind !== 'duel' || live.acceptedAt != null || now >= marketEnd()) return;
    S.market.events.push(...E.duelTimeout(live, S.market.stocks, now, declined && now < live.end));
    S.market.live = null;
    persist();
    if (current === 'boerse') renderMarket();
  }
  function acceptDuel() {
    const live = S.market.live, now = Date.now();
    if (live?.kind !== 'duel' || live.acceptedAt != null || now >= marketEnd()) return;
    if (now >= live.end) { endUnacceptedDuel(now); return; }
    live.acceptedAt = now;
    persist();
    renderMarket();
  }
  function finishDuel(id) {
    const L = S.market.live; if (L?.kind !== 'duel' || L.acceptedAt == null || Date.now() >= marketEnd()) return;
    const r = E.duelResult(L, id, S.market.stocks, S.market.events, Date.now());
    if (r.error) return;
    S.market.events.push(...r.events); S.market.live = null; persist(); renderMarket(); flash('ok');
  }
  function bookAuction(result) {
    S.market.events.push(result.event);
    S.market.live = null;
    persist(); renderMarket(); flash(result.net < 0 ? 'bad' : 'ok');
  }
  function finishAuction() {
    const L = S.market.live; if (L?.kind !== 'auction') return;
    const who = $('#auctionWho')?.value, bid = $('#auctionBid')?.value || '';
    const r = E.auctionResult(L, who, bid, S.market.stocks, S.market.events, Date.now());
    if (r.error) {
      const name = S.market.stocks.find(s => s.id === who)?.name || '';
      toast(r.error === 'max' ? `${name} kann höchstens ${E.euro(r.max)} bieten` : r.error === 'bid' ? 'Bitte das Gebot in Euro eintragen' : 'Bitte auswählen, wer geboten hat', 'x');
      $('#auctionBid')?.focus(); return;
    }
    bookAuction(r);
  }
  /* Verdeckte Auktion: Gebot geheim abgeben, am Ende wertet die App selbst aus. */
  function sealedSubmit() {
    const L = S.market.live; if (L?.kind !== 'auction' || !L.sealed) return;
    const who = $('#sealedWho')?.value, field = $('#sealedBid'), bid = field?.value || '';
    const r = E.sealedBid(L, who, bid, S.market.stocks, S.market.events, Date.now());
    const name = S.market.stocks.find(s => s.id === who)?.name || '';
    if (r.error === 'closed') { revealAuction(); toast('Die Gebotszeit ist abgelaufen', 'clock'); return; }
    if (r.error) { toast(r.error === 'max' ? `${name} kann höchstens ${E.euro(r.max)} bieten` : r.error === 'bid' ? 'Bitte ein Gebot in Euro eintippen' : 'Bitte zuerst den Namen wählen', 'x'); field?.focus(); return; }
    S.market.live = r.live; persist(); field.value = ''; toast(`Gebot von ${name} ist verdeckt abgegeben`, 'check'); PP_SOUND.play('pop');
    const sel = $('#sealedWho'), next = [...sel.options].find(o => !r.live.bids[o.value]); if (next) sel.value = next.value;
    renderMarket();
  }
  function revealAuction() {
    const L = S.market.live; if (L?.kind !== 'auction' || !L.sealed) return;
    const r = E.sealedResult(L, S.market.stocks, S.market.events, Date.now());
    S.market.live = null;
    if (!r) { persist(); renderMarket(); toast('Auktion ohne Gebote beendet', 'clock'); return; }
    bookAuction(r);
  }
  const auctionTitle = () => 'Ein geheimer Umschlag';
  let arenaKey = null, raffleSpin = 0;
  function renderRaffle(L, box, stocks, now) {
    const key = L.id + (L.spin ? ':spin' : ''), list = E.raffleEntries(L, stocks, S.market.events, now), of = new Map(list.map(x => [x.id, x]));
    if (arenaKey !== key) {
      arenaKey = key; box.hidden = false; box.className = 'market-arena raffle' + (L.spin ? ' spinning' : '');
      const head = title => `<div class="arena-head"><span class="arena-badge">${icon('envelope')}Tombola</span><div class="arena-vs"><b>${title}</b></div></div>`;
      clearInterval(raffleSpin);
      if (L.spin) {
        box.innerHTML = head('Wer wird gezogen?') + '<div class="raffle-name" id="raffleName">Trommelwirbel</div>';
        const pool = list.flatMap(x => Array(x.n).fill(x.name)); let i = 0;
        const roll = () => { const el = $('#raffleName'); if (!el) { clearInterval(raffleSpin); return; } el.textContent = pool[i++ % pool.length]; };
        if (S.settings.motion && pool.length) { roll(); raffleSpin = setInterval(roll, 120); }
        PP_SOUND.play('gong');
      } else {
        box.innerHTML = head('1 Los = 1 €') + `<div class="arena-body"><p class="arena-game">${TV ? 'Holt euch am Laptop eure Lose!' : 'Tippt auf euren Namen: ein Tipp, ein Los.'} Im Umschlag steckt Geld oder eine Niete.</p>
          <div class="arena-meter"><div class="arena-bar"><i></i></div><span class="arena-time"></span></div><p class="arena-note">Höchstens ${E.RAFFLE.max} Lose. Bezahlt wird erst bei der Ziehung. Wer noch kein Geld hat, bekommt ein Freilos.</p></div>
          <div class="arena-controls"><button class="btn btn-gold" data-action="raffle-draw">Jetzt ziehen</button><button class="link-btn" data-action="live-cancel">Abbrechen</button></div>
          <div class="raffle-names" id="raffleNames"></div>`;
      }
      fillIcons(box);
    }
    if (L.spin) return;
    const tag = TV ? 'span' : 'button', html = (TV ? stocks.filter(s => of.has(s.id)) : stocks).map(s => { const x = of.get(s.id);
      return `<${tag} class="raffle-chip${x ? ' on' : ''}"${TV ? '' : ` type="button" data-action="raffle-ticket" data-id="${esc(s.id)}"`}><b>${esc(s.name)}</b><small>${x ? `${x.cost ? `${x.n} ${x.n === 1 ? 'Los' : 'Lose'}` : 'Freilos'} · ${x.chance} %` : 'kein Los'}</small></${tag}>`; }).join('');
    const names = $('#raffleNames');
    if (names.dataset.k !== html) {
      const focus = names.contains(document.activeElement) ? document.activeElement.dataset.id : null;
      names.innerHTML = html; names.dataset.k = html;
      if (focus) [...names.children].find(b => b.dataset.id === focus)?.focus();
    }
    const left = Math.max(0, L.end - now);
    box.querySelector('.arena-bar i').style.width = (left / (L.end - L.start) * 100).toFixed(1) + '%';
    box.querySelector('.arena-time').textContent = `Losverkauf: noch ${waitText(left)}`;
    $('[data-action="raffle-draw"]').disabled = list.length < E.RAFFLE.min;
  }
  function renderArena(now, open) {
    const L = S.market.live, box = $('#marketArena'), stocks = S.market.stocks;
    $('#liveStart').hidden = TV || !S.settings.extras || !open || stocks.length < 2 || !!L;
    $('[data-action="live-raffle"]').hidden = TV || !S.settings.raffle || !open || stocks.length < E.RAFFLE.min || !!L;
    const auto = autoOn() && S.settings.liveAuto;
    $('#liveNext').textContent = auto && S.market.nextLive > now ? `Nächste automatisch in ca. ${Math.max(1, Math.round((S.market.nextLive - now) / 60000))} Min` : auto ? '' : 'Automatik aus (Einstellungen)';
    if (!L || !open) { if (arenaKey) { box.hidden = true; box.replaceChildren(); arenaKey = null; } return; }
    if (L.kind === 'raffle') { renderRaffle(L, box, stocks, now); return; }
    const name = id => esc(stocks.find(s => s.id === id)?.name || id);
    const bidders = stocks;
    const accepted = L.kind === 'duel' && L.acceptedAt != null;
    const key = L.id + (accepted ? ':accepted' : '');
    if (arenaKey !== key) {
      arenaKey = key; box.hidden = false; box.className = 'market-arena ' + L.kind;
      const body = (game, note) => `<div class="arena-body"><p class="arena-game">${game}</p><div class="arena-meter"><div class="arena-bar"><i></i></div><span class="arena-time"></span></div><p class="arena-note">${note}</p></div>`;
      const prize = 'Im Umschlag steckt ein geheimer Geldbetrag. Wer am meisten bietet, zahlt sein Gebot und bekommt den Inhalt. ' + (S.settings.auctionBlank ? 'Er kann auch leer sein!' : 'Mindestens das Gebot kommt zurück.');
      const limit = `Höchstens ${E.euro(E.auctionLimit())} und nie mehr, als du hast.`;
      if (L.kind === 'auction' && L.sealed) {
        box.innerHTML = `<div class="arena-head"><span class="arena-badge">${icon('envelope')}Verdeckte Auktion</span><div class="arena-vs"><b>${auctionTitle(L)}</b></div></div>
          ${body(prize, limit + ' Gebt am Laptop in der Börse geheim ab. Ein neues Gebot ersetzt das alte.')}
          <div class="arena-bids" id="arenaBids"></div>
          <div class="arena-controls"><select class="input" id="sealedWho" aria-label="Wer bietet?">${bidders.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select><input class="input" id="sealedBid" type="password" inputmode="decimal" autocomplete="off" placeholder="Gebot in € (geheim)" aria-label="Gebot in Euro, verdeckt"><button class="btn btn-ice" data-action="sealed-bid">Verdeckt abgeben</button><button class="btn btn-gold" data-action="sealed-reveal">Aufdecken</button><button class="link-btn" data-action="live-cancel">Abbrechen</button></div>`;
        fillIcons(box);
      } else
      box.innerHTML = L.kind === 'duel'
        ? `<div class="arena-head"><span class="arena-badge">${icon('users')}Blitz-Duell</span><div class="arena-vs"><b>${name(L.a)}</b><span>gegen</span><b>${name(L.b)}</b></div></div>
          ${body(esc(L.game), accepted
            ? `Spielt das Duell ohne Zeitlimit zu Ende. Tragt danach den Sieger ein. ${S.settings.duelLoss ? `Er bekommt ${E.euro(E.LIVE.duelStake)} vom Verlierer. Hat der zu wenig, zahlt die Bank den Rest.` : `Er bekommt ${E.euro(E.LIVE.duelStake)}, niemand verliert etwas.`}`
            : `Die drei Minuten sind die Annahmefrist. Keine Lust? Einfach ablehnen, niemand verliert etwas.`)}
          <div class="arena-controls">${accepted
            ? `<button class="btn btn-ice" data-action="duel-win" data-id="${esc(L.a)}">${name(L.a)} gewinnt</button><button class="btn btn-ice" data-action="duel-win" data-id="${esc(L.b)}">${name(L.b)} gewinnt</button>`
            : `<button class="btn btn-ice" data-action="duel-accept">Annehmen</button><button class="btn btn-ghost" data-action="duel-decline">Ablehnen</button>`}</div>`
        : `<div class="arena-head"><span class="arena-badge">${icon('envelope')}Auktion</span><div class="arena-vs"><b>${auctionTitle(L)}</b></div></div>
          ${body(prize, limit + ' Bietet laut. Die Spielleitung trägt das höchste Gebot in der Börse ein.')}
          <div class="arena-controls"><select class="input" id="auctionWho" aria-label="Wer hat am meisten geboten?">${bidders.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select><input class="input" id="auctionBid" inputmode="decimal" autocomplete="off" placeholder="Gebot in €" aria-label="Gebot in Euro"><button class="btn btn-gold" data-action="auction-win">Zuschlag</button><button class="link-btn" data-action="live-cancel">Keiner hat geboten</button></div>`;
      fillIcons(box);
    }
    if (L.sealed) {
      const done = L.bids || {}, html = bidders.map(s => `<span class="${done[s.id] ? 'done' : ''}">${done[s.id] ? '✓' : '…'} ${esc(s.name)}</span>`).join('');
      const bidBox = $('#arenaBids'); if (bidBox && bidBox.dataset.k !== html) { bidBox.innerHTML = html; bidBox.dataset.k = html; }
    }
    const total = L.end - L.start, left = L.end - (accepted ? L.acceptedAt : now), bidding = L.kind === 'auction' && !L.sealed && left <= 0;
    box.classList.toggle('closing', bidding);
    box.querySelector('.arena-bar i').style.width = (Math.max(0, Math.min(1, left / total)) * 100).toFixed(1) + '%';
    box.querySelector('.arena-time').textContent = L.kind === 'duel' ? (accepted ? `Angenommen · Restzeit steht bei ${waitText(left)}` : `Annehmen: noch ${waitText(Math.max(0, left))}`) : L.sealed ? `Gebote abgeben! Noch ${waitText(Math.max(0, left))} · ${Object.keys(L.bids || {}).length} von ${bidders.length} haben geboten` : left > 0 ? `Bietet jetzt! Noch ${waitText(left)}` : 'Zuschlag: Wer hat am meisten geboten?';
  }
  function renderMarket() {
    marketAt = Date.now(); marketCount = S.market.events.length;
    const stocks = S.market.stocks, vag = vagPacks().length > 0, now = Math.min(Date.now(), marketEnd()), open = Date.now() < marketEnd(), events = S.market.events;
    $('#marketEmpty').hidden = stocks.length > 0;
    $('#marketLive').hidden = !stocks.length;
    $('#marketForm').hidden = !codePacks().length;
    $('[data-action="market-ceremony"]').hidden = stocks.length < 2;
    $('[data-action="market-undo"]').hidden = !open || !events.some(e => (e.code || e.grp || e.pt) && !E.duelSkipped(e));
    $('[data-action="merge-open"]').hidden = TV || !open || stocks.length < 2 || !!S.market.live;
    if (stocks.length < 2 || S.market.live) $('#mergePick').hidden = true;
    $('[data-action="oracle-open"]').hidden = TV || !stocks.length;
    renderOracleLock();
    renderArena(now, open);
    /* Orakel und Siegerehrung: in der letzten halben Stunde und danach vorne, sonst unter „Mehr“. */
    const soon = 30 * 60000, late = !open || Date.now() >= oracleFrom() - soon || marketEnd() - Date.now() <= soon, place = late ? $('.market-buttons') : $('#marketMoreRow');
    for (const a of ['oracle-open', 'market-ceremony']) { const btn = $(`[data-action="${a}"]`); if (btn.parentElement !== place) place.append(btn); }
    $('#marketMore').hidden = TV || ![...$('#marketMoreRow').children].some(x => !x.hidden);
    renderHistory(stocks, events);
    $('#caughtBtn').hidden = TV || !(vagPacks().length && S.vag.expose);
    $('#caughtBtn').disabled = !open;
    if (!stocks.length) { $('#marketClock').textContent = 'PartyPrint Börse'; $('#marketGrid').replaceChildren(); $('#marketGrid').dataset.k = ''; renderTicker([]); return; }
    const left = !vag ? 0 : Math.max(0, Math.floor((marketEnd() - Date.now()) / 1000));
    $('#marketClock').textContent = !vag ? 'Börse geöffnet' : open ? `Börsenschluss in ${Math.floor(left / 3600)}:${pad(Math.floor(left / 60) % 60)}:${pad(left % 60)}` : 'Börse geschlossen';
    $('#marketCode').disabled = $('[data-action="market-code"]').disabled = !open;
    const shown = events.filter(e => e.type !== 'trade' && (e.type !== 'raffle' || e.lead)), last = shown[shown.length - 1], lastStock = last && stocks.find(p => p.id === last.agent);
    renderTicker(autoOn() && S.settings.autoTrade ? events.filter(e => e.type === 'trade' && e.at <= now).slice(-10) : []);
    const riskDown = last?.type === 'risk' && (last.outcome === 'crash' || last.outcome === 'fall');
    const own = last && ['risk', 'duel', 'auction', 'raffle'].includes(last.type);
    const line = last ? `${clock(last.at)} Uhr · ${own ? last.text : `${last.type === 'code' ? (lastStock?.name || 'Jemand') + ' hat eine Mission geschafft.' : last.text} ${signed(last.pct)}`}` : 'Die Börse ist eröffnet.';
    if ($('#marketNews').textContent !== line) $('#marketNews').textContent = line;
    marketAlert(events);
    $('#marketKind').textContent = !last ? 'Börse' : { code: 'Mission', classic: 'Classic', bingo: 'Bingo', risk: 'Risiko', duel: 'Duell', auction: 'Auktion', raffle: 'Tombola', custom: 'Eigenes Spiel', caught: 'Enttarnt' }[last.type] || 'Eilmeldung';
    $('#marketNews').parentElement.dataset.dir = !last ? '' : last.type === 'risk' ? (riskDown ? 'down' : 'up') : last.type === 'duel' ? (last.outcome === 'win' || last.outcome === 'loss' ? 'up' : '') : last.pct > 0 ? 'up' : last.pct < 0 ? 'down' : '';
    /* Gemeinsame Zeit- und Kursachse, damit man die Aktien vergleichen kann.
       Der teure Kursverlauf wird nur neu berechnet, wenn eine Buchung dazukommt oder 20 Sekunden vergangen sind.
       Jede Sekunde kommt nur der aktuelle Punkt dazu. */
    const t0 = Math.min(now - 60000, ...stocks.map(p => p.joined)), W = 300, H = 100;
    const histKey = stocks.map(p => p.id + p.joined).join() + '|' + events.length + '|' + (events[events.length - 1]?.at || 0) + '|' + Math.floor(now / 20000);
    if (chartCache.key !== histKey) {
      chartCache.key = histKey;
      chartCache.rows = stocks.map(p => {
        const from = Math.min(p.joined, now), times = Array.from({ length: 91 }, (_, i) => t0 + (now - t0) * i / 90).filter(t => t > from && t < now);
        for (const e of events) if (e.at > from && e.at <= now && (e.agent === null || e.agent === p.id)) times.push(e.at - 1, e.at);
        times.push(from); times.sort((a, b) => a - b);
        const marks = events.filter(e => e.agent === p.id && e.at > p.joined && e.at <= now && e.type !== 'news' && e.type !== 'trade' && !E.duelSkipped(e)).slice(-12)
          .map(e => ({ e, v: E.marketPrice(p.id, events, e.at, p.joined) }));
        return { id: p.id, points: times.map(t => [t, E.marketPrice(p.id, events, t, p.joined)]), marks };
      });
    }
    const rows = stocks.map((p, k) => {
      const c = chartCache.rows[k], price = E.marketPrice(p.id, events, now, p.joined);
      const points = c.points.filter(([t]) => t < now); points.push([now, price]);
      return { p, points, price, marks: c.marks };
    });
    const all = rows.flatMap(r => r.points.map(x => x[1])), lo = Math.min(0, ...all), hi = Math.max(20, ...all) * 1.08;
    const x = t => (t - t0) / (now - t0) * W, y = v => H - (v - lo) / (hi - lo) * H;
    const ranks = E.ranked(rows.map(r => ({ id: r.p.id, points: Math.round(r.price * 100) })));
    const grid = $('#marketGrid'), cols = String(stocks.length <= 4 ? 2 : stocks.length <= 6 ? 3 : 4);
    if (grid.dataset.cols !== cols) grid.dataset.cols = cols;
    const cardKey = stocks.map(p => p.id + ':' + p.name).join('|');
    if (grid.dataset.k !== cardKey || grid.children.length !== stocks.length) {
      grid.dataset.k = cardKey;
      grid.innerHTML = stocks.map(p => {
        const g = 'g-' + p.id.replace(/[^a-z0-9]/gi, '_');
        return `<article class="stock" data-id="${esc(p.id)}">
        <header><span class="stock-rank"></span><b>${esc(p.name)}</b><span class="stock-change"></span></header>
        <div class="stock-price"></div>
        <div class="chart"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Kursverlauf von ${esc(p.name)}"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="g0"/><stop offset="1" class="g1"/></linearGradient></defs><path class="area" fill="url(#${g})"/><line x1="0" x2="${W}"/><path class="curve"/></svg><span class="marks" style="display:contents"></span><i class="now"></i></div>
        <div class="cooldown" role="progressbar" aria-label="Sperre bis zum nächsten Code" aria-valuemin="0" aria-valuemax="100" hidden><i></i></div>
        <footer><span></span><span></span><span></span></footer></article>`;
      }).join('');
      cardEls.clear();
      for (const el of grid.children) cardEls.set(el.dataset.id, {
        el, rank: el.querySelector('.stock-rank'), change: el.querySelector('.stock-change'), price: el.querySelector('.stock-price'),
        area: el.querySelector('.area'), line: el.querySelector('line'), curve: el.querySelector('.curve'), marks: el.querySelector('.marks'),
        now: el.querySelector('.now'), cool: el.querySelector('.cooldown'), foot: el.querySelectorAll('footer span')
      });
    }
    const put = (el, prop, v) => { if (el[prop] !== v) el[prop] = v; };
    const attr = (el, name, v) => { if (v == null) { if (el.hasAttribute(name)) el.removeAttribute(name); } else if (el.getAttribute(name) !== v) el.setAttribute(name, v); };
    const pos = (t, v) => `left:${(x(t) / W * 100).toFixed(2)}%;top:${(y(v) / H * 100).toFixed(2)}%`;
    for (const { p, points, price, marks } of rows) {
      const c = cardEls.get(p.id); if (!c) continue;
      const change = price - E.MARKET.start, dir = Math.round(change) > 0 ? 'up' : Math.round(change) < 0 ? 'down' : 'flat', rank = ranks.find(r => r.id === p.id).rank;
      const next = E.nextRedeem(p.id, events, marketEnd()), wait = open && next > now;
      const path = points.map(([t, v], i) => (i ? 'L' : 'M') + x(t).toFixed(1) + ' ' + y(v).toFixed(1)).join('');
      const rankMove = trackRank(p.id, rank);
      put(c.el, 'className', `stock ${dir}${rank === 1 ? ' is-first' : ''}${moveClass(p.id)}`);
      put(c.rank, 'className', 'stock-rank' + (rankMove ? ' moved ' + rankMove.dir : ''));
      attr(c.rank, 'style', rankMove ? `animation-delay:-${rankMove.age}ms` : null);
      put(c.rank, 'textContent', rank + '.');
      put(c.change, 'textContent', `${dir === 'up' ? '▲' : dir === 'down' ? '▼' : '■'} ${signedRound(change)}`);
      put(c.price, 'textContent', money(shownPrice(p.id, price)));
      attr(c.price, 'style', moveStyle(p.id) || null);
      attr(c.curve, 'd', path);
      attr(c.area, 'd', path + `L${x(now).toFixed(1)} ${H}L${x(points[0][0]).toFixed(1)} ${H}Z`);
      attr(c.line, 'y1', y(E.MARKET.start).toFixed(1)); attr(c.line, 'y2', y(E.MARKET.start).toFixed(1));
      const markHtml = marks.map(({ e, v }) => `<i class="mark ${e.type}${e.type === 'risk' ? ' ' + (e.outcome === 'crash' || e.outcome === 'fall' ? 'down' : 'up') : ''}" style="${pos(e.at, v)}" title="${clock(e.at)} Uhr"></i>`).join('');
      if (c.marks.dataset.k !== markHtml) { c.marks.innerHTML = markHtml; c.marks.dataset.k = markHtml; }
      attr(c.now, 'style', pos(now, price));
      put(c.cool, 'hidden', !wait);
      if (wait) { const done = 100 - (next - now) / E.MARKET.cooldown * 100; attr(c.cool, 'aria-valuenow', String(Math.round(done))); c.cool.firstChild.style.width = done.toFixed(1) + '%'; }
      put(c.foot[0], 'textContent', clock(t0));
      put(c.foot[1], 'textContent', !open ? 'Schlusskurs' : wait ? 'Nächster Code in ' + waitText(next - now) : codeOpen(p.id) ? 'Code möglich' : '');
      put(c.foot[2], 'textContent', clock(now));
    }
  }
  const chartCache = { key: '', rows: [] }, cardEls = new Map();
  /* Bewegte Kurse: Ändert sich ein Kurs, zählt die Zahl hoch oder runter und die Karte leuchtet kurz.
     Die Karten bleiben stehen und werden nur gezielt geändert; die negative Verzögerung hält laufende Animationen im Takt. */
  const money = v => v.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const priceMoves = {}, rankMoves = {}, MOVE_MS = 1400;
  function shownPrice(id, price) {
    const m = priceMoves[id], t = performance.now();
    if (!m) { priceMoves[id] = { from: price, to: price, t0: 0 }; return price; }
    if (Math.abs(m.to - price) >= .005) { moveAt = t; const cur = shownPrice.at(m, t); Object.assign(m, { from: cur, to: price, t0: S.settings.motion ? t : 0 }); requestAnimationFrame(animatePrices); }
    return shownPrice.at(m, t);
  }
  shownPrice.at = (m, t) => { const k = Math.min(1, (t - m.t0) / MOVE_MS); return m.from + (m.to - m.from) * (1 - Math.pow(1 - k, 3)); };
  const moving = id => { const m = priceMoves[id]; return m && performance.now() - m.t0 < MOVE_MS && Math.abs(m.to - m.from) >= .005 ? m : null; };
  const moveClass = id => { const m = moving(id); return m ? (m.to > m.from ? ' pulse-up' : ' pulse-down') : ''; };
  const moveStyle = id => { const m = moving(id); return m ? ` style="animation-delay:-${Math.round(performance.now() - m.t0)}ms"` : ''; };
  function animatePrices() {
    let busy = false;
    for (const [id, m] of Object.entries(priceMoves)) {
      if (!moving(id)) continue;
      busy = true;
      const el = document.querySelector(`#marketGrid .stock[data-id="${CSS.escape(id)}"] .stock-price`);
      if (el) el.textContent = money(shownPrice.at(m, performance.now()));
    }
    for (const [id, m] of Object.entries(priceMoves)) if (!moving(id)) { const el = document.querySelector(`#marketGrid .stock[data-id="${CSS.escape(id)}"] .stock-price`); if (el) el.textContent = money(m.to); }
    if (busy) requestAnimationFrame(animatePrices);
  }
  function trackRank(id, rank) {
    const r = rankMoves[id], now = performance.now();
    if (!r) { rankMoves[id] = { rank, t0: 0, dir: '' }; return null; }
    if (r.rank !== rank) { Object.assign(r, { dir: rank < r.rank ? 'up' : 'down', rank, t0: S.settings.motion ? now : 0 }); moveAt = now; }
    return r.t0 && now - r.t0 < 2400 ? { dir: r.dir, age: Math.round(now - r.t0) } : null;
  }
  /* Mitternachts-Countdown: die letzten 60 Sekunden klein, die letzten 10 groß, dann Feuerwerk.
     Zum Ausprobieren gibt es in den Einstellungen einen 15-Sekunden-Test, der auch auf dem Fernseher läuft. */
  let cdShown = '', cdParty = 0;
  function tickCountdown() {
    const now = Date.now(), d = new Date(now), test = S.market.countdownTest || 0;
    if (test && now > test + 40000) { S.market.countdownTest = 0; if (!TV) persist(); }
    const real = new Date(d.getFullYear() + 1, 0, 1).getTime(), past = new Date(d.getFullYear(), 0, 1).getTime();
    const target = test && now <= test + 40000 ? test : real, since = target === test ? now - test : now - past;
    const year = target === test ? d.getFullYear() + (d.getMonth() === 11 ? 1 : 0) : new Date(target).getFullYear();
    const left = target - now, on = S.settings.countdown || !!test;
    let box = $('#countdown');
    let state = '';
    if (on && since >= 0 && since < 40000) state = 'party';
    else if (on && left > 0 && left <= 10000) state = 'big:' + Math.ceil(left / 1000);
    else if (on && left > 0 && left <= 60000) state = 'small:' + Math.ceil(left / 1000);
    if (state === cdShown) return;
    cdShown = state;
    document.body.classList.toggle('cd-party', state === 'party');
    if (!state) { box?.classList.add('out'); setTimeout(() => { if (!cdShown) $('#countdown')?.remove(); }, 500); return; }
    if (!box) { box = document.createElement('div'); box.id = 'countdown'; box.setAttribute('role', 'timer'); box.setAttribute('aria-live', 'assertive'); document.body.append(box); }
    box.classList.remove('out');
    const [kind, n] = state.split(':');
    box.className = 'countdown ' + kind;
    if (kind === 'small') { box.innerHTML = `<span>Noch</span><b>${n}</b><span>Sekunden bis ${year}</span>`; }
    else if (kind === 'big') { box.innerHTML = `<div class="cd-ring"><b>${n}</b></div><span class="cd-label">bis ${year}</span>`; PP_SOUND.play(n === '1' ? 'tickBig' : 'tick'); }
    else {
      box.innerHTML = `<div class="cd-party"><small>Frohes neues Jahr</small><b>${year}</b><span>Prost! Auf ein großartiges ${year}.</span></div>`;
      if (cdParty !== target) { cdParty = target; PP_SOUND.play('midnight'); if (S.settings.motion) { FX.show(30000, true); } }
      box.addEventListener('click', () => { box.classList.add('out'); }, { once: true });
    }
  }
  /* Großer Alarm bei Risiko-Codes: auf dem Laptop und im Fernseher-Fenster, jeweils nur einmal pro Ereignis. */
  let alertSeen = null, liveSeen = '';
  function marketAlert(events) {
    const big = events.filter(e => (e.type === 'risk' && e.agent) || (['duel', 'auction', 'raffle'].includes(e.type) && e.lead && !E.duelSkipped(e)));
    const last = big[big.length - 1], L = S.market.live;
    const key = e => `${e.type}|${e.at}|${e.agent}|${e.grp || e.code || ''}`;
    if (alertSeen === null) { alertSeen = new Set(big.map(key)); liveSeen = L?.id || ''; return; }
    if (L && L.id !== liveSeen) {
      liveSeen = L.id;
      if (Date.now() - L.start < 20000) {
        const name = id => S.market.stocks.find(s => s.id === id)?.name || '';
        L.kind === 'duel' ? showAlert('gold', '⚔', 'BLITZ-DUELL', `${name(L.a)} gegen ${name(L.b)}`, 'Am Laptop annehmen oder ablehnen')
          : L.kind === 'raffle' ? showAlert('gold', '✦', 'TOMBOLA', 'Der Losverkauf ist offen', 'Ein Los kostet 1 €. Holt sie euch am Laptop.')
          : showAlert('gold', '✉', L.sealed ? 'VERDECKTE AUKTION' : 'AUKTION', auctionTitle(L), L.sealed ? 'Gebt euer Gebot geheim am Laptop ab' : 'Bietet laut in Euro');
      }
    }
    if (!last || alertSeen.has(key(last))) return;
    big.forEach(e => alertSeen.add(key(e)));
    if (Date.now() - last.at > 20000) return;
    const name = id => S.market.stocks.find(s => s.id === id)?.name || '';
    if (last.type === 'risk') {
      const kind = { crash: ['BÖRSENCRASH', 'Alle Kurse fallen'], fall: ['ABSTURZ', `${name(last.agent)} stürzt ab`], win: ['VOLLTREFFER', `${name(last.agent)} räumt ab`], rally: ['RALLYE', 'Alle Kurse steigen'] }[last.outcome];
      if (!kind) return;
      const bad = last.outcome === 'crash' || last.outcome === 'fall';
      showAlert(bad ? 'bad' : 'good', bad ? '▼' : '▲', kind[0], kind[1], last.text.replace(/^.*?\(/, '').replace(/\)$/, ''));
    } else if (last.type === 'duel') {
      const loser = events.find(e => e.grp === last.grp && e !== last);
      showAlert('good', '▲', 'DUELL-SIEG', `${name(last.agent)} schlägt ${name(loser?.agent)}`, loser?.pct ? `${E.euro(last.euro)} wandern zu ${name(last.agent)}` : `${signed(last.euro)} für ${name(last.agent)}`);
    } else if (last.type === 'raffle') {
      showAlert(last.value ? 'good' : 'gold', '✦', !last.value ? 'NIETE!' : last.value >= 15 ? 'JACKPOT!' : 'GEWONNEN!', last.value ? `${name(last.agent)} gewinnt ${E.euro(last.value)}` : `${name(last.agent)} zieht eine Niete`, last.value ? 'Glückwunsch! Alle anderen Lose verfallen.' : 'Der Umschlag war leer. Pech gehabt!');
    } else {
      const title = !last.value && last.euro < 0 ? 'NIETE' : last.value >= 14 ? 'JACKPOT!' : last.euro > 0 ? 'GEWINN!' : last.euro < 0 ? 'ZU VIEL GEBOTEN' : 'GELD ZURÜCK';
      const detail = `Im Umschlag: ${last.value ? E.euro(last.value) : 'nichts'} · ${signed(last.euro)}`;
      showAlert(!last.euro ? 'gold' : last.euro < 0 ? 'bad' : 'good', '✉', title, `${name(last.agent)} hat ${E.euro(last.bid)} geboten`, detail);
    }
  }
  function showAlert(tone, glyph, title, sub, small) {
    $('.market-alert')?.remove();
    const sound = tone === 'bad' ? 'crash' : tone === 'good' ? 'win' : 'gong';
    if (!S.settings.alerts) { PP_SOUND.play(sound); return; }
    const el = document.createElement('div');
    el.className = `market-alert ${tone}`;
    el.setAttribute('role', 'alert');
    el.innerHTML = `<div class="market-alert-box"><span class="market-alert-icon">${esc(glyph)}</span><b>${esc(title)}</b><span>${esc(sub)}</span><small>${esc(small)}</small></div>`;
    document.body.append(el);
    PP_SOUND.play(sound);
    if (tone === 'bad' && S.settings.shake) document.body.classList.add('quake');
    else if (S.settings.motion && tone === 'good') { const r = el.querySelector('b').getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 90 }); }
    el.addEventListener('click', () => el.remove());
    setTimeout(() => document.body.classList.remove('quake'), 900);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 600); }, TV ? 7000 : 4500);
  }
  let tickerKey = '';
  function renderTicker(trades) {
    const box = $('#marketTicker'), key = trades.map(t => t.trader).join();
    box.hidden = !trades.length;
    if (!trades.length) { box.replaceChildren(); tickerKey = ''; return; }
    if (key === tickerKey) return;
    tickerKey = key;
    const items = trades.slice().reverse().map(t => `<span class="${t.pct > 0 ? 'up' : 'down'}"><i>${t.pct > 0 ? '▲' : '▼'}</i>${esc(t.text)} <b>${signed(t.pct)}</b></span>`).join('');
    box.innerHTML = `<b class="ticker-label">Handel</b><div class="ticker-window"><div class="ticker-track">${items}${items}</div></div>`;
    box.style.setProperty('--ticker-time', Math.max(20, trades.length * 7) + 's');
  }
  const waitText = ms => { const s = Math.ceil(ms / 1000); return s >= 60 ? `${Math.floor(s / 60)}:${pad(s % 60)} Min` : `${s} Sek`; };
  /* Rückgängig: nimmt die letzte Code-, Live- oder Spielbuchung zurück. */
  function undoCode() {
    const events = S.market.events, i = events.map(e => !!(e.code || e.pt || (e.grp && e.lead && !E.duelSkipped(e)))).lastIndexOf(true);
    if (i < 0) return;
    const e = events[i], stock = S.market.stocks.find(s => s.id === e.agent);
    if (e.pt) {
      const same = events.filter(x => x.pt?.id === e.pt.id), c = S.classic, people = new Map(same.map(x => [x.pt.pid, x.pt]));
      const who = [...new Set(same.map(x => S.market.stocks.find(s => s.id === x.agent)?.name || 'Unbekannt'))].join(', ');
      if (!confirm(`Classic-Punkte von ${who} (${clock(e.at)} Uhr) zurücknehmen?`)) return;
      S.market.events = events.filter(x => x.pt?.id !== e.pt.id);
      const running = c.started && c.gameSerial === e.pt.game;
      if (running) for (const pt of people.values()) {
        c.scores[pt.pid] = Math.max(0, score(pt.pid) - pt.points);
        if (!c.finished && c.round === pt.round && c.roundScores?.[pt.pid]) c.roundScores[pt.pid] = Math.max(0, c.roundScores[pt.pid] - pt.points);
      }
      persist(); renderMarket(); toast(running ? 'Punkte bei Classic und Börse zurückgenommen' : 'Börsenpunkte zurückgenommen', 'check'); return;
    }
    if (e.grp) {
      const label = { duel: 'Duell', auction: 'Auktion', raffle: 'Tombola', custom: 'Eigenes Spiel' }[e.type];
      if (!confirm(`${label} von ${clock(e.at)} Uhr zurücknehmen? „${e.text}“`)) return;
      S.market.events = events.filter(x => x.grp !== e.grp);
      if (e.type === 'custom' && S.customGame?.id === e.grp) { S.customGame.winner = null; S.customGame.results = null; $('#customNames').dataset.k = ''; }
      persist(); renderMarket(); toast(`${label} zurückgenommen`, 'check'); return;
    }
    if (!confirm(`Code ${e.code} von ${stock?.name || 'Unbekannt'} (${e.type === 'risk' ? 'Risiko' : e.type === 'caught' ? 'Enttarnt ' + signed(e.pct) : signed(e.pct)}, ${clock(e.at)} Uhr) zurücknehmen? Danach ist der Code wieder frei.`)) return;
    S.market.events = events.filter(x => x !== e && x.risk !== e.code);
    if (e.type === 'caught') { const pk = (S.vag.missions || []).find(p => p.items.some(m => m.code === e.code)); if (pk) setCaught(pk.id, pk.items.findIndex(m => m.code === e.code), ''); }
    const player = e.type === 'bingo' && S.bingo.players.find(p => p.code === e.code);
    if (player) {
      player.place = 0; player.time = '';
      // Rückgängig entfernt die letzte Buchung. Frühere Plätze derselben Runde behalten ihren Rang.
    }
    persist(); renderMarket(); toast(`Code ${e.code} zurückgenommen`, 'check');
  }
  /* Vertippter Name: zwei Aktien derselben Person zusammenlegen. */
  function mergeOpen() {
    const box = $('#mergePick'); if (!box.hidden) { box.hidden = true; return; }
    const opts = S.market.stocks.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
    box.innerHTML = `<span>Falscher Name:</span><select class="input" id="mergeFrom" aria-label="Falscher Name">${opts}</select><span>gehört zu:</span><select class="input" id="mergeTo" aria-label="Richtiger Name">${opts}</select><button class="btn btn-ice btn-sm" data-action="merge-do">Zusammenlegen</button><button class="link-btn" data-action="merge-open">Abbrechen</button>`;
    box.hidden = false; $('#mergeTo').selectedIndex = 1;
  }
  function mergeDo() {
    const from = $('#mergeFrom').value, to = $('#mergeTo').value, c = S.classic;
    const a = S.market.stocks.find(s => s.id === from), b = S.market.stocks.find(s => s.id === to);
    if (!a || !b || a === b) { toast('Bitte zwei verschiedene Namen wählen', 'x'); return; }
    if (S.market.live) { toast('Erst die laufende Aktion beenden', 'x'); return; }
    if ([...(S.vag.missions || []), ...S.bingo.players].some(p => E.stockId(p.name) === from)) { toast(`Auf ${a.name} läuft noch eine Akte oder Bingokarte. Nimm ${a.name} als richtigen Namen.`, 'x'); return; }
    const lists = [c.players.map(p => p.name), c.teams.flatMap(t => t.members || [])].map(l => l.map(n => E.stockId(n)));
    if (lists.some(l => l.includes(from) && l.includes(to))) { toast(`${a.name} und ${b.name} stehen beide bei Classic. Bitte dort zuerst einen entfernen.`, 'x'); return; }
    if (!confirm(`${a.name} in ${b.name} zusammenlegen? Alle Buchungen gehen an ${b.name}. Das lässt sich nicht zurücknehmen.`)) return;
    S.market = E.mergeStock(S.market, from, to);
    for (const p of c.players) if (E.stockId(p.name) === from) p.name = b.name;
    S.guests = S.guests.map(n => E.stockId(n) === from ? b.name : n).filter((n, i, l) => l.findIndex(x => E.stockId(x) === E.stockId(n)) === i);
    S.vag.roster = S.vag.roster.map(n => E.stockId(n) === from ? b.name : n).filter((n, i, l) => l.findIndex(x => E.stockId(x) === E.stockId(n)) === i);
    for (const t of c.teams) if (t.members) t.members = t.members.map(n => E.stockId(n) === from ? b.name : n);
    $('#mergePick').hidden = true; persist(); renderMarket(); toast(`${a.name} gehört jetzt zu ${b.name}`, 'check');
  }
  /* Enttarnt: Der Code der enttarnten Mission wird für die Person gebucht, die richtig geraten hat. */
  function caughtStart() {
    const input = $('#marketCode'), code = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!code) { input.focus(); toast('Erst den Code der enttarnten Karte eintippen', 'x'); return; }
    if (Date.now() >= marketEnd()) { toast('Die Börse ist geschlossen', 'clock'); return; }
    const pack = vagPacks().find(p => p.items.some(m => m.code === code));
    if (!pack) { toast('Das ist kein Missionscode', 'x'); input.select(); return; }
    if (S.market.events.some(e => e.code === code)) { toast('Dieser Code ist schon eingelöst', 'x'); input.select(); return; }
    const box = $('#caughtPick'), value = E.missionPct(pack.items.find(m => m.code === code));
    box.innerHTML = `<span>Wer hat <b>${esc(pack.name)}</b> enttarnt? Die Mission bringt ${money(value)}.</span>` + S.vag.missions.filter(p => p.id !== pack.id).map(p => `<button class="btn btn-ghost btn-sm" data-action="caught-by" data-code="${code}" data-by="${esc(p.id)}">${esc(p.name)}</button>`).join('') + '<button class="link-btn" data-action="caught-cancel">Abbrechen</button>';
    box.hidden = false;
  }
  function caughtBook(el) {
    const by = (S.vag.missions || []).find(p => p.id === el.dataset.by);
    $('#caughtPick').hidden = true;
    if (!by) return;
    const r = E.redeemCode(codePacks(), S.market.events, el.dataset.code, Date.now(), Math.random, by.name);
    if (r.error) { toast(r.error === 'used' ? 'Dieser Code ist schon eingelöst' : r.error === 'self' ? 'Man kann sich nicht selbst enttarnen' : 'Das ist kein Missionscode', 'x'); return; }
    enterMarket([by.name], 'vag', r.event.at);
    S.market.events.push(r.event);
    setCaught(r.pack.id, r.pack.items.findIndex(m => m.code === r.event.code), by.id);
    $('#marketCode').value = '';
    PP_SOUND.play('cash');
    toast(`${r.event.text} ${signed(r.event.pct)}`, 'check');
    persist(); renderMarket(); flash('ok');
  }
  /* Verlauf: welche Codes wer wann eingelöst hat. Nur am Laptop, nicht auf dem Fernseher. */
  const RISK_NAMES = { win: 'Volltreffer', rally: 'Rallye', crash: 'Börsencrash', fall: 'Absturz', safe: 'Normaler Gewinn' };
  function renderHistory(stocks, events) {
    const box = $('#marketHistory'), list = events.filter(e => e.code);
    box.hidden = TV || !list.length;
    if (box.hidden) return;
    const sel = $('#historyWho'), opts = '<option value="">Alle Spieler</option>' + stocks.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
    if (sel.dataset.k !== opts) { const v = sel.value; sel.innerHTML = opts; sel.dataset.k = opts; sel.value = stocks.some(s => s.id === v) ? v : ''; }
    const who = sel.value, nameOf = id => stocks.find(s => s.id === id)?.name || 'Unbekannt';
    const items = new Map(codePacks().flatMap(p => p.items.map(m => [m.code, m])));
    const shown = list.filter(e => !who || e.agent === who || e.from === who);
    const rows = shown.slice().reverse().map(e => {
      const m = items.get(e.code), level = !m || m.type === 'bingo' ? '' : m.d === 6 ? 'Hardcore' : 'Stufe ' + m.d;
      const all = events.find(x => x.risk === e.code);
      const what = e.type === 'caught' ? `hat ${esc(nameOf(e.from))} enttarnt` : e.type === 'bingo' ? 'Bingo' : e.type === 'risk' ? 'Risiko: ' + (RISK_NAMES[e.outcome] || 'Wette') : 'Mission geschafft';
      const extra = [level, all ? 'alle ' + signed(all.pct) : ''].filter(Boolean).join(' · ');
      const dir = e.pct > 0 ? 'up' : e.pct < 0 ? 'down' : '';
      return `<li class="${e.type} ${dir}"><time>${clock(e.at)}</time><b>${esc(nameOf(e.agent))}</b><span>${what}${extra ? `<small>${extra}</small>` : ''}</span><code>${esc(e.code)}</code><em>${signed(e.pct)}</em></li>`;
    }).join('') || '<li class="empty">Noch keine Codes für diese Person.</li>';
    const sum = shown.filter(e => !who || e.agent === who).reduce((v, e) => v + e.pct, 0);
    const head = `${shown.length} ${shown.length === 1 ? 'Code' : 'Codes'} · ${signed(Math.round(sum * 100) / 100)}`;
    if ($('#historySum').textContent !== head) $('#historySum').textContent = head;
    const target = $('#historyRows');
    if (target.dataset.k !== rows) { target.innerHTML = rows; target.dataset.k = rows; }
  }
  function redeemMarket() {
    const input = $('#marketCode');
    if (!input.value.trim()) { input.focus(); return; }
    if (Date.now() >= marketEnd()) { toast('Die Börse ist geschlossen', 'clock'); return; }
    const r = E.redeemCode(codePacks(), S.market.events, input.value, Date.now(), Math.random, null, marketEnd());
    if (r.error) {
      const hiddenVag = r.error === 'unknown' && !S.settings.vaganten && S.vag.missions?.some(p => p.items.some(m => m.code === input.value.trim().toUpperCase()));
      toast(hiddenVag ? 'Das ist ein Vaganten-Code. Vaganten ist gerade ausgeschaltet.' : r.error === 'unknown' ? 'Diesen Code gibt es nicht' : r.error === 'used' ? 'Dieser Code ist schon eingelöst' : r.error === 'locked' ? `Erst das Bingo von ${r.pack.name} prüfen lassen` : `${r.pack.name} kann erst ab ${clock(Math.ceil(r.next / 60000) * 60000)} Uhr wieder einlösen`, 'x');
      input.select(); return;
    }
    enterMarket([r.pack.name], r.event.type === 'bingo' ? 'bingo' : 'vag', r.event.at);
    S.market.events.push(...(r.extra || []), r.event);
    input.value = '';
    if (r.risk) toast('⚡ ' + r.event.text, r.risk === 'win' || r.risk === 'rally' ? 'check' : 'x');
    else PP_SOUND.play('cash');
    const winner = r.event.type === 'bingo' && S.bingo.players.find(p => p.code === r.event.code);
    if (winner) { winner.place = S.bingo.players.filter(x => x.place).length + 1; winner.time = clock(r.event.at); } persist(); renderMarket(); flash(r.risk && (r.risk === 'crash' || r.risk === 'fall') ? 'bad' : 'ok');
    input.focus();
  }

  function resetBingo() {
    if (!confirm('Neue Bingo-Runde: Alle bekommen eine neue Karte mit neuem Code. Die Börse läuft weiter.')) return;
    const taken = [];
    for (const p of S.bingo.players) { Object.assign(p, { cells: E.bingoCard(D.bingo, Math.random, taken), marked: [], checked: false, place: 0, time: '', fresh: true, code: E.missionCodes([{}], codePacks(true))[0].code }); taken.push(...p.cells); }
    S.bingo.open = null;
    toast('Neue Runde: Alle bekommen neue Karten.', 'printer');
    renderBingo();
  }

  /* ---------- Siegerehrung ---------- */
  const amount = n => n.toLocaleString('de-DE', { minimumFractionDigits: n % 1 ? 2 : 0 });
  const cerAmount = n => S.ceremony.source === 'boerse' ? n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €' : amount(n) + ' Punkte';
  function renderCeremony() {
    const rk = S.ceremony.ranking || [], w = rk[0];
    $('#cerEyebrow').textContent = S.ceremony.source === 'vag' ? 'Beste:r Agent:in · Operation Mitternacht' : S.ceremony.source === 'bingo' ? 'Party-Bingo · Erstes Bingo' : S.ceremony.source === 'boerse' ? 'Silvester-Börse · Punktsieger des Abends' : S.ceremony.source === 'classic-champ' ? 'Classic-Meisterschaft · Gesamtsieger' : 'Spielsieger · '+game().name;
    const winners=rk.filter(r=>r.points===w.points);
    $('#cerName').textContent=winners.map(x=>x.name).join(' & ');
    $('#cerEyebrow').textContent=winners.length>1?'Geteilter erster Platz':$('#cerEyebrow').textContent;
    $('[data-action="print-certificate"]').disabled=winners.length>1;
    const podium = [rk[1], rk[0], rk[2]].map((r, k) => r ? `<div class="pod p${[2, 1, 3][k]}"><span class="avatar tone-${r.tone}">${initial(r.name)}</span><span class="pod-name">${esc(r.name)}</span><span class="pod-pts">${cerAmount(r.points)}</span><div class="pod-block"><span>${r.rank||[2, 1, 3][k]}</span></div></div>` : '').join('');
    $('#podium').innerHTML = podium;
    $('#cerRest').innerHTML = rk.slice(3).map((r, i) => `<span><b>${r.rank||i+4}.</b>${esc(r.name)} · ${cerAmount(r.points)}</span>`).join('');
    $('#cerUnit').textContent = S.ceremony.source === 'boerse' ? '€' : 'Punkte';
    const view = $('.view-ceremony'); view.classList.remove('active'); void view.offsetWidth;
  }
  function playCeremony() {
    const rk = S.ceremony.ranking || [], target = rk[0].points, el = $('#cerPoints');
    if (!S.settings.motion) { el.textContent = amount(target); return; }
    el.textContent = 0; const t0 = performance.now() + 1100, dur = 1400;
    const step = now => { const k = Math.min(1, Math.max(0, (now - t0) / dur)); el.textContent = k < 1 ? Math.round(target * (1 - Math.pow(1 - k, 3))) : S.ceremony.source === 'boerse' ? target.toLocaleString('de-DE', { minimumFractionDigits: 2 }) : amount(target); if (k < 1 && current === 'ceremony') requestAnimationFrame(step); };
    requestAnimationFrame(step);
    if (S.settings.fireworks) setTimeout(() => current === 'ceremony' && FX.show(8000, true), 1300);
  }

  /* ---------- Druck (Vorschau via iframe, Vorlagen in /print) ---------- */
  const PRINT = {
    card(card = S.classic.card, turn = null, no = S.classic.cardNo) {
      const c=S.classic;if(!card)throw Error('Keine Karte gezogen');
      const {solver, reader} = turn || classicTurn();
      return '../print/classic-card.html?' + new URLSearchParams({ embed: 1, type: card.gameId, game: (turn ? game() : activeGame()).name, term: card.term, answer: card.answer||'', event:S.settings.eventTitle, taboo: (card.taboo || []).join('|'), hint: card.hint || '', player: reader ? participantVoice(solver) : solver.name, reader: reader ? participantVoice(reader) : '', round: c.round, no: pad(Math.max(1, no)) });
    },
    pack(i) {
      const p = S.vag.missions[i];
      return '../print/mission-pack.html?' + new URLSearchParams({ embed: 1, name: p.name, code: p.codename, end: S.vag.end, expose: S.vag.expose ? 1 : 0, ...(!S.settings.vagWrong && { wrong: 0 }), ...(!S.settings.riskLoss && { loss: 0 }), m: JSON.stringify(p.items.slice(p.printFrom || 0)), ...(p.printFrom && { nocover: 1 }) });
    },
    oracle: s => '../print/orakel.html?' + new URLSearchParams({ embed: 1, name: s.name, year: new Date(oracleFrom()).getFullYear(), stats: JSON.stringify(E.eveningStats(S.market.stocks, S.market.events, s.id, Math.min(Date.now(), marketEnd()))) }),
    bingoAll: list => '../print/bingo.html?' + new URLSearchParams({ embed: 1, event: S.settings.eventTitle, cards: JSON.stringify(list.map(p => ({ name: p.name, cells: p.cells, code: p.code }))) }),
    bingo: p => '../print/bingo.html?' + new URLSearchParams({ embed: 1, name: p.name, event: S.settings.eventTitle, cells: JSON.stringify(p.cells), ...(p.code && { code: p.code }) }),
    cert() {
      const rk = S.ceremony.ranking || [], src = S.ceremony.source;
      const mode = src === 'vag' ? 'vag' : src === 'bingo' ? 'bingo' : src === 'boerse' ? 'boerse' : 'classic';
      return '../print/certificate.html?' + new URLSearchParams({
        embed: 1, mode, name: rk[0].name, event: S.settings.eventTitle, date: new Date().toLocaleDateString('de-DE'),
        points: mode === 'boerse' ? rk[0].points.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : mode === 'bingo' ? '' : amount(rk[0].points),
        ...(src === 'classic' ? { world: 'Classic · ' + game().name } : {})
      });
    }

  };
  const nativePrinter=window.chrome?.webview;
  let printRequest=null,statusRequest=null,requestCounter=0;
  const newRequestId=()=>Date.now()+'-'+(++requestCounter);
  const printerLabels={ready:'Bereit (Windows)',busy:'Warteschlange aktiv',offline:'Offline',error:'Fehler',unknown:'Status unbekannt',notConfigured:'Nicht eingerichtet',browser:'Browser-Druck'};
  function printerState(state,message,selected){
    const status=printerLabels[state]||printerLabels.unknown;
    $('#printerStatus').textContent=status;
    $('#printerSettingsStatus').textContent=status;
    $('#printerChip').dataset.status=state;
    $('#printerSettingsStatus').dataset.status=state;
    $('#printerChip').title=message||status;
    if(selected)$('#printerName').textContent=selected;
  }
  function refreshPrinter(){
    if(!nativePrinter){printerState('browser','Windows-Status im Browser nicht ermittelbar');return;}
    if(statusRequest)return;
    statusRequest=newRequestId();
    nativePrinter.postMessage({type:'printerStatus',requestId:statusRequest,printerName:S.settings.printerName||''});
    const id=statusRequest;
    setTimeout(()=>{if(statusRequest===id){statusRequest=null;printerState('unknown','Keine Statusantwort vom Windows-Host');}},5000);
  }
  function nativePrint(url,title,onResult){
    if(S.settings.previewOnly)return true;
    if(!nativePrinter)return false;
    if(printRequest){toast('Ein Druckauftrag läuft. Warte auf die Rückmeldung.','printer');return true;}
    const id=newRequestId();printRequest={id,title,onResult};
    logPrint(id,url,title,'sending');
    nativePrinter.postMessage({type:'print',requestId:id,url,printerName:S.settings.printerName||undefined});
    toast(title+' · an Windows übergeben','printer');
    setTimeout(()=>{if(printRequest?.id===id){printRequest=null;logPrint(id,url,title,'unknown');onResult?.({status:'unknown'});toast('Druckstatus unklar. Warteschlange und Etiketten prüfen.','x');refreshPrinter();}},90000);
    return true;
  }
  if(nativePrinter){
    nativePrinter.addEventListener('message',e=>{
      const r=e.data;if(!r||typeof r!=='object')return;
      if(r.type==='printerStatusResult'&&r.requestId===statusRequest){
        statusRequest=null;printerState(r.status,r.message,r.selectedPrinter);
        const select=$('#printerSelect');select.replaceChildren(new Option('Drucker auswählen',''));
        for(const x of (Array.isArray(r.printers)?r.printers:[]))select.add(new Option(x.name+(x.isUsb?' · USB':''),x.name));
        select.value=r.selectedPrinter||'';select.disabled=false;
      }
      if(r.type==='printResult'&&r.requestId===printRequest?.id){
        const {id,title,onResult}=printRequest;printRequest=null;
        logPrint(id,null,title,r.ok?'submitted':(r.status||'error'),r.message);
        onResult?.(r);
        toast(title+' · '+(r.message||(r.ok?'Druckauftrag angenommen – Ausdruck prüfen':'Druck fehlgeschlagen')),r.ok?'printer':'x');
        refreshPrinter();
      }
      if(r.type==='printQueueResult'&&r.requestId===queueRequest){queueRequest=null;renderQueue(r);}
    });
    $('#printerSelect').addEventListener('change',e=>{S.settings.printerName=e.target.value;store.save(S.settings);refreshPrinter();});
  }
  /* Druckaufträge: eigene Liste (was PartyPrint gesendet hat) + echte Windows-Warteschlange des Druckers. */
  const PRINTLOG_KEY='pp.printlog';
  let printLog=(()=>{try{const v=JSON.parse(localStorage.getItem(PRINTLOG_KEY));return Array.isArray(v)?v:[];}catch{return[];}})();
  let queueRequest=null,queueTimer=0,lastQueue=null;
  function logPrint(id,url,title,state,message){
    let e=printLog.find(x=>x.id===id);
    if(!e){e={id,url,title,at:Date.now()};printLog.unshift(e);printLog=printLog.slice(0,30);}
    if(url)e.url=url;e.state=state;e.message=message||'';
    if(!TV)try{localStorage.setItem(PRINTLOG_KEY,JSON.stringify(printLog));}catch{}
    if(queueOpen())renderSent();
    updateQueueBadge();
  }
  const queueOpen=()=>$('#queue').classList.contains('open');
  const jobLabels={sending:'Wird gesendet',waiting:'Wartet',printing:'Druckt',paused:'Angehalten',error:'Fehler',offline:'Drucker offline',deleting:'Wird gelöscht',done:'Fertig'};
  const sentLabels={sending:'Wird gesendet …',submitted:'An Drucker übergeben',unknown:'Unklar – Warteschlange prüfen',error:'Fehlgeschlagen',busy:'Abgelehnt (Drucker belegt)',printerUnavailable:'Drucker nicht erreichbar',offline:'Drucker offline',notConfigured:'Kein Drucker gewählt',invalidRequest:'Ungültig',dialog:'Druckdialog geöffnet'};
  const sentTone=s=>s==='submitted'||s==='dialog'?'ok':s==='sending'?'busy':'bad';
  const clockS=t=>{const d=new Date(t);return [d.getHours(),d.getMinutes(),d.getSeconds()].map(n=>String(n).padStart(2,'0')).join(':');};
  function updateQueueBadge(){
    const jobs=(lastQueue?.jobs||[]).filter(j=>j.state!=='done'),bad=printLog.slice(0,5).some(e=>sentTone(e.state)==='bad'&&Date.now()-e.at<600000);
    const b=$('#queueBadge');b.hidden=!jobs.length&&!bad;b.textContent=jobs.length?String(jobs.length):'!';
    b.classList.toggle('bad',bad||jobs.some(j=>j.state==='error'||j.state==='offline'||j.state==='paused'));
  }
  function renderSent(){
    const box=$('#queueSent');
    if(!printLog.length){box.innerHTML='<div class="queue-empty">Noch nichts gesendet.</div>';return;}
    box.innerHTML=printLog.map(e=>{const tone=sentTone(e.state);
      return `<div class="queue-row ${tone}"><i class="dot"></i><div><b>${esc(e.title||'Druck')}</b><small>${clockS(e.at)} · ${esc(sentLabels[e.state]||e.state)}${e.message&&tone==='bad'?' – '+esc(e.message):''}</small></div>${e.url&&e.state!=='sending'?`<button class="btn btn-ghost btn-sm" data-action="queue-resend" data-id="${esc(e.id)}"${printRequest?' disabled':''}>${S.settings.previewOnly ? 'Vorschau' : 'Nochmal senden'}</button>`:''}</div>`;}).join('');
  }
  function renderQueue(r){
    lastQueue=r;
    const chip=$('#queuePrinter');chip.dataset.status=r.ok?(r.status||'ready'):'unknown';chip.lastElementChild.textContent=r.printer||'Kein Drucker';
    $('#queueNote').textContent=r.message||(r.ok?'Was gerade beim Drucker liegt. Aktualisiert sich alle 2 Sekunden.':'Warteschlange nicht lesbar.');
    const jobs=r.jobs||[];
    $('#queueJobs').innerHTML=!r.ok?'<div class="queue-empty">Keine Verbindung zur Windows-Warteschlange.</div>':!jobs.length?'<div class="queue-empty ok">Leer – alles ist beim Drucker angekommen.</div>':jobs.map(j=>{
      const tone=j.state==='error'||j.state==='offline'||j.state==='paused'?'bad':j.state==='done'?'ok':'busy';
      const pages=j.pages>0?` · Seite ${Math.min(j.pagesPrinted,j.pages)}/${j.pages}`:'';
      return `<div class="queue-row ${tone}"><i class="dot"></i><div><b>${esc(j.name)}</b><small>${clockS(j.submitted)} · ${esc(jobLabels[j.state]||j.state)}${pages}</small></div>${j.state!=='deleting'&&j.state!=='done'?`<button class="btn btn-ghost btn-sm" data-action="queue-cancel" data-id="${Number(j.id)}">Löschen</button>`:''}</div>`;}).join('');
    updateQueueBadge();
  }
  function pollQueue(){
    if(!nativePrinter){renderQueue({ok:false,printer:'Browser-Druck',jobs:[],message:'Im Browser gibt es keine Windows-Warteschlange. Den Druck im Druckdialog prüfen.'});return;}
    if(queueRequest)return;
    const id=queueRequest=newRequestId();
    nativePrinter.postMessage({type:'printQueue',requestId:id,printerName:S.settings.printerName||undefined});
    setTimeout(()=>{if(queueRequest===id)queueRequest=null;},4000);
  }
  function openQueue(on){
    $('#queue').classList.toggle('open',on);$('#queue').setAttribute('aria-hidden',!on);
    clearInterval(queueTimer);
    if(on){openDrawer(false);renderSent();pollQueue();queueTimer=setInterval(()=>{pollQueue();renderSent();},2000);}
  }
  function secretPrint(url,title,onResult){
    if(S.settings.previewOnly){openPrint(url,title);return;}
    if(nativePrint(url,title,onResult))return;
    logPrint(newRequestId(),url,title,'dialog');
    const frame=$('#secretPrintFrame');frame.onload=()=>{frame.contentWindow.postMessage({type:'partyprint-print'},'*');};
    frame.src=url;toast(title+' · Druckdialog angefordert (Drucker auswählen)','printer');
  }
  const previewFrame = $('#printFrame');
  const certificateName = $('#certificateName');
  const certificateNameField = $('#certificateNameField');
  const doPrintButton = $('[data-action="do-print"]');
  function fitPrintPreview() {
    const box = previewFrame.parentElement;
    const scale = Math.min(box.clientWidth / 378, box.clientHeight / 567);
    previewFrame.style.transform = `scale(${scale})`;
    previewFrame.style.marginLeft = (box.clientWidth - 378 * scale) / 2 + 'px';
  }
  new ResizeObserver(fitPrintPreview).observe(previewFrame.parentElement);
  function updateCertificatePreview() {
    if (certificateNameField.hidden) return;
    doPrintButton.disabled = S.settings.previewOnly || !certificateName.value.trim();
    previewFrame.contentWindow?.postMessage({type:'partyprint-certificate-name',name:certificateName.value},'*');
  }
  certificateName.addEventListener('input', updateCertificatePreview);
  function previewUrl(url) {
    const target = new URL(url, location.href);
    target.searchParams.set('embed', '1');
    return target.href;
  }
  function applyPrintMode() {
    const preview = S.settings.previewOnly;
    $('#previewBadge').hidden = !preview;
    $('#printerChip').hidden = preview;
    $('#printModeNote').textContent = preview ? 'Nur-Vorschau aktiv. Kein Druckauftrag.' : 'Im Windows-Host direkter Druck. Im Browser öffnet sich der Druckdialog.';
    doPrintButton.hidden = preview;
    doPrintButton.disabled = preview || (!certificateNameField.hidden && !certificateName.value.trim());
    $$('[data-preview-label]').forEach(label => {
      label.dataset.printLabel ??= label.textContent;
      label.textContent = preview ? label.dataset.previewLabel : label.dataset.printLabel;
    });
  }
  function openPrint(url, title, editableName = false) {
    $('#printTitle').textContent = title;
    certificateName.value = editableName ? S.ceremony.ranking[0].name : '';
    certificateNameField.hidden = !editableName;
    applyPrintMode();
    previewFrame.onload = editableName ? updateCertificatePreview : null;
    previewFrame.src = previewUrl(url);
    $('#printModal').classList.add('open'); $('#printModal').setAttribute('aria-hidden', 'false');
    $('#printModal .icon-btn').focus();
  }
  function closePrint() {
    $('#printModal').classList.remove('open'); $('#printModal').setAttribute('aria-hidden', 'true');
    previewFrame.onload = null;
    previewFrame.src = 'about:blank';
  }
  function printPreview() {
    if (S.settings.previewOnly) return;
    let url = previewFrame.getAttribute('src');
    const message = {type:'partyprint-print'};
    if (!certificateNameField.hidden) {
      if (!certificateName.value.trim()) return;
      const personalized = new URL(url, location.href);
      personalized.searchParams.set('name', certificateName.value);
      url = personalized.href;
      message.name = certificateName.value;
    }
    if (!nativePrint(url, $('#printTitle').textContent)) previewFrame.contentWindow.postMessage(message,'*');
  }

  function renderTemplates() {
    const tpls = [
      { t: 'Classic-Spielkarte', d: 'Begriff, Tabuwörter, Runde, Spieler', u: '../print/classic-card.html' },
      { t: 'Persönliches Missionspaket', d: 'Deckblatt + Missionsliste, mehrseitig', u: '../print/mission-pack.html' },
      { t: 'Party-Bingo', d: '5 × 5 Felder, jede Karte anders', u: '../print/bingo.html' },
      { t: 'Classic-Siegerurkunde', d: 'Meisterschaft', u: '../print/certificate.html?points=42' },
      { t: 'Vaganten-Siegerurkunde', d: 'Operation Mitternacht', u: '../print/certificate.html?mode=vag&points=140' },
      { t: 'Börsen-Siegerurkunde', d: 'Silvester-Börse', u: '../print/certificate.html?mode=boerse&points=127,40' },
      { t: 'Neujahrsorakel', d: 'Persönliche Prophezeiung aus dem Abend', u: '../print/orakel.html' }
    ];
    $('#templateRow').innerHTML = tpls.filter(x => S.settings.vaganten || !/mission-pack|mode=vag/.test(x.u)).map((x, i) => `<div class="tpl" style="--i:${i}"><div class="tpl-paper"><iframe src="${previewUrl(x.u)}" title="${x.t}" loading="lazy"></iframe></div>
      <h3>${x.t}</h3><span class="muted">${x.d}</span><div class="tpl-actions"><button class="btn btn-ghost btn-sm" data-action="open-tpl" data-u="${x.u}" data-t="${x.t}">${icon('eye')}Vorschau</button></div></div>`).join('');
  }

  /* ---------- Einstellungen ---------- */
  /* Neujahrsorakel: gesperrt bis zur eingestellten Zeit (Standard: nächster 1. Januar, 0 Uhr, nach der Laptop-Uhr). */
  const pad2 = n => String(n).padStart(2, '0');
  function defaultOracleFrom(now = new Date()) {
    const year = now.getFullYear() + (now.getMonth() === 11 ? 1 : 0);
    return `${year}-01-01T00:00`;
  }
  const oracleFrom = () => { const t = new Date(S.settings.oracleFrom || defaultOracleFrom()).getTime(); return Number.isFinite(t) ? t : new Date(defaultOracleFrom()).getTime(); };
  const oracleOpen = () => Date.now() >= oracleFrom();
  const oracleWhen = () => { const d = new Date(oracleFrom()); return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()} um ${pad2(d.getHours())}:${pad2(d.getMinutes())} Uhr`; };
  function oracleWait() {
    let s = Math.max(0, Math.ceil((oracleFrom() - Date.now()) / 1000));
    const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); s %= 60;
    return d ? `${d} ${d === 1 ? 'Tag' : 'Tage'} ${h} Std` : h ? `${h} Std ${m} Min` : `${m}:${pad2(s)} Min`;
  }
  function renderOracleLock() {
    const btn = $('[data-action="oracle-open"]'), open = oracleOpen();
    btn.classList.toggle('is-locked', !open);
    btn.title = open ? 'Persönliches Neujahrsorakel drucken' : `Gesperrt bis ${oracleWhen()}`;
    const label = open ? 'Neujahrsorakel' : `Orakel · noch ${oracleWait()}`;
    if ($('#oracleLabel').textContent !== label) $('#oracleLabel').textContent = label;
    const ic = btn.querySelector('[data-icon]'), want = open ? 'sparkle' : 'lock';
    if (ic.dataset.shown !== want) { ic.innerHTML = icon(want); ic.dataset.shown = want; }
    if (!open) $('#oraclePick').hidden = true;
  }
  function applySound() {
    const st = S.settings;
    PP_SOUND.configure({ sound: st.sound, volume: st.volume, music: st.music, musicVolume: st.musicVolume, click: st.sndClick, game: st.sndGame, alarm: st.sndAlarm, countdown: st.sndCountdown, midnight: st.sndMidnight });
  }
  /* Alle Regeln, durch die jemand etwas verliert. „Alle Strafen“ schaltet sie zusammen. */
  const PENALTIES = ['vagWrong', 'riskLoss', 'duelLoss', 'auctionBlank', 'autoLoss'];
  function renderPenalties() {
    const n = PENALTIES.filter(k => S.settings[k]).length;
    $('#penaltyState').textContent = n ? `${n} von ${PENALTIES.length} Strafen sind an. Sie wirken nur, wenn der Modus mitspielt.` : 'Keine Strafen: Niemand verliert etwas';
    $$('#penaltySeg button').forEach(b => b.setAttribute('aria-selected', b.dataset.v === (n === 0 ? 'off' : n === PENALTIES.length ? 'on' : '')));
  }
  function renderMarketRules() {
    const st = S.settings, rows = [
      st.vaganten && ['Mission Stufe 1 / 2 / 3 / 4 / 5', '+1 / 2 / 3 / 5 / 8 €'],
      st.vaganten && ['Hardcore-Mission', '+12 €'],
      ['Classic, pro Punkt', st.classicMarket ? '+1 €' : 'zählt nicht'],
      st.bingo && ['Bingo (1. / 2. / jedes weitere)', '+4 / 3 / 2 €'],
      st.vaganten && ['Risikokarte', st.riskLoss ? 'dreifach plus 2 €, oder Crash für alle −2 bis −5 €, eigener Absturz −3 bis −6 €, Rallye +2 €' : 'dreifach plus 2 € oder normal, nie ein Verlust'],
      st.extras && ['Blitz-Duell', (st.duelLoss ? 'Sieger bekommt 3 € vom Verlierer, bei leeren Taschen von der Bank.' : 'Sieger bekommt 3 €, niemand verliert.') + ' Ablehnen kostet nichts.'],
      st.extras && ['Auktion', `Höchstens ${E.euro(E.auctionLimit())} bieten. Im Umschlag stecken 0 bis 20 €, die Chancen sind geheim und ändern sich.${st.auctionBlank ? '' : ' Mindestens das Gebot kommt zurück.'}`],
      st.raffle && ['Tombola', `Ein Los kostet 1 €, höchstens ${E.RAFFLE.max} pro Ziehung. Ein Los wird gezogen, im Umschlag stecken 3 bis 20 € oder eine Niete.`],
      autoOn() && st.autoNews && ['Eilmeldung für eine Person', st.autoLoss ? '±2, 3 oder 5 €, gleicht sich wieder aus' : '+2, 3 oder 5 €'],
      autoOn() && st.autoNews && ['Eilmeldung für alle', st.autoLoss ? '−15 bis +8 €' : '+2 bis +8 €'],
      ['Pause zwischen zwei Codes', st.cooldown ? '5 Minuten je Person, in der letzten halben Stunde vor Börsenschluss keine' : 'keine']
    ].filter(Boolean);
    $('#marketRules').innerHTML = rows.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('');
  }
  function settingsTab(tab) {
    $$('#settings [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
    $$('#settings [data-pane]').forEach(p => { p.hidden = p.dataset.pane !== tab; });
    $('#settings .set-body').scrollTop = 0;
  }
  /* Vorlagen schalten nur, was mitspielt. Strafen und alles andere bleiben, wie sie sind. */
  const PLAY = { bingo: true, custom: true, classicMarket: true };
  const PRESETS = {
    ruhig: { ...PLAY, raffle: false, vaganten: false, extras: false, marketAuto: false },
    normal: { ...PLAY, raffle: true, vaganten: false, extras: true, marketAuto: false },
    voll: { ...PLAY, raffle: true, vaganten: true, extras: true, marketAuto: true, autoNews: true, autoTrade: true, liveAuto: true }
  };
  function applyPreset(el) {
    Object.assign(S.settings, PRESETS[el.dataset.v]);
    S.market.nextTrade = S.market.nextNews = S.market.nextLive = 0;
    settingsChanged(); toast(`Vorlage „${el.querySelector('b').textContent}“ ist an`, 'check');
  }
  function renderPresets() {
    const on = Object.keys(PRESETS).find(k => Object.entries(PRESETS[k]).every(([key, v]) => !!S.settings[key] === v));
    $$('#presetRow button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === on));
    $('#presetNote').textContent = on ? '' : 'Gerade ist eure eigene Mischung eingestellt.';
  }
  function resetSettings() {
    if (!confirm('Alle Einstellungen auf Standard zurücksetzen? Spielstände, Drucker und Nur-Vorschau bleiben.')) return;
    const { previewOnly, printerName, classicOptions } = S.settings;
    S.settings = { ...defaultState().settings, previewOnly, ...(printerName && { printerName }), ...(classicOptions && { classicOptions }) };
    settingsChanged(); toast('Einstellungen zurückgesetzt', 'check');
  }
  /* Nach einer Änderung: anwenden und die offene Ansicht neu zeichnen. */
  function settingsChanged() {
    applySettings();
    if (modeOff(current)) go('menu');
    else if (['menu', 'boerse', 'templates', 'bingo'].includes(current)) RENDER_NOW[current]();
    if (current === 'vag-setup') renderEnvelopes();
    if (current === 'vag-eval') renderEval();
    persist();
  }
  const RENDER_NOW = { menu: () => renderHome(), boerse: () => { arenaKey = ''; renderMarket(); }, templates: () => renderTemplates(), bingo: () => renderBingo() };
  function applySettings() {
    const st = S.settings;
    if (!st.oracleFrom || Number.isNaN(new Date(st.oracleFrom).getTime())) st.oracleFrom = defaultOracleFrom();
    document.documentElement.classList.toggle('no-motion', !st.motion);
    FX.setEnabled(st.motion);
    $('#btnMotion').setAttribute('aria-pressed', st.motion);
    $('#eventTitle').textContent = st.eventTitle;
    $$('[data-set]').forEach(el => { if (el.type === 'checkbox') el.checked = !!st[el.dataset.set]; else if (document.activeElement !== el) el.value = st[el.dataset.set]; });
    $$('#volumeSeg button').forEach(b => b.setAttribute('aria-selected', b.dataset.v === st.volume));
    $$('#auctionSeg button').forEach(b => b.setAttribute('aria-selected', b.dataset.v === st.auctionMode));
    $$('#musicSeg button').forEach(b => b.setAttribute('aria-selected', b.dataset.v === st.musicVolume));
    /* Unterpunkte sind gesperrt, solange ihr Hauptschalter aus ist. */
    $$('[data-needs]').forEach(row => {
      const off = !row.dataset.needs.split(' ').every(k => st[k]);
      row.classList.toggle('is-off', off);
      $$('input, button', row).forEach(el => { el.disabled = off; });
    });
    $$('[data-vag]').forEach(el => { el.checked = !!S.vag[el.dataset.vag]; el.disabled = !st.vaganten || !!S.vag.missions; });
    $('#vagLocked').hidden = !S.vag.missions;
    applyModes(); renderPresets(); renderPenalties(); renderMarketRules();
    applySound();
    applyPrintMode();
    if (!TV) store.save(st);
  }
  const openDrawer = on => { $('#settings').classList.toggle('open', on); $('#settings').setAttribute('aria-hidden', !on); };
  function resetApp() {
    if (printRequest) { toast('Bitte warte auf den aktuellen Druckauftrag.','printer'); return; }
    if (!confirm('Alle Classic-, Vaganten-, Bingo- und Börsen-Spielstände sowie deine PartyPrint-Einstellungen löschen und neu beginnen? Der Druckmodus bleibt erhalten.')) return;
    show('menu');
    history.replaceState(null, '', '#menu');
    const previewOnly = S.settings.previewOnly;
    Object.assign(S, defaultState());
    S.settings.previewOnly = previewOnly;
    $('#agentName').value = ''; $('#bingoName').value = ''; $('#marketCode').value = '';
    $('#customSetup').reset(); $('#customResult').reset();
    const frame = $('#secretPrintFrame');
    frame.onload = null;
    frame.src = 'about:blank';
    closePrint();
    closeBriefing();
    openDrawer(false);
    applySettings();
    statusRequest = null;
    refreshPrinter();
    persist();
    askGuests();
  }

  /* ---------- Lebenszyklus je Ansicht ---------- */
  const RENDER = {
    classic: renderGameGrid, 'classic-setup': renderSetup,
    'classic-play': renderPlay, 'classic-mole': renderTable,
    'classic-scores': renderScores, 'classic-champ':renderChamp, 'vag-setup': renderVagSetup,
    'vag-dash': renderDash, 'vag-eval': renderEval,
    boerse: renderMarket, 'custom-game': renderCustomGame,
    bingo: renderBingo, 'bingo-check': renderBingoCheck,
    ceremony: renderCeremony, templates: renderTemplates
  };
  /* ---------- Startseite: Countdown, Live-Börse, Stand der Spielwelten ---------- */
  let homeTimer = 0;
  function homeCountdown() {
    const now = new Date(), box = $('#homeCount'); if (!box) return;
    if (now.getMonth() === 0 && now.getDate() === 1) { box.innerHTML = '<b>Frohes neues Jahr!</b>'; return; }
    const target = new Date(now.getFullYear() + 1, 0, 1), left = Math.max(0, target - now);
    const d = Math.floor(left / 864e5), h = Math.floor(left / 36e5) % 24, m = Math.floor(left / 6e4) % 60, sec = Math.floor(left / 1e3) % 60;
    const two = n => String(n).padStart(2, '0');
    const cells = d > 0 ? [[d, d === 1 ? 'Tag' : 'Tage'], [two(h), 'Std'], [two(m), 'Min']] : [[two(h), 'Std'], [two(m), 'Min'], [two(sec), 'Sek']];
    const html = '<small>Bis Mitternacht</small><div class="hc-cells">' + cells.map(([v, l]) => `<span><b>${v}</b><i>${l}</i></span>`).join('') + '</div>';
    if (box.innerHTML !== html) box.innerHTML = html;
  }
  function renderHome() {
    $('#homeGuests').textContent = S.guests.length ? `${S.guests.length} Spieler` : 'Spieler eintragen';
    homeCountdown();
    const rank = S.market.stocks.length ? marketRanking().slice(0, 3) : [];
    $('#homeLive').innerHTML = '<header><span class="live-dot"></span>Börse live</header>' + (rank.length
      ? '<ol>' + rank.map((r, i) => `<li class="tone-${r.tone}"><em>${i + 1}</em><span class="avatar">${esc(r.name[0] || '?')}</span><b>${esc(r.name)}</b><strong>${money(r.points)}</strong></li>`).join('') + '</ol>'
      : '<p>Noch keine Aktien. Sobald jemand spielt, steht hier die Rangliste.</p>') +
      '<button class="btn btn-sm btn-ghost" data-action="rail" data-to="boerse">Alle Kurse</button>';
    const n = S.market.stocks.length, top = rank[0];
    const state = {
      classic: S.classic.started || S.classic.seen.length ? `Zuletzt: ${game().name}` : '15 Minispiele',
      vag: S.vag.missions?.length ? `${S.vag.missions.length} Agenten im Einsatz` : 'Noch keine Mission',
      bingo: S.bingo.players.length ? `${S.bingo.players.length} Karten im Spiel` : 'Noch keine Karten',
      boerse: n ? `${n} Aktien · vorn: ${top.name}` : 'Startet von selbst'
    };
    document.querySelectorAll('.world-state').forEach(el => { el.textContent = state[el.dataset.state] || ''; });
  }
  const ENTER = {
    'vag-setup': () => { $('#vagNames').open = S.vag.roster.length < 2; $('#vagMore').open = false; },
    bingo: () => { $('#bingoSingle').open = !S.guests.length; },
    menu: () => { renderHome(); clearInterval(homeTimer); homeTimer = setInterval(homeCountdown, 1000); },
    'classic-setup': () => {
      /* Stehen die Namen schon auf der Startseite, bleibt die Liste zugeklappt. */
      $('#classicNames').open = !S.guests.length && !S.champ.roster.length; $('#classicMore').open = focusClassicOptions;
      if (focusClassicOptions) (S.classic.untimed ? $('#classicUntimed') : $('#classicSeconds')).focus();
      focusClassicOptions = false;
    },
    'vag-dash': () => { S.vag.interval = setInterval(updateDash, 250); startTicker(); },
    boerse: () => { if (codePacks().length) $('#marketCode').focus(); },
    ceremony: playCeremony
  };
  const LEAVE = {
    menu: () => clearInterval(homeTimer),
    'classic-play': () => { stopTimer(); updateTimer(); },
    'classic-mole': () => { if (S.classic.mole) S.classic.mole.shown = false; $('#moleStage').replaceChildren(); },
    'vag-dash': () => { clearInterval(S.vag.interval); clearInterval(S.vag.tick); },
    'vag-eval': () => { $('#evalGrid').replaceChildren(); },
    ceremony: () => FX.stopShow()
  };

  /* ---------- Aktionen (Event-Delegation) ---------- */
  const A = {
    go: el => go(el.dataset.to), 'finish-champ':finishChamp,'reset-champ':resetChamp, 'new-vag':resetVag, 'resume-classic':()=>go('classic-play'), 'reset-app':resetApp,
    home: () => { closePrint(); go('menu'); },
    rail: el => { closePrint(); go(el.dataset.to); },
    back: () => go((current === 'boerse' && marketReturnView) || VIEWS[current]?.back || 'menu'),
    'market-shortcut': () => {
      if (current === 'boerse') { go(marketReturnView || 'menu'); return; }
      marketReturnView = current === 'menu' ? null : current;
      go('boerse');
    },
    'toggle-motion': () => { S.settings.motion = !S.settings.motion; applySettings(); toast('Animationen ' + (S.settings.motion ? 'an' : 'aus'), 'sparkle'); },
    'show-templates': () => { openDrawer(false); go('templates'); },
    'open-settings': () => { applySettings(); openDrawer(true); }, 'settings-tab': el => settingsTab(el.dataset.tab), 'reset-settings': resetSettings,
    preset: applyPreset,
    'penalties': el => { for (const k of PENALTIES) S.settings[k] = el.dataset.v === 'on'; settingsChanged(); },
    'music-volume': el => { S.settings.musicVolume = el.dataset.v; applySettings(); }, 'close-settings': () => openDrawer(false),
    volume: el => { S.settings.volume = el.dataset.v; applySettings(); PP_SOUND.play('pop'); },
    'sound-test': el => PP_SOUND.play(el.dataset.sound || 'win', true),
    'countdown-test': () => { S.market.countdownTest = Date.now() + 15000; persist(); openDrawer(false); toast('Test-Countdown: 15 Sekunden bis zum Jahreswechsel', 'clock'); },
    'pick-game': el => pickClassic(el.dataset.id),
    'open-guide': el => openGuide(el.dataset.game || (current === 'classic-play' && activeGame()?.id) || S.classic.gameId),
    'close-guide': closeGuide,
    'guide-play': () => { const id = guideGame; closeGuide(); if (id) pickClassic(id); },
    'guide-options': () => { const id = guideGame; closeGuide(); if (id) pickClassic(id, true); }, surprise,
    'move-seat': moveClassicSeat,
    mode: el => { if(S.champ.roster.length)return; S.classic.mode = el.dataset.mode; renderSetup(); },
    step: el => {
      const st = el.closest('.stepper'), p = st.dataset.step;if(p.startsWith('vag.')&&S.vag.missions)return; const inc = +st.dataset.inc * +el.dataset.d;
      const v = Math.min(+st.dataset.max, Math.max(+st.dataset.min, getPath(p) + inc)); setPath(p, v);
      if (p === 'vag.count') { S.vag.missions = null; renderVagSetup(); } else if (p === 'vag.perPlayer') { S.vag.missions = null; renderVagSetup(); }
      else { renderSteppers(st.parentElement); renderSummary(); if (p === 'rounds') saveClassicOptions(); }
      bump($(`.stepper[data-step="${p}"] output`));
    },
    'pick-name': pickName,
    'add-player': () => { const i = S.classic.players.length; S.classic.players.push({ id: 'p' + Date.now(), name: 'Spieler ' + (i + 1), tone: TONES[i % 6] }); renderSetup(); },
    'del-player': el => { if (S.classic.players.length > 2) { S.classic.players.splice(+el.dataset.i, 1); renderSetup(); } else toast('Mindestens zwei Spieler', 'users'); },
    'add-team': () => { const i = S.classic.teams.length; S.classic.teams.push({ id: 't' + Date.now(), name: ['Team Violett', 'Team Rosé'][i - 2] || 'Team ' + (i + 1), tone: TONES[i % 6], members: ['Neu'] }); renderSetup(); },
    'add-member': el => { S.classic.teams[+el.dataset.t].members.push('Neu'); renderSetup(); },
    'del-member': el => { const t = S.classic.teams[+el.dataset.t]; if (t.members.length > 1) { t.members.splice(+el.dataset.m, 1); renderSetup(); } },
    'start-classic': startClassic,
    'timer-toggle': toggleTimer, 'timer-reset':()=>{if(!S.classic.card)resetTimer();else toast('Timer kann im Zug nicht zurückgesetzt werden','clock');},
    'draw-card': drawCard,
    'reprint-card': () => drawCard(),
    'preview-card': () => {if(S.classic.card&&confirm('Geheimen Karteninhalt jetzt auf dem Bildschirm anzeigen?'))openPrint(PRINT.card(),'Classic-Spielkarte');},
    answer: el => answer(el.dataset.kind), pick: el => pickOther(el.dataset.id),
    'end-turn': endTurn,
    'ceremony-classic': () => { if(!S.classic.finished){toast('Spiel noch nicht beendet','clock');return;} S.ceremony = { source: 'classic', ranking: rankingClassic() }; go('ceremony'); },
    'add-vag-agent': addVagAgent,
    'remove-vag-agent': el => { S.vag.roster.splice(Number(el.dataset.i), 1); renderVagRoster(); renderPlan(); renderEnvelopes(); },
    'prepare-vag-start': prepareVagStart, 'confirm-agent': startVagGroup,
    'close-briefing': closeBriefing, 'open-briefing': () => briefing(),
    'who-deal': whoDeal, 'who-reprint': el => { if (S.classic.who) whoPrint(Number(el.dataset.i)); }, 'who-solved': el => whoSolved(el.dataset.id), 'who-finish': whoFinish, 'who-next': whoNext,
    'mole-start': () => moleStep(m => { m.phase = 'pass'; }),
    'mole-show': () => moleStep(m => { m.shown = true; }),
    'mole-hide': () => moleStep(moleHide),
    'mole-again': el => moleStep(m => { m.i = S.classic.players.findIndex(p => p.id === el.dataset.id); m.phase = 'pass'; m.again = true; }),
    'mole-vote': () => moleStep(m => { m.phase = 'vote'; }),
    'mole-accuse': el => moleStep(m => { m.accused = el.dataset.id || null; }),
    'mole-reveal': moleReveal, 'mole-next': moleNext,
    wrong: el => { const id = el.dataset.p; S.vag.wrong[id] = Math.max(0, (S.vag.wrong[id] || 0) + Number(el.dataset.d)); renderEval(); },
    'retry-pack': el => printAgent(+el.dataset.i),
    'preview-pack': el => {
      const i = +el.dataset.i, pack = S.vag.missions?.[i];
      if (!pack) return;
      if (S.settings.previewOnly) printAgent(i);
      else openPrint(PRINT.pack(i), 'Agentenakte · ' + pack.name);
    },

    'toggle-mission': el => { if(Date.now()<new Date(S.vag.end).getTime())return; const r = S.vag.results[el.dataset.p] ||= []; const j = +el.dataset.j; setCaught(el.dataset.p, j, ''); const k = r.indexOf(j); k < 0 ? r.push(j) : r.splice(k, 1); renderEval(); },
    evaluate,
    'market-code': redeemMarket,
    'market-undo': undoCode,
    'merge-open': mergeOpen,
    'merge-do': mergeDo,
    'market-caught': caughtStart,
    'caught-by': caughtBook,
    'caught-cancel': () => { $('#caughtPick').hidden = true; },
    'refill-pack': el => refillPack(+el.dataset.i),
    'live-duel': () => startLive('duel'),
    'live-raffle': startRaffle, 'raffle-ticket': raffleTicket, 'raffle-draw': drawRaffle,
    'live-auction': () => startLive('auction'),
    'duel-accept': acceptDuel,
    'duel-decline': () => endUnacceptedDuel(Date.now(), true),
    'duel-win': el => finishDuel(el.dataset.id),
    'auction-win': finishAuction,
    'sealed-bid': sealedSubmit,
    'sealed-reveal': () => { const n = Object.keys(S.market.live?.bids || {}).length; if (!n) { toast('Noch hat niemand geboten', 'x'); return; } if (confirm(`Jetzt aufdecken? ${n} von ${S.market.stocks.length} haben geboten.`)) revealAuction(); },
    auctionMode: el => { S.settings.auctionMode = el.dataset.v; applySettings(); },
    'live-cancel': () => {
      if (S.market.live?.kind === 'raffle') { if (!S.market.live.spin && confirm('Tombola abbrechen? Niemand zahlt etwas.')) { S.market.live = null; persist(); renderMarket(); } return; }
      if (S.market.live?.kind !== 'auction' || !confirm('Auktion ohne Zuschlag beenden?')) return; S.market.live = null; persist(); renderMarket(); },
    'oracle-open': () => { if (!oracleOpen()) { toast(`Das Neujahrsorakel öffnet am ${oracleWhen()}. Noch ${oracleWait()}.`, 'lock'); return; } const box = $('#oraclePick'); if (!box.hidden) { box.hidden = true; return; } box.innerHTML = `<span>${S.settings.previewOnly ? 'Neujahrsorakel anzeigen für:' : 'Neujahrsorakel drucken für:'}</span>${S.market.stocks.map(s => `<button class="chip" data-action="oracle-print" data-id="${esc(s.id)}">${esc(s.name)}</button>`).join('')}<button class="link-btn" data-action="oracle-open">Schließen</button>`; box.hidden = false; },
    'oracle-print': el => { if (!oracleOpen()) { toast(`Das Neujahrsorakel öffnet am ${oracleWhen()}.`, 'lock'); return; } const s = S.market.stocks.find(x => x.id === el.dataset.id); if (s) secretPrint(PRINT.oracle(s), 'Neujahrsorakel · ' + s.name); },
    'market-tv': () => {
      if (nativePrinter) { nativePrinter.postMessage({ type: 'openTv', requestId: newRequestId() }); toast('Börse öffnet sich im eigenen Fenster', 'check'); return; }
      const w = window.open(location.pathname + '?tv=1' + (S.settings.motion ? '' : '&motion=0') + '#boerse', 'partyprint-tv', 'popup,width=1280,height=720');
      if (!w) toast('Das Fenster wurde blockiert. Pop-ups erlauben.', 'x'); else w.focus();
    },
    'market-ceremony': () => { S.ceremony = { source: 'boerse', ranking: marketRanking() }; go('ceremony'); },
    'guests-open': openGuests, 'guests-later': closeGuests, 'guest-add': addGuest, 'guests-save': saveGuests,
    'guest-del': el => { guestDraft.splice(Number(el.dataset.i), 1); renderGuests(); $('#guestName').focus(); },
    'bingo-all': bingoAll, 'bingo-add': addBingo, 'bingo-reset': resetBingo, 'bingo-confirm': confirmBingo,
    'bingo-print': el => printBingo(S.bingo.players.find(p => p.id === el.dataset.id)),
    'bingo-open': el => { S.bingo.open = el.dataset.id; go('bingo-check'); },
    'bingo-mark': el => {
      const p = bingoOpen(), i = +el.dataset.i, k = p.marked.indexOf(i);
      k < 0 ? p.marked.push(i) : p.marked.splice(k, 1); renderBingoCheck();
      const cell = $(`#bingoGrid [data-i="${i}"]`); cell.focus(); if (k < 0) cell.classList.add('stamped');
    },
    'custom-clear': clearCustomGame,
    'custom-add-place': () => { readDraft(); const k = customDraft.findIndex(p => p.kind === 'loser'); customDraft.splice(k < 0 ? customDraft.length : k, 0, { kind: 'place', reward: '' }); renderCustomDraft(); const f = $$('#customPlaces input')[k < 0 ? customDraft.length - 1 : k]; f?.focus(); },
    'custom-add-loser': () => { readDraft(); customDraft.push({ kind: 'loser', reward: '' }); renderCustomDraft(); $$('#customPlaces input').pop()?.focus(); },
    'custom-del-place': el => { readDraft(); customDraft.splice(+el.dataset.i, 1); renderCustomDraft(); },
    'print-certificate': () => openPrint(PRINT.cert(), 'Siegerurkunde', S.ceremony.source === 'vag'),
    'replay-ceremony': () => { renderCeremony(); playCeremony(); },
    'open-tpl': el => openPrint(el.dataset.u, el.dataset.t),
    'refresh-printer':refreshPrinter,
    'open-queue':()=>openQueue(!queueOpen()),'close-queue':()=>openQueue(false),
    'queue-resend':el=>{const e=printLog.find(x=>x.id===el.dataset.id);if(!e?.url)return;if(S.settings.previewOnly){openQueue(false);openPrint(e.url,e.title);return;}if(printRequest){toast('Ein Druckauftrag läuft noch. Kurz warten.','printer');return;}if(!confirm(`„${e.title}“ nochmal drucken?\n\nNur bestätigen, wenn das Etikett wirklich nicht herausgekommen ist.`))return;secretPrint(e.url,e.title);renderSent();},
    'queue-cancel':el=>{if(!nativePrinter||!confirm('Diesen Auftrag aus der Windows-Warteschlange löschen?'))return;queueRequest=newRequestId();nativePrinter.postMessage({type:'cancelJob',requestId:queueRequest,jobId:Number(el.dataset.id),printerName:S.settings.printerName||undefined});},
    'test-print': () => { openDrawer(false); openPrint('../print/classic-card.html?embed=1', 'Testetikett'); },
    'close-print': closePrint,
    'do-print': printPreview
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-action]');
    /* Doppelklick: Im Spiel wechselt der große Knopf, der zweite Klick darf nicht schon den nächsten Schritt auslösen. */
    if (el && e.detail > 1 && el.closest('#playBar, #moleStage [data-action^="who-"]')) return;
    if (el && A[el.dataset.action]) { e.preventDefault(); if(!el.disabled){A[el.dataset.action](el,e);persist();} } });
  $('#customSetup').addEventListener('submit', e => { e.preventDefault(); createCustomGame(); });
  $('#customResult').addEventListener('submit', e => { e.preventDefault(); finishCustomGame(); });
  $('#customNames').addEventListener('input', () => { const r = S.customGame; if (r && !r.winner) namePicks($('#customPicks'), $$('#customNames input').map(f => f.value.trim()).filter(Boolean), 'custom'); });
  document.addEventListener('input', e => {
    const el = e.target, k = el.dataset.edit;
    if (el.id === 'guestName') { renderGuestSave(); return; }
    if (k === 'player') S.classic.players[+el.dataset.i].name = el.value;
    else if (k === 'team') S.classic.teams[+el.dataset.t].name = el.value;
    else if (k === 'member') S.classic.teams[+el.dataset.t].members[+el.dataset.m] = el.value;
    else if (el.id === 'classicSeconds' || el.id === 'classicUntimed' || el.id === 'classicHouseRules') {
      const c = S.classic;
      if (el.id === 'classicSeconds' && el.value && el.checkValidity()) c.turnTime = Number(el.value);
      if (el.id === 'classicUntimed') {
        c.untimed = el.checked;
        $('#classicSeconds').disabled = c.untimed;
        if (!$('#classicSeconds').value) $('#classicSeconds').value = c.turnTime;
      }
      if (el.id === 'classicHouseRules') c.houseRules = el.value.trim();
      saveClassicOptions();
      renderSummary();
    }
    else if (k === 'agent'&&!S.vag.missions) { S.vag.names[+el.dataset.i] = el.value; S.vag.missions = null; renderEnvelopes(); }
    else if (!S.vag.missions && (el.id === 'vagMissionCount' || el.name === 'vagLevel')) {
      const count = Number($('#vagMissionCount').value);
      if (Number.isInteger(count) && count >= 1 && count <= 25) S.vag.perPlayer = count;
      S.vag.levels = $$('[name="vagLevel"]:checked').map(input => Number(input.value));
      renderPlan();
      renderVagRoster();
      renderEnvelopes();
    }
    else if (el.id === 'vagExpose' && !S.vag.missions) { S.vag.expose = el.checked; renderPlan(); }
    else if (el.id === 'vagRisk' && !S.vag.missions) { S.vag.risk = el.checked; renderPlan(); }
    else if (el.dataset.bind === 'vag.end'&&!S.vag.missions) { S.vag.end = el.value; renderPlan(); }
    else if (el.dataset.vag && !S.vag.missions) { S.vag[el.dataset.vag] = el.checked; if (current === 'vag-setup') { $('#vagExpose').checked = S.vag.expose; $('#vagRisk').checked = S.vag.risk === true; } }
    else if (el.dataset.set) {
      const key = el.dataset.set;
      S.settings[key] = el.type === 'checkbox' ? el.checked : el.value;
      if (['marketAuto', 'autoNews', 'autoTrade'].includes(key)) {
        S.market.nextTrade = 0;
        S.market.nextNews = 0;
        S.market.nextLive = 0;
      }
      settingsChanged();
      if (key === 'vaganten' && !el.checked && S.vag.missions?.length) toast('Vaganten ausgeblendet. Die Missionen bleiben gespeichert.', 'mask');
    }
    if (k === 'player' || k === 'team') {
      for (const button of $$('[data-action="move-seat"]', el.closest('.player-row,.team-col'))) {
        button.setAttribute('aria-label', el.value + (button.dataset.dir === '-1' ? ' früher setzen' : ' später setzen'));
      }
    }
    persist(); if (k === 'player' || k === 'member') { const av = el.parentElement.querySelector('.avatar'); if (av) av.textContent = (el.value || '?').charAt(0).toUpperCase(); }
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.id === 'historyWho') { renderMarket(); return; }
    if (!el.dataset.caught || Date.now() < new Date(S.vag.end).getTime()) return;
    setCaught(el.dataset.caught, Number(el.dataset.j), el.value); persist(); renderEval();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.id === 'guestName') { e.preventDefault(); if (!addGuest() && guestDraft.length >= 2) saveGuests(); return; }
    if (e.key === 'Enter' && e.target.id === 'agentName') { e.preventDefault(); addVagAgent(); }
    if (e.key === 'Enter' && e.target.id === 'bingoName') { addBingo(); persist(); }
    if (e.key === 'Enter' && e.target.id === 'marketCode') redeemMarket();
    if (e.key === 'Enter' && e.target.id === 'sealedBid') { e.preventDefault(); sealedSubmit(); return; }
    if (e.key === 'Escape') { closePrint(); closeBriefing(); closeGuide(); closeGuests(); openDrawer(false); openQueue(false); }
    if (current === 'classic-play' && !$('#printModal').classList.contains('open') && !['INPUT','BUTTON','TEXTAREA'].includes(e.target.tagName)) {
      if (e.key === ' ') { e.preventDefault(); toggleTimer(); }
      else if (e.key === 'ArrowRight' || e.key === 'r') answer('ok');
      else if (e.key === 'f') answer('bad');
      else if (e.key === 's') answer('skip');
      else if (e.key === 'k') drawCard();persist();
    }
  });

  /* ---------- Start ---------- */
  ['btnBack:back', 'btnMotion:sparkle', 'btnSettings:gear'].forEach(x => { const [id, ic] = x.split(':'); $('#' + id).innerHTML = icon(ic); });
  fillIcons();
  $$('.app-version').forEach(el => { el.textContent = D.version; });
  applySettings();
  if (TV) {
    document.body.classList.add('tv'); document.title = 'PartyPrint · Börse';
    /* Im Windows-Programm schaltet das Programm selbst das Fenster auf Vollbild, im Browser die Vollbild-Funktion. */
    const full = on => {
      if (nativePrinter) { nativePrinter.postMessage({ type: 'tvFull', ...(on !== undefined && { on }) }); return; }
      if (on === false || (on === undefined && document.fullscreenElement)) document.exitFullscreen?.().catch(() => {});
      else document.documentElement.requestFullscreen?.().catch(() => {});
    };
    nativePrinter?.addEventListener('message', e => { if (e.data?.type === 'tvFullResult') document.body.classList.toggle('tv-full', !!e.data.full); });
    document.addEventListener('dblclick', () => full());
    document.addEventListener('keydown', e => { if (e.key === 'F11' || e.key === 'f') { e.preventDefault(); full(); } else if (e.key === 'Escape') full(false); });
    document.addEventListener('fullscreenchange', () => document.body.classList.toggle('tv-full', !!document.fullscreenElement));
    window.addEventListener('storage', e => {
      if (e.key === 'pp.settings') { Object.assign(S.settings, store.load()); applySettings(); arenaKey = ''; if (current === 'boerse') renderMarket(); }
      if (e.key === SESSION_KEY) { loadSession(); if (current === 'boerse') renderMarket(); }
    });
    setTimeout(() => $('#tvHint').classList.add('gone'), 12000);
  } else { refreshPrinter(); if (nativePrinter) setInterval(() => { if (!document.hidden) refreshPrinter(); }, 10000); }
  setInterval(tickMarket, 1000);
  /* Nur rund um Mitternacht (oder im Test) schaut der Countdown fünfmal pro Sekunde nach. */
  (function countdownLoop() {
    tickCountdown();
    const d = new Date(), left = new Date(d.getFullYear() + 1, 0, 1) - d;
    setTimeout(countdownLoop, cdShown || S.market.countdownTest || left < 65000 ? 200 : 1000);
  })();
  show(location.hash.slice(1) || 'menu');
  askGuests();
  new MutationObserver(list => {
    for (const m of list) for (const n of m.addedNodes) {
      if (n.nodeType !== 1 || n.namespaceURI === 'http://www.w3.org/2000/svg') continue;
      if (n.dataset.icon && !n.firstChild) n.innerHTML = icon(n.dataset.icon);
      else if (n.firstElementChild) fillIcons(n);
    }
  }).observe(document.body, { childList: true, subtree: true });
})();
