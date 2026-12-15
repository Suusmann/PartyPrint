/* ==========================================================================
   PartyPrint – Beispieldaten (Prototyp). KEINE produktive Spiellogik.
   Struktur ist so gewählt, dass sie 1:1 als JSON/C#-Records übernommen werden kann.
   ========================================================================== */
window.PP_DATA = {
  icons: {
    speech: 'M4 5h16v10H9l-5 4z',
    hand: 'M8 13V5.5a1.5 1.5 0 013 0V11m0-6.5a1.5 1.5 0 013 0V11m0-5a1.5 1.5 0 013 0v7c0 4-2.5 7-6.5 7S5 17 5 14v-2a1.5 1.5 0 013 0',
    pencil: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3',
    bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
    music: 'M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z',
    question: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.2a2.6 2.6 0 115 1c-.6 1-2.5 1.4-2.5 3.3M12 17h.01',
    trophy: 'M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8 21h8M9 17h6',
    link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
    back: 'M15 5l-7 7 7 7',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 13a7.6 7.6 0 000-2l2-1.5-2-3.5-2.4 1a7 7 0 00-1.7-1L15 3h-4l-.3 2.5a7 7 0 00-1.7 1l-2.4-1-2 3.5L6.6 11a7.6 7.6 0 000 2l-2 1.5 2 3.5 2.4-1a7 7 0 001.7 1L11 21h4l.3-2.5a7 7 0 001.7-1l2.4 1 2-3.5z',
    sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
    printer: 'M7 9V3h10v6M7 17H4v-6a2 2 0 012-2h12a2 2 0 012 2v6h-3M7 14h10v7H7z',
    check: 'M5 12.5l4.5 4.5L19 7',
    x: 'M6 6l12 12M18 6L6 18',
    skip: 'M5 5l8 7-8 7zM17 5v14',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
    users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M16 3.5a4 4 0 010 7.5M18 14a6 6 0 014 7',
    mask: 'M3 8c3-1 6-1 9 1 3-2 6-2 9-1 0 5-2 9-5 9-2 0-3-2-4-3-1 1-2 3-4 3-3 0-5-4-5-9zM7 11l2 1M17 11l-2 1',
    eyeoff: 'M3 3l18 18M10.6 6.1A9.8 9.8 0 0112 6c5 0 9 6 9 6a17 17 0 01-3 3.4M6.6 6.6C4.3 8.1 3 12 3 12s4 6 9 6a9 9 0 004-.9M9.9 9.9a3 3 0 004.2 4.2',
    eye: 'M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6zM12 15a3 3 0 100-6 3 3 0 000 6z',
    clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
    envelope: 'M3 6h18v12H3zM3 6l9 7 9-7',
    lock: 'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4',
    play: 'M7 4l13 8-13 8z',
    pause: 'M7 4h4v16H7zM13 4h4v16h-4z',
    reset: 'M4 4v6h6M4.5 15a8 8 0 102-8.5L4 10',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    file: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5'
  },

  /* Classic-Spiele: tone = Akzentfarbe der Kachel (gold | ice | violet) */
  games: [
    { id: 'erklaer',  name: 'Erklärbär',          kind: 'Erklärspiel', icon: 'speech',   tone: 'gold',   players: 'ab 4', time: 60,
      desc: 'Begriff erklären – ohne die verbotenen Wörter zu benutzen.' },
    { id: 'panto',    name: 'Pantomime',          kind: 'Darstellen',  icon: 'hand',     tone: 'ice',    players: 'ab 3', time: 60,
      desc: 'Nur Gesten, kein Wort. Das Team muss raten.' },
    { id: 'kritzel',  name: 'Kritzelduell',       kind: 'Zeichnen',    icon: 'pencil',   tone: 'violet', players: 'ab 3', time: 90,
      desc: 'Auf Zeit zeichnen, die anderen raten den Begriff.' },
    { id: 'quiz',     name: 'Blitzquiz',          kind: 'Wissen',      icon: 'bolt',     tone: 'gold',   players: 'ab 2', time: 30,
      desc: 'Die aktive Person beantwortet eine Wissensfrage der Spielleitung.' },
    { id: 'summ',     name: 'Summ den Hit',       kind: 'Musik',       icon: 'music',    tone: 'ice',    players: 'ab 3', time: 45,
      desc: 'Melodie summen, die anderen erraten den Titel.' },
    { id: 'werbin',   name: 'Wer bin ich?',       kind: 'Raten',       icon: 'question', tone: 'violet', players: 'ab 3', time: 120,
      desc: 'Karte an die Stirn, nur Ja/Nein-Fragen erlaubt.' },
    { id: 'challenge',name: 'Silvester-Challenge',kind: 'Wettbewerb',  icon: 'trophy',   tone: 'gold',   players: 'ab 2', time: 60,
      desc: 'Kurze Kreativ- und Denkaufgaben, die die Spielleitung bewertet.' },
    { id: 'reim',     name: 'Reimkette',          kind: 'Wortspiel',   icon: 'link',     tone: 'ice',    players: 'ab 3', time: 45,
      desc: 'Nenne drei verschiedene Wörter, die sich auf das Startwort reimen.' }
  ],

  cards: {
    erklaer: [
      { term: 'Feuerwerk', taboo: ['Rakete', 'Silvester', 'Himmel', 'knallen', 'bunt'] },
      { term: 'Sektkorken', taboo: ['Flasche', 'Knall', 'Prosecco', 'öffnen', 'Champagner'] },
      { term: 'Neujahrsvorsatz', taboo: ['Januar', 'Sport', 'abnehmen', 'vornehmen', 'Ziel'] },
      { term: 'Glücksschwein', taboo: ['Marzipan', 'rosa', 'Tier', 'Glück', 'Bauernhof'] },
      { term: 'Mitternacht', taboo: ['zwölf', 'Uhr', 'Nacht', 'Countdown', 'null'] }
    ],
    panto:     [{ term: 'Schlittschuhlaufen', hint: 'Nur Gesten – kein Wort, kein Geräusch!' }, { term: 'Konfetti werfen', hint: 'Nur Gesten!' }],
    kritzel:   [{ term: 'Schneemann mit Sonnenbrille', hint: 'Keine Buchstaben, keine Zahlen.' }, { term: 'Rakete', hint: 'Keine Buchstaben.' }],
    quiz:      [{ term: 'Wie viele Sekunden hat eine Stunde?', hint: 'Antwort: 3600' }],
    summ:      [{ term: 'Ein bekanntes Weihnachtslied deiner Wahl', hint: 'Nur summen, kein Text!' }],
    werbin:    [{ term: 'Ein Pinguin', hint: 'Nur Ja/Nein-Fragen.' }],
    challenge: [{ term: '10 Sekunden auf einem Bein, Glas in der Hand', hint: 'Wer wackelt, verliert.' }],
    reim:      [{ term: 'Startwort: Nacht', hint: 'Reihum reimen, 5 Sekunden pro Person.' }]
  },

  classicPlayers: ['Lisa', 'Jonas', 'Mara', 'Tim', 'Sophie', 'Ben'],
  classicTeams: [
    { name: 'Team Gold', tone: 'gold', members: ['Lisa', 'Jonas', 'Mara'] },
    { name: 'Team Eis',  tone: 'ice',  members: ['Tim', 'Sophie', 'Ben'] }
  ],

  vagNames: ['Anna', 'Felix', 'Leonie', 'David', 'Marie', 'Paul', 'Emma', 'Noah', 'Clara', 'Luis', 'Ida', 'Max'],
  codenames: ['Nachtfalter', 'Silberfuchs', 'Kometin', 'Phantom', 'Polarlicht', 'Sternschnuppe',
              'Nebelkrähe', 'Funkenflug', 'Mondschein', 'Glühwürmchen', 'Eisvogel', 'Feuerfalke'],

  /* {p} wird bei der Generierung durch den Namen eines ANDEREN Mitspielers ersetzt. d = Schwierigkeit 1–3 = Punkte */
  missions: [
    { t: 'Bringe {p} dazu, das Wort „Raumstation“ zu sagen.', d: 2 },
    { t: 'Stoße mit drei Personen an und sage dabei jedes Mal „Auf die Pinguine!“.', d: 2 },
    { t: 'Bringe {p} dazu, dir ein Getränk zu bringen – ohne direkt danach zu fragen.', d: 3 },
    { t: 'Verwende im Gespräch unauffällig das Wort „Quittenmarmelade“.', d: 1 },
    { t: 'Bringe {p} dazu, ein Selfie mit dir zu machen.', d: 1 },
    { t: 'Sorge dafür, dass jemand freiwillig ein Lied anstimmt.', d: 3 },
    { t: 'Mache {p} ein Kompliment zur Frisur, ohne Verdacht zu erregen.', d: 1 },
    { t: 'Bringe drei Personen dazu, ihren Lieblingsfilm zu nennen.', d: 2 },
    { t: 'Lass {p} eine Minute lang glauben, dass du heute Geburtstag hast.', d: 3 },
    { t: 'Tausche unauffällig den Sitzplatz mit {p}.', d: 1 },
    { t: 'Bringe jemanden dazu, schon vor 23 Uhr „Frohes neues Jahr“ zu sagen.', d: 2 },
    { t: 'Erzähle eine Geschichte mit einem Känguru – jemand muss nachfragen.', d: 2 },
    { t: 'Bringe {p} dazu, kurz etwas für dich zu halten, und verschwinde 2 Minuten.', d: 2 },
    { t: 'Sorge dafür, dass mindestens vier Personen gleichzeitig tanzen.', d: 3 },
    { t: 'Bringe jemanden dazu, dir einen Neujahrsvorsatz zu verraten.', d: 1 },
    { t: 'Benutze dreimal das Wort „grandios“, ohne dass es auffällt.', d: 1 },
    { t: 'Bringe {p} zu einem High Five.', d: 1 },
    { t: 'Bringe eine Person dazu, einen Satz in einer anderen Sprache zu sagen.', d: 2 },
    { t: 'Lass {p} ein Rätsel lösen, das du dir selbst ausgedacht hast.', d: 2 },
    { t: 'Bringe jemanden dazu, ein Tier zu imitieren.', d: 3 },
    { t: 'Bringe {p} dazu, dir eine Prognose für 2027 zu geben.', d: 1 },
    { t: 'Bringe jemanden dazu, das Wort „Konfetti“ rückwärts zu buchstabieren.', d: 2 },
    { t: 'Bringe zwei Personen zum Anstoßen, die vorher nicht miteinander gesprochen haben.', d: 2 },
    { t: 'Beende fünf Minuten lang jeden Satz mit „…oder?“.', d: 2 },
    { t: 'Bringe {p} dazu, ein Foto vom Buffet zu machen.', d: 1 },
    { t: 'Überzeuge jemanden davon, dass Pinguine Knie haben.', d: 1 },
    { t: 'Lass jemanden kurz vor Mitternacht deinen Wunsch für 2027 erraten.', d: 3 },
    { t: 'Bringe {p} dazu, die Lieblingssüßigkeit zu nennen.', d: 1 },
    { t: 'Bringe {p} dazu, mit dir eine Polonaise anzuführen.', d: 3 },
    { t: 'Sorge dafür, dass jemand die Uhrzeit auf Englisch nennt.', d: 2 }
  ],

  tickerLines: [
    'Vertraue niemandem. Nicht einmal dem Glücksschwein.',
    'Irgendwer hier hat gerade eine Mission erfüllt.',
    'Unauffälligkeit ist die halbe Miete.',
    'Wer zu oft „grandios“ sagt, macht sich verdächtig.',
    'Die Uhr läuft. Die Agenten auch.'
  ],

  /* Demo-Rangliste, falls die Siegerehrung direkt aufgerufen wird */
  demoRanking: [
    { name: 'Lisa', points: 42, tone: 'gold' },
    { name: 'Jonas', points: 37, tone: 'ice' },
    { name: 'Mara', points: 31, tone: 'violet' },
    { name: 'Tim', points: 24, tone: 'pink' },
    { name: 'Sophie', points: 19, tone: 'mint' },
    { name: 'Ben', points: 12, tone: 'amber' }
  ]
};
