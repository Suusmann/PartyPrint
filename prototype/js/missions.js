/* Vaganten: 1200 Geheimmissionen, 200 je Stufe. Eine Zeile = eine Mission.
   Vorangestelltes „3|“ = Mindestzahl Agenten inklusive dir (ohne Angabe: 2).

   Regeln für neue Missionen:
   - Erfolg muss eindeutig sein: Es wurde gesagt oder getan, oder eben nicht.
   - Nichts voraussetzen, was auf einer Party fehlen kann, und nicht auf Zufälle warten.
   - Keine Streiche mit fremdem Eigentum, kein Trinkzwang, kein Körperkontakt gegen den Willen.
   Stufe 1: Du sagst oder tust selbst etwas. Sofort machbar.
   Stufe 2: Eine Person macht etwas Einfaches. Direkt fragen ist erlaubt.
   Stufe 3: Eine Person macht etwas Auffälliges oder ohne direkte Bitte; oder zwei Personen machen mit.
   Stufe 4: Drei Personen machen mit, oder eine Person tut etwas Genaues nur durch deine List.
   Stufe 5: Ganze Runde, mehrere Schritte oder Zeitabstand. Braucht einen Plan.
   Stufe 6: Hardcore, nur auf Wunsch. Lange durchhalten, alle hereinlegen oder mehrere Schritte ohne Hilfe. 10 Punkte. */
