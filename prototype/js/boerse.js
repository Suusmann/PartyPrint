/* Silvester-Börse: Eilmeldungen. {n} = Name. up/down betreffen eine Aktie, market alle gleich. */
window.PP_DATA.marketNews = {
  up: [
    '{n} lacht ansteckend. Die Anleger greifen zu.',
    'Kaufempfehlung für {n}: Experten sind begeistert.',
    'Gerücht: {n} hat einen geheimen Plan.',
    '{n} überrascht die Börse mit guter Laune.',
    'Großauftrag für {n} aus der Küche.',
    'Analysten sehen {n} ganz vorn.',
    '{n} wird zur Aktie des Abends erklärt.',
    'Unbekannter Investor kauft {n}.',
    '{n} meldet Rekordstimmung.',
    'Neue Umfrage: Alle mögen {n}.',
    '{n} kündigt einen großen Auftritt an.',
    'Die Nachbarn kaufen heimlich {n}.'
  ],
  down: [
    '{n} wurde beim Gähnen gesehen. Die Anleger zögern.',
    'Verkaufswelle bei {n}: Niemand weiß, warum.',
    'Gerücht: {n} hat das Motto vergessen.',
    '{n} verliert kurz das Interesse der Börse.',
    'Lieferproblem bei {n}: Die Snacks fehlen.',
    'Analysten stufen {n} herab.',
    '{n} war zu lange nicht auf der Tanzfläche.',
    'Großanleger steigt bei {n} aus.',
    '{n} sucht das Handy. Die Börse wird nervös.',
    'Schwache Zahlen bei {n}: zu wenig Konfetti.',
    '{n} macht Pause. Der Kurs auch.',
    'Verwechslung an der Börse: {n} wird verkauft.'
  ],
  market: [
    /* Betrag in Euro; [von, bis] wird bei jeder Meldung zufällig gewürfelt. */
    ['Börsencrash! Alle Kurse brechen ein.', [-15, -5]],
    ['Raketenstart: Alle Kurse steigen.', [4, 8]],
    ['Das Buffet ist leer. Alle Kurse fallen.', [-5, -2]],
    ['Partystimmung auf dem Höhepunkt: Alle Kurse steigen.', [3, 6]],
    ['Kurzer Stromausfall an der Börse. Alle Kurse fallen.', [-6, -3]],
    ['Das neue Jahr kommt näher: Alle Kurse steigen.', [2, 5]]
  ]
};

/* Blitz-Duell: kurze Spiele für zwei Personen ohne Material. Der Laptop trägt nur den Gewinner ein. */
window.PP_DATA.duels = [
  'Schnick, Schnack, Schnuck: Wer zuerst 3 Runden gewinnt.',
  'Anstarren: Wer zuerst blinzelt, lacht oder wegschaut, verliert.',
  'Daumencatchen: Wer den Daumen des anderen 3 Sekunden festhält, gewinnt.',
  'Zeitgefühl: Augen zu, bei gefühlten 30 Sekunden Hand hoch. Jemand stoppt. Näher dran gewinnt.',
  'Tiere nennen: Abwechselnd ein Tier. Wer zögert oder eins doppelt sagt, verliert.',
  'Städte mit B: Abwechselnd eine Stadt. Wer zuerst keine mehr weiß, verliert.',
  'Einbeinstand: Wer länger auf einem Bein steht, gewinnt.',
  'Ernst bleiben: Jeder versucht 30 Sekunden, den anderen zum Lachen zu bringen. Wer zuerst lacht, verliert.',
  'Zungenbrecher: „Fischers Fritz fischt frische Fische“ dreimal schnell. Die Runde entscheidet, wer besser war.',
  'Zahl raten: Jemand denkt sich eine Zahl von 1 bis 50. Wer näher dran ist, gewinnt.',
  'Reaktion: Jemand ruft irgendwann „Jetzt!“. Wer zuerst klatscht, gewinnt. Zu früh heißt verloren.',
  'Kopfrechnen: Jemand stellt eine Aufgabe, zum Beispiel 17 × 4. Wer zuerst richtig antwortet, gewinnt.',
  'Summen: Jemand summt ein Lied an. Wer es zuerst errät, gewinnt.',
  'Wörter mit S: Abwechselnd ein Wort mit S. Wer zögert oder eins doppelt sagt, verliert.',
  'Schätzen: Wie viele Gläser stehen im Raum? Jemand zählt nach. Näher dran gewinnt.',
  'Pantomime-Blitz: Jeder stellt in 20 Sekunden ein Tier dar. Die Runde stimmt ab.',
  'Wer weiß es? Jemand fragt, in welchem Jahr ihr euch kennengelernt habt. Wer näher dran ist, gewinnt.',
  'Münze im Kopf: Beide rufen gleichzeitig „Kopf“ oder „Zahl“. Jemand wirft eine Münze oder entscheidet per Handy.'
];
