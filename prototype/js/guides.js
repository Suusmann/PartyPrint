/* Ausführliche Spielanleitungen für Classic. Erscheinen über den Info-Knopf jeder Kachel,
   im Setup („Ganze Anleitung“) und während des Spiels. Kurzregeln bleiben in app.js (classicRules). */
(function () {
  const D = window.PP_DATA;
  D.guides = {
    erklaer: {
      goal: 'Deine Mitspieler sollen den Begriff auf der Karte erraten – du darfst ihn aber nicht einfach sagen.',
      steps: [
        'Die aktive Person druckt ihre Karte selbst. Die anderen schauen weg, denn sie raten gleich.',
        'Countdown starten und den Begriff mit eigenen Worten erklären.',
        'Die fünf Tabuwörter auf der Karte sind verboten – genauso Wortteile davon und der Begriff selbst.',
        'Erraten: „Richtig“, dann antippen, wer es war. Beide bekommen einen Punkt.'
      ],
      fouls: 'Tabuwort gesagt, Übersetzung in eine andere Sprache, „klingt wie …“ oder Buchstaben verraten: „Falsch“.',
      tips: ['Über Situationen erklären („Das machst du um Mitternacht mit dem Glas …“).', 'Lieber viele kurze Hinweise als einen langen Satz.'],
      house: ['Die anderen dürfen beliebig oft raten.', 'Im Teammodus raten nur die eigenen Teammitglieder.']
    },
    panto: {
      goal: 'Stelle den Begriff nur mit deinem Körper dar, bis jemand ihn errät.',
      steps: [
        'Karte ziehen und drucken, nur die aktive Person liest sie.',
        'Countdown starten und den Begriff vorspielen.',
        'Kein Wort, kein Geräusch, nicht auf Gegenstände im Raum zeigen.',
        'Richtig geraten: „Richtig“.'
      ],
      fouls: 'Sprechen, Summen, Wörter mit den Lippen formen oder Buchstaben in die Luft malen: „Falsch“.',
      tips: ['Erst die Kategorie zeigen (Film = Kurbel drehen, Tier = auf alle viere).', 'Silbenanzahl mit den Fingern zeigen – vorher absprechen, ob das gilt.'],
      house: ['Silben zeigen erlaubt.', 'Zu zweit darstellen erlaubt.']
    },
    kritzel: {
      goal: 'Zeichne den Begriff so, dass die anderen ihn erraten.',
      steps: [
        'Papier und Stift bereitlegen. Karte ziehen, nur die aktive Person liest sie.',
        'Countdown starten und zeichnen. Die anderen rufen ihre Tipps.',
        'Keine Buchstaben, keine Zahlen, keine Zeichen wie „?“ oder „=“.',
        'Richtig geraten: „Richtig“.'
      ],
      fouls: 'Schrift, Zahlen oder gesprochene Hinweise: „Falsch“. Nicken und Kopfschütteln ist erlaubt.',
      tips: ['Grob anfangen, Details später.', 'Ein Pfeil in der Zeichnung auf die wichtige Stelle hilft.'],
      house: ['Alle zeichnen mit der schwachen Hand.', 'Nur ein Rateversuch pro Person.']
    },
    quiz: {
      goal: 'Beantworte die Wissensfrage richtig.',
      steps: [
        'Die nächste Person im Uhrzeigersinn druckt die Karte und liest die Frage laut vor.',
        'Die Lösung steht offen auf der Karte. Die aktive Person schaut deshalb nicht hin. Dann den Countdown starten.',
        'Erst antwortet nur die aktive Person, innerhalb der Zeit.',
        'Stimmt die Antwort: „Richtig“. Bei „Falsch“ dürfen alle anderen ran: Wer es zuerst weiß, bekommt den Punkt.'
      ],
      fouls: 'Hilfe aus der Runde oder vom Handy zählt nicht.',
      tips: ['Laut nachdenken ist erlaubt.'],
      house: ['Bei Zahlenfragen gelten ±10 % noch als richtig.']
    },
    summ: {
      goal: 'Summe eine Melodie, bis die anderen den Titel erraten.',
      steps: [
        'Karte ziehen, nur die aktive Person liest den Song.',
        'Countdown starten und die Melodie summen.',
        'Kein Text, keine gesungenen Wörter, keine Hinweise auf Interpret oder Jahr.',
        'Titel richtig genannt: „Richtig“.'
      ],
      fouls: 'Gesungene Wörter oder Andeutungen aus dem Liedtext: „Falsch“.',
      tips: ['Mit dem Refrain anfangen, den kennt fast jeder.', 'Den Rhythmus klopfen hilft oft mehr als schöne Töne.'],
      house: ['Der Interpret allein reicht als Antwort.', 'Klopfen und Pfeifen erlaubt.']
    },
    werbin: {
      goal: 'Finde heraus, wer oder was auf deiner Stirn steht.',
      steps: [
        'Jeder bekommt eine Karte. Auf dem Bildschirm steht, wer für wen druckt, zum Beispiel „Paul druckt für Nils“. Nils schaut dabei weg.',
        'Paul klebt Nils die Karte an die Stirn. So geht es reihum, bis alle eine Karte haben.',
        'Stellt reihum Fragen, die man mit Ja oder Nein beantworten kann. Bei „Ja“ fragst du weiter, bei „Nein“ ist der Nächste dran.',
        'Wer es weiß, wird am Bildschirm angetippt: Der Erste bekommt 3 Punkte, der Zweite 2, alle weiteren 1.',
        'Keine Lust mehr? „Runde beenden“ geht jederzeit.'
      ],
      fouls: 'Offene Fragen („Wie alt bin ich?“) werden nicht beantwortet. Spiegel und Handykamera sind tabu.',
      tips: ['Erst grob eingrenzen: echt oder erfunden? Mensch, Tier oder Ding?'],
      house: ['Höchstens drei direkte Rateversuche.']
    },
    challenge: {
      goal: 'Schaffe die kleine Kreativ-, Geschick- oder Denkaufgabe auf der Karte.',
      steps: [
        'Karte ziehen und drucken. Die aktive Person liest die Aufgabe laut vor.',
        'Countdown starten und die Aufgabe versuchen.',
        'Die anderen entscheiden, ob sie erfüllt ist. Im Zweifel stimmt die Runde per Daumen ab.',
        'Erfüllt: „Richtig“, sonst „Falsch“.'
      ],
      fouls: 'Jede Aufgabe ist freiwillig. Wer nicht will, sagt „Passe“ – dann „Überspringen“, ohne Strafe.',
      tips: ['Bei Aufgaben mit Glas oder Gleichgewicht: Platz schaffen, nichts Zerbrechliches in der Nähe.', 'Bei Kreativaufgaben zählt Einsatz mehr als Perfektion.'],
      house: ['Jede Person darf einmal pro Abend eine Karte tauschen.', 'Aufgaben mit Getränk gehen auch mit Wasser oder Saft.']
    },
    reim: {
      goal: 'Nenne drei verschiedene Wörter, die sich auf das Startwort reimen.',
      steps: [
        'Karte ziehen, das Startwort laut vorlesen. Aufgeschrieben wird nichts.',
        'Countdown starten. Die aktive Person nennt drei Reimwörter.',
        'Jedes Wort muss echt sein und sich wirklich reimen. Formen desselben Wortes zählen nur einmal.',
        'Drei gültige Wörter in der Zeit: „Richtig“.'
      ],
      fouls: 'Erfundene Wörter oder das Startwort selbst zählen nicht.',
      tips: ['Das Alphabet im Kopf durchgehen: B…, D…, F…'],
      house: ['Namen und Orte zählen auch.', 'Profi-Variante: fünf statt drei Wörter.']
    },
    oneword: {
      goal: 'Bring die anderen mit einem einzigen Hinweiswort auf den Begriff.',
      steps: [
        'Karte ziehen, nur die aktive Person liest den Begriff.',
        'Countdown starten und genau ein Wort als Hinweis sagen.',
        'Der Hinweis darf keinen Teil des Begriffs enthalten.',
        'Richtig geraten: „Richtig“.'
      ],
      fouls: 'Mehr als ein Wort, Gesten oder Betonungstricks: „Falsch“.',
      tips: ['Das Wort, das jeder zuerst damit verbindet, ist meist das beste.'],
      house: ['Nach einem Fehltipp darf ein zweites Wort folgen.']
    },
    sound: {
      goal: 'Stelle den Begriff nur mit Geräuschen dar.',
      steps: [
        'Karte ziehen, nur die aktive Person liest den Begriff.',
        'Countdown starten und Geräusche machen.',
        'Keine Wörter, keine Gesten, kein Zeigen.',
        'Richtig geraten: „Richtig“.'
      ],
      fouls: 'Gesprochene Wörter oder Gesten: „Falsch“.',
      tips: ['Mehrere Geräusche hintereinander erzählen eine kleine Geschichte.'],
      house: ['Gegenstände im Raum dürfen als Geräuschquelle dienen.']
    },
    drei: {
      goal: 'Nenne schnell drei verschiedene, passende Beispiele zur Kategorie auf der Karte.',
      steps: [
        'Karte ziehen, die Kategorie laut vorlesen.',
        'Countdown starten. Die aktive Person nennt drei Beispiele.',
        'Alle drei müssen passen und unterschiedlich sein.',
        'Geschafft in der Zeit: „Richtig“.'
      ],
      fouls: 'Doppelte oder unpassende Beispiele zählen nicht. Im Zweifel entscheidet die Runde.',
      tips: ['Nicht nach dem perfekten Beispiel suchen – das erste passende nehmen.'],
      house: ['Profi-Variante: vier statt drei Beispiele.']
    },
    rueckwaerts: {
      goal: 'Buchstabiere das vorgelesene Wort rückwärts.',
      steps: [
        'Auf dem Bildschirm steht, wer für wen druckt. Die nächste Person im Uhrzeigersinn druckt die Karte und liest das Wort einmal deutlich vor.',
        'Die Lösung steht offen auf der Karte. Die aktive Person schaut deshalb nicht hin.',
        'Die aktive Person buchstabiert das Wort rückwärts. Beispiel: LAMPE → E – P – M – A – L.',
        'Fehlerfrei: „Richtig“. Bei „Falsch“ dürfen es die anderen versuchen.'
      ],
      fouls: 'Aufschreiben oder in die Luft malen ist verboten. Ein falscher Buchstabe: „Falsch“.',
      tips: ['Langsam ist erlaubt – nur die Zeit zählt.', 'Silbe für Silbe von hinten denken.'],
      house: ['Ein Neustart pro Zug erlaubt.', 'Für Profis: Das Wort danach noch einmal vorwärts buchstabieren.']
    },
    merkduell: {
      goal: 'Merke dir die fünf vorgelesenen Wörter und nenne mindestens drei davon.',
      steps: [
        'Die nächste Person im Uhrzeigersinn druckt die Karte und liest die fünf Wörter einmal vor.',
        'Danach hält sie die Karte verdeckt. Jetzt den Countdown starten.',
        'Die aktive Person nennt so viele Wörter wie möglich, Reihenfolge egal.',
        'Mindestens drei richtig: „Richtig“.'
      ],
      fouls: 'Mitschreiben oder Zuflüstern zählt nicht. Die Wörter werden nur einmal vorgelesen.',
      tips: ['Die Wörter zu einer kleinen Geschichte verbinden.'],
      house: ['Profi-Variante: alle fünf müssen stimmen.', 'Für Kinder: zweimal vorlesen.']
    },
    maulwurf: {
      goal: 'Findet die Person, die heimlich ein anderes Wort bekommen hat – oder bleib als Maulwurf unentdeckt.',
      steps: [
        'Ab drei Personen, nur als Einzelspieler. Es wird nichts gedruckt.',
        'Der Laptop geht reihum. Jede Person schaut allein auf den Bildschirm, merkt sich ihr Wort und gibt weiter.',
        'Eine Person, der Maulwurf, hat ein leicht anderes Wort und weiß das selbst nicht.',
        'Reihum gibt jede Person einen kurzen Hinweis zu ihrem Wort, ohne es zu sagen.',
        'Dann zeigen alle gleichzeitig auf die verdächtige Person. Die Spielleitung trägt die Mehrheit ein.'
      ],
      fouls: 'Das eigene Wort aussprechen oder zeigen ist verboten.',
      tips: ['Nicht zu genau beschreiben – sonst merkt der Maulwurf, worum es geht.', 'Genau zuhören: Meinen die anderen vielleicht etwas Anderes als du?'],
      points: 'Wird der Maulwurf erwischt, bekommen alle anderen je einen Punkt. Bleibt er unentdeckt, bekommt er zwei.',
      house: ['Zwei Hinweisrunden vor der Abstimmung.']
    },
    random: {
      goal: 'Jeder Zug ist ein Überraschungs-Minispiel aus allen Classic-Spielen.',
      steps: [
        'Zufallschaos anklicken, und das erste Zufallsspiel ist sofort offen. Dort steht auch, wer für wen druckt.',
        'Es gilt die Regel des gezogenen Spiels – sie wird beim Zug angezeigt.',
        'Countdown starten, spielen, die Spielleitung trägt „Richtig“ oder „Falsch“ ein.'
      ],
      fouls: 'Wie im jeweiligen Spiel.',
      tips: ['Ideal für große Runden, die sich nicht auf ein Spiel einigen können.'],
      house: ['Eine Karte pro Person und Runde darf neu gezogen werden.']
    }
  };
  D.guideCommon = {
    points: 'Jedes „Richtig“ bringt einen Spielpunkt. Alle spielen mit: Erraten die anderen etwas, bekommt auch einen Punkt, wer es erraten hat. Klappt eine Frage oder Aufgabe nicht, darf es jemand anderes versuchen und den Punkt holen. Im Teammodus zählt nur das Team am Zug. Wer am Ende einer Runde vorne liegt, bekommt drei Meisterschaftspunkte – bei Gleichstand alle Rundensieger. „Falsch“ und „Überspringen“ kosten nichts. Läuft die Silvester-Börse, steigt die eigene Aktie mit jedem Spielpunkt.',
    house: 'Hausregeln sind eure eigenen Absprachen nur für dieses Spiel. Ihr tragt sie im Setup unter „Hausregeln (optional)“ ein. PartyPrint speichert sie für das Spiel und zeigt sie während des Spiels unter „Spielregeln“ an. Ausgewertet werden sie nicht – darauf achtet die Spielleitung.',
    settings: 'Über den Info-Knopf der Kachel und dann „Einstellungen“: Anzahl Runden, Sekunden pro Zug (10–600) oder ganz ohne Zeitlimit.'
  };
})();
