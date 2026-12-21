# PartyPrint

PartyPrint ist ein lokales Windows-Partyspiel für Silvester und andere Spieleabende. Classic und Vaganten haben eigene Wertungen. Alle drei Spiele bewegen zusätzlich die Kurse der Silvester-Börse; sie hat eine eigene Siegerehrung.

## Spielen

Die Datei `PartyPrint-Windows-x64.zip` aus den [GitHub-Releases](https://github.com/Suusmann/PartyPrint/releases) vollständig entpacken und im entpackten Ordner `PartyPrint.Windows.exe` starten. Die portable Ausgabe enthält die .NET-Laufzeit. Windows benötigt die Microsoft Edge WebView2 Runtime. In der Quellcode-Ausgabe lässt sich die Oberfläche auch über `PartyPrint-starten.cmd` im Browser öffnen; dort öffnet der Druck den Browser-Druckdialog.

- **Classic** hat dreizehn Kartenspiele, das Bildschirmspiel „Der Maulwurf“ und Zufallschaos mit insgesamt 2068 Karten, mindestens 150 je Spiel (`prototype/js/classic-cards.js`). Gespielte Karten kommen am selben Abend erst wieder, wenn das Spiel ganz durch ist. Ein richtiger Zug bringt einen Spielpunkt. Ein vollständiger Rundensieg bringt drei Meisterschaftspunkte. Gleichauf liegende Rundensieger erhalten den Bonus gemeinsam. Das Zahnrad jeder Kachel bietet Einstellungen für Rundenanzahl, 10–600 Sekunden Zugzeit, ein Spiel ohne Zeitlimit und eigene Hausregeln. Vor der ersten Runde lassen sich die Sitzplätze im Uhrzeigersinn nummeriert umsortieren. Bei Rückwärtscode zieht eine Person die Karte und der nächste Sitz buchstabiert. Bei Erfolg erhält die buchstabierende Person den Punkt. Im Merkduell erinnert sich die aktive Person an mindestens drei von fünf vorgelesenen Wörtern. Bei „Der Maulwurf“ sehen alle nacheinander verdeckt ein Wort am Bildschirm, eine Person bekommt unwissentlich ein anderes (120 Wortpaare in `prototype/js/mole.js`, ab drei Spielern, nur Einzelspieler). Wird sie erwischt, erhalten alle anderen je einen Punkt, sonst erhält sie zwei.
- **Vaganten** hat 1200 geheime Missionen: fünf Stufen und einen zuschaltbaren Hardcore-Modus mit 10 Punkten je Mission (je 200, Texte und Regeln dazu in `prototype/js/missions.js`). Vor der ersten Registrierung werden 1–25 Missionen pro Agent und die gewünschten Schwierigkeitsstufen gewählt. Jeder Agent erhält ein zufälliges Paket ohne doppelte Missionen im gemeinsamen Spielabend. Für fünf Agenten sind 15 Aufgaben ausschließlich aus Stufe 5 möglich. Mit der Regel „Enttarnen“ (abschaltbar) bekommt die Punkte einer offenen Mission, wer sie beim Namen nennt. Eine falsche Verdächtigung kostet einen Punkt. Vor jedem Druck erklärt eine Einweisung die Regeln, sie stehen auch auf der Agentenkarte. Der Name auf der Vaganten-Siegerurkunde ist in der Druckvorschau editierbar.
- **Party-Bingo** druckt jedem Gast eine eigene 5×5-Karte mit Ereignissen des Abends (`prototype/js/bingo.js`). In der Mitte sitzt ein Joker, der sofort als Kreuz zählt. Auf jeder Karte steht ein Börsencode; wer Bingo hat, tippt ihn in der Börse ein. Eine neue Bingo-Runde gibt allen neue Karten und Codes, die Börse läuft weiter. Aus fast 500 Alltagsaufgaben bekommt jeder andere Felder; doppelt wird erst, wenn die Aufgaben nicht mehr reichen.
- **Silvester-Börse** zeigt jeden Mitspieler als Aktie mit laufendem Kurs. Sie erkennt selbst, welche Modi gespielt werden; einer reicht. Derselbe Name ist überall dieselbe Aktie. Wer schon in einem Spiel steht, wird in den anderen Spielen zum Antippen vorgeschlagen, bis der Spielstand zurückgesetzt wird. Wer mehr wagt, gewinnt mehr: Der Code einer Missionskarte bringt je nach Stufe +3, +5, +8, +12 oder +16 %, Hardcore +25 %. Ein Bingo ist Glück und bringt +7, +5 oder +3 % (in der Reihenfolge des Einlösens), ein Classic-Punkt +1 %. Eilmeldungen bewegen eine Aktie um 5, 8 oder 10 % und gleichen sich je Person aus. Pro Person gilt höchstens alle 5 Minuten ein Code, egal aus welchem Spiel; ein Balken zeigt die Wartezeit. „Letzten Code zurücknehmen“ macht einen Vertipper rückgängig. „Fernseher-Fenster“ öffnet die Börse in einem eigenen Fenster ohne Bedienung; aufs zweite Display ziehen und doppelklicken für Vollbild. Alle 15–25 Minuten kommt eine Eilmeldung (`prototype/js/boerse.js`). Mit Vaganten schließt die Börse zum Missionsende, sonst bleibt sie offen. Nach 12 Stunden ohne Bewegung beginnt sie beim nächsten Spiel neu. Punktsieger der Börse ist, wer beim Klick auf „Siegerehrung“ den höchsten Kurs hat.
- **Börsenrisiko** (Schalter im Vaganten-Setup, Standard an): Zwei normale Missionen pro Akte tragen den Stempel „Risiko“. Einlösen ist freiwillig, dann entscheidet der Zufall: 35 % doppelter Gewinn (alle anderen −3 %), 25 % Börsencrash für alle (−8 bis −15 %), 25 % Absturz der eigenen Aktie (−12 bis −20 %), 15 % Rallye für alle (+5 %, eigene Aktie +normal). „Letzten Code zurücknehmen“ macht auch die Folgen für alle rückgängig.
- **Druck** erfolgt auf 100 × 150 mm. Im Windows-Host kann der Inateck PR40_W über die installierte Druckerwarteschlange ausgewählt werden. Eine Agentenakte besteht aus dem Deckblatt und anschließend einem Etikett pro Mission. Der echte USB-Druck hängt von der lokalen Konfiguration ab.
- **Neuer Spielabend** setzt alle Wertungen, die Zuteilungen und PartyPrint-Einstellungen nach Bestätigung zurück.

## Aus dem Quellcode bauen

```powershell
dotnet publish WindowsHost/PartyPrint.Windows.csproj -c Release -r win-x64 --self-contained true
```

Die EXE liegt im erzeugten `WindowsHost/bin/Release/net8.0-windows/win-x64/publish`-Ordner. Für einen Test ohne Drucker stehen zwei Node-Tests bereit. Der Browser-Test benötigt Playwright und Chromium oder einen vorhandenen Edge über `PLAYWRIGHT_CHROMIUM`. Mit `PARTYPRINT_HARD=1` prüft der Browser-Test den Fünf-Personen-Abend mit je 15 Missionen aus Stufe 5.

```powershell
node tests/engine.test.cjs
node tests/print.test.cjs
node tests/browser.test.cjs
```
