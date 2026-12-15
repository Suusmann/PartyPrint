# PartyPrint

PartyPrint ist ein lokales Windows-Partyspiel für Silvester und andere Spieleabende. Classic und Vaganten haben getrennte Wertungen.

## Spielen

Die Datei `PartyPrint-Windows-x64.zip` aus den [GitHub-Releases](https://github.com/Suusmann/PartyPrint/releases) vollständig entpacken und im entpackten Ordner `PartyPrint.Windows.exe` starten. Die portable Ausgabe enthält die .NET-Laufzeit. Windows benötigt die Microsoft Edge WebView2 Runtime. In der Quellcode-Ausgabe lässt sich die Oberfläche auch über `PartyPrint-starten.cmd` im Browser öffnen; dort öffnet der Druck den Browser-Druckdialog.

- **Classic** hat dreizehn Kartenspiele und Zufallschaos mit insgesamt 631 Karten. Ein richtiger Zug bringt einen Spielpunkt. Ein vollständiger Rundensieg bringt drei Meisterschaftspunkte. Gleichauf liegende Rundensieger erhalten den Bonus gemeinsam. Das Zahnrad jeder Kachel bietet Einstellungen für Rundenanzahl, 10–600 Sekunden Zugzeit, ein Spiel ohne Zeitlimit und eigene Hausregeln. Vor der ersten Runde lassen sich die Sitzplätze im Uhrzeigersinn nummeriert umsortieren. Bei Rückwärtscode zieht eine Person die Karte und der nächste Sitz buchstabiert. Bei Erfolg erhält die buchstabierende Person den Punkt. Im Merkduell erinnert sich die aktive Person an mindestens drei von fünf vorgelesenen Wörtern.
- **Vaganten** hat 500 geheime Missionen in fünf Stufen. Vor der ersten Registrierung werden 1–25 Missionen pro Agent und die gewünschten Schwierigkeitsstufen gewählt. Jeder Agent erhält ein zufälliges Paket ohne doppelte Missionen im gemeinsamen Spielabend. Für fünf Agenten sind 15 Aufgaben ausschließlich aus Stufe 5 möglich. Der Name auf der Vaganten-Siegerurkunde ist in der Druckvorschau editierbar.
- **Druck** erfolgt auf 100 × 150 mm. Im Windows-Host kann der Inateck PR40_W über die installierte Druckerwarteschlange ausgewählt werden. Eine Agentenakte besteht aus dem Deckblatt und anschließend einem Etikett pro Mission. Der echte USB-Druck hängt von der lokalen Konfiguration ab.
- **Neuer Spielabend** setzt beide Wertungen, die Zuteilungen und PartyPrint-Einstellungen nach Bestätigung zurück.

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