(function(){
const levels=[
`Sage in einem Gespräch ganz natürlich das Wort „Erdmännchen“.
Nenne etwas völlig Alltägliches „Weltklasse“.
Mach jemandem ein ehrliches Kompliment über seinen Humor.
Erzähle von einem Ausflug und baue dabei unauffällig eine kleine Flunkerei ein.
Baue einen Reim in deine Antwort auf eine Frage ein.
Verwende das Sprichwort „Übung macht den Meister“ in einem Gespräch.
Verwende in einem Satz das Wort „Sternschnuppe“.
Erzähle einen Witz und lache selbst zuerst über die Pointe.
Beginne eine Antwort mit den Worten „Gute Frage!“.
Sage in einem Gespräch „Das ist Musik in meinen Ohren“.
Verwende den Ausdruck „Hut ab!“ als Lob.
Baue in einem Gespräch das Wort „Konfetti“ ein.
Beantworte eine Frage mit genau drei Wörtern.
Benutze das Wort „abenteuerlich“ in einem passenden Satz.
Erzähle jemandem, welche völlig nutzlose Superkraft du gern hättest.
Nenne etwas Essbares im Gespräch „Premium-Rohstoff“.
Lobe einen Snack als „kulinarischen Endgegner“.
Sage beim Hinsetzen laut „Landung erfolgreich“.
Sage beim Aufstehen laut „Schichtwechsel“.
Lobe jemanden ganz ernst dafür, wie gut er sitzen kann.
Sage „Ich bin für die Wissenschaft hier“, bevor du eine Frage stellst.
Sage „Das steht so im Handbuch der Gemütlichkeit“.
Beschreibe jemandem dein Getränk wie einen Luxusartikel.
Sage im Gespräch „Das ist eine höchst verdächtige Kartoffel“.
Verwende das Wort „Handschuhfach“ in einem passenden Satz.
Baue das Wort „Quittenmarmelade“ in ein Gespräch ein.
Lass in einem Gespräch das Wort „Schrankwand“ fallen.
Schmuggle das Wort „Regenrinne“ in eine Unterhaltung.
Bring das Wort „Trampolin“ in einem Gespräch unter.
Baue das Wort „Blockflöte“ in ein Gespräch ein.
Lass in einem Gespräch das Wort „Faultier“ fallen.
Schmuggle das Wort „Parkscheibe“ in eine Unterhaltung.
Bring das Wort „Gurkenglas“ in einem Gespräch unter.
Baue das Wort „Wikinger“ in ein Gespräch ein.
Lass in einem Gespräch das Wort „Büroklammer“ fallen.
Schmuggle das Wort „Schneckenhaus“ in eine Unterhaltung.
Bring das Wort „U-Boot“ in einem Gespräch unter.
Baue das Wort „Toastbrot“ in ein Gespräch ein.
Lass in einem Gespräch das Wort „Steuererklärung“ fallen.
Schmuggle das Wort „Gartenzwerg“ in eine Unterhaltung.
Bring das Wort „Luftpolsterfolie“ in einem Gespräch unter.
Baue das Wort „Dudelsack“ in ein Gespräch ein.
Lass in einem Gespräch das Wort „Waschbär“ fallen.
Schmuggle das Wort „Verlängerungskabel“ in eine Unterhaltung.
Bring das Wort „Minigolf“ in einem Gespräch unter.
Sage in einem passenden Moment „Das hätte meine Oma auch gesagt“.
Wirf bei passender Gelegenheit „Darüber sollte man ein Buch schreiben“ ein.
Kommentiere etwas mit „Das ist mir zu technisch“.
Sage in einem passenden Moment „Ich habe da so ein Gefühl“.
Wirf bei passender Gelegenheit „Das machen Profis genauso“ ein.
Kommentiere etwas mit „Dafür gibt es bestimmt eine App“.
Sage in einem passenden Moment „Das kläre ich mit meinem Anwalt“.
Wirf bei passender Gelegenheit „Da war ich noch jung“ ein.
Kommentiere etwas mit „So steht es in den Sternen“.
Sage in einem passenden Moment „Das ist jetzt aber sehr persönlich“.
Wirf bei passender Gelegenheit „Alles hat ein Ende, nur die Wurst hat zwei“ ein.
Kommentiere etwas mit „Das schreibe ich in mein Tagebuch“.
Sage in einem passenden Moment „Da kenne ich einen, der kennt einen“.
Wirf bei passender Gelegenheit „Im Fernsehen sah das leichter aus“ ein.
Kommentiere etwas mit „Plan B war sowieso besser“.
Sage in einem passenden Moment „Das merke ich mir fürs nächste Leben“.
Wirf bei passender Gelegenheit „Ich nehme das als Kompliment“ ein.
Verwende das Sprichwort „Morgenstund hat Gold im Mund“ in einem Gespräch.
Verwende das Sprichwort „Viele Köche verderben den Brei“ in einem Gespräch.
Verwende das Sprichwort „Stille Wasser sind tief“ in einem Gespräch.
Verwende das Sprichwort „Der frühe Vogel fängt den Wurm“ in einem Gespräch.
Sage ein bekanntes Sprichwort mit Absicht falsch und rede einfach weiter.
Verwende in einem Gespräch dreimal das Wort „grandios“.
Verwende in einem Gespräch dreimal das Wort „quasi“.
Verwende in einem Gespräch dreimal das Wort „theoretisch“.
Sage in einem Gespräch zweimal „Da bin ich ganz bei dir“.
Beende drei Sätze hintereinander mit „…oder etwa nicht?“.
Beende drei Sätze hintereinander mit „…sagt man so“.
Beginne drei Sätze hintereinander mit „Ehrlich gesagt“.
Beginne einen Satz mit „Als ich neulich im Baumarkt war“.
Beginne einen Satz mit „Eine Studie hat gezeigt“.
Beginne einen Satz mit „Mein innerer Pinguin sagt“.
Sage „Unter uns gesagt“ und flüstere dann etwas völlig Banales.
Beantworte eine Frage nur mit einem Nicken und einem langen „Hmmm“.
Beantworte eine einfache Ja-Nein-Frage mit „Kommt auf das Wetter an“.
Beantworte zwei Fragen hintereinander mit einer Gegenfrage.
Beantworte eine Frage erst nach mindestens fünf Sekunden Denkpause.
Beantworte eine Frage auf Englisch und rede danach normal weiter.
Beantworte eine Frage mit „Davon weiß ich offiziell nichts“.
Flüstere einen ganzen Satz, obwohl es keinen Grund dafür gibt.
Sprich einen Satz wie ein Nachrichtensprecher.
Sprich einen Satz wie eine Bahnhofsdurchsage.
Sprich einen Satz mit übertrieben tiefer Stimme.
Sprich einen Satz in einem Dialekt, der nicht deiner ist.
Sprich einen Satz lang von dir selbst in der dritten Person.
Kommentiere etwas, das jemand gerade tut, kurz wie ein Sportreporter.
Kündige deinen Gang zur Toilette oder Küche an wie eine Expedition.
Verabschiede jemanden, der den Raum verlässt, mit „Gute Reise!“.
Begrüße jemanden, der in den Raum zurückkommt, mit „Willkommen zurück!“.
Verlasse den Raum mit den Worten „Bis später, Chef“.
Entschuldige dich bei einem Möbelstück, als hättest du es angerempelt.
Bedanke dich laut bei einem Gegenstand, zum Beispiel bei der Tür.
Lobe ein Möbelstück im Raum wie in einer Produktbewertung.
Nenne einen Gegenstand im Raum beim Vornamen, als wäre das normal.
Bezeichne die Küche einmal als „Kommandozentrale“.
Bezeichne eine Uhr oder ein Handy ganz ernst als „Zeitmaschine“.
Bezeichne das Essen auf dem Tisch als „Weltkulturerbe“.
Bezeichne dich selbst als „das Nesthäkchen der Runde“.
Bezeichne eine andere Person als „mein Kollege aus der Forschung“.
Bezeichne deinen Sitzplatz als „mein Büro“.
Sage zu jemandem „Das steht dir ausgezeichnet“.
Sage jemandem, dass er heute besonders ausgeschlafen aussieht.
Mach jemandem ein Kompliment zu seinen Schuhen oder Socken.
Mach jemandem ein Kompliment zu seiner Stimme.
Mach jemandem ein Kompliment zu seinem Lachen.
Lobe jemanden dafür, wie elegant er sein Glas hält.
Bedanke dich bei jemandem für etwas, das er gar nicht gemacht hat.
Gratuliere jemandem ohne erkennbaren Anlass.
Gib jemandem ungefragt einen Haushaltstipp.
Empfiehl jemandem ein Lied, als hinge dein Leben davon ab.
Empfiehl jemandem einen Film, den du selbst nie gesehen hast.
Erzähle jemandem sehr ausführlich, was du heute gefrühstückt hast.
Erzähle jemandem von einem Traum, den du angeblich letzte Nacht hattest.
Erzähle jemandem von deinem schrägsten Haarschnitt.
Erzähle jemandem, was du als Kind fest geglaubt hast, obwohl es Quatsch war.
Erzähle jemandem, welchen Beruf du als Kind haben wolltest.
Erzähle jemandem einen unnützen Fakt über ein Tier.
Erzähle jemandem einen unnützen Fakt über Käse. Er darf erfunden sein.
Erzähle jemandem, dass Pinguine Knie haben. Das stimmt sogar.
Erkläre jemandem etwas mit übertrieben großen Handbewegungen.
Erkläre jemandem ungefragt, wie man richtig Nudeln kocht.
Behaupte, dass du das Wetter am Knie spürst.
Behaupte, dass Zimmerpflanzen dir besonders gut zuhören.
Behaupte, dass du fast einmal in einer Quizshow warst.
Behaupte, dass du am liebsten rückwärts einparkst.
Behaupte, dass früher die Pommes länger waren.
Wirf in der Runde die Frage auf, warum es eigentlich „Fernbedienung“ heißt.
Diskutiere mit jemandem, ob ein Hotdog ein Sandwich ist.
Stelle in einem Gespräch die Frage, ob Fische Durst haben.
Wirf in der Runde die Frage auf, wer eigentlich den Montag erfunden hat.
Diskutiere mit jemandem, ob man Suppe isst oder trinkt.
Stelle in einem Gespräch die Frage, ob Wasser nass ist.
Schau auf eine Uhr und frage direkt danach jemanden nach der Uhrzeit.
Frage jemanden ganz ernst, ob er heute schon gelüftet hat.
Frage jemanden nach seiner Meinung zu Rosinen.
Frage jemanden, welches Tier er als Chef einstellen würde.
Frage jemanden, was er heute gelernt hat.
Frage jemanden, was er einem Außerirdischen zuerst zeigen würde.
Frage jemanden, wie er seine Eier am liebsten isst.
Stoße mit jemandem an und sage dabei „Auf die Erdnussflips!“.
Stoße mit jemandem an und sage dabei „Auf die Pünktlichkeit!“.
Schau beim Anstoßen jemandem tief in die Augen und nicke langsam.
Proste jemandem am anderen Ende des Raums zu, ohne ein Wort zu sagen.
Zwinkere jemandem zu und tu danach, als wäre nichts gewesen.
Nicke bei einer Erzählung mindestens zehnmal langsam.
Gib jemandem ein High Five für eine Kleinigkeit, zum Beispiel fürs Hinsetzen.
Gib jemandem mitten im Gespräch förmlich die Hand.
Salutiere kurz, wenn dich jemand um etwas bittet.
Mache eine kleine Verbeugung, wenn sich jemand bei dir bedankt.
Applaudiere kurz, wenn jemand eine Geschichte zu Ende erzählt hat.
Zeige beim Reden mit beiden Händen Anführungszeichen in die Luft.
Schau zehn Sekunden lang nachdenklich aus dem Fenster und seufze.
Streiche dir beim Nachdenken über einen Bart, auch wenn du keinen hast.
Prüfe ein Sitzkissen mit der Hand und nicke fachmännisch.
Rieche an deinem Getränk wie ein Weinkenner, bevor du trinkst.
Betrachte einen Snack lange von allen Seiten, bevor du ihn isst.
Iss einen Snack und schließe dabei genießerisch die Augen.
Klopfe dir selbst auf die Schulter und sage „Gut gemacht“.
Strecke dich, sage „So, dann wollen wir mal“ und bleib einfach sitzen.
Schnippe mit den Fingern und sage „Jetzt hab ich’s!“. Verrate nicht, was.
Summe leise ein Lied, während jemand neben dir steht.
Pfeife oder summe die Melodie von „Alle meine Entchen“.
Singe laut eine einzelne Liedzeile und rede danach normal weiter.
Tanze fünf Sekunden lang im Sitzen.
Dirigiere die Musik unauffällig mit einem Finger, bis das Lied zu Ende ist.
Laufe einmal in Zeitlupe durch den Raum.
Gehe einmal rückwärts aus dem Raum.
Wechsle deinen Sitzplatz, ohne einen Grund zu nennen.
Setz dich neben die Person, mit der du heute am wenigsten gesprochen hast.
Bringe jemandem ungefragt ein Glas Wasser und sage „Geht aufs Haus“.
Biete jemandem einen Snack an wie ein Kellner im feinen Restaurant.
Rücke im Raum eine Kleinigkeit gerade und sage „Viel besser“.
Räume unaufgefordert drei Dinge vom Tisch weg.
Falte etwas aus einer Serviette oder einem Taschentuch und stelle es auf.
Schenke jemandem feierlich eine Kleinigkeit, zum Beispiel eine Nuss.
Tippe etwas ins Handy und murmle dabei „Sehr interessant“.
Mache ein Foto von etwas völlig Langweiligem.
Mache ein Selfie, auf dem du so ernst schaust wie auf einem Passfoto.
Zeige jemandem ein Foto von einem Tier und behaupte, ihr seid befreundet.
Zähle laut die Personen im Raum und sage danach „Passt“.
Lies etwas von einer Verpackung vor, als wäre es spannend.
Nimm dein Handy ans Ohr, sage „Nein, noch nicht“ und lege wieder auf.
Schau auf die Uhr und sage „Wir liegen gut in der Zeit“.
Sage laut „Und Schnitt!“, wenn ein Gespräch zu Ende ist.
Gib dem Abend einen Filmtitel und verrate ihn jemandem.
Verkünde, wie das Wetter gerade in der Küche ist.
Verrate jemandem deinen Lieblingsbuchstaben und begründe ihn.
Beschreibe dein heutiges Outfit mit einem erfundenen Farbton.
Sage ohne Anlass einen Zungenbrecher auf.
Buchstabiere im Gespräch ein Wort, obwohl niemand danach gefragt hat.
Zähle in einem Gespräch deine Argumente an den Fingern ab.
Lache herzlich über einen eigenen Satz, der gar nicht lustig war.
Lobe die Party so, als würdest du eine Hotelbewertung schreiben.
Baue das Wort „Zollstock“ in ein Gespräch ein.
Lass in einem Gespräch das Wort „Walnuss“ fallen.`,
`Entlocke jemandem das Wort „Kaktus“.
Sorge dafür, dass jemand das Wort „Rakete“ sagt.
Lenke ein Gespräch so, dass jemand „Zirkus“ sagt.
Bring jemanden dazu, das Wort „Pfannkuchen“ zu sagen.
Entlocke jemandem das Wort „Raumstation“.
Sorge dafür, dass jemand das Wort „Giraffe“ sagt.
Lenke ein Gespräch so, dass jemand „Zahnbürste“ sagt.
Bring jemanden dazu, das Wort „Regenschirm“ zu sagen.
Entlocke jemandem das Wort „Erdbeere“.
Sorge dafür, dass jemand das Wort „Feuerwehr“ sagt.
Lenke ein Gespräch so, dass jemand „Schildkröte“ sagt.
Bring jemanden dazu, das Wort „Schneemann“ zu sagen.
Entlocke jemandem das Wort „Wecker“.
Sorge dafür, dass jemand das Wort „Fahrrad“ sagt.
Lenke ein Gespräch so, dass jemand „Italien“ sagt.
Bring jemanden dazu, das Wort „Dinosaurier“ zu sagen.
Entlocke jemandem das Wort „Staubsauger“.
Sorge dafür, dass jemand das Wort „Pirat“ sagt.
Lenke ein Gespräch so, dass jemand „Ketchup“ sagt.
Lass jemanden einen Planeten erfinden und beschreiben, wer dort wohnt.
Lass dir von jemandem einen Witz erzählen.
Überrede jemanden, ein Tiergeräusch nachzumachen.
Animiere jemanden dazu, dir einen Zungenbrecher vorzusprechen.
Lass dir von jemandem ein konkretes Ausflugsziel empfehlen.
Bring jemanden dazu, drei Früchte mit demselben Anfangsbuchstaben zu nennen.
Stifte jemanden dazu an, dir von einem lustigen Missverständnis zu erzählen.
Motiviere jemanden dazu, sich eine verrückte Eissorte auszudenken.
Überrede jemanden, ein Lied zu summen, das du erkennst.
Lass jemanden drei Dinge nennen, die auf keinen Fall in einen Picknickkorb gehören.
Lass jemanden aus dem Stand einen Zweizeiler reimen.
Animiere jemanden dazu, dir ein Rätsel zu stellen.
Lass jemanden ein Werkzeug erfinden, das noch in jedem Haushalt fehlt.
Lass jemanden raten, welches Land du gern bereisen würdest. Drei Versuche.
Finde eine Person, die dieselbe Lieblingsjahreszeit hat wie du.
Finde eine Person, die dieselbe Serie oder denselben Film mag wie du.
Finde mit jemandem eine Gemeinsamkeit, von der ihr beide noch nichts wusstet.
Finde heraus, welches Essen jemand als Kind heimlich verschwinden ließ.
Finde heraus, was es gestern bei jemandem gab, ohne das Wort „essen“ zu benutzen.
Finde heraus, welches Spiel jemand als Kind am liebsten gespielt hat.
Finde heraus, welches Haustier jemand früher hatte oder gern gehabt hätte.
Finde heraus, welche Schuhgröße jemand hat.
Finde heraus, welches Lied jemand unter der Dusche singt.
Finde heraus, in welchem Schulfach jemand am liebsten geträumt hat.
Finde heraus, welche Farbe das erste Fahrrad einer Person hatte.
Finde heraus, welchen Promi jemand gern treffen würde.
Finde heraus, was jemand als Letztes online bestellt hat.
Finde heraus, worüber jemand zuletzt so richtig lachen musste.
Finde heraus, welche App jemand am häufigsten benutzt.
Finde heraus, welches Gericht jemand am besten kochen kann.
Lass dir von jemandem ein lustiges Foto zeigen und erfinde dazu eine Schlagzeile.
Lass dir von jemandem ein Urlaubsfoto zeigen.
Bring jemanden dazu, ein Selfie mit dir zu machen.
Stifte jemanden dazu an, ein Foto vom Essen oder von den Snacks zu machen.
Motiviere jemanden dazu, dir eine Nachricht zu schicken, die nur aus einem Emoji besteht.
Lass dir von jemandem ein lustiges Video auf dem Handy zeigen.
Überrede jemanden, eine völlig unwichtige Frage für dich im Internet nachzuschauen.
Animiere jemanden dazu, dir etwas zu trinken zu holen.
Bring jemanden dazu, dir einen Snack wie ein Kellner zu servieren.
Drück jemandem mitten im Gespräch dein Glas in die Hand, ohne dass er nachfragt.
Stifte jemanden dazu an, dir bei etwas zu helfen, das du auch allein könntest.
Motiviere jemanden dazu, dir ein Taschentuch oder eine Serviette zu geben.
Überrede jemanden, ein Fenster oder eine Tür zu öffnen oder zu schließen.
Animiere jemanden dazu, mit dir den Platz zu tauschen.
Bring jemanden dazu, mit dir in einen anderen Raum zu gehen.
Stifte jemanden dazu an, mit dir Schere, Stein, Papier zu spielen.
Gewinne gegen jemanden beim Anstarren. Wer zuerst blinzelt, verliert.
Wette mit jemandem um etwas völlig Unwichtiges und besiegle es per Handschlag.
Lass dir von jemandem ein High Five hinter dem Rücken geben.
Lass dir von jemandem einen Faustgruß geben.
Motiviere jemanden dazu, dir quer durch den Raum zuzuwinken.
Überrede jemanden, dir beide Daumen hochzuzeigen.
Animiere jemanden dazu, dir zuzuzwinkern.
Bring jemanden dazu, dir zu applaudieren.
Stifte jemanden dazu an, sich einmal um die eigene Achse zu drehen.
Motiviere jemanden dazu, auf einem Bein zu stehen, während er etwas erzählt.
Überrede jemanden, mit den Ohren zu wackeln oder es zu versuchen.
Animiere jemanden dazu, nur eine Augenbraue hochzuziehen oder es zu versuchen.
Bring jemanden dazu, mit der Zunge die Nase zu berühren oder es zu versuchen.
Stifte jemanden dazu an, seine Muskeln zu zeigen.
Motiviere jemanden dazu, einen Tanzschritt vorzumachen.
Überrede jemanden, dir einen Fingertrick oder ein kleines Kunststück zu zeigen.
Animiere jemanden dazu, eine Grimasse zu schneiden.
Bring jemanden dazu, eine Melodie zu pfeifen, die du erkennst.
Stifte jemanden dazu an, im Takt zur Musik mit den Fingern zu schnippen.
Motiviere jemanden dazu, auf dem Tisch einen Trommelwirbel zu machen.
Überrede jemanden, in einer Fremdsprache bis zehn zu zählen.
Animiere jemanden dazu, einen Satz in einer Fremdsprache zu sagen.
Bring jemanden dazu, einen Satz in einem Dialekt zu sagen.
Stifte jemanden dazu an, ein Wort rückwärts zu sagen.
Motiviere jemanden dazu, ein langes Wort zu buchstabieren.
Überrede jemanden, einen Satz wie ein Roboter zu sprechen.
Animiere jemanden dazu, eine berühmte Person nachzumachen.
Bring jemanden dazu, ein Türklingeln nachzumachen.
Stifte jemanden dazu an, ein Motorgeräusch nachzumachen.
Motiviere jemanden dazu, eine Zeile aus einem Lied zu singen.
Überrede jemanden, eine Titelmelodie aus Film oder Fernsehen zu summen.
Animiere jemanden dazu, einen bekannten Werbespruch aufzusagen.
Bring jemanden dazu, ein Sprichwort zu beenden, das du anfängst.
Lass jemanden ohne Kalender ausrechnen, wie viele Tage es noch bis zu seinem Geburtstag sind.
Verleite jemanden dazu, dich „Chef“ zu nennen.
Sorge dafür, dass jemand „Das ist Betrug!“ sagt.
Verleite jemanden dazu, „Keine Ahnung“ zu sagen.
Rede so lange weiter, bis jemand „Auf gar keinen Fall!“ sagt.
Bring jemanden dazu, „Du hast recht“ zu dir zu sagen.
Sorge dafür, dass jemand „Wie bitte?“ oder „Was?“ zu dir sagt.
Verleite jemanden dazu, „Gesundheit!“ zu dir zu sagen.
Rede so lange weiter, bis jemand „Typisch!“ sagt.
Bring jemanden dazu, „Früher war alles besser“ zu sagen.
Sorge dafür, dass jemand „Streng geheim“ oder „Top Secret“ sagt.
Verleite jemanden dazu, „Entschuldigung“ oder „Sorry“ zu dir zu sagen.
Bring jemanden dazu, sich bei dir zu bedanken.
Stifte jemanden dazu an, dir ein Kompliment zu machen.
Verlocke jemanden dazu, dir zu gratulieren.
Motiviere jemanden dazu, dir viel Glück zu wünschen.
Lass dir von jemandem einen Ratschlag geben.
Lass dir von jemandem einen netten Spitznamen geben.
Überrede jemanden, dein Sternzeichen zu erraten.
Animiere jemanden dazu, dir eine gute Ausrede fürs Zuspätkommen zu nennen.
Lass dir von jemandem sein Sternzeichen verraten.
Lass dir von jemandem einen Vorsatz fürs nächste Jahr verraten.
Bring jemanden dazu, dir zu sagen, was er mit einer Million Euro machen würde.
Stifte jemanden dazu an, dir drei Dinge für eine einsame Insel zu nennen.
Lass dir von jemandem seine perfekte Pizza beschreiben.
Motiviere jemanden dazu, dir zu erklären, wie man ein Ei kocht.
Lass dir von jemandem die Regeln eines Spiels erklären.
Überrede jemanden, dir die Handlung eines Films zu erzählen.
Animiere jemanden dazu, einen Film in nur drei Wörtern zu beschreiben.
Lass jemanden zwischen Hund und Katze wählen und die Wahl leidenschaftlich verteidigen.
Bring jemanden dazu, zu verraten, ob er die Zahnpastatube vorne oder hinten drückt.
Lass dir von jemandem den besten Streich aus seiner Schulzeit erzählen.
Stifte jemanden dazu an, dir von einem Lehrer von früher zu erzählen.
Motiviere jemanden dazu, dir von einem schiefgelaufenen Urlaub zu erzählen.
Überrede jemanden, dir von seinem ersten Job zu erzählen.
Animiere jemanden dazu, dir von einem seltsamen Nachbarn zu erzählen.
Bring jemanden dazu, dir von einem Traum zu erzählen.
Stifte jemanden dazu an, dir von einem Fehlkauf zu erzählen.
Motiviere jemanden dazu, dir zu verraten, was er nie wieder essen will.
Überrede jemanden, einem Gegenstand im Raum einen Namen zu geben.
Animiere jemanden dazu, sich einen Namen für eine Katze auszudenken.
Bring jemanden dazu, sich einen Namen für eine Band auszudenken.
Stifte jemanden dazu an, dem heutigen Abend eine Schulnote zu geben.
Motiviere jemanden dazu, dir eine Pizza zu nennen, die es niemals geben darf.
Überrede jemanden, einen neuen Feiertag zu erfinden.
Wette, welche Zahl von 1 bis 5 jemand gleich sagt, und liege richtig. Drei Versuche.
Animiere jemanden dazu, einen Zaubertrick zu versuchen.
Bring jemanden dazu, etwas auf Papier oder im Handy zu zeichnen.
Lass dir von jemandem ein Autogramm geben.
Lass dir von jemandem erklären, warum er genau dieses Hintergrundbild auf dem Handy hat.
Verleite jemanden dazu, etwas zu loben, das du heute anhast.
Stifte jemanden dazu an, sich auf den Boden zu setzen.
Motiviere jemanden dazu, etwas zu probieren, das du ihm empfiehlst.
Überrede jemanden, an etwas zu riechen und es zu beschreiben.
Animiere jemanden dazu, mit dir auf etwas Albernes anzustoßen.
Bring jemanden dazu, einen Trinkspruch zu sagen. Jedes Getränk zählt.
Stifte jemanden dazu an, dich um Hilfe zu bitten.
Motiviere jemanden dazu, dir etwas ins Ohr zu flüstern.
Flüstere beim Reden so lange, bis dein Gegenüber auch flüstert.
Bring jemanden dazu, laut zu lachen.
Verlocke jemanden dazu, über einen richtig schlechten Witz von dir zu stöhnen.
Verleite jemanden dazu, dich beim Erzählen zu unterbrechen.
Behaupte etwas Falsches, bis dich jemand korrigiert.
Bring jemanden dazu, einer völlig absurden Behauptung von dir zuzustimmen.
Lass dir von jemandem eine Frage zu deiner Kindheit stellen.
Überrede jemanden, eine Frage über ein Tier zu stellen.
Verlocke jemanden dazu, dich zu fragen, ob alles in Ordnung ist.
Verleite jemanden dazu, dich „Was machst du da?“ zu fragen.
Bring jemanden dazu, sich umzudrehen und hinter sich zu schauen.
Verlocke jemanden dazu, an die Decke zu schauen.
Verleite jemanden dazu, auf seine Schuhe zu schauen.
Bring jemanden dazu, aus dem Fenster zu schauen.
Verlocke jemanden dazu, unter den Tisch zu schauen.
Animiere jemanden dazu, für zehn Sekunden die Augen zu schließen.
Bring jemanden dazu, dir vorzumachen, wie er schläft.
Stifte jemanden dazu an, dir vorzumachen, wie er morgens aufsteht.
Motiviere jemanden dazu, wie ein Pinguin zu laufen.
Überrede jemanden, Luftgitarre zu spielen.
Animiere jemanden dazu, eine Zeichnung von dir zu beurteilen.
Bring jemanden dazu, mit geschlossenen Augen einen Gegenstand zu ertasten.
Lass jemanden ein Lied erraten, das du summst.
Lass jemanden ein Tier erraten, das du ohne Ton vorspielst.
Lass jemanden einen Film erraten, den du in drei Wörtern beschreibst.
Lass jemanden ein Rätsel lösen, das du ihm stellst.
Lass jemanden raten, was du in deiner geschlossenen Hand hast.
Lass jemanden schätzen, wie viele Schritte es bis zur Küche sind.
3|Lass dir von zwei Personen je ein Wort geben und bilde daraus einen Satz.
Erfinde mit jemandem zusammen einen eigenen Handschlag.
Erfinde mit jemandem zusammen einen Namen für einen Roboter.
Mache mit jemandem zusammen ein Foto, auf dem beide den Daumen hochhalten.
Zeige jemandem eine komische Handbewegung, bis er sie nachmacht.
Stifte jemanden dazu an, mit dir die Stühle im Raum zu zählen.
Fange einen Satz an und bring jemanden dazu, ihn zu beenden.
Motiviere jemanden dazu, dir seinen besten Küchentrick zu verraten.
Überrede jemanden, dir seine Meinung zu Socken in Sandalen zu sagen.
Animiere jemanden dazu, ein Lied zu nennen, das er nicht mehr hören kann.
Lass jemanden ein Gemüse so umständlich beschreiben, dass du es gerade noch errätst.
Bring jemanden dazu, dir zu sagen, welches Tier er gern wäre.
Bring jemanden dazu, das Wort „Bratwurst“ zu sagen.
Stifte jemanden dazu an, dir drei Dinge aus seinem Kühlschrank aufzuzählen.
Lass dir von jemandem seinen Lieblingsort verraten.
Motiviere jemanden dazu, dir zu zeigen, wie er für Fotos posiert.`,
`Entlocke jemandem „Flamingo“. Für dich ist das Wort tabu.
Lenke ein Gespräch so, dass jemand „Gummistiefel“ sagt. Du selbst darfst das Wort nicht sagen.
Jemand soll „Lagerfeuer“ sagen, ohne dass du das Wort vorher benutzt.
Umschreibe so geschickt, dass jemand „Känguru“ sagt. Das Wort selbst ist für dich verboten.
Bring jemanden dazu, „Achterbahn“ zu sagen. Du darfst das Wort selbst nicht benutzen.
Entlocke jemandem „Leuchtturm“. Für dich ist das Wort tabu.
Lenke ein Gespräch so, dass jemand „Schatzkarte“ sagt. Du selbst darfst das Wort nicht sagen.
Jemand soll „Mikrowelle“ sagen, ohne dass du das Wort vorher benutzt.
Umschreibe so geschickt, dass jemand „Hängematte“ sagt. Das Wort selbst ist für dich verboten.
Bring jemanden dazu, „Vampir“ zu sagen. Du darfst das Wort selbst nicht benutzen.
Entlocke jemandem „Führerschein“. Für dich ist das Wort tabu.
Lenke ein Gespräch so, dass jemand „Seifenblase“ sagt. Du selbst darfst das Wort nicht sagen.
Jemand soll „Popcorn“ sagen, ohne dass du das Wort vorher benutzt.
Umschreibe so geschickt, dass jemand „Schlittschuh“ sagt. Das Wort selbst ist für dich verboten.
Bring jemanden dazu, „Einhorn“ zu sagen. Du darfst das Wort selbst nicht benutzen.
Entlocke jemandem „Ritter“. Für dich ist das Wort tabu.
Lenke ein Gespräch so, dass jemand „Briefkasten“ sagt. Du selbst darfst das Wort nicht sagen.
Jemand soll „Fallschirm“ sagen, ohne dass du das Wort vorher benutzt.
Umschreibe so geschickt, dass jemand „Sauerkraut“ sagt. Das Wort selbst ist für dich verboten.
Bring jemanden dazu, „Vulkan“ zu sagen. Du darfst das Wort selbst nicht benutzen.
Entlocke jemandem „Blitzer“. Für dich ist das Wort tabu.
Lenke ein Gespräch so, dass jemand „Flohmarkt“ sagt. Du selbst darfst das Wort nicht sagen.
Jemand soll „Kuckucksuhr“ sagen, ohne dass du das Wort vorher benutzt.
Umschreibe so geschickt, dass jemand „Schwiegermutter“ sagt. Das Wort selbst ist für dich verboten.
Verleite jemanden dazu, dir etwas zu trinken zu bringen. Du darfst nicht danach fragen.
Bring jemanden dazu, dir seinen Sitzplatz anzubieten. Du darfst nicht danach fragen.
Verlocke jemanden dazu, dir seine Hilfe anzubieten. Du darfst nicht danach fragen.
Verleite jemanden dazu, dir ein Taschentuch anzubieten. Du darfst nicht danach fragen.
Bring jemanden dazu, dir etwas zu essen anzubieten. Du darfst nicht danach fragen.
Verlocke jemanden dazu, dir einen Witz zu erzählen. Du darfst nicht danach fragen.
Verleite jemanden dazu, dir ein Kompliment zu machen. Du darfst nicht danach fragen.
Bring jemanden dazu, dir ein Foto zu zeigen. Du darfst nicht danach fragen.
Verlocke jemanden dazu, dir die Uhrzeit zu sagen. Du darfst nicht danach fragen.
Verleite jemanden dazu, dir ein Lied vorzuspielen. Du darfst nicht danach fragen.
Bring jemanden dazu, das Licht an- oder auszumachen. Du darfst nicht direkt darum bitten.
Verlocke jemanden dazu, ein Fenster zu öffnen. Du darfst nicht direkt darum bitten.
Verleite jemanden dazu, die Musik lauter, leiser oder anzumachen. Du darfst nicht direkt darum bitten.
Bring jemanden dazu, den Tisch abzuwischen. Du darfst nicht direkt darum bitten.
Verlocke jemanden dazu, eine Jacke oder einen Pullover an- oder auszuziehen. Du darfst nicht direkt darum bitten.
Leihe dir von jemandem etwas aus, das du gerade gar nicht brauchst.
Überrede jemanden, mindestens zehn Minuten lang etwas für dich aufzubewahren.
Verleite jemanden dazu, dir auf die Schulter zu klopfen. Du darfst nicht direkt darum bitten.
Bring jemanden dazu, dich zu umarmen. Du darfst nicht direkt darum bitten.
Verlocke jemanden dazu, dir förmlich die Hand zu schütteln. Du darfst nicht direkt darum bitten.
Animiere jemanden dazu, vor dir zu salutieren.
Bring jemanden dazu, sich vor dir zu verbeugen.
Stifte jemanden dazu an, dir mindestens zehn Sekunden lang zu applaudieren.
Motiviere jemanden dazu, dir eine Notiz auf einen Zettel oder eine Serviette zu schreiben.
Überrede jemanden, ein Porträt von dir zu zeichnen. Ein Strichmännchen zählt.
Animiere jemanden dazu, eine Turnübung vorzumachen.
Bring jemanden dazu, mindestens fünf Kniebeugen zu machen.
Stifte jemanden dazu an, eine Minute lang auf einem Bein zu stehen.
Motiviere jemanden dazu, wie ein Huhn zu gackern.
Überrede jemanden, wie ein Wolf zu heulen.
Animiere jemanden dazu, auf einem Haushaltsgegenstand ein Instrument zu spielen.
Bring jemanden dazu, in einen Gegenstand wie in ein Mikrofon zu sprechen.
Stifte jemanden dazu an, in einen Gegenstand wie in ein Telefon zu sprechen.
Motiviere jemanden dazu, etwas auf dem Kopf zu balancieren.
Überrede jemanden, mit geschlossenen Augen einen Snack zu erschmecken.
Animiere jemanden dazu, einen Gegenstand wie in einer Auktion anzupreisen.
Bring jemanden dazu, eine Minute lang nur zu flüstern.
Stifte jemanden dazu an, ein Gedicht aufzusagen. Vier Zeilen reichen.
Motiviere jemanden dazu, mit dir zusammen ein Kinderlied zu singen.
Überrede jemanden, das Alphabet rückwärts zu versuchen.
Verleite jemanden dazu, das Wort „Konfetti“ rückwärts zu buchstabieren.
Animiere jemanden dazu, dir eine Geschichte zu erzählen, in der ein Tier vorkommt.
Lass dir von jemandem eine Gruselgeschichte erzählen.
Lass dir von jemandem zwei wahre Dinge und eine Lüge erzählen. Finde die Lüge.
Bring jemanden dazu, dir von seinem schlimmsten Küchenunfall zu erzählen.
Stifte jemanden dazu an, dir von seiner Fahrprüfung oder Fahrschule zu erzählen.
Motiviere jemanden dazu, dir von seinem Lieblingskuscheltier von früher zu erzählen.
Bring jemanden dazu, eine lustige Angewohnheit zuzugeben.
Verlocke jemanden dazu, zuzugeben, dass er ein peinliches Lied mag.
Verleite jemanden dazu, in einer unwichtigen Frage seine Meinung zu ändern.
Bring jemanden dazu, dir erst zu widersprechen und dir später recht zu geben.
Überzeuge jemanden, dass du heute Namenstag hast, bis er dir gratuliert.
Überzeuge jemanden von einem erfundenen Fakt über Tiere. Löse es danach auf.
Erfinde ein Wort und benutze es so oft, bis dein Gegenüber es auch benutzt.
Überzeuge jemanden, dass du einen ungewöhnlichen Nebenjob hast. Löse es danach auf.
Behaupte, dass es nach etwas riecht, bis jemand selbst schnuppert.
Behaupte, ein leises Geräusch zu hören, bis jemand mit dir lauscht.
Schnapp dir den Sitzplatz einer Person, die aufgestanden ist, und behalte ihn fünf Minuten.
Tausche mit jemandem für mindestens eine Minute ein Kleidungsstück oder Accessoire.
Trage mit Erlaubnis mindestens zehn Minuten lang etwas, das einer anderen Person gehört.
Ahme zwei Minuten lang die Körperhaltung einer Person nach, ohne dass sie dich darauf anspricht.
Wiederhole in einem Gespräch dreimal die letzten Worte deines Gegenübers als Frage.
Unterhalte dich zehn Minuten lang, ohne „ja“ oder „nein“ zu sagen.
Unterhalte dich zehn Minuten lang, ohne das Wort „ich“ zu sagen.
Beende fünf Minuten lang jeden deiner Sätze mit „…oder?“.
Baue „Salamander“, „Schubkarre“ und „Mondschein“ in ein einziges Gespräch ein.
Baue „Akkordeon“, „Zebrastreifen“ und „Pudding“ in ein einziges Gespräch ein.
Baue „Tiefkühltruhe“, „Papagei“ und „Olympia“ in ein einziges Gespräch ein.
Baue „Schnürsenkel“, „Alpen“ und „Magnet“ in ein einziges Gespräch ein.
Baue drei Filmtitel in ein Gespräch ein, ohne dass dich jemand darauf anspricht.
Baue drei Liedtitel in ein Gespräch ein, ohne dass dich jemand darauf anspricht.
Erzähle eine Geschichte aus deinem Alltag, in der fünf verschiedene Tiere vorkommen.
Erzähle eine erfundene Geschichte über deinen Arbeitsweg, bis jemand nachfragt.
Erzähle eine Geschichte mit einem Känguru, bis jemand nachfragt.
Verstecke einen eigenen Gegenstand und bring jemanden dazu, ihn mit dir zu suchen.
Lege einen eigenen Gegenstand an einen seltsamen Ort, bis jemand ihn bemerkt und anspricht.
Stell dich an eine ungewöhnliche Stelle im Raum, bis dich jemand darauf anspricht.
Trage etwas verkehrt herum, bis dich jemand darauf anspricht.
Behalte einen Gegenstand so lange in der Hand, bis jemand fragt, warum.
Summe immer wieder dasselbe Lied, bis jemand mitsummt oder mitsingt.
Nenne einen Gegenstand beharrlich beim falschen Namen, bis dich jemand korrigiert.
Schau so lange interessiert an die Decke, bis jemand auch hochschaut. Sag nichts dazu.
Gähne so überzeugend, dass jemand mitgähnt.
Verschränke im Gespräch die Arme, bis dein Gegenüber es auch tut.
Gewinne gegen dieselbe Person dreimal bei Schere, Stein, Papier.
Gewinne gegen jemanden im Daumenwrestling.
Verlocke jemanden dazu, von selbst eine Revanche in einem Spiel zu fordern.
Überrede jemanden, mit dir zu tanzen.
Animiere jemanden dazu, mit dir im Duett eine Liedzeile zu singen.
Bring jemanden dazu, dir per Handschlag etwas zu versprechen.
Stifte jemanden dazu an, dir ein Zeugnis mit drei Schulnoten zu geben.
Motiviere jemanden dazu, dir eine Rolle in einem Film zuzuteilen.
Überrede jemanden, dir ein Horoskop zu erfinden.
Animiere jemanden dazu, dir aus der Hand zu lesen.
Bring jemanden dazu, dich wie einen Star zu interviewen. Drei Fragen reichen.
Stifte jemanden dazu an, einen Snack wie ein strenger Sternekoch zu bewerten.
Motiviere jemanden dazu, aus Snacks oder Servietten ein Gesicht zu legen.
Überrede jemanden, einen Turm aus mindestens vier Gegenständen zu bauen.
Animiere jemanden dazu, ein Papierflugzeug oder Papierschiff zu falten.
Lass dir von jemandem ein Rezept Schritt für Schritt erklären.
Lass dir von jemandem einen Weg nur mit den Händen erklären.
Bring jemanden dazu, dir fünf Hauptstädte aufzuzählen.
Stifte jemanden dazu an, eine schwere Rechenaufgabe im Kopf auszurechnen.
Motiviere jemanden dazu, dir drei Wörter mit Q zu nennen.
Lass jemanden ein Lied erraten, dessen Rhythmus du nur klopfst.
Überrede jemanden, dir ein erfundenes Wort zu erklären, als gäbe es das wirklich.
Animiere jemanden dazu, zu erklären, wohin die verlorenen Socken verschwinden.
Bring jemanden dazu, einen Werbespruch für eine Kartoffel zu erfinden.
Stifte jemanden dazu an, dir eine völlig nutzlose Erfindung vorzustellen.
3|Motiviere jemanden dazu, dich einer anderen Person vorzustellen, obwohl sie dich längst kennt.
3|Überrede zwei Personen, sich auf das beste Frühstück zu einigen.
3|Animiere zwei Personen dazu, über die beste Form von Pommes zu diskutieren.
3|Bring zwei Personen dazu, darüber zu diskutieren, ob Ananas auf Pizza gehört.
3|Stifte zwei Personen dazu an, gegeneinander Schere, Stein, Papier zu spielen.
3|Motiviere zwei Personen dazu, sich gegenseitig ein Kompliment zu machen.
3|Überrede zwei Personen, sich gegenseitig ein Reiseziel zu empfehlen.
3|Animiere zwei Personen dazu, sich abzuklatschen.
3|Bring zwei Personen dazu, miteinander die Plätze zu tauschen.
3|Stifte zwei Personen dazu an, ihre Schuhgrößen zu vergleichen.
3|Motiviere zwei Personen dazu, die Größe ihrer Hände direkt aneinander zu vergleichen.
3|Überrede zwei Personen, Rücken an Rücken zu messen, wer größer ist.
3|Animiere zwei Personen dazu, ein gemeinsames Foto zu machen.
3|Bring zwei Personen dazu, gleichzeitig dasselbe Wort zu sagen.
3|Stelle zwei Personen einzeln dieselbe Frage und bekomme zweimal dieselbe Antwort.
3|Stifte zwei Personen dazu an, dir ein Lied aus ihrer Kindheit zu nennen.
3|Motiviere zwei Personen dazu, dir je einen Witz zu erzählen.
3|Überrede zwei Personen, mit dir gemeinsam eine Liedzeile zu singen.
3|Animiere zwei Personen dazu, je ein Tiergeräusch zu machen.
3|Bring zwei Personen dazu, gleichzeitig auf einem Bein zu stehen.
3|Stifte zwei Personen dazu an, sich auf einen Namen für eine gemeinsame Band zu einigen.
3|Motiviere zwei Personen dazu, gemeinsam fünf Tiere mit demselben Anfangsbuchstaben zu finden.
3|Überrede zwei Personen, dich gemeinsam von etwas zu überzeugen.
3|Animiere zwei Personen dazu, ihre schlimmsten Urlaube zu vergleichen.
3|Verleite zwei Personen dazu, sich in die Augen zu schauen, bis einer lacht.
3|Bring zwei Personen dazu, miteinander anzustoßen, ohne dass du mit anstößt.
3|Bring zwei Personen dazu, sich gegenseitig ein Foto auf dem Handy zu zeigen.
3|Stifte zwei Personen dazu an, um die Wette zu schätzen, wie groß du bist.
3|Finde zwei Personen, die denselben Film oder dieselbe Serie lieben.
3|Finde heraus, was zwei andere Personen gemeinsam haben, und erzähle es ihnen.
3|Überrede jemanden, einer anderen Person etwas von dir auszurichten.
3|Animiere jemanden dazu, einer anderen Person einen Gegenstand von dir zu bringen.
3|Bring jemanden dazu, einer anderen Person ein Getränk einzuschenken.
3|Stifte jemanden dazu an, eine andere Person zum Lachen zu bringen.
3|Motiviere jemanden dazu, ein Tier vorzuspielen, und eine andere Person, es zu erraten.
3|Überrede jemanden, eine Melodie zu summen, und eine andere Person, sie zu erraten.
3|Animiere jemanden dazu, einer anderen Person einen Zungenbrecher beizubringen.
3|Bring jemanden dazu, eine Filmfigur nachzumachen, und eine andere Person, sie zu erraten.
3|Stifte jemanden dazu an, einer anderen Person einen netten Spitznamen zu geben.
3|Motiviere jemanden dazu, ein Sprichwort zu beginnen, und eine andere Person, es zu beenden.
3|Lass zwei Personen um die Wette schätzen, wie viele Nudeln in einer Packung sind.
3|Erzähle zwei Personen einzeln dieselbe Geschichte, aber mit unterschiedlichem Ende.
3|Flüstere jemandem etwas zu, bis eine andere Person fragt, worum es geht.
3|Bring zwei Personen miteinander ins Gespräch und geh dann weg. Sie müssen weiterreden.
3|Zettle zwischen zwei Personen eine alberne Diskussion an und schließe am Ende feierlich Frieden.
3|Lass zwei Personen über eine alberne Frage abstimmen und verkünde feierlich das Ergebnis.
Bring jemanden dazu, „Wasserfall“ zu sagen. Du darfst das Wort selbst nicht benutzen.
Entlocke jemandem „Zahnarzt“. Für dich ist das Wort tabu.
Lenke ein Gespräch so, dass jemand „Schaukel“ sagt. Du selbst darfst das Wort nicht sagen.
Jemand soll „Bademantel“ sagen, ohne dass du das Wort vorher benutzt.
Umschreibe so geschickt, dass jemand „Taschenlampe“ sagt. Das Wort selbst ist für dich verboten.
Bring jemanden dazu, „Spiegelei“ zu sagen. Du darfst das Wort selbst nicht benutzen.
Entlocke jemandem „Sandburg“. Für dich ist das Wort tabu.
Verleite jemanden dazu, dir ein Rezept zu empfehlen. Du darfst nicht danach fragen.
Bring jemanden dazu, dich nach deinem letzten Urlaub zu fragen.
Verlocke jemanden dazu, dir etwas auf seinem Handy zu zeigen. Du darfst nicht danach fragen.
Überrede jemanden, in Zeitlupe durch den Raum zu gehen.
Lass dir von jemandem einen Gegenstand im Raum wie ein Museumsführer erklären.
Animiere jemanden dazu, das Wetter wie im Fernsehen anzusagen.
Bring jemanden dazu, den Abend wie ein Sportreporter zu kommentieren.
Stifte jemanden dazu an, drei Sätze lang wie ein Pirat zu reden.
Nenne jemandem vier Wörter und lass ihn daraus eine kurze Geschichte erzählen.
Motiviere jemanden dazu, seinen Namen mit der falschen Hand zu schreiben.
3|Motiviere zwei Personen dazu, gleichzeitig mit dir den Daumen hochzuhalten.
3|Überrede zwei Personen, sich gegenseitig einen Witz zu erzählen.
3|Animiere zwei Personen dazu, um die Wette einen Zungenbrecher aufzusagen.
3|Bring zwei Personen dazu, sich auf das beste Haustier zu einigen.`,
`Entlocke jemandem „Pinguin“. Du darfst weder das Wort benutzen noch über Tiere reden.
Lenke ein Gespräch so, dass jemand „Zwickmühle“ sagt. Du selbst darfst das Wort nicht sagen.
Jemand soll „Schnapsidee“ sagen, ohne dass du das Wort vorher benutzt.
Umschreibe so geschickt, dass jemand „Verschwörung“ sagt. Das Wort selbst ist für dich verboten.
Lenke ein Gespräch so, dass jemand „Weihnachtsmann“ sagt. Du darfst Weihnachten nicht erwähnen.
Bring jemanden dazu, „Katastrophe“ zu sagen. Du darfst das Wort selbst nicht benutzen.
Entlocke jemandem „Geheimnis“. Für dich ist das Wort tabu.
Lenke ein Gespräch so, dass jemand „Wahnsinn“ sagt. Du selbst darfst das Wort nicht sagen.
Jemand soll „Muskelkater“ sagen, ohne dass du das Wort vorher benutzt.
Umschreibe so geschickt, dass jemand „Ohrwurm“ sagt. Das Wort selbst ist für dich verboten.
Bring jemanden dazu, „Schadenfreude“ zu sagen. Du darfst das Wort selbst nicht benutzen.
Entlocke jemandem „Lampenfieber“. Für dich ist das Wort tabu.
Lenke ein Gespräch so, dass jemand „Bauchgefühl“ sagt. Du selbst darfst das Wort nicht sagen.
Jemand soll „Eselsbrücke“ sagen, ohne dass du das Wort vorher benutzt.
Umschreibe so geschickt, dass jemand „Zeitreise“ sagt. Das Wort selbst ist für dich verboten.
Bring jemanden dazu, „Glückspilz“ zu sagen. Du darfst das Wort selbst nicht benutzen.
Verleite jemanden dazu, dich „Besserwisser“ oder „Schlaumeier“ zu nennen.
Rede so lange weiter, bis jemand „Du spinnst“ oder „Spinnst du?“ zu dir sagt.
Bring jemanden dazu, „Das glaube ich dir nicht“ zu dir zu sagen.
Sorge dafür, dass jemand „Das musst du gerade sagen“ zu dir sagt.
Verleite jemanden dazu, „Jetzt reicht’s aber“ zu sagen.
Bring jemanden dazu, „Wie kommst du denn darauf?“ zu fragen.
Verlocke jemanden dazu, drei Fragen hintereinander mit „Ja“ zu beantworten.
Verleite jemanden dazu, drei Fragen hintereinander mit „Nein“ zu beantworten.
Bring jemanden dazu, in einem Gespräch drei Farben zu nennen, ohne nach Farben zu fragen.
Verlocke jemanden dazu, eine Zahl über tausend zu nennen, ohne nach einer Zahl zu fragen.
Verleite jemanden dazu, eine Automarke zu nennen, ohne selbst über Autos zu reden.
Bring jemanden dazu, von sich aus über das Wetter zu reden.
Verlocke jemanden dazu, von sich aus von seiner Schulzeit zu erzählen.
Verleite jemanden dazu, von sich aus von seiner Arbeit zu erzählen.
Bring jemanden dazu, von sich aus von einem Haustier zu erzählen.
Verlocke jemanden dazu, dir einen Urlaubsort zu empfehlen. Du darfst nicht danach fragen.
Verleite jemanden dazu, ein Lied zu singen. Du darfst nicht danach fragen.
Bring jemanden dazu, ein Tiergeräusch zu machen. Du darfst nicht danach fragen.
Verlocke jemanden dazu, einen Tanzschritt vorzumachen. Du darfst nicht danach fragen.
Verleite jemanden dazu, eine Grimasse zu schneiden. Du darfst nicht danach fragen.
Bring jemanden dazu, dir etwas mit Händen und Füßen vorzuspielen. Du darfst nicht danach fragen.
Verlocke jemanden dazu, ein gemeinsames Selfie vorzuschlagen. Du darfst nicht danach fragen.
Verleite jemanden dazu, dir ein Spiel vorzuschlagen. Du darfst nicht danach fragen.
Bring jemanden dazu, dir eine Wette anzubieten. Du darfst keine vorschlagen.
Verlocke jemanden dazu, dir ein High Five anzubieten. Du darfst die Hand nicht zuerst heben.
Verleite jemanden dazu, mit dir anzustoßen. Du darfst dein Glas nicht zuerst heben.
Bring jemanden dazu, einen Trinkspruch zu halten. Du darfst nicht danach fragen. Jedes Getränk zählt.
Verlocke jemanden dazu, dir eine Handynachricht zu schreiben. Du darfst nicht danach fragen.
Verleite jemanden dazu, dein Handy anzurufen, zum Beispiel weil du es „nicht findest“.
Bring jemanden dazu, etwas für dich zu googeln. Du darfst nicht danach fragen.
Verlocke jemanden dazu, etwas wegzuräumen, ohne danach zu fragen oder selbst anzufangen.
Verleite jemanden dazu, seine Frisur oder Kleidung zurechtzurücken. Du darfst ihn nicht dazu auffordern.
Überrede jemanden, dir etwas zu schenken. Eine Kleinigkeit reicht.
Bring jemanden dazu, dir einen Gefallen zu tun und sich danach bei dir zu bedanken.
Verlocke jemanden dazu, sich bei dir zu entschuldigen, obwohl er nichts getan hat.
Animiere jemanden dazu, dir einen Spitznamen zu geben und ihn später noch einmal zu benutzen.
Bring jemanden dazu, dir zu zwei verschiedenen Zeiten etwas zu holen.
Lass dir von jemandem am selben Abend zweimal dieselbe Frage stellen.
Stifte jemanden dazu an, dir dieselbe Geschichte noch einmal zu erzählen.
Fordere jemanden heraus, drei Minuten lang nicht „ja“ oder „nein“ zu sagen, und bring ihn zum Verlieren.
Motiviere jemanden dazu, fünf Minuten lang denselben Gegenstand in der Hand zu behalten.
Verleite jemanden dazu, dir in einen anderen Raum zu folgen, ohne ihn zu rufen oder zu bitten.
Überrede jemanden, vor anderen eine kleine Rede zu halten. Drei Sätze reichen.
Bring jemanden dazu, sich mit einem ganzen Satz selbst zu loben. Du darfst nicht danach fragen.
Animiere jemanden dazu, dir in einem Gespräch zwei gegensätzliche Meinungen zum selben Thema zu sagen.
Mach jemanden neugierig auf einen Film, den du gerade erfunden hast. Löse es später auf.
Überzeuge jemanden von einer erfundenen Tradition in deiner Familie. Löse es später auf.
Überzeuge jemanden, dass du etwas Besonderes kannst, bis er es unbedingt sehen will.
Überzeuge jemanden, dass ein Gegenstand im Raum sehr wertvoll ist. Löse es später auf.
Überzeuge jemanden, dass die Uhr falsch geht, bis er auf einer anderen nachschaut.
Überzeuge jemanden, dass es ein erfundenes Tier wirklich gibt. Löse es später auf.
Überzeuge jemanden, dass hinter ihm gerade etwas Lustiges passiert, bis er sich umschaut.
Tausche mit jemandem einen Gegenstand und tausche ihn später wieder zurück.
Sage in Gesellschaft fünf Minuten lang kein Wort, ohne dass dich jemand darauf anspricht.
Unterhalte dich zehn Minuten lang mit einer Person, ohne ihr eine einzige Frage zu stellen.
Antworte fünf Minuten lang auf alles mit einer Gegenfrage, ohne dass dich jemand darauf anspricht.
Rede so lange wie ein Märchenerzähler, bis dich jemand darauf anspricht. Streite es einmal ab.
Baue „Trompete“, „Bürgermeister“, „Gulasch“ und „Nordpol“ in ein einziges Gespräch ein.
Baue „Zeltplatz“, „Krokodil“, „Föhn“ und „Schweden“ in ein einziges Gespräch ein.
Baue „Pyramide“, „Rasenmäher“, „Ballett“ und „Senf“ in ein einziges Gespräch ein.
Lege unbemerkt einen eigenen Gegenstand neben jemanden. Er soll fragen, wem er gehört.
Lass jemanden einen Gegenstand finden und hilf ihm nur mit „wärmer“ und „kälter“.
Lass jemanden einen Film erraten, den du ihm nur ohne Worte vorspielst.
Bring jemandem einen Satz in einer anderen Sprache bei, bis er ihn auswendig kann.
Bring jemandem einen Trick oder Tanzschritt bei, bis er ihn allein kann.
Nenne jemandem drei Wörter. Nach zehn Minuten soll er sie noch alle wissen.
Bring jemanden dazu, ein Wort zu erfinden. Benutze es später so, dass er es wiedererkennt.
Sprich ein Wort immer wieder absichtlich falsch aus, bis dich jemand zweimal korrigiert hat.
Rede so lange weiter, bis jemand „Woher weißt du das?“ zu dir sagt.
3|Tausche eine Kleinigkeit bei jemandem ein und tausche das Neue bei einer anderen Person weiter.
3|Verlocke jemanden dazu, dich vor einer anderen Person zu verteidigen.
3|Verlocke zwei Personen dazu, dasselbe Lied zu singen. Du darfst nicht direkt darum bitten.
3|Stifte zwei Personen dazu an, miteinander zu tanzen.
3|Verleite zwei Personen dazu, sich zu umarmen. Du darfst nicht direkt darum bitten.
3|Motiviere zwei Personen dazu, gegeneinander eine Wette abzuschließen.
3|Überrede zwei Personen, gegeneinander Armdrücken oder Daumenwrestling zu machen.
3|Animiere zwei Personen dazu, mindestens zwei Minuten lang über Socken zu reden.
3|Bring zwei Personen dazu, mindestens zwei Minuten lang über Toilettenpapier zu reden.
3|Stifte zwei Personen dazu an, mindestens zwei Minuten lang über Kartoffeln zu reden.
3|Motiviere zwei Personen dazu, sich gegenseitig zu zeichnen.
3|Überrede zwei Personen, für eine Minute ein Kleidungsstück oder Accessoire zu tauschen.
3|Animiere zwei Personen dazu, dir gleichzeitig etwas erklären zu wollen.
3|Bring zwei Personen dazu, dich einzeln zu fragen, was mit dir los ist.
3|Verlocke zwei Personen dazu, dir einzeln etwas zu essen oder zu trinken anzubieten. Du darfst nicht danach fragen.
3|Bring zwei Personen dazu, einen eigenen Geheimhandschlag zu erfinden und vorzuführen.
3|Stifte zwei Personen dazu an, eine kurze Filmszene nachzuspielen.
3|Motiviere zwei Personen dazu, einen Werbespot für etwas auf dem Tisch vorzuspielen.
3|Überrede zwei Personen, so zu tun, als würden sie sich gerade zum ersten Mal treffen.
3|Stifte jemanden dazu an, eine andere Person zu interviewen. Drei Fragen reichen.
3|Motiviere jemanden dazu, eine Geschichte von dir einer anderen Person weiterzuerzählen.
3|Verleite jemanden dazu, eine andere Person vor dir zu warnen.
3|Überrede jemanden, einer anderen Person einen erfundenen Geheimauftrag zu erteilen.
3|Erfinde ein neues Wort. Bring zwei verschiedene Personen dazu, es zu benutzen.
3|Lass dir von zwei Personen je eine Lügengeschichte erzählen und küre die bessere.
3|Verleite alle anderen dazu, dich gleichzeitig anzuschauen, ohne laut zu rufen.
3|Animiere die Runde dazu, über Urlaub zu reden, obwohl es gerade um etwas anderes ging.
3|Bring die Runde dazu, über Dinosaurier zu reden, obwohl es gerade um etwas anderes ging.
3|Stifte die Runde dazu an, auf ein Tier deiner Wahl anzustoßen.
4|Sorge dafür, dass drei Personen „Pommes“ sagen. Du darfst das Wort selbst nicht benutzen.
4|Entlocke drei Personen das Wort „Urlaub“. Du darfst das Wort selbst nicht benutzen.
4|Bring drei Personen dazu, „Schokolade“ zu sagen. Du darfst das Wort selbst nicht benutzen.
4|Sorge dafür, dass drei Personen „Hund“ sagen. Du darfst das Wort selbst nicht benutzen.
4|Motiviere drei Personen dazu, dir je einen Witz zu erzählen.
4|Überrede drei Personen, dir ihren Lieblingsfilm zu nennen.
4|Animiere drei Personen dazu, dir ein High Five zu geben.
4|Bring drei Personen dazu, dir ein Kompliment zu machen.
4|Stifte drei Personen dazu an, ein Tiergeräusch zu machen.
4|Motiviere drei Personen dazu, dir ein Foto auf ihrem Handy zu zeigen.
4|Überrede drei Personen, gleichzeitig auf einem Bein zu stehen.
4|Bring drei Personen dazu, gleichzeitig an die Decke zu schauen.
4|Animiere drei Personen dazu, gleichzeitig von ihren Plätzen aufzustehen.
4|Bring drei Personen dazu, ihre Sitzplätze untereinander zu tauschen.
4|Stifte drei Personen dazu an, gleichzeitig zu klatschen.
4|Verlocke drei Personen dazu, gleichzeitig zu lachen.
4|Motiviere drei Personen dazu, gemeinsam eine Liedzeile zu singen.
4|Überrede drei Personen, auf einen Trinkspruch von dir anzustoßen.
4|Finde die Schuhgröße von drei Personen heraus und rechne die Summe aus.
4|Finde das Sternzeichen von drei Personen heraus.
4|Animiere drei Personen dazu, dir ein peinliches Lied zu verraten, das sie mögen.
4|Bring drei Personen dazu, dir von ihrem ersten Job zu erzählen.
4|Stifte drei Personen dazu an, denselben Zungenbrecher zu versuchen.
4|Motiviere drei Personen dazu, zu schätzen, wie alt ein Gegenstand im Raum ist.
4|Verleite drei Personen dazu, über die Frage „Socken im Bett: ja oder nein?“ abzustimmen.
4|Bring drei Personen dazu, über die Frage „Ist ein Hotdog ein Sandwich?“ abzustimmen.
4|Verlocke drei Personen dazu, über die Frage „Erst Milch oder erst Müsli?“ zu diskutieren.
4|Überrede drei Personen, sich der Größe nach nebeneinander aufzustellen.
4|Animiere drei Personen dazu, für ein gemeinsames Foto Grimassen zu schneiden.
4|Bring drei Personen dazu, dieselbe Handbewegung nachzumachen.
4|Lass dir von drei Personen je ein Wort geben und erzähle damit eine kurze Geschichte.
4|Stifte drei Personen dazu an, reihum eine Geschichte mit je einem Satz weiterzuerzählen.
4|Motiviere drei Personen dazu, dir je eine Zutat für die schlimmste Pizza der Welt zu nennen.
4|Verleite drei Personen dazu, reihum je ein Wort zu sagen, das sich auf „Haus“ reimt.
4|Überrede drei Personen, sich auf einen Namen für einen Gegenstand im Raum zu einigen.
4|Animiere drei Personen dazu, dir zum selben Problem einen Rat zu geben. Es darf erfunden sein.
4|Bring drei Personen dazu, mit dir gemeinsam nach etwas zu suchen.
4|Bring drei Personen dazu, dich innerhalb von zehn Minuten etwas zu fragen.
4|Bring drei Personen gleichzeitig in einen anderen Raum, ohne den wahren Grund zu verraten.
4|Stifte drei Personen dazu an, dir einen Vorsatz oder ein Ziel zu verraten.
4|Motiviere drei Personen dazu, dir von ihrem verrücktesten Geschenk zu erzählen.
4|Überrede drei Personen, dir zu sagen, welches Tier zu dir passt.
4|Verlocke drei Personen dazu, „Das stimmt nicht“ oder „Stimmt gar nicht“ zu dir zu sagen.
4|Animiere drei Personen dazu, etwas zu probieren, das du ihnen empfiehlst.
4|Bring drei Personen dazu, ihre Laune auf einer Skala von 1 bis 10 zu bewerten.
4|Stifte drei Personen dazu an, dir einen Satz im Dialekt nachzusprechen.
4|Motiviere drei Personen dazu, gleichzeitig auf denselben Gegenstand zu zeigen.
4|Überrede drei Personen, gleichzeitig die Augen zu schließen.
4|Animiere drei Personen dazu, dir zu verraten, was sie als Kind werden wollten.
4|Bring drei Personen dazu, eine Nachrichtensendung zu spielen: Sprecher, Reporter und Wetter.
4|Flüstere jemandem einen Satz zu. Er muss über zwei weitere Personen wieder bei dir ankommen.
4|Gib drei Personen nacheinander förmlich die Hand, ohne dass dich jemand nach dem Grund fragt.
4|Stoße einzeln mit drei Personen an und sage jedes Mal „Auf die Giraffen!“.
4|Erzähle drei Personen eine wahre und eine erfundene Geschichte über dich und lass sie raten.
4|Lass drei Personen ohne Uhr schätzen, wann eine Minute um ist. Verkünde den Sieger.
4|Lass drei Personen nacheinander versuchen, dich zum Lachen zu bringen. Bleib mindestens einmal ernst.
4|Versteigere einen albernen Gegenstand und bekomme von drei Personen ein Gebot.
4|Verleihe jemandem feierlich einen albernen Titel. Zwei andere sollen klatschen oder gratulieren.
4|Finde eine Sache, die du und drei andere Personen noch nie gemacht habt.
4|Finde einen Film oder ein Lied, das du und drei andere Personen mögen.
4|Beginne mit drei verschiedenen Personen ein Gespräch mit genau demselben ersten Satz.
Entlocke jemandem „Heimweh“. Für dich ist das Wort tabu.
Lenke ein Gespräch so, dass jemand „Notlüge“ sagt. Du selbst darfst das Wort nicht sagen.
Jemand soll „Langschläfer“ sagen, ohne dass du das Wort vorher benutzt.
Umschreibe so geschickt, dass jemand „Schnäppchen“ sagt. Das Wort selbst ist für dich verboten.
Bring jemanden dazu, „Gänsehaut“ zu sagen. Du darfst das Wort selbst nicht benutzen.
Entlocke jemandem „Sackgasse“. Für dich ist das Wort tabu.
Bring jemanden dazu, „Das habe ich doch gleich gesagt“ zu sagen.
Bring jemanden dazu, dir ein Sprichwort zu sagen. Du darfst nicht danach fragen.
Verlocke jemanden dazu, dir etwas zu buchstabieren. Du darfst nicht direkt darum bitten.
Verleite jemanden dazu, etwas für dich vom Boden aufzuheben. Du darfst nicht direkt darum bitten.
Bring jemanden dazu, dir eine Tür aufzuhalten. Du darfst nicht direkt darum bitten.
Verlocke jemanden dazu, sich auf den Boden zu setzen. Du darfst nicht direkt darum bitten.
Verleite jemanden dazu, dir von seinem ersten Konzert zu erzählen. Du darfst nicht direkt danach fragen.
3|Verleite zwei Personen dazu, gleichzeitig „Nein!“ zu dir zu sagen.
3|Stifte zwei Personen dazu an, dir gemeinsam ein Ständchen zu singen.
3|Motiviere zwei Personen dazu, sich gegenseitig mit den Namen berühmter Personen anzureden.
3|Überrede zwei Personen, ein Gespräch nur in Fragen zu führen. Vier Fragen reichen.
3|Animiere zwei Personen dazu, mindestens zwei Minuten lang über Gartenzwerge zu reden.
4|Entlocke drei Personen das Wort „Wetter“. Du darfst das Wort selbst nicht benutzen.
4|Bring drei Personen dazu, „Schule“ zu sagen. Du darfst das Wort selbst nicht benutzen.
4|Bring drei Personen dazu, dir ihr Lieblingsessen als Kind zu verraten.
4|Bring drei Personen dazu, mit dir „Ich packe meinen Koffer“ zu spielen.
4|Stifte drei Personen dazu an, dir je eine Frucht zu nennen. Keine darf doppelt vorkommen.
4|Motiviere drei Personen dazu, gleichzeitig einen Trommelwirbel zu machen.
4|Überrede drei Personen, sich auf das beste Lied aller Zeiten zu einigen.`,
`Bring jemanden dazu, in zwei getrennten Gesprächen „Butterbrot“ zu sagen. Dazwischen müssen zehn Minuten liegen.
Verlocke jemanden dazu, im Laufe des Abends „Stern“, „Koffer“ und „Schnee“ zu sagen. Du darfst keins davon benutzen.
Verleite jemanden dazu, im Laufe des Abends „Nase“, „Löffel“ und „Brücke“ zu sagen. Du darfst keins davon benutzen.
Bring jemanden dazu, im Laufe des Abends „Tiger“, „Keller“ und „Zitrone“ zu sagen. Du darfst keins davon benutzen.
Verlocke jemanden dazu, im Laufe des Abends „König“, „Seife“ und „Wald“ zu sagen. Du darfst keins davon benutzen.
Verleite jemanden dazu, im Laufe des Abends „Bagger“, „Honig“ und „Mond“ zu sagen. Du darfst keins davon benutzen.
Bring jemanden dazu, „Purzelbaum“ zu sagen. Du darfst das Wort nicht benutzen und nichts vormachen.
Entlocke jemandem „Wolkenkratzer“. Du darfst weder das Wort noch eine Stadt nennen.
Lenke ein Gespräch so, dass jemand „Schraubenzieher“ sagt. Du darfst weder das Wort noch „Werkzeug“ benutzen.
Bring jemanden dazu, „Adventskalender“ zu sagen. Du darfst weder Weihnachten noch Dezember erwähnen.
Entlocke jemandem „Nilpferd“. Du darfst weder Tiere noch Afrika noch Zoo erwähnen.
Lenke ein Gespräch so, dass jemand „Sonnencreme“ sagt. Du darfst weder Sonne noch Sommer noch Strand erwähnen.
Bring jemanden dazu, dir an einem Abend zwei Gefallen zu tun, ohne um einen davon direkt zu bitten.
Verlocke jemanden dazu, dir erst etwas zu trinken und später etwas zu essen zu bringen. Du darfst nicht danach fragen.
Verleite jemanden dazu, dir zweimal am Abend ein Kompliment zu machen. Du darfst nicht danach fragen.
Animiere jemanden dazu, dir einen Spitznamen zu geben und dich am Abend noch dreimal so zu nennen.
Benutze eine auffällige Redewendung so oft, bis jemand anderes sie zweimal selbst benutzt.
Erfinde ein Wort. Mindestens zehn Minuten später soll es jemand von sich aus benutzen.
Erfinde mit jemandem einen Geheimgruß. Mindestens 15 Minuten später soll er ihn von sich aus machen.
Entwickle mit jemandem einen Insiderwitz. Mindestens 15 Minuten später soll er ihn von sich aus erwähnen.
Bring jemanden dazu, dich zu einem Spiel aufzufordern und danach selbst eine zweite Runde vorzuschlagen.
Bring jemanden dazu, dir etwas Harmloses zu verraten, das sonst niemand im Raum weiß. Behalte es für dich.
Stifte jemanden dazu an, dir eine halbe Stunde lang etwas Persönliches anzuvertrauen, zum Beispiel einen Ring.
Motiviere jemanden dazu, eine halbe Stunde lang etwas von dir zu tragen, zum Beispiel Uhr, Mütze oder Schal.
Verlocke jemanden dazu, zehn Kniebeugen oder Hampelmänner zu machen. Du darfst nicht direkt darum bitten.
Überrede jemanden, ein ganzes Lied lang mit dir zu tanzen.
Animiere jemanden dazu, mit dir zusammen eine ganze Strophe eines Liedes zu singen.
Bring jemanden dazu, dich eine Minute lang wie ein Komiker auf der Bühne zu unterhalten.
Stifte jemanden dazu an, eine Minute lang eine Rede über ein Brötchen zu halten.
Motiviere jemanden dazu, sich von dir ein Herz oder einen Stern auf die Hand malen zu lassen.
Überrede jemanden, mit dir einen albernen Vertrag aufzuschreiben und zu unterschreiben.
Animiere jemanden dazu, dir ein Gedicht mit vier Zeilen zu widmen.
Bring jemanden dazu, dein Assistent zu sein und drei kleine Aufgaben für dich zu erledigen.
Stifte jemanden dazu an, fünf Minuten lang einen Kellner zu spielen und jemanden zu bedienen.
Motiviere jemanden dazu, eine ganze Minute lang so zu reden, als wäre er du.
Führe jemanden, der die Augen geschlossen hat, nur mit deiner Stimme zu einem Gegenstand im selben Raum.
Überrede jemanden, einen Gegenstand zu verstecken und dich danach suchen zu lassen. Finde ihn.
Verhalte dich so geheimnisvoll, dass dich jemand fragt, was du vorhast. Sage nur: „Abwarten!“
Lass jemanden einen Agentennamen für dich erfinden. Später muss er dich noch einmal so nennen.
Verleite jemanden dazu, innerhalb von fünf Minuten fünfmal „Nein“ zu sagen.
Bring jemanden dazu, innerhalb von fünf Minuten dreimal „Echt?“ oder „Wirklich?“ zu sagen.
Erzähle jemandem eine erfundene Geschichte über dich, bis er drei Fragen dazu gestellt hat. Löse sie später auf.
Wette mit jemandem um einen kleinen Gefallen, gewinne die Wette und löse den Gefallen sofort ein.
Kündige zweimal laut an, was jemand gleich tun oder sagen wird, und behalte beide Male recht.
Sage 20 Minuten lang weder „ja“ noch „nein“, obwohl du dich mit anderen unterhältst.
Sage 20 Minuten lang nicht das Wort „ich“, obwohl du dich mit anderen unterhältst.
Rede zehn Minuten lang nur in Sätzen mit höchstens fünf Wörtern, ohne dass dich jemand darauf anspricht.
Erwähne innerhalb von 20 Minuten zehn verschiedene Tiere, ohne dass dich jemand darauf anspricht.
Erwähne innerhalb von 20 Minuten zehn verschiedene Städte, ohne dass dich jemand darauf anspricht.
Baue „Leberwurst“, „Galaxie“, „Standesamt“, „Murmeltier“ und „Wasserwaage“ in ein einziges Gespräch ein.
Baue „Oper“, „Campingstuhl“, „Dachdecker“, „Koala“ und „Vanille“ in ein einziges Gespräch ein.
Erzähle eine spannende Geschichte und brich mittendrin ab. Später muss jemand nach dem Ende fragen.
Verstecke einen eigenen Gegenstand. Jemand muss ihn dir bringen, ohne dass du davon erzählt hast.
Gewinne gegen dieselbe Person in drei verschiedenen kleinen Spielen oder Wetten.
Animiere jemanden dazu, dir drei kleine Wünsche zu erfüllen, so wie ein Flaschengeist.
Verlocke jemanden dazu, dir drei Geschichten von früher zu erzählen. Du darfst nicht direkt danach fragen.
3|Bring jemanden dazu, einen erfundenen Fakt von dir weiterzuerzählen. Löse ihn danach auf.
3|Verleite jemanden dazu, dich vor anderen für etwas zu loben, das du dir nur ausgedacht hast.
3|Bring jemanden dazu, deinen Platz freizuhalten und ihn vor einer anderen Person zu verteidigen.
3|Tausche eine Kleinigkeit in drei Schritten bei mindestens zwei Personen ein. Gib am Ende alles zurück.
3|Animiere zwei Personen dazu, an einem Abend zweimal über dasselbe alberne Thema zu diskutieren.
3|Bring zwei Personen dazu, einen Tanz mit drei Schritten zu erfinden und vorzuführen.
3|Stifte zwei Personen dazu an, ein ganzes Lied lang miteinander zu tanzen.
3|Motiviere zwei Personen dazu, im Duett mindestens vier Zeilen eines Liedes zu singen.
3|Überrede zwei Personen, gemeinsam eine einminütige Szene vorzuspielen.
3|Animiere zwei Personen dazu, ein Duell in drei Runden auszutragen. Du bist Schiedsrichter und kürst den Sieger.
3|Bring zwei Personen dazu, zehn Minuten lang ihre Namen zu tauschen und darauf zu hören.
3|Verlocke zwei Personen dazu, dich mit demselben neuen Spitznamen anzusprechen. Du darfst nicht darum bitten.
3|Lege heimlich ein Wort fest und bring zwei Personen einzeln dazu, es zu sagen. Benutze es selbst nicht.
3|Stifte zwei Personen dazu an, sich gegenseitig zu erklären, wer von ihnen der bessere Geheimagent wäre.
3|Stifte jemanden dazu an, eine andere Person zu etwas zu überreden, das eigentlich du willst.
3|Schließe mit zwei Personen einzeln denselben Geheimpakt. Löse es am Ende vor beiden auf.
3|Erzähle jemandem etwas Erfundenes über dich. Eine andere Person muss dich später darauf ansprechen.
3|Erfinde ein Wort und benutze es nebenbei, bis zwei Personen es benutzen. Erkläre es nicht.
3|Gib zwei Personen je die Hälfte eines Rätsels. Sie sollen sich absprechen und es gemeinsam lösen.
3|Motiviere zwei Personen dazu, dir je drei Gründe zu nennen, warum gerade sie der beste Gast ist.
3|Überrede alle anderen, gleichzeitig zu tanzen.
3|Animiere alle anderen dazu, gemeinsam mindestens zwei Zeilen eines Liedes zu singen.
3|Verleite alle anderen dazu, zehn Sekunden lang völlig still zu sein. Du darfst nicht direkt darum bitten.
3|Bring alle anderen dazu, gleichzeitig auf einem Bein zu stehen.
3|Stifte alle anderen dazu an, gleichzeitig beide Arme hochzuheben.
3|Bring alle anderen dazu, gleichzeitig unter den Tisch zu schauen.
3|Verlocke alle anderen dazu, gleichzeitig aus dem Fenster zu schauen. Du darfst nicht direkt darum bitten.
3|Verleite alle anderen dazu, dir zu applaudieren. Du darfst nicht direkt darum bitten.
3|Motiviere alle anderen dazu, denselben Satz im Chor zu sagen.
3|Überrede alle anderen, für ein Gruppenfoto dieselbe alberne Pose zu machen.
3|Animiere alle anderen dazu, die Sitzplätze zu wechseln. Niemand darf auf seinem alten Platz bleiben.
3|Sorge dafür, dass du zehn Sekunden allein im Partyraum bist, weil alle anderen ihn verlassen haben.
3|Lass alle anderen ihre Schuhe oder Socken vergleichen und das schönste Paar wählen.
3|Bring alle anderen dazu, ihre Handys fünf Minuten lang auf einen Stapel zu legen.
3|Bring alle anderen dazu, dir eine Minute lang zuzuhören, ohne dass dich jemand unterbricht.
3|Stifte alle anderen dazu an, eine La-Ola-Welle zu machen, die zweimal durchläuft.
3|Motiviere alle anderen dazu, reihum ihren schlechtesten Witz zu erzählen, und küre den Sieger.
3|Überrede alle anderen, reihum ein Tiergeräusch zu machen. Kein Tier darf doppelt vorkommen.
3|Animiere alle anderen dazu, der Person neben sich ein Kompliment zu machen.
3|Bring alle anderen dazu, zu erzählen, was heute ihr schönster Moment war.
3|Stifte alle anderen dazu an, dir je eine Sache zu sagen, die sie an dir mögen.
3|Stelle allen anderen einzeln dieselbe Frage und verkünde das Ergebnis als Umfrage.
3|Motiviere die Runde dazu, eine alberne Hausregel zu beschließen und zehn Minuten lang einzuhalten.
3|Überrede die Runde, ein Wort zu verbieten. Mindestens eine Person muss dabei erwischt werden.
3|Verlocke die Runde dazu, einem Gegenstand einen Namen zu geben. Später soll ihn jemand von sich aus so nennen.
3|Verleite die Runde dazu, ein Gruppenfoto zu machen. Der Vorschlag darf nicht von dir kommen.
3|Bring die Runde dazu, ein Spiel zu starten. Der Vorschlag darf nicht von dir kommen.
3|Verlocke die Runde dazu, gemeinsam anzustoßen. Der Vorschlag darf nicht von dir kommen.
3|Lege heimlich ein Thema fest und bring die Runde dazu, zehn Minuten darüber zu reden.
3|Erfinde einen Trinkspruch für die Runde. Später soll ihn jemand anderes von sich aus wiederholen.
4|Animiere drei Personen dazu, dich mit demselben neuen Spitznamen anzusprechen.
4|Verleite drei Personen dazu, dir etwas zu bringen. Du darfst nicht direkt darum bitten.
4|Erfinde ein Wort und bring drei Personen dazu, es zu benutzen.
4|Bring drei Personen dazu, eine Polonaise durch die Wohnung zu machen.
4|Stifte drei Personen dazu an, zusammen eine Statue darzustellen und zehn Sekunden stillzuhalten.
4|Motiviere drei Personen dazu, eine Band mit Namen zu gründen und auf Alltagsgegenständen aufzutreten.
4|Überrede drei Personen, einen Werbespot mit verteilten Rollen aufzuführen.
4|Animiere drei Personen dazu, eine Märchenszene mit verteilten Rollen vorzuspielen.
4|Bring drei Personen dazu, einen Wettkampf in drei kleinen Disziplinen auszutragen. Kür den Sieger.
4|Stifte drei Personen dazu an, eine Modenschau zu machen. Jede läuft einmal über den Laufsteg.
4|Bring drei Personen dazu, dich einzeln zu fragen, ob alles in Ordnung ist.
4|Verlocke drei Personen dazu, einzeln „Das glaube ich dir nicht“ zu dir zu sagen.
4|Sorge dafür, dass drei Personen „Elefant“ sagen. Du darfst das Wort nicht benutzen und nicht nach Tieren fragen.
4|Entlocke drei Personen das Wort „Montag“. Du darfst selbst keinen Wochentag nennen.
4|Motiviere drei Personen dazu, dir einzeln ihren besten Trick gegen Langeweile zu verraten.
4|Verleite drei Personen dazu, sich zu dritt zu umarmen. Du darfst nicht direkt darum bitten.
4|Überrede drei Personen, fünf Minuten lang im selben Dialekt zu reden.
4|Bring drei Personen dazu, zu flüstern. Du darfst nicht direkt darum bitten.
4|Vertritt eine absurde Meinung, bis dir drei Personen recht geben.
4|Animiere drei Personen dazu, nacheinander denselben Hut zu tragen. Ein Tuch oder Topf zählt auch.
4|Bring drei Personen dazu, sich selbst zu zeichnen, und lass jemanden raten, wer wer ist.
4|Stifte drei Personen dazu an, einen Turm aus zehn Gegenständen zu bauen. Er muss zehn Sekunden stehen.
4|Schicke einen eigenen Gegenstand auf Reisen: Drei Personen müssen ihn weitergeben, bis er wieder bei dir ist.
4|Sammle von drei Personen je ein Wort. Eine davon soll später alle drei in einem Satz benutzen.
4|Erzähle drei Personen einzeln je ein anderes Ende derselben Geschichte, bis sie darüber diskutieren.
4|Gib drei Personen einzeln je einen Hinweis auf dasselbe Tier. Sie sollen es gemeinsam herausfinden.
4|Frage drei Personen einzeln, welchen Beruf du als Kind wolltest. Eine muss richtig liegen. Tipps sind erlaubt.
4|Veranstalte eine Preisverleihung mit drei erfundenen Preisen. Ein Gewinner muss eine Dankesrede halten.
4|Veranstalte ein Quiz mit drei Fragen über dich. Mindestens drei Personen müssen mitraten.
4|Lass drei Personen mit geschlossenen Augen denselben bekannten Snack probieren und erraten.
4|Veranstalte eine Gerichtsverhandlung über eine Kleinigkeit, mit Ankläger, Verteidiger und Richter.
4|Lass die Runde aus zwei Kandidaten den „Bürgermeister des Abends“ wählen.
4|Versteigere einen albernen Gegenstand. Er muss mindestens fünf Gebote bekommen.
4|Gründe einen Geheimbund mit drei Mitgliedern. Er braucht einen Namen, ein Zeichen und eine Regel.
4|Mache beim Reden ständig dieselbe auffällige Geste, bis drei Personen sie nachgemacht haben.
4|Motiviere jemanden dazu, ein Lied anzustimmen, und zwei andere, mitzusingen. Du singst nicht mit.
4|Trage etwas Ungewöhnliches, zum Beispiel eine Serviette als Krawatte, bis zwei Personen es nachmachen.
4|Erzähle etwas Geheimnisvolles über einen Gegenstand, bis drei Personen ihn genauer angeschaut haben.
4|Mache mit drei Personen einzeln ein Selfie. Auf allen dreien müsst ihr dieselbe Pose machen.
4|Mache von drei Personen einzeln ein Foto, auf dem sie gerade lachen.
4|Finde über drei Personen je etwas Neues heraus und lass die Runde raten, was zu wem gehört.
4|Rede mit drei Personen je zwei Minuten unter vier Augen, ohne dass dich jemand nach dem Grund fragt.
4|Spiele gegen drei Personen Schere, Stein, Papier, bis du jede von ihnen einmal besiegt hast.
5|Verlocke vier Personen dazu, gleichzeitig zu tanzen. Du darfst sie nicht direkt auffordern.
5|Bring vier Personen mit einer Geschichte oder einem Witz gleichzeitig zum Lachen.
5|Stimme ein Lied an und bring vier Personen dazu, mindestens zwei Zeilen mitzusingen.
5|Hol dir innerhalb von fünf Minuten von vier Personen ein High Five.
5|Motiviere vier Personen dazu, dir im Laufe des Abends je einen Witz zu erzählen.
5|Verleite vier Personen dazu, dir ein Kompliment zu machen. Du darfst nicht direkt darum bitten.
5|Bring vier Personen dazu, „Käse“ zu sagen. Du darfst das Wort selbst nicht benutzen.
5|Sorge dafür, dass vier Personen „Bahnhof“ sagen. Du darfst das Wort selbst nicht benutzen.
5|Bring vier Personen dazu, sich ohne zu reden nach Geburtstagen in eine Reihe zu stellen.
5|Verlocke vier Personen dazu, sich ohne zu reden nach Schuhgröße in eine Reihe zu stellen.
5|Überrede vier Personen, mit ihren Körpern ein kurzes Wort oder eine Zahl darzustellen.
5|Animiere vier Personen dazu, in zwei Teams gegeneinander zu spielen. Du bist Schiedsrichter.
5|Bring vier Personen dazu, reihum eine Geschichte zu erzählen. Zwei Runden lang, mit einem echten Ende.
5|Vier Personen sollen abwechselnd ohne Absprache bis zehn zählen. Reden zwei gleichzeitig, geht es von vorn los.
5|Stifte vier Personen dazu an, gemeinsam eine Maschine zu spielen. Jede macht eine Bewegung und ein Geräusch.
5|Verleite vier Personen dazu, den „Star des Abends“ zu wählen. Der Gewinner bekommt Applaus.
5|Frage vier Personen einzeln, wen sie für den besten Geheimagenten halten, und verkünde das Ergebnis.
5|Motiviere vier Personen dazu, mit dir auf den Kühlschrank anzustoßen.
5|Überrede vier Personen, eine Minute lang gemeinsam im Takt zu klatschen oder zu klopfen.
5|Animiere vier Personen dazu, Stille Post zu spielen. Am Ende muss ein anderer Satz herauskommen.
5|Bring vier Personen dazu, nach etwas zu suchen, das du die ganze Zeit in der Tasche hast. Löse es auf.
5|Stifte vier Personen dazu an, gleichzeitig eine Grimasse zu schneiden, und halte es auf einem Foto fest.
5|Motiviere vier Personen dazu, sich in einem Kreis die Hände zu geben.
5|Überrede vier Personen, dir ihre Lieblingsspeise zu verraten, und stelle daraus laut ein Menü zusammen.
5|Lerne von vier Personen je einen Fakt über sie und sage alle vier später auswendig auf.
5|Animiere vier Personen dazu, je einen Satz als Nachrichtensprecher über diesen Abend zu sagen.
5|Bring vier Personen dazu, je einen Filmtitel für diesen Abend vorzuschlagen und den besten zu wählen.
5|Bring vier Personen dazu, eine Minute lang nur in Reimen zu reden oder es ernsthaft zu versuchen.
5|Stifte vier Personen dazu an, reihum eine lustige Panne aus ihrem Leben zu erzählen.
5|Motiviere vier Personen dazu, gleichzeitig deinen Namen zu rufen.
Bring jemanden dazu, „Regenbogen“ zu sagen. Du darfst weder Wetter noch Farben erwähnen.
Entlocke jemandem „Geburtstagskuchen“. Du darfst weder Geburtstag noch Kuchen erwähnen.
Lenke ein Gespräch so, dass jemand „Elfmeter“ sagt. Du darfst weder Sport noch Fußball erwähnen.
Baue „Kaktusfeige“, „Rolltreppe“, „Häuptling“, „Quark“ und „Eiszapfen“ in ein einziges Gespräch ein.
Bring jemandem einen Vierzeiler bei. Eine halbe Stunde später soll er ihn noch auswendig können.
Schreibe heimlich eine Frage auf. Bring jemanden dazu, dir genau diese Frage zu stellen.
Überrede jemanden, dir eine Minute lang jede Bewegung wie ein Spiegel nachzumachen.
3|Überrede zwei Personen, sich gegenseitig zu interviewen und danach der Runde vorzustellen.
3|Verlocke zwei Personen dazu, sich gleichzeitig vor dir zu verbeugen. Du darfst nicht direkt darum bitten.
3|Animiere zwei Personen dazu, ein kurzes Lied oder Gedicht über dich zu erfinden und vorzutragen.
3|Verleite alle anderen dazu, gleichzeitig „Kartoffelsalat“ zu rufen.
3|Bring alle anderen dazu, je eine Zeile zu einem gemeinsamen Gedicht beizusteuern.
4|Stifte drei Personen dazu an, ein kurzes Theaterstück über eine verlorene Socke aufzuführen.
4|Motiviere drei Personen dazu, eine Talkshow zu spielen: ein Moderator und zwei berühmte Gäste.
4|Lege heimlich eine Frage fest und bring drei Personen einzeln dazu, sie dir zu stellen.
4|Bring drei Personen einen Tanz bei und führt ihn zusammen eine Minute lang auf.
4|Überrede drei Personen, ein bekanntes Lied nur mit Tiergeräuschen zu singen.
4|Erzähle drei Personen einzeln dasselbe erfundene Geheimnis. Löse es am Ende vor allen dreien auf.
5|Animiere vier Personen dazu, gleichzeitig wie Pinguine durch den Raum zu laufen.
5|Bring vier Personen dazu, ein Lied im Kanon zu singen, zum Beispiel „Bruder Jakob“.
5|Bring vier Personen dazu, ein Orchester aus Alltagsgegenständen zu bilden. Du dirigierst.`,
`Beende eine Stunde lang jedes Gespräch mit demselben Satz. Spricht dich jemand darauf an, ist die Mission verloren.
Sage eine ganze Stunde lang weder „ja“ noch „nein“. Einmal verplappert, und die Mission ist verloren.
Sage eine ganze Stunde lang nicht das Wort „ich“. Einmal verplappert, und die Mission ist verloren.
Sage eine Stunde lang nicht „und“, obwohl du ständig mitredest. Beim dritten Ausrutscher ist die Mission verloren.
Stelle eine halbe Stunde lang nur Fragen. Antworte auf alles mit einer Gegenfrage, ohne dass es jemand anspricht.
Rede 20 Minuten lang nur in der dritten Person über dich. Fragt jemand, sag: „Er weiß es nicht.“
Sprich eine halbe Stunde lang so vornehm wie ein Graf. Behaupte bei jeder Nachfrage, du redest wie immer.
Rede 15 Minuten lang kein Wort und nimm trotzdem an Gesprächen teil. Niemand darf den Grund erfahren.
Baue in jeden Satz ein Tier ein, zehn Minuten lang. Spricht dich jemand darauf an, fängst du von vorn an.
Beginne 15 Minuten lang jeden Satz mit „Ehrlich gesagt“. Spricht dich jemand darauf an, fängst du von vorn an.
Baue „Nasenbär“, „Steuererklärung“, „Trompete“, „Vulkan“, „Bademantel“, „Gurke“ und „Papst“ in ein Gespräch ein.
Baue „Blutdruck“, „Einhorn“, „Baumarkt“, „Walzer“, „Kaugummi“, „Saturn“ und „Frikadelle“ in ein Gespräch ein.
Erzähle eine Geschichte über dich, in der zehn verschiedene Filmtitel vorkommen. Niemand darf es merken.
Erwähne in einem einzigen Gespräch fünf Songtitel als normale Satzteile. Niemand darf es merken.
Halte eine zweiminütige Rede über einen Teelöffel, so ernst, dass dich niemand unterbricht.
Erzähle zwei Minuten lang eine Geschichte ganz ohne das Wort „dann“. Ein Versprecher, und du brauchst eine neue.
Bring jemanden dazu, „Schnürsenkel“ zu sagen. Du darfst nicht auf Schuhe zeigen und kein Wort für Kleidung benutzen.
Entlocke jemandem „Blitzableiter“. Du darfst weder Wetter noch Haus noch Strom erwähnen.
Lenke ein Gespräch so, dass jemand „Zahnbürste“ sagt. Du darfst weder Mund noch Bad noch Putzen erwähnen.
Bring jemanden dazu, „Taschenlampe“ zu sagen. Du darfst weder Licht noch Dunkelheit erwähnen und nichts zeigen.
Entlocke jemandem „Schatzkarte“. Du darfst weder Piraten noch Schätze noch Karten erwähnen.
Lenke ein Gespräch so, dass jemand „Känguru“ sagt. Du darfst weder Tiere noch Australien noch Springen erwähnen.
Bring jemanden dazu, „Fernbedienung“ zu sagen. Du darfst weder Fernseher noch Knöpfe erwähnen und nichts zeigen.
Entlocke jemandem „Quietscheente“. Du darfst weder Tiere noch Baden noch Spielzeug erwähnen.
Lenke ein Gespräch so, dass jemand „Glühbirne“ sagt. Du darfst weder Licht noch Obst noch Strom erwähnen.
Bring jemanden dazu, „Vogelscheuche“ zu sagen. Du darfst weder Tiere noch Felder noch Bauern erwähnen.
Schreibe einen Satz mit fünf Wörtern auf. Bring jemanden dazu, genau diesen Satz zu sagen, ohne ihn zu verraten.
Schreibe drei Wörter auf. Dieselbe Person muss sie in genau dieser Reihenfolge sagen. Du benutzt keins davon.
Schreibe auf, was jemand in der nächsten Stunde dreimal tun wird. Sorge dafür und zeige dann den Zettel.
Schreibe heimlich eine Zahl von 1 bis 100 auf. Bring jemanden dazu, sie zu nennen, ohne nach einer Zahl zu fragen.
Schreibe ein Lied auf. Bring jemanden dazu, es zu singen oder zu summen, ohne es zu nennen oder anzustimmen.
Schreibe einen Ort in der Wohnung auf. Bring jemanden dazu, sich dort auf den Boden zu setzen. Fragen ist verboten.
Animiere jemanden dazu, eine halbe Stunde lang jedes Mal zu klatschen, wenn du ein bestimmtes Wort sagst.
Vereinbare mit jemandem ein Geheimzeichen, bei dem er laut lacht. Dreimal muss es klappen, ohne dass es auffällt.
Spiele mit jemandem eine halbe Stunde lang Königshof. Ihr redet euch nur mit erfundenen Adelstiteln an.
Bring jemanden dazu, sich eine Stunde lang mit einem erfundenen Adelstitel anreden zu lassen und darauf zu hören.
Verlocke jemanden dazu, aus freien Stücken eine Wette anzubieten. Gewinne sie und erlasse ihm den Einsatz.
Verleite jemanden dazu, dir innerhalb einer Stunde fünf kleine Gefallen zu tun, ohne einmal direkt zu bitten.
Bring jemanden dazu, dir drei verschiedene Dinge zu leihen, ohne nach einem davon zu fragen. Gib alles zurück.
Stifte jemanden dazu an, dir ein Lied mit eigenem Text über dich vorzusingen. Mindestens vier Zeilen.
Verlocke jemanden dazu, mit dir eine Szene aus „Titanic“ nachzuspielen, mit Text und ausgebreiteten Armen.
Motiviere jemanden dazu, einer Zimmerpflanze oder einem Möbelstück eine Minute lang von seinem Tag zu erzählen.
Überrede jemanden, eine Liebeserklärung an ein Lebensmittel zu halten. Mindestens eine Minute, mit Kniefall.
Animiere jemanden dazu, eine Nachricht an sich selbst in einem Jahr zu schreiben und sie dir vorzulesen.
Bring jemanden dazu, dich eine halbe Stunde lang zu siezen, obwohl ihr euch längst duzt.
Stifte jemanden dazu an, mit dir einen Handschlag aus acht Teilen zu lernen. Eine Stunde später klappt er fehlerfrei.
Bring jemandem einen Zungenbrecher bei, bis er ihn dreimal schnell und ohne Fehler schafft.
Bring jemandem zehn erfundene Vokabeln bei. Eine halbe Stunde später muss er noch acht davon können.
Überzeuge jemanden, dass du Gedanken lesen kannst: Errate drei Antworten hintereinander. Tricks sind erlaubt.
Führe einen Zaubertrick so gut vor, dass jemand sagt: „Wie hast du das gemacht?“ Verrate es ihm nicht.
Verleite jemanden dazu, eine Meinung zu verteidigen, der er vor einer Stunde noch widersprochen hat.
Überzeuge jemanden von einem erfundenen Wort, bis er es selbst benutzt oder erklärt. Löse es danach auf.
Verliere absichtlich drei Spiele gegen dieselbe Person, ohne dass sie Verdacht schöpft. Löse es danach auf.
Bring jemanden dazu, dich zu fragen, ob es dir gut geht, dann, ob du lügst, und zuletzt, was das alles soll.
Lass dir von jemandem eine Geschichte erzählen, die hier noch niemand kennt. Du darfst nicht direkt danach fragen.
Trage eine Stunde lang ein Kleidungsstück falsch herum. Wer dich anspricht, muss dir am Ende recht geben.
Mache eine Stunde lang nach jedem Schluck dieselbe Geste, bis sie jemand von sich aus mitmacht.
Verlocke jemanden dazu, dich bei einem falschen Namen zu nennen und es selbst nicht zu bemerken.
Verleite jemanden dazu, dir zehn Fragen hintereinander mit „Ja“ zu beantworten. Die letzte muss völlig absurd sein.
Baue aus Dingen im Raum ein Kunstwerk und bring jemanden dazu, es zwei Minuten lang ernsthaft zu deuten.
Bring jemanden dazu, mit dir eine Minute lang Walzer zu tanzen, ganz ohne Musik.
Motiviere jemanden dazu, mit geschlossenen Augen nur nach deinen Worten einen Turm aus sechs Teilen zu bauen.
3|Finde heraus, welche Mission ein anderer Agent hat, und hilf ihm heimlich, sie zu erfüllen. Verrate es erst danach.
3|Bring einen anderen Agenten dazu, dir freiwillig eine seiner offenen Missionskarten zu zeigen.
4|Bring zwei Personen unabhängig voneinander dazu, dieselbe dritte Person zum besten Schauspieler zu erklären.
3|Verlocke zwei Personen dazu, dich einzeln zu fragen, warum du heute so geheimnisvoll bist.
3|Erfinde für alle anderen einen Agentennamen. Jeder muss seinen im Laufe des Abends einmal selbst benutzen.
3|Überrede jemanden, einen anderen Agenten für dich auszuspionieren und dir Bericht zu erstatten.
3|Rekrutiere jemanden als Doppelagenten. Er muss dir zwei echte Hinweise über einen anderen Agenten liefern.
3|Bring zwei Agenten dazu, sich gegen dich zu verbünden. Sie müssen es dir am Ende selbst sagen.
3|Lass zwei Personen glauben, sie hätten heute dieselbe Mission. Löse es auf, wenn sie darüber geredet haben.
3|Schicke über eine Person eine Geheimbotschaft an eine andere. Du erfährst erst von ihr, ob sie ankam.
3|Lass fünf eigene oder harmlose Gegenstände im Raum umziehen, bis jemand laut fragt, was hier los ist.
3|Drehe heimlich zehn unzerbrechliche Gegenstände um. Du gewinnst erst, wenn zwei Personen darüber reden.
3|Verstecke fünf Zettel mit derselben geheimnisvollen Botschaft. Alle anderen müssen mindestens einen finden.
3|Lege eine Schnitzeljagd mit vier Stationen an. Jemand muss sie bis zum Ende schaffen, ohne dass du hilfst.
3|Lass eine Socke, Nuss oder Serviette den Abend über reisen. Alle anderen müssen sie einmal gehalten haben.
3|Erfinde einen Gruß und benutze ihn den ganzen Abend. Alle anderen müssen ihn übernehmen, ohne dass du ihn erklärst.
3|Erfinde einen Silvesterbrauch und lass ihn alle anderen mitmachen. Löse erst danach auf, dass er erfunden ist.
3|Erfinde eine Tradition aus deiner Familie. Alle anderen müssen sie feierlich mit dir begehen. Löse es dann auf.
3|Erfinde ein Spiel mit drei Regeln. Alle anderen müssen es spielen und danach eine zweite Runde wollen.
3|Erfinde eine Sportart. Alle anderen müssen antreten, und am Ende gibt es eine Siegerehrung mit Hymne.
3|Erfinde eine Nationalhymne für diese Wohnung. Alle anderen müssen sie stehend mitsingen.
3|Gründe den Staat dieser Wohnung. Alle anderen müssen einen Eid schwören und ein Amt übernehmen.
3|Lass dich von allen anderen zum König oder zur Königin krönen, mit Krone, Rede und Verbeugung.
3|Stifte alle anderen dazu an, dich dreimal am Abend mit einer kurzen Hymne zu begrüßen, wenn du den Raum betrittst.
3|Verleite alle anderen dazu, aufzustehen, wenn du den Raum betrittst. Du darfst nicht direkt darum bitten.
3|Motiviere alle anderen dazu, dir Geburtstagsglückwünsche zu singen, obwohl du heute nicht Geburtstag hast.
3|Überrede alle anderen, einem Möbelstück ein Ständchen zu singen, mit echter Widmung.
3|Bring alle anderen dazu, eine Schweigeminute für ein aufgegessenes Lebensmittel einzulegen. Keiner darf lachen.
3|Veranstalte eine feierliche Beerdigung für einen Chip oder Keks, mit Rede, Trauergästen und Schweigeminute.
3|Veranstalte eine Hochzeit zwischen zwei Gegenständen, mit Trauzeugen, Gelübde und Jubel.
3|Animiere alle anderen dazu, fünf Minuten lang nur zu singen statt zu sprechen.
3|Bring alle anderen dazu, zehn Minuten lang den rechten Arm nicht zu benutzen. Verstöße kosten ein Kompliment.
3|Stifte alle anderen dazu an, zwei Minuten lang in Zeitlupe weiterzufeiern.
3|Motiviere alle anderen dazu, auf ein geheimes Stichwort sofort einzufrieren. Es muss dreimal am Abend klappen.
3|Verlocke alle anderen dazu, gleichzeitig „Wir sind nicht verdächtig“ zu sagen, ohne dass du mitsprichst.
3|Verleite alle anderen dazu, denselben Satz zu sagen, jeder für sich und ohne voneinander zu wissen.
3|Lege heimlich ein Wort fest und bring alle anderen einzeln dazu, es zu sagen. Du benutzt es nie.
3|Bring alle anderen einzeln dazu, „Das ist doch Wahnsinn“ zu sagen. Du darfst den Satz nie sagen.
3|Bring alle anderen einzeln dazu, dich zu fragen, wie spät es ist. Du darfst dich dazu nicht äußern.
3|Bring alle anderen dazu, dir im Laufe des Abends einzeln etwas zu essen anzubieten. Du darfst nicht danach fragen.
3|Verlocke alle anderen dazu, dir im Laufe des Abends einzeln die Hand zu schütteln, ohne deine zuerst auszustrecken.
3|Verleite alle anderen dazu, gleichzeitig zu lachen, ohne dass du ein einziges Wort sagst.
3|Bring alle anderen dazu, sich hinter dir in eine Schlange zu stellen. Du darfst keinen Grund nennen.
3|Verlocke alle anderen dazu, sich auf den Boden zu setzen. Du darfst nicht direkt darum bitten.
3|Verleite alle anderen dazu, dir in ein anderes Zimmer zu folgen, ohne ein Wort zu sagen.
3|Räume den Partyraum ohne ein Wort: Alle anderen müssen ihn verlassen, und du bist eine Minute allein dort.
3|Überrede alle anderen, für eine Minute das Licht auszumachen und gemeinsam zu flüstern.
3|Animiere alle anderen dazu, eine Pyramide aus Bechern zu bauen, höher als eine Wasserflasche, und ihr zu applaudieren.
3|Bring alle anderen dazu, zusammen einen einminütigen Film zu drehen, mit Titel, Handlung und Abspann.
3|Stifte alle anderen dazu an, eine Nachrichtensendung über diesen Abend zu spielen, mit Wetterbericht und Werbung.
3|Motiviere alle anderen dazu, eine Szene aus eurem letzten Gespräch als Oper nachzuspielen.
3|Überrede alle anderen, einen Tanz mit fünf Schritten zu lernen und ihn zu einem ganzen Refrain zu tanzen.
3|Animiere alle anderen dazu, ein Musikvideo nachzustellen, mindestens einen ganzen Refrain lang und mit Kamera.
3|Bring alle anderen dazu, ein berühmtes Gemälde nachzustellen und dafür 20 Sekunden stillzuhalten.
3|Stifte alle anderen dazu an, sich fünf Minuten lang wie Figuren aus einem alten Western zu benehmen.
3|Lass alle anderen fünf Minuten lang eine berühmte Figur spielen. Keiner darf aus der Rolle fallen.
3|Motiviere zwei Personen dazu, eine Stunde lang so zu tun, als wären sie Geschwister.
3|Bring zwei Personen dazu, sich gegenseitig eine Minute lang nur Komplimente zu machen. Du darfst nicht darum bitten.
4|Überrede zwei Personen, einen erfundenen Streit zu spielen, bis eine dritte Person schlichten will.
3|Verlocke zwei Personen dazu, ein Tauschgeschäft abzuschließen, das du heimlich bei beiden eingefädelt hast.
3|Verleite zwei Personen dazu, gleichzeitig denselben Satz zu dir zu sagen, ohne dass sie sich absprechen.
3|Animiere zwei Personen dazu, ihre Jacken, Mützen oder Schals für eine halbe Stunde zu tauschen.
3|Bring zwei Personen dazu, ein Duell im Schweigen auszutragen. Es muss mindestens fünf Minuten dauern.
3|Bring zwei Personen dazu, sich ohne Worte auf einen Filmtitel zu einigen. Beide schreiben denselben auf.
3|Überzeuge zwei Personen einzeln vom genauen Gegenteil, bis sie miteinander diskutieren. Löse es dann auf.
3|Erzähle eine Geschichte mit einem offensichtlichen Fehler, bis zwei Personen dich gleichzeitig verbessern.
3|Erzähle allen anderen einzeln eine Geschichte, jedes Mal mit einem anderen Ort. Einer muss den Schwindel aufdecken.
3|Setze ein harmloses, erfundenes Gerücht über dich in die Welt. Es muss über eine dritte Person zu dir zurückkommen.
3|Lass zwei Personen unabhängig voneinander dasselbe Rätsel lösen und mache daraus ein Wettrennen.
3|Stifte die Runde dazu an, über eine völlig unwichtige Frage geheim abzustimmen. Mit Zetteln und Auszählung.
3|Motiviere die Runde dazu, einen Vertrag mit drei albernen Paragrafen zu unterschreiben. Alle müssen unterschreiben.
3|Überrede die Runde, eine Zeitkapsel mit je einem Zettel von allen zu füllen und feierlich zu verschließen.
3|Verlocke die Runde dazu, drei Hausregeln zu beschließen, die alle nicht von dir vorgeschlagen wurden.
3|Animiere die Runde dazu, eine Stunde lang ein Tabuwort zu vermeiden. Mindestens drei Verstöße müssen auffliegen.
3|Bring die Runde dazu, einen Countdown für etwas völlig Unwichtiges herunterzuzählen und danach zu jubeln.
3|Stifte die Runde dazu an, schon vor Mitternacht Silvester zu proben, mit Countdown, Jubel und Neujahrsgrüßen.
3|Motiviere die Runde dazu, einen Gegenstand eine Stunde lang wie eine echte Person zu behandeln, mit Namen und Platz.
3|Lass einen unsichtbaren Gast am Tisch sitzen. Alle anderen müssen ihn mindestens einmal ansprechen.
3|Sammle von allen anderen Autogramme, ohne den Grund zu verraten, und veranstalte damit eine Verlosung.
3|Halte eine feierliche Neujahrsansprache von zwei Minuten. Alle anderen müssen stehen und am Ende klatschen.
3|Halte ein zweiminütiges Seminar mit dem Titel „Richtig sitzen“. Alle anderen müssen eine Übung mitmachen.
3|Leite eine Fantasiereise von zwei Minuten an. Alle anderen müssen bis zum Schluss die Augen geschlossen halten.
3|Leite eine Yogastunde mit drei erfundenen Übungen. Alle anderen müssen alle drei mitmachen.
3|Führe alle anderen durch die Wohnung wie durch ein Museum. Erkläre fünf Gegenstände als Kunstwerke.
3|Verkaufe ein Glas Leitungswasser als Luxusprodukt. Alle anderen müssen probieren und es bewerten.
4|Entlocke drei Personen das Wort „Regenschirm“. Du darfst weder das Wort noch das Wetter erwähnen.
4|Bring drei Personen dazu, „Dinosaurier“ zu sagen. Du darfst weder Tiere noch Filme noch früher erwähnen.
4|Verleite drei Personen dazu, dich einzeln „Chef“ zu nennen. Du darfst das Wort nie benutzen.
4|Bring drei Personen dazu, dir einzeln einen Rat zu geben. Befolge alle drei, ohne es zu erwähnen.
4|Verlocke drei Personen dazu, dir einzeln dieselbe Frage zu stellen. Schreibe sie vorher heimlich auf.
4|Verleite drei Personen dazu, eine halbe Stunde lang dasselbe Erkennungszeichen zu tragen, ohne den Grund zu kennen.
4|Bring drei Personen dazu, sich ohne Absprache nebeneinander auf drei von dir geplante Plätze zu setzen.
4|Verlocke drei Personen dazu, nacheinander deine Geschichte weiterzuerzählen, ohne dass du sie darum bittest.
4|Verleite drei Personen dazu, dir zu glauben, dass du etwas Ungewöhnliches kannst. Beweise es dann wirklich.
4|Überrede drei Personen, bei einer Kleinigkeit für dich zu flunkern. Löse es danach auf.
4|Bring drei Personen dazu, dich vor einer erfundenen Anschuldigung zu verteidigen.
4|Animiere drei Personen dazu, als strenge Jury einen Auftritt von dir mit Punkten und Begründung zu bewerten.
4|Bring drei Personen dazu, ein Hörspiel mit Geräuschen aufzunehmen. Mindestens eine Minute, mit Titel.
4|Stifte drei Personen dazu an, einen Werbesong für ein langweiliges Produkt zu schreiben und vorzusingen.
4|Verlocke drei Personen dazu, mit dir einen Banküberfall als Stummfilm zu spielen, ganz ohne ein Wort.
4|Motiviere drei Personen dazu, sich als Löwe, Dompteur und Ansager in einer Zirkusnummer zu zeigen.
4|Überrede drei Personen, eine Boygroup oder Girlgroup zu gründen, mit Namen, Pose und einem Auftritt.
4|Animiere drei Personen dazu, dich auf einem Stuhl wie einen Popstar zu interviewen und um Fotos zu bitten.
4|Bring drei Personen dazu, ein Lied im Wechsel zu singen: jede nur ein Wort. Mindestens vier Zeilen lang.
4|Stifte drei Personen dazu an, einen Satz zu bilden, jede nur ein Wort, bis eine Geschichte mit zehn Sätzen steht.
4|Plane eine Überraschung für eine Person. Zwei andere müssen dir helfen und bis zum Schluss dichthalten.
4|Gründe einen Geheimbund mit drei Mitgliedern. Keines darf wissen, wer sonst noch dabei ist. Löse es am Ende auf.
4|Gib drei Personen je ein Drittel einer Botschaft. Sie müssen von selbst merken, dass die Teile zusammengehören.
4|Gib drei Personen einzeln denselben geheimen Auftrag, bis sie sich dabei in die Quere kommen.
4|Lass drei Personen nacheinander eine Nachricht übergeben, ohne zu reden. Die letzte muss sie richtig aufsagen.
4|Löse einen erfundenen Kriminalfall. Drei Personen müssen sich als Verdächtige verhören lassen.
5|Veranstalte eine Wahlkampfdebatte zwischen zwei Personen über Socken. Zwei weitere müssen abstimmen.
4|Veranstalte eine Castingshow mit drei Auftritten. Einer davon muss dein eigener sein.
4|Veranstalte einen Wettkampf in fünf Disziplinen mit drei Personen, inklusive Punktetabelle und Siegerehrung.
4|Erzähle drei Personen einzeln drei verschiedene Gründe für dieselbe Kleinigkeit, bis sie dich zur Rede stellen.
4|Wette mit drei Personen, dass sie etwas nicht schaffen. Alle drei müssen es versuchen, eine muss es schaffen.
5|Verleite vier Personen dazu, eine von dir erfundene Begrüßung zu benutzen, ohne dass du sie jemandem erklärst.
5|Sorge dafür, dass vier Personen „Gummistiefel“ sagen. Du darfst weder das Wort noch Schuhe noch Regen erwähnen.
5|Entlocke vier Personen das Wort „Schokolade“. Du darfst weder das Wort noch Essen erwähnen.
5|Erzähle vier Personen einzeln, was du angeblich beruflich machst, jedes Mal etwas anderes. Löse es am Ende auf.
5|Motiviere vier Personen dazu, ein ganzes Lied lang eine gemeinsame Choreografie zu tanzen.
5|Überrede vier Personen, ein Theaterstück in drei Akten aufzuführen, mit Verbeugung und Zugabe.
5|Animiere vier Personen dazu, als lebende Uhr die aktuelle Uhrzeit darzustellen, und mache ein Foto davon.
5|Bring vier Personen dazu, nacheinander vier Buchstaben mit dem Körper zu formen, die ein Wort ergeben.
5|Bring vier Personen dazu, sich ohne zu reden und mit geschlossenen Augen der Größe nach aufzustellen.
5|Verlocke vier Personen dazu, zusammen ohne Absprache bis 20 zu zählen. Reden zwei gleichzeitig, geht es von vorn los.
5|Stifte vier Personen dazu an, eine Stunde lang auf erfundene Namen zu hören. Mindestens dreimal muss es klappen.
5|Motiviere vier Personen dazu, mit dir eine Menschenkette durch alle Zimmer der Wohnung zu bilden.
5|Überrede vier Personen, ein Lied nur mit Summen, Klatschen und Klopfen aufzuführen. Jemand muss es erraten.
5|Animiere vier Personen dazu, je eine Filmfigur nachzumachen. Jede muss am Ende richtig erraten werden.
5|Bring vier Personen dazu, gemeinsam ein Gedicht mit acht Zeilen zu schreiben und im Chor vorzutragen.
5|Bereite mit drei Personen heimlich einen Flashmob vor und überrascht damit alle anderen.
Animiere jemanden dazu, dir eine Gutenachtgeschichte zu erzählen, und schlafe dabei so echt ein, dass er dich weckt.
Bring jemanden dazu, dich eine Minute lang wie ein Sportreporter zu kommentieren, während du etwas Langweiliges tust.
Verlocke jemanden dazu, zehnmal am Abend denselben Satz zu sagen. Er darf den Grund nie erfahren.
3|Lass dich von allen anderen einzeln fotografieren, immer in derselben absurden Pose und ohne Erklärung.
4|Stifte drei Personen dazu an, dir gleichzeitig etwas ins Ohr zu flüstern. Wiederhole danach alle drei Sätze richtig.
5|Motiviere vier Personen dazu, reihum etwas Harmloses zu gestehen. Nur eines darf wahr sein, und du musst es finden.`
];
const list=window.PP_DATA.missions=[];
levels.forEach((block,i)=>block.split('\n').forEach((line,j)=>{
  const [,min,t]=line.match(/^(?:(\d)\|)?(.+)$/);
  list.push({id:'V'+(i+1)+'-'+String(j+1).padStart(3,'0'),t,d:i+1,minPlayers:Number(min||2)});
}));
})();
