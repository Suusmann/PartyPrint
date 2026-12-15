/* ==========================================================================
   PartyPrint – Prototyp-Logik (Routing, Zustand, Rendering). Keine echte Spiellogik.
   Routen per Hash: #menu #classic #classic-setup #classic-play #classic-scores
                    #vag-setup #vag-dash #vag-eval #ceremony #templates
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
    settings: { motion: !reduced, particles: 'mid', fireworks: true, eventTitle: 'Silvester 2026' },
    classic: {
      gameId: 'erklaer', mode: 'single',
      players: D.classicPlayers.map((n, i) => ({ id: 'p' + i, name: n, tone: TONES[i % 6] })),
      teams: D.classicTeams.map((t, i) => ({ id: 't' + i, name: t.name, tone: t.tone, members: [...t.members] })),
      rounds: 3, turnTime: 60, round: 1, turnIdx: 0, scores: {}, turnPoints: 0, deck: [], card: null, cardNo: 0,
      timer: { left: 60, running: false, raf: 0, last: 0 }, finished: false
    },
    vag: { count: 0, targetCount:5, names: [], perPlayer: 10, levels: [1,2,3,4,5], end: '2027-01-01T00:00', missions: null, results: {}, startedAt: Date.now(), demoEnded: false, interval: 0, tick: 0 },
    champ: {roster:[],mode:null,history:[],gameSerial:0,finished:false},
    ceremony: { source: 'classic', ranking: null }
  });
  const S = defaultState();
  Object.assign(S.settings, store.load());
  const SESSION_KEY='pp.session.v3';
  function persist(){try{const clone=JSON.parse(JSON.stringify({classic:S.classic,vag:S.vag,champ:S.champ,ceremony:S.ceremony}));clone.classic.timer.running=false;clone.classic.timer.raf=0;clone.vag.interval=0;clone.vag.tick=0;localStorage.setItem(SESSION_KEY,JSON.stringify(clone));}catch(e){console.warn('Session konnte nicht gespeichert werden',e);}}
  try {const saved=JSON.parse(localStorage.getItem(SESSION_KEY));if(saved?.classic?.players?.length&&saved?.vag){Object.assign(S.classic,saved.classic);Object.assign(S.vag,saved.vag);S.ceremony=saved.ceremony||S.ceremony; if(saved.champ)Object.assign(S.champ,saved.champ);S.classic.timer.running=false;}}catch{}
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
    'classic-scores': { crumb: 'Classic · Punktestand', back: 'classic-play', world: 'classic' },
    'classic-champ': { crumb: 'Classic · Meisterschaft', back: 'classic', world: 'classic' },
    'vag-setup': { crumb: 'Vaganten · Vorbereitung', back: 'menu', world: 'vag' },
    'vag-dash': { crumb: 'Vaganten · Öffentliches Dashboard', back: 'vag-setup', world: 'vag' },
    'vag-eval': { crumb: 'Vaganten · Auswertung', back: 'vag-dash', world: 'vag' },
    ceremony: { crumb: 'Siegerehrung', back: 'menu', world: 'classic' },
    templates: { crumb: 'Druckvorlagen', back: 'menu' }
  };
  let current = null;
  const go = v => { if (location.hash.slice(1) === v) show(v); else location.hash = v; };
  window.addEventListener('hashchange', () => show(location.hash.slice(1) || 'menu'));

  function show(v) {
    if (!VIEWS[v]) v = 'menu';
    if(v==='classic-setup'&&S.classic.started&&!S.classic.finished)v='classic-play';
    if ((v==='vag-dash'||v==='vag-eval')&&(!S.vag.missions||S.vag.missions.length<2)) v='vag-setup';
    if(v==='vag-eval'&&Date.now()<new Date(S.vag.end).getTime())v='vag-dash';
    if((v==='classic-play'||v==='classic-scores')&&!S.classic.started)v='classic-setup';
    if(v==='classic-play'&&S.classic.finished)v='classic-scores';
    if(v==='ceremony'&&!S.ceremony.ranking?.length)v='menu';
    if (current) LEAVE[current]?.();
    const prev = $('.view.active'), next = $(`.view[data-view="${v}"]`);
    RENDER[v]?.();
    if (prev && prev !== next) {
      prev.classList.remove('active'); prev.classList.add('leaving');
      setTimeout(() => prev.classList.remove('leaving'), S.settings.motion ? 300 : 0);
    }
    next.classList.remove('active'); void next.offsetWidth; next.classList.add('active');
    current = v;
    document.body.dataset.view = v;
    document.body.dataset.world = VIEWS[v].world || 'none';
    $('#crumb').textContent = VIEWS[v].crumb;
    FX.setTone(VIEWS[v].world === 'vag' ? 'vag' : VIEWS[v].world === 'classic' ? 'classic' : 'mixed');
    ENTER[v]?.();
  }

  /* ---------- Hilfen ---------- */
  let toastT = 0;
  function toast(msg, ic = 'printer') {
    const t = $('#toast'); t.innerHTML = icon(ic) + esc(msg); t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function flash(kind) { const f = document.createElement('div'); f.className = 'flash ' + kind; document.body.appendChild(f); setTimeout(() => f.remove(), 650); }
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
  const activeGame=()=>D.games.find(g=>g.id===S.classic.card?.gameId)||game();
  const classicRules = {
    erklaer: 'Erkläre den Begriff ohne Tabuwörter oder Wortteile. Ein richtiger Treffer der Mitspieler zählt.',
    panto: 'Stelle den Begriff allein mit Bewegungen dar. Ein richtiger Treffer ohne Worte oder Geräusche zählt.',
    kritzel: 'Zeichne den Begriff ohne Buchstaben, Zahlen oder gesprochene Hinweise. Die Mitspieler raten.',
    quiz: 'Die Spielleitung liest die Frage vor. Nur die aktive Person antwortet. Die Lösung steht unter der Knicklinie.',
    summ: 'Summe die Melodie. Ein richtig erkannter Titel zählt. Worte und gesprochene Hinweise sind aus.',
    werbin: 'Die aktive Person hält die Karte ungesehen an die Stirn und stellt Ja/Nein-Fragen. Die richtige Lösung zählt.',
    challenge: 'Versuche die gedruckte Aufgabe. Die Spielleitung bestätigt, ob sie erfüllt ist. Jede Aufgabe ist freiwillig.',
    reim: 'Die aktive Person nennt drei verschiedene Wörter, die sich auf das Startwort reimen.',
    oneword: 'Gib ein einziges Hinweiswort ohne Bestandteile des Zielbegriffs. Ein richtiger Treffer der Mitspieler zählt.',
    sound: 'Stelle den Begriff nur mit Geräuschen dar. Worte und Gesten sind aus. Ein richtiger Treffer zählt.',
    drei: 'Nenne drei unterschiedliche, passende Beispiele zur Kategorie.',
    rueckwaerts: 'Tragt die Namen im Uhrzeigersinn ein. Die erste Person zieht die Karte und liest das Wort vor. Die nächste Person buchstabiert rückwärts und bekommt bei Erfolg den Punkt. Beide Rollen rücken pro Zug einen Platz weiter. Beispiel: LAMPE → E – P – M – A – L.',
    merkduell: 'Die nächste Person im Uhrzeigersinn liest die fünf Wörter einmal vor und hält die Karte verdeckt. Dann startet der Countdown. Die aktive Person bekommt einen Punkt für mindestens drei richtige Wörter in beliebiger Reihenfolge.',
    random: 'Die Karten wechseln zwischen den Minispielen. Die Regel des gezogenen Kartentyps gilt für den Zug.'
  };
  const classicTimes = { erklaer:75, panto:75, kritzel:120, quiz:45, summ:60, werbin:150, challenge:90, reim:60, oneword:45, sound:60, drei:45, rueckwaerts:45, merkduell:60, random:75 };
  const classicOptions = id => S.settings.classicOptions?.[id] || {};
  const defaultClassicTime = id => classicTimes[id] ?? game().time;
  let focusClassicOptions = false;
  const participants = () => (S.classic.mode === 'single' ? S.classic.players : S.classic.teams);
  function classicTurn(g = activeGame()) {
    const roster = participants(), index = S.classic.turnIdx % roster.length;
    if (g.id === 'merkduell') return { solver: roster[index], reader: roster[(index + 1) % roster.length] };
    if (g.id !== 'rueckwaerts') return { solver: roster[index], reader: null };
    if (S.classic.gameId === 'rueckwaerts') {
      return { solver: roster[(index + 1) % roster.length], reader: roster[index] };
    }
    return { solver: roster[index], reader: roster[(index + roster.length - 1) % roster.length] };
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
    $('#gameGrid').innerHTML = D.games.map((g, i) => {
      const options = classicOptions(g.id);
      return `<div class="game-choice">
      <button class="tile tone-${g.tone}${g.id === S.classic.gameId ? ' is-selected' : ''}" style="--i:${i}" data-action="pick-game" data-id="${g.id}">
        <span class="tile-icon">${icon(g.icon)}</span>
        <span class="tile-kind">${esc(g.kind)}</span>
        <h3>${esc(g.name)}</h3><p>${esc(g.desc)}</p>
        <span class="tile-meta"><span>${icon('users')}${esc(g.players)}</span><span>${icon('clock')}${options.untimed ? 'Ohne Limit' : (options.time ?? defaultClassicTime(g.id)) + ' s'}</span></span>
        ${g.id === S.classic.gameId ? '<span class="tile-sel">Zuletzt</span>' : ''}
      </button>
      <button class="icon-btn game-options" data-action="configure-game" data-game="${g.id}" aria-label="Einstellungen für ${esc(g.name)}" title="Einstellungen für ${esc(g.name)}">${icon('gear')}</button>
      </div>`;
    }).join('');
  }
  function pickClassic(id, configure = false) {
    const c = S.classic;
    if (S.champ.finished) { go('classic-champ'); return; }
    if (c.started && !c.finished) {
      if (id === c.gameId) { go('classic-play'); return; }
      if (!confirm('Laufendes Classic-Spiel beenden und Spiel wechseln?')) return;
      c.started = false;
    }
    const options = classicOptions(id);
    c.gameId = id;
    c.turnTime = options.time ?? defaultClassicTime(id);
    c.rounds = options.rounds ?? c.rounds;
    c.untimed = options.untimed ?? false;
    c.houseRules = options.rules ?? '';
    focusClassicOptions = configure;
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
    $('#setupMain').innerHTML = html;
    if(S.champ.roster.length){$$('#setupMain input,#setupMain button,[data-action="mode"]').forEach(el=>el.disabled=true);}
    else $$('[data-action="mode"]').forEach(el=>el.disabled=false);
    renderSteppers($('.setup-side'));
    $('#classicDefaultRules').textContent = classicRules[c.gameId];
    $('#classicSeconds').value = c.turnTime;
    $('#classicSeconds').disabled = !!c.untimed;
    $('#classicUntimed').checked = c.untimed ?? false;
    $('#classicHouseRules').value = c.houseRules ?? '';
    renderSummary();
  }
  function renderSummary() {
    const c = S.classic, n = participants().length;
    const duration = c.untimed ? 'Ohne Zeitlimit' : 'Geschätzte Dauer: ~'+Math.ceil(n*c.rounds*c.turnTime/60*1.3)+' min';
    $('#setupSummary').innerHTML = `<span>Spiel: <b>${esc(game().name)}</b></span><span>${c.mode === 'single' ? 'Spieler' : 'Teams'}: <b>${n}</b> · Runden: <b>${c.rounds}</b></span><span>${duration}</span>`;
  }

  function startClassic() {
    const c = S.classic;
    if(S.champ.finished){toast('Meisterschaft abgeschlossen. Starte eine neue in der Gesamtwertung.','trophy');return;}
    if (!c.untimed && !$('#classicSeconds').checkValidity()) { $('#classicSeconds').reportValidity(); return; }
    if (!c.untimed && !$('#classicSeconds').value) { $('#classicSeconds').focus(); toast('Bitte 10–600 Sekunden eingeben.','clock'); return; }
    lockRoster();
    if(participants().some(p=>!p.name.trim())||new Set(participants().map(p=>p.name.trim().toLowerCase())).size!==participants().length){toast('Bitte eindeutige Namen eintragen','x');return;}
    const deck=E.cardDeck(D,c.gameId);
    if(participants().length*c.rounds>deck.length){toast('Nicht genug einmalige Karten – bitte weniger Runden wählen.','x');return;}
    if(c.started&&!c.finished&&!confirm('Ein laufendes Classic-Spiel wird ersetzt. Fortfahren?'))return;
    ensureChamp();
    c.gameSerial='G'+(++S.champ.gameSerial);c.roundScores={};
    saveClassicOptions();
    Object.assign(c, { round: 1, turnIdx: 0, scores: {}, turnPoints: 0, card: null, cardNo: 0, lastRandomGame: null, finished: false, started:true });
    c.deck = deck;
    resetTimer();
    go('classic-play');
  }

  function renderPlay() {
    const c = S.classic, g = activeGame(), {solver:p, reader} = classicTurn(g);
    $('#playGame').innerHTML = icon(g.icon) + esc(g.name);
    $('#playRound').textContent = c.round; $('#playRounds').textContent = c.rounds;
    $('#turnDots').innerHTML = participants().map((_, i) => `<i class="${i < c.turnIdx ? 'done' : i === c.turnIdx ? 'now' : ''}"></i>`).join('');
    const av = $('#curAvatar'); av.className = 'avatar avatar-xl tone-' + p.tone; av.textContent = (p.name || '?').charAt(0).toUpperCase();
    $('#curName').textContent = p.name;
    const soloTask = ['quiz','werbin','challenge','reim','drei','rueckwaerts'].includes(g.id);
    $('#curRole').textContent = g.id === 'rueckwaerts' ? 'Buchstabiert' : g.id === 'merkduell' ? 'Merkt die Wörter' : 'Am Zug';
    $('#curSub').textContent = reader
      ? (c.mode === 'teams' ? participantVoice(p) + ' · ' : '') + 'Karte ziehen und vorlesen: ' + participantVoice(reader)
      : c.mode === 'teams' ? 'Für das Team am Zug: ' + participantVoice(p) : soloTask ? 'Die Spielleitung wertet' : 'Alle anderen raten mit';
    $('#turnPoints').textContent = score(p.id);
    $('#miniRank').innerHTML = rankingClassic().slice(0, 6).map((r, i) => `<li class="${r.id === p.id ? 'me' : ''}"><span class="muted">${r.rank}.</span><span class="avatar tone-${r.tone}">${initial(r.name)}</span>${esc(r.name)}<b>${r.points}</b></li>`).join('');
    $('#cardHint').textContent=c.card?'Karte #'+pad(c.cardNo)+' · '+(g.id==='werbin'?'Nur Mitspieler ansehen':p.name):'Noch keine Karte';
    $('#playCard').dataset.state=c.card?'printing':'empty';
    $('#classicTurnRules').textContent = classicRules[g.id];
    const rules = [g.id === c.gameId ? '' : classicOptions(g.id).rules, c.houseRules].filter(Boolean).join('\n');
    $('#classicTurnHouseRules').textContent = rules ? 'Hausregeln: ' + rules : '';
    $('#classicTurnHouseRules').hidden = !rules;
    updateTimer();
  }

  /* Timer: requestAnimationFrame, Ring über stroke-dashoffset */
  const RING_C = 2 * Math.PI * 150;
  function resetTimer() { const t = S.classic.timer; stopTimer(); t.left = S.classic.turnTime; updateTimer(); }
  function stopTimer() { const t = S.classic.timer; t.running = false; cancelAnimationFrame(t.raf); }
  function updateTimer() {
    const t = S.classic.timer, ring = $('#timerRing'); if (!ring) return;
    const frac = Math.max(0, t.left / S.classic.turnTime);
    ring.style.strokeDasharray = RING_C; ring.style.strokeDashoffset = RING_C * (1 - frac);
    const untimed = !!S.classic.untimed;
    const sec = untimed ? '∞' : Math.ceil(t.left), num = $('#timerNum');
    if (num.textContent !== String(sec)) { num.textContent = sec; const tm = $('#timer'); tm.classList.remove('tick'); void tm.offsetWidth; if (t.running) tm.classList.add('tick'); }
    $('#timer').dataset.state = t.left <= 0 ? 'over' : !t.running ? 'idle' : t.left <= 10 ? 'danger' : 'running';
    $('#btnTimer').innerHTML = t.running ? icon('pause') + 'Pause' : icon('play') + (t.left < S.classic.turnTime && t.left > 0 ? 'Weiter' : 'Start');
    $('#timerUnit').textContent = untimed ? 'Ohne Limit' : 'Sekunden';
    $('#btnTimer').disabled = untimed;
    $('[data-action="timer-reset"]').disabled = untimed;
  }
  function toggleTimer() {
    const t = S.classic.timer;
    if (S.classic.untimed) return;
    if (t.running) { stopTimer(); updateTimer(); return; }
    if(!S.classic.card){toast('Zuerst eine Karte ziehen','file');return;}
    if(t.left<=0){toast('Zeit abgelaufen – Zug beenden','clock');return;}
    t.running = true; t.last = performance.now();
    const loop = now => {
      if (!t.running) return;
      t.left -= (now - t.last) / 1000; t.last = now;
      if (t.left <= 0) { t.left = 0; stopTimer(); updateTimer(); persist(); flash('bad'); toast('Zeit abgelaufen!', 'clock'); return; }
      updateTimer(); t.raf = requestAnimationFrame(loop);
    };
    t.raf = requestAnimationFrame(loop); updateTimer();
  }

  function drawCard() {
    const c=S.classic;
    if(c.finished||!c.started)return;
    if(!c.card){
      if(!c.deck.length){toast('Alle Karten wurden bereits gespielt','flag');return;}
      if(c.gameId==='random'){
        const available = [...new Set(c.deck.map(x=>x.gameId))];
        const choices = available.length > 1 ? available.filter(id => id !== c.lastRandomGame) : available;
        const id = choices[Math.floor(Math.random()*choices.length)], i = c.deck.findIndex(x=>x.gameId===id);
        c.lastRandomGame = id;
        c.card=c.deck.splice(i,1)[0];
      }else c.card=c.deck.pop();
      c.cardNo++;persist();renderPlay();
    }
    secretPrint(PRINT.card(),'Classic-Karte #'+pad(c.cardNo));
  }
  function answer(kind) {
    const c=S.classic;if(!c.started||c.finished||!c.card){toast('Zuerst eine Karte ziehen','file');return;}
    if(kind==='ok'){
      if(!c.untimed&&c.timer.left<=0){toast('Zeit abgelaufen – kein Punkt','clock');return;}
      if(!c.untimed&&c.timer.left===c.turnTime&&!c.timer.running){toast('Zuerst den Countdown starten','clock');return;}
      const {solver:p}=classicTurn();c.scores[p.id]=score(p.id)+1;c.roundScores||={};c.roundScores[p.id]=(c.roundScores[p.id]||0)+1;flash('ok');
    }else if(kind==='bad')flash('bad');
    endTurn();persist();
  }
  function endTurn() {
    const c = S.classic;
    if(!c.started||c.finished)return; stopTimer(); c.turnPoints = 0; c.card = null; c.turnIdx++;
    $('#playCard').dataset.state = 'empty'; $('#cardHint').textContent = 'Noch keine Karte';
    if (c.turnIdx >= participants().length) {
      ensureChamp();
      c.gameSerial||=('G'+(++S.champ.gameSerial));
      const prev=S.champ.history;
      S.champ.history=E.awardRound(prev,c.gameSerial,c.round,participants(),c.roundScores||{});
      if(S.champ.history!==prev)S.champ.history.at(-1).label=game().name;
      const winners=S.champ.history.at(-1)?.winners||[];
      c.roundScores={};
      if(winners.length)toast('Rundensieger: '+winners.map(id=>participants().find(p=>p.id===id)?.name||id).join(', ')+' · je +3','trophy');
      c.turnIdx = 0; c.round++;
      if (c.round > c.rounds) { c.round = c.rounds; c.finished = true; persist(); go('classic-scores'); return; }
      if(!winners.length)toast(`Runde ${c.round} beginnt`, 'flag');
    }
    resetTimer(); renderPlay();
    const cp = $('.current-player'); cp.classList.remove('swap'); void cp.offsetWidth; cp.classList.add('swap');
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
    const agents = Number($('#vagTarget').value);
    if (!Number.isInteger(agents) || agents < 2 || agents > 12) throw Error('Bitte 2–12 Agenten einstellen.');
    const count = Number($('#vagMissionCount').value);
    const levels = $$('[name="vagLevel"]:checked').map(input => Number(input.value));
    const mix = E.mix(count, levels);
    const pool = D.missions.filter(m => E.missionFits(m, agents));
    const short = mix.findIndex((perAgent, i) => perAgent * agents > pool.filter(m => m.d === i + 1).length);
    if (short !== -1) throw Error('Stufe ' + (short + 1) + ' reicht für diese Gruppengröße nicht aus. Wähle weniger Missionen oder weitere Stufen.');
    return { agents, count, levels, mix, pool };
  }
  function renderPlan() {
    try {
      const {mix} = missionPlan();
      const counts = mix.map((n,i) => n ? n + ' × Stufe ' + (i+1) : '').filter(Boolean);
      $('#vagMix').textContent = counts.join(' · ') + ' pro Agent';
    } catch (error) {
      $('#vagMix').textContent = error.message;
    }
  }
  function renderVagSetup() {
    $('#vagEnd').value=S.vag.end;
    const packs=S.vag.missions||[];
    $('#vagEnd').disabled=packs.length>0;
    S.vag.targetCount=Math.max(packs.length,S.vag.targetCount||5);$('#vagTarget').value=S.vag.targetCount;$('#vagTarget').disabled=packs.length>0;
    $('#vagMissionCount').value = packs[0]?.items.length ?? S.vag.perPlayer;
    $('#vagMissionCount').disabled = packs.length > 0;
    for (const input of $$('[name="vagLevel"]')) {
      input.checked = S.vag.levels.includes(Number(input.value));
      input.disabled = packs.length > 0;
    }
    $('#agentList').innerHTML='';
    $('[data-action="generate"]').disabled=packs.length>=S.vag.targetCount||Date.now()>=new Date(S.vag.end).getTime()&&packs.length>0;
    $('#agentName').disabled=$('[data-action="generate"]').disabled;
    $('[data-action="new-vag"]').hidden=!packs.length;
    renderPlan();
    renderEnvelopes();
  }
  function renderEnvelopes() {
    const m=S.vag.missions||[];
    $('#envelopes').innerHTML=m.map((pk,i)=>{
      const state = {pending:'Druck angefordert',submitted:'An Windows übergeben',failed:'Druck nicht gestartet',unknown:'Druckausgang prüfen',browser:'Druckdialog angefordert'}[pk.printState] || 'versiegelt';
      const retry = pk.printState === 'failed' ? `<button class="btn btn-ghost btn-sm" data-action="retry-pack" data-i="${i}">${icon('printer')}Druck starten</button>` : '';
      return `<div class="envelope" style="--i:${i}"><span class="seal">${icon('lock')}</span><b>${esc(pk.name)}</b><small>${pk.items.length} ${pk.items.length === 1 ? 'Mission' : 'Missionen'} · ${state}</small>${retry}</div>`;
    }).join('');
    $('#packCount').textContent=m.length+'/'+S.vag.targetCount+' Agenten';
    $('#btnDash').disabled=m.length<2;
  }
  function generate() {
    if(printRequest){toast('Bitte warte, bis der laufende Druckauftrag übergeben wurde.','printer');return;}
    if(!Number.isFinite(new Date(S.vag.end).getTime())||new Date(S.vag.end).getTime()<=Date.now()){toast('Bitte eine zukünftige Endzeit wählen','clock');return;}
    const packs=S.vag.missions||[];
    if(packs.length>=S.vag.targetCount){toast('Alle geplanten Agenten sind registriert','x');return;}
    const name=$('#agentName').value;
    const codes=D.codenames.filter(c=>!packs.some(p=>p.codename===c));
    let pack;
    try {
      const plan = missionPlan();
      pack = E.allocateOne({id:'a'+packs.length,name,tone:TONES[(packs.length+2)%6],codename:E.shuffled(codes)[0]},plan.pool,packs,Math.random,plan);
      S.vag.targetCount = plan.agents;
      S.vag.perPlayer = plan.count;
      S.vag.levels = plan.levels;
    } catch (error) { toast(error.message,'x');return; }
    S.vag.missions=[...packs,pack];S.vag.count=S.vag.missions.length;S.vag.names=S.vag.missions.map(p=>p.name);
    if(!packs.length){S.vag.results={};S.vag.startedAt=Date.now();S.vag.demoEnded=false;}
    $('#agentName').value='';persist();renderVagSetup();
    printAgent(packs.length);
    $('#agentName').focus();
  }
  function printAgent(i) {
    if (printRequest) { toast('Bitte warte auf den aktuellen Druckauftrag.','printer'); return; }
    const pack = S.vag.missions?.[i];
    if (!pack || pack.printState && pack.printState !== 'failed') return;
    pack.printState = nativePrinter ? 'pending' : 'browser';
    persist();
    renderEnvelopes();
    secretPrint(PRINT.pack(i), 'Agentenakte · '+pack.name, result => {
      pack.printState = result.ok ? 'submitted' : result.status === 'unknown' ? 'unknown' : 'failed';
      persist();
      renderEnvelopes();
    });
  }
  function resetVag(){if(printRequest){toast('Bitte warte auf den aktuellen Druckauftrag.','printer');return;}if(!S.vag.missions)return;if(!confirm('Alle bisherigen Zuteilungen und Ergebnisse endgültig verwerfen?'))return;S.vag.missions=null;S.vag.count=0;S.vag.names=[];S.vag.results={};S.vag.demoEnded=false;if(S.ceremony.source==='vag')S.ceremony.ranking=null;persist();renderVagSetup();}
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

  function renderEval() {
    if(!S.vag.missions||Date.now()<new Date(S.vag.end).getTime())return;
    const max = Math.max(...S.vag.missions.map(p => p.items.reduce((sum,m) => sum + m.d, 0)));
    $('#vagMaxPoints').textContent = 'Maximal ' + max + ' Punkte';
    $('#evalGrid').innerHTML = S.vag.missions.map((p, i) => {
      const done = S.vag.results[p.id] || [];
      const sum = p.items.reduce((a, m, j) => a + (done.includes(j) ? m.d : 0), 0);
      return `<div class="panel eval-card" style="--i:${i}">
        <div class="eval-head"><span class="avatar tone-${p.tone}">${initial(p.name)}</span><div><b>${esc(p.name)}</b><small>Deckname ${esc(p.codename)}</small></div><span class="eval-sum">${sum}</span></div>
        ${p.items.map((m, j) => `<div class="mission${done.includes(j) ? ' done' : ''}" data-action="toggle-mission" data-p="${p.id}" data-j="${j}">
          <span class="box">${icon('check')}</span><p>${esc(m.t)}</p>
          <span class="stars">${[1, 2, 3, 4, 5].map(k => `<svg class="ic${k > m.d ? ' off' : ''}" viewBox="0 0 24 24"><path d="${D.icons.star}"/></svg>`).join('')}</span></div>`).join('')}
      </div>`;
    }).join('');
  }
  function evaluate() {
    if(!S.vag.missions||Date.now()<new Date(S.vag.end).getTime())return;
    const rk = E.ranked(S.vag.missions.map(p => { const done = S.vag.results[p.id] || []; return { name: p.name, tone: p.tone, points: p.items.reduce((a, m, j) => a + (done.includes(j) ? m.d : 0), 0) }; }));
    S.ceremony = { source: 'vag', ranking: rk }; go('ceremony');
  }

  /* ---------- Siegerehrung ---------- */
  function renderCeremony() {
    const rk = S.ceremony.ranking || [], w = rk[0];
    $('#cerEyebrow').textContent = S.ceremony.source === 'vag' ? 'Beste:r Agent:in · Operation Mitternacht' : S.ceremony.source === 'classic-champ' ? 'Classic-Meisterschaft · Gesamtsieger' : 'Spielsieger · '+game().name;
    const winners=rk.filter(r=>r.points===w.points);
    $('#cerName').textContent=winners.map(x=>x.name).join(' & ');
    $('#cerEyebrow').textContent=winners.length>1?'Geteilter erster Platz':$('#cerEyebrow').textContent;
    $('[data-action="print-certificate"]').disabled=winners.length>1;
    const podium = [rk[1], rk[0], rk[2]].map((r, k) => r ? `<div class="pod p${[2, 1, 3][k]}"><span class="avatar tone-${r.tone}">${initial(r.name)}</span><span class="pod-name">${esc(r.name)}</span><span class="pod-pts">${r.points} Punkte</span><div class="pod-block"><span>${r.rank||[2, 1, 3][k]}</span></div></div>` : '').join('');
    $('#podium').innerHTML = podium;
    $('#cerRest').innerHTML = rk.slice(3).map((r, i) => `<span><b>${r.rank||i+4}.</b>${esc(r.name)} · ${r.points}</span>`).join('');
    const view = $('.view-ceremony'); view.classList.remove('active'); void view.offsetWidth;
  }
  function playCeremony() {
    const rk = S.ceremony.ranking || [], target = rk[0].points, el = $('#cerPoints');
    if (!S.settings.motion) { el.textContent = target; return; }
    el.textContent = 0; const t0 = performance.now() + 1100, dur = 1400;
    const step = now => { const k = Math.min(1, Math.max(0, (now - t0) / dur)); el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))); if (k < 1 && current === 'ceremony') requestAnimationFrame(step); };
    requestAnimationFrame(step);
    if (S.settings.fireworks) setTimeout(() => current === 'ceremony' && FX.show(8000, true), 1300);
  }

  /* ---------- Druck (Vorschau via iframe, Vorlagen in /print) ---------- */
  const PRINT = {
    card() {
      const c=S.classic,card=c.card;if(!card)throw Error('Keine Karte gezogen');
      const {solver, reader} = classicTurn();
      return '../print/classic-card.html?' + new URLSearchParams({ embed: 1, type: card.gameId, game: activeGame().name, term: card.term, answer: card.answer||'', event:S.settings.eventTitle, taboo: (card.taboo || []).join('|'), hint: card.hint || '', player: reader ? participantVoice(solver) : solver.name, reader: reader ? participantVoice(reader) : '', round: c.round, no: pad(Math.max(1, c.cardNo)) });
    },
    pack(i) {
      const p = S.vag.missions[i];
      return '../print/mission-pack.html?' + new URLSearchParams({ embed: 1, name: p.name, code: p.codename, end: S.vag.end, m: JSON.stringify(p.items) });
    },
    cert() {
      const rk = S.ceremony.ranking || [];
      if (S.ceremony.source === 'vag') {
        return '../print/vaganten-urkunde.html?' + new URLSearchParams({
          embed: 1, name: rk[0].name, points: rk[0].points,
          date: new Date().toLocaleDateString('de-DE')
        });
      }
      return '../print/certificate.html?' + new URLSearchParams({ embed: 1, name: rk[0].name, points: rk[0].points, world: 'PartyPrint Classic · Meisterschaft', event: S.settings.eventTitle });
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
    if(!nativePrinter)return false;
    if(printRequest){toast('Ein Druckauftrag läuft. Warte auf die Rückmeldung.','printer');return true;}
    const id=newRequestId();printRequest={id,title,onResult};
    nativePrinter.postMessage({type:'print',requestId:id,url,printerName:S.settings.printerName||undefined});
    toast(title+' · an Windows übergeben','printer');
    setTimeout(()=>{if(printRequest?.id===id){printRequest=null;onResult?.({status:'unknown'});toast('Druckstatus unklar. Warteschlange und Etiketten prüfen.','x');refreshPrinter();}},90000);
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
        const {title,onResult}=printRequest;printRequest=null;
        onResult?.(r);
        toast(title+' · '+(r.message||(r.ok?'Druckauftrag angenommen – Ausdruck prüfen':'Druck fehlgeschlagen')),r.ok?'printer':'x');
        refreshPrinter();
      }
    });
    $('#printerSelect').addEventListener('change',e=>{S.settings.printerName=e.target.value;store.save(S.settings);refreshPrinter();});
  }
  function secretPrint(url,title,onResult){
    if(nativePrint(url,title,onResult))return;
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
    doPrintButton.disabled = !certificateName.value.trim();
    previewFrame.contentWindow?.postMessage({type:'partyprint-certificate-name',name:certificateName.value},'*');
  }
  certificateName.addEventListener('input', updateCertificatePreview);
  function openPrint(url, title, editableName = false) {
    $('#printTitle').textContent = title;
    certificateName.value = editableName ? S.ceremony.ranking[0].name : '';
    certificateNameField.hidden = !editableName;
    doPrintButton.disabled = false;
    previewFrame.onload = editableName ? updateCertificatePreview : null;
    previewFrame.src = url;
    $('#printModal').classList.add('open'); $('#printModal').setAttribute('aria-hidden', 'false');
  }
  function closePrint() {
    $('#printModal').classList.remove('open'); $('#printModal').setAttribute('aria-hidden', 'true');
    previewFrame.onload = null;
    previewFrame.src = 'about:blank';
  }
  function printPreview() {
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
      { t: 'Classic-Siegerurkunde', d: 'Meisterschaft', u: '../print/certificate.html' },
      { t: 'Vaganten-Siegerurkunde', d: 'Operation Mitternacht', u: '../print/vaganten-urkunde.html' }
    ];
    $('#templateRow').innerHTML = tpls.map((x, i) => `<div class="tpl" style="--i:${i}"><div class="tpl-paper"><iframe src="${x.u}?embed=1" title="${x.t}" loading="lazy"></iframe></div>
      <h3>${x.t}</h3><span class="muted">${x.d}</span><div class="tpl-actions"><button class="btn btn-ghost btn-sm" data-action="open-tpl" data-u="${x.u}" data-t="${x.t}">${icon('eye')}Vorschau</button><a class="btn btn-ghost btn-sm" href="${x.u}" target="_blank">${icon('file')}Öffnen</a></div></div>`).join('');
  }

  /* ---------- Einstellungen ---------- */
  function applySettings() {
    const st = S.settings;
    document.documentElement.classList.toggle('no-motion', !st.motion);
    FX.setEnabled(st.motion); FX.setDensity(st.particles);
    $('#btnMotion').setAttribute('aria-pressed', st.motion);
    $('#motionLabel').textContent = st.motion ? 'An' : 'Aus';
    $('#eventTitle').textContent = st.eventTitle;
    $$('[data-set]').forEach(el => { if (el.type === 'checkbox') el.checked = !!st[el.dataset.set]; else if (document.activeElement !== el) el.value = st[el.dataset.set]; });
    $$('#densitySeg button').forEach(b => b.setAttribute('aria-selected', b.dataset.v === st.particles));
    store.save(st);
  }
  const openDrawer = on => { $('#settings').classList.toggle('open', on); $('#settings').setAttribute('aria-hidden', !on); };
  function resetApp() {
    if (printRequest) { toast('Bitte warte auf den aktuellen Druckauftrag.','printer'); return; }
    if (!confirm('Alle Classic- und Vaganten-Spielstände sowie deine PartyPrint-Einstellungen löschen und neu beginnen?')) return;
    show('menu');
    history.replaceState(null, '', '#menu');
    Object.assign(S, defaultState());
    $('#agentName').value = '';
    const frame = $('#secretPrintFrame');
    frame.onload = null;
    frame.src = 'about:blank';
    closePrint();
    openDrawer(false);
    applySettings();
    statusRequest = null;
    refreshPrinter();
    persist();
  }

  /* ---------- Lebenszyklus je Ansicht ---------- */
  const RENDER = {
    classic: renderGameGrid, 'classic-setup': renderSetup,
    'classic-play': renderPlay,
    'classic-scores': renderScores, 'classic-champ':renderChamp, 'vag-setup': renderVagSetup,
    'vag-dash': renderDash, 'vag-eval': renderEval,
    ceremony: renderCeremony, templates: renderTemplates
  };
  const ENTER = {
    'classic-setup': () => {
      if (focusClassicOptions) (S.classic.untimed ? $('#classicUntimed') : $('#classicSeconds')).focus();
      focusClassicOptions = false;
    },
    'vag-dash': () => { S.vag.interval = setInterval(updateDash, 250); startTicker(); },
    ceremony: playCeremony
  };
  const LEAVE = {
    'classic-play': () => { stopTimer(); updateTimer(); },
    'vag-dash': () => { clearInterval(S.vag.interval); clearInterval(S.vag.tick); },
    'vag-eval': () => { $('#evalGrid').replaceChildren(); },
    ceremony: () => FX.stopShow()
  };

  /* ---------- Aktionen (Event-Delegation) ---------- */
  const A = {
    go: el => go(el.dataset.to), 'finish-champ':finishChamp,'reset-champ':resetChamp, 'new-vag':resetVag, 'resume-classic':()=>go('classic-play'), 'reset-app':resetApp,
    home: () => { closePrint(); go('menu'); },
    back: () => go(VIEWS[current]?.back || 'menu'),
    'toggle-motion': () => { S.settings.motion = !S.settings.motion; applySettings(); toast('Animationen ' + (S.settings.motion ? 'an' : 'aus'), 'sparkle'); },
    'open-settings': () => openDrawer(true), 'close-settings': () => openDrawer(false),
    density: el => { S.settings.particles = el.dataset.v; applySettings(); },
    'pick-game': el => pickClassic(el.dataset.id),
    'configure-game': el => pickClassic(el.dataset.game, true),
    'move-seat': moveClassicSeat,
    mode: el => { if(S.champ.roster.length)return; S.classic.mode = el.dataset.mode; renderSetup(); },
    step: el => {
      const st = el.closest('.stepper'), p = st.dataset.step;if(p.startsWith('vag.')&&S.vag.missions)return; const inc = +st.dataset.inc * +el.dataset.d;
      const v = Math.min(+st.dataset.max, Math.max(+st.dataset.min, getPath(p) + inc)); setPath(p, v);
      if (p === 'vag.count') { S.vag.missions = null; renderVagSetup(); } else if (p === 'vag.perPlayer') { S.vag.missions = null; renderVagSetup(); }
      else { renderSteppers(st.parentElement); renderSummary(); if (p === 'rounds') saveClassicOptions(); }
      bump($(`.stepper[data-step="${p}"] output`));
    },
    'add-player': () => { const i = S.classic.players.length; S.classic.players.push({ id: 'p' + Date.now(), name: 'Spieler ' + (i + 1), tone: TONES[i % 6] }); renderSetup(); },
    'del-player': el => { if (S.classic.players.length > 2) { S.classic.players.splice(+el.dataset.i, 1); renderSetup(); } else toast('Mindestens zwei Spieler', 'users'); },
    'add-team': () => { const i = S.classic.teams.length; S.classic.teams.push({ id: 't' + Date.now(), name: ['Team Violett', 'Team Rosé'][i - 2] || 'Team ' + (i + 1), tone: TONES[i % 6], members: ['Neu'] }); renderSetup(); },
    'add-member': el => { S.classic.teams[+el.dataset.t].members.push('Neu'); renderSetup(); },
    'del-member': el => { const t = S.classic.teams[+el.dataset.t]; if (t.members.length > 1) { t.members.splice(+el.dataset.m, 1); renderSetup(); } },
    'start-classic': startClassic,
    'timer-toggle': toggleTimer, 'timer-reset':()=>{if(!S.classic.card)resetTimer();else toast('Timer kann im Zug nicht zurückgesetzt werden','clock');},
    'draw-card': drawCard,
    'preview-card': () => {if(S.classic.card&&confirm('Geheimen Karteninhalt jetzt auf dem Bildschirm anzeigen?'))openPrint(PRINT.card(),'Classic-Spielkarte');},
    answer: el => answer(el.dataset.kind),
    'end-turn': endTurn,
    'ceremony-classic': () => { if(!S.classic.finished){toast('Spiel noch nicht beendet','clock');return;} S.ceremony = { source: 'classic', ranking: rankingClassic() }; go('ceremony'); },
    generate,
    'retry-pack': el => printAgent(+el.dataset.i),

    'toggle-mission': el => { if(Date.now()<new Date(S.vag.end).getTime())return; const r = S.vag.results[el.dataset.p] ||= []; const j = +el.dataset.j; const k = r.indexOf(j); k < 0 ? r.push(j) : r.splice(k, 1); renderEval(); },
    evaluate,
    'print-certificate': () => openPrint(PRINT.cert(), 'Siegerurkunde', S.ceremony.source === 'vag'),
    'replay-ceremony': () => { renderCeremony(); playCeremony(); },
    'open-tpl': el => openPrint(el.dataset.u + '?embed=1', el.dataset.t),
    'refresh-printer':refreshPrinter,
    'test-print': () => { openDrawer(false); openPrint('../print/classic-card.html?embed=1', 'Testetikett'); },
    'close-print': closePrint,
    'do-print': printPreview
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-action]'); if (el && A[el.dataset.action]) { e.preventDefault(); if(!el.disabled){A[el.dataset.action](el,e);persist();} } });
  document.addEventListener('input', e => {
    const el = e.target, k = el.dataset.edit;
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
    else if (!S.vag.missions && (el.id === 'vagTarget' || el.id === 'vagMissionCount' || el.name === 'vagLevel')) {
      const agents = Number($('#vagTarget').value), count = Number($('#vagMissionCount').value);
      if (Number.isInteger(agents) && agents >= 2 && agents <= 12) S.vag.targetCount = agents;
      if (Number.isInteger(count) && count >= 1 && count <= 25) S.vag.perPlayer = count;
      S.vag.levels = $$('[name="vagLevel"]:checked').map(input => Number(input.value));
      renderPlan();
      renderEnvelopes();
    }
    else if (el.dataset.bind === 'vag.end'&&!S.vag.missions) S.vag.end = el.value;
    else if (el.dataset.set) { S.settings[el.dataset.set] = el.type === 'checkbox' ? el.checked : el.value; applySettings(); }
    if (k === 'player' || k === 'team') {
      for (const button of $$('[data-action="move-seat"]', el.closest('.player-row,.team-col'))) {
        button.setAttribute('aria-label', el.value + (button.dataset.dir === '-1' ? ' früher setzen' : ' später setzen'));
      }
    }
    persist(); if (k === 'player' || k === 'member') { const av = el.parentElement.querySelector('.avatar'); if (av) av.textContent = (el.value || '?').charAt(0).toUpperCase(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closePrint(); openDrawer(false); }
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
  applySettings();
  refreshPrinter();if(nativePrinter)setInterval(refreshPrinter,4000);
  show(location.hash.slice(1) || 'menu');
  new MutationObserver(() => fillIcons()).observe(document.body, { childList: true, subtree: true });
})();
