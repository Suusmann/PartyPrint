/* Originaler lokaler Spielbestand, ohne Netzabhängigkeiten. */
(function(){const D=window.PP_DATA;D.games.push(...[{"id": "oneword", "name": "Ein-Wort-Challenge", "kind": "Erklären", "icon": "speech", "tone": "gold", "players": "ab 3", "time": 30, "desc": "Nur ein einziges Hinweiswort, die anderen raten."}, {"id": "sound", "name": "Geräuscheraten", "kind": "Geräusche", "icon": "music", "tone": "ice", "players": "ab 3", "time": 45, "desc": "Nur Geräusche, keine Wörter oder Gesten."}, {"id": "random", "name": "Zufallschaos", "kind": "Überraschung", "icon": "sparkle", "tone": "violet", "players": "ab 3", "time": 60, "desc": "Jeder Zug ein anderes zufälliges Minispiel."}]);D.classicPlayers=Array.from({length:5},(_,i)=>"Spieler "+(i+1));D.vagNames=Array.from({length:12},(_,i)=>"Spieler "+(i+1));})();

(function () {
  const data = window.PP_DATA;
  const games = [
    { id: 'drei', name: 'Drei auf Zeit', kind: 'Wortspiel', icon: 'bolt', tone: 'gold', players: 'ab 2', time: 15,
      desc: 'Nenne vor Ablauf der Zeit drei unterschiedliche, passende Beispiele.' },
    { id: 'rueckwaerts', name: 'Rückwärtscode', kind: 'Buchstabieren', icon: 'link', tone: 'ice', players: 'ab 2', time: 25,
      desc: 'Eine Person liest das Wort vor. Die nächste im Uhrzeigersinn buchstabiert rückwärts.' },
    { id: 'merkduell', name: 'Merkduell', kind: 'Gedächtnis', icon: 'sparkle', tone: 'violet', players: 'ab 2', time: 60,
      desc: 'Hör dir fünf Wörter an und erinnere dich anschließend an mindestens drei.' },
    { id: 'maulwurf', name: 'Der Maulwurf', kind: 'Täuschung', icon: 'mask', tone: 'gold', players: 'ab 3', time: 60, untimed: true,
      desc: 'Einer hat ein anderes Wort und weiß es nicht. Findet ihn! Ohne Druck, direkt am Bildschirm.' }
  ];
  data.games.splice(data.games.findIndex(game => game.id === 'random'), 0, ...games);
})();
