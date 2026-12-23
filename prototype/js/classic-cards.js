/* Alle Classic-Karten, mindestens 150 je Spiel.
   Regeln für neue Karten: sofort verständlich, eindeutig zu werten, passend zum Spiel,
   nichts Gefährliches oder Peinliches und keine doppelten Begriffe im selben Spiel. */
(function () {
  const lines = text => text.trim().split('\n').map(line => line.trim()).filter(Boolean);
  const words = text => text.trim().split(/\s*[|\n]\s*/).filter(Boolean);
  const cards = window.PP_DATA.cards = {};

  /* Begriff: fünf verbotene Wörter. Teile des Begriffs sind laut Spielregel ohnehin verboten. */
  cards.erklaer = lines(`
James Bond: Agent, 007, Martini, Spion, Geheimdienst
Spider-Man: Spinne, Netz, Peter Parker, Marvel, klettern
Batman: Fledermaus, Gotham, Bruce Wayne, Robin, Superheld
Superman: Krypton, fliegen, Clark Kent, Umhang, Superheld
Harry Potter: Zauberer, Hogwarts, Narbe, Brille, Voldemort
Sherlock Holmes: Detektiv, Watson, London, Fall, Lupe
Homer Simpson: Donut, Springfield, Marge, gelb, Bart
Super Mario: Luigi, Klempner, Pilz, Nintendo, Prinzessin
Pikachu: Pokémon, gelb, Elektro, Ash, Blitz
Indiana Jones: Archäologe, Peitsche, Hut, Tempel, Abenteuer
Darth Vader: Star Wars, Maske, Lichtschwert, Luke, Vater
SpongeBob: Schwamm, Patrick, gelb, Ananas, Meer
Shrek: Oger, Esel, Sumpf, Fiona, grün
Pippi Langstrumpf: Zöpfe, Pferd, Affe, stark, Villa Kunterbunt
Asterix: Obelix, Gallier, Römer, Zaubertrank, Dorf
Mr. Bean: Teddy, Mini, England, lustig, Rowan Atkinson
Albert Einstein: Relativität, Physik, Genie, Formel, Zunge
Wolfgang Amadeus Mozart: Komponist, Musik, Salzburg, Klavier, Oper
Mona Lisa: Gemälde, Leonardo da Vinci, lächeln, Paris, Museum
Kleopatra: Ägypten, Königin, Cäsar, Pyramide, Nase
Fußball: Tor, Spieler, Schiedsrichter, Mannschaft, rund
Pizza: Teig, Käse, Tomate, Italien, Ofen
Kaffeemaschine: Bohnen, Tasse, Wasser, Filter, morgens
Fernbedienung: Programm, Knopf, Batterie, umschalten, Sofa
Staubsauger: Boden, Schlauch, Beutel, Teppich, putzen
Kühlschrank: kalt, Essen, Küche, Milch, Gefrierfach
Toaster: Brot, rösten, Frühstück, Scheibe, heiß
Schneemann: Karotte, Winter, Kugel, weiß, bauen
Pinguin: Vogel, Antarktis, schwarz, weiß, watscheln
Giraffe: Hals, Afrika, Flecken, groß, Zoo
Eichhörnchen: Nuss, Baum, Schwanz, rot, klettern
Känguru: Beutel, Australien, springen, hüpfen, boxen
Zahnarzt: Bohrer, Praxis, Karies, Mund, Schmerzen
Feuerwehr: Brand, löschen, Wasser, Sirene, Schlauch
Postbote: Brief, Paket, zustellen, Hund, gelb
Astronaut: Weltraum, Rakete, Mond, Anzug, schwerelos
Schiedsrichter: Pfeife, Foul, Spiel, Karte, Fußball
Silvester: Feuerwerk, Mitternacht, Neujahr, Dezember, Party
Countdown: Sekunde, zählen, Zeit, null, Start
Glückskeks: Spruch, China, Papier, Gebäck, Restaurant
Konfetti: Papier, bunt, Party, werfen, Karneval
Karaoke: singen, Mikrofon, Lied, Text, Musik
Polonaise: tanzen, Reihe, Schlange, Schulter, Party
Schach: König, Brett, Dame, Figur, matt
Würfel: Augen, sechs, Spiel, werfen, Zahl
Taschenlampe: Licht, Batterie, dunkel, leuchten, Hand
Regenschirm: nass, aufspannen, Wetter, Griff, trocken
Kopfhörer: Musik, Ohren, Kabel, leise, laut
Luftballon: Gummi, aufblasen, platzen, Geburtstag, Helium
Sonnenbrille: Augen, Gläser, Sommer, dunkel, cool
Feuerwerk: Rakete, Silvester, Himmel, knallen, bunt
Sektkorken: Flasche, knallen, Prosecco, öffnen, anstoßen
Neujahrsvorsatz: Januar, Sport, abnehmen, vornehmen, Ziel
Glücksschwein: Marzipan, rosa, Silvester, Tier, schenken
Wunderkerze: Funken, anzünden, Silvester, halten, brennen
Luftschlange: Papier, bunt, Party, pusten, Karneval
Raclette: Käse, Pfännchen, Schweiz, schmelzen, Kartoffeln
Fondue: Käse, Topf, Spieß, Schweiz, tunken
Bleigießen: Silvester, Zukunft, Löffel, Wasser, Metall
Weihnachtsmann: Geschenke, Bart, Schlitten, rot, Rentier
Adventskalender: Dezember, Tür, Schokolade, vierundzwanzig, öffnen
Osterhase: Eier, verstecken, Schokolade, Frühling, Ohren
Halloween: Kürbis, Süßes, Saures, gruselig, Kostüm
Oktoberfest: München, Bier, Zelt, Dirndl, Bayern
Hochzeit: Braut, Ring, Kirche, Kleid, Ja
Geburtstagstorte: Kerzen, auspusten, Kuchen, Alter, feiern
Schwimmbad: Wasser, baden, Becken, Chlor, Rutsche
Achterbahn: Looping, schnell, Freizeitpark, schreien, Wagen
Sauna: heiß, schwitzen, nackt, Aufguss, Handtuch
Campingplatz: Zelt, Wohnwagen, Urlaub, Natur, schlafen
Flughafen: Koffer, fliegen, Reise, Gate, Pilot
Kreuzfahrt: Schiff, Meer, Urlaub, Kabine, Hafen
Navigationsgerät: Auto, Straße, Route, abbiegen, Stimme
Fahrschule: Auto, Führerschein, lernen, Prüfung, Lehrer
Stau: Auto, Autobahn, warten, stehen, Verkehr
Parkplatz: Auto, abstellen, Lücke, suchen, Supermarkt
Tankstelle: Benzin, Auto, Diesel, voll, Kanister
Waschmaschine: Kleidung, Trommel, schmutzig, schleudern, sauber
Bügeleisen: Falten, Hemd, heiß, Dampf, Brett
Mikrowelle: warm, Essen, schnell, Küche, Strahlen
Korkenzieher: Wein, Flasche, öffnen, drehen, Spirale
Dosenöffner: Konserve, Küche, Blech, drehen, aufmachen
Zahnbürste: putzen, Mund, Pasta, morgens, Bad
Toilettenpapier: Rolle, abwischen, Klo, Bad, weiß
Wecker: klingeln, aufstehen, morgens, schlafen, Uhr
Hängematte: liegen, Bäume, schaukeln, entspannen, Garten
Trampolin: springen, hüpfen, Garten, hoch, Netz
Einrad: fahren, Zirkus, Gleichgewicht, Sattel, Reifen
Bumerang: werfen, zurückkommen, Australien, Holz, fliegen
Rolltreppe: Stufen, Kaufhaus, hoch, stehen, fahren
Aufzug: Etage, Knopf, hoch, Treppe, stecken bleiben
Ampel: rot, grün, gelb, Straße, warten
Zebrastreifen: Straße, schwarz, weiß, überqueren, Fußgänger
Selfie: Foto, Handy, Arm, selbst, Kamera
Emoji: Handy, Gesicht, Nachricht, Smiley, schreiben
Passwort: geheim, Computer, anmelden, Zeichen, vergessen
Hausaufgaben: Schule, Lehrer, machen, Kinder, vergessen
Klassenfahrt: Schule, Bus, Jugendherberge, Lehrer, Ausflug
Schwiegermutter: Familie, Partner, heiraten, Verwandte, Eltern
Zwillinge: zwei, Geschwister, gleich, Geburt, ähnlich
Babysitter: Kinder, aufpassen, Eltern, abends, Geld
Vampir: Blut, Zähne, Dracula, Knoblauch, Nacht
Meerjungfrau: Fisch, Arielle, Schwanz, Wasser, schwimmen
Einhorn: Pferd, Regenbogen, Fabel, weiß, Glitzer
Drache: Feuer, Flügel, Ritter, grün, fliegen
Dinosaurier: ausgestorben, T-Rex, Echse, groß, Urzeit
Aschenputtel: Schuh, Ball, Prinz, Tauben, Stiefmutter
Rotkäppchen: Wolf, Großmutter, Wald, Korb, Jäger
Dornröschen: schlafen, Prinz, Spindel, hundert, küssen
Titanic: Schiff, Eisberg, sinken, Film, Leonardo DiCaprio
Eiffelturm: Paris, Frankreich, Stahl, hoch, Wahrzeichen
Freiheitsstatue: New York, Fackel, Amerika, grün, Krone
Pyramide: Ägypten, Pharao, Dreieck, Wüste, Grab
Schatzkarte: Pirat, Kreuz, Gold, suchen, Insel
Flaschenpost: Meer, Brief, Nachricht, Strand, werfen
Leuchtturm: Meer, Schiff, Küste, Licht, hoch
Vulkan: Lava, Berg, heiß, ausbrechen, Asche
Regenbogen: Farben, Himmel, Sonne, bunt, Gold
Gewitter: Blitz, Donner, Regen, Sturm, Wolken
Schneeballschlacht: Winter, werfen, kalt, Kinder, weiß
Muskelkater: Sport, Schmerzen, Training, Beine, morgen
Schluckauf: Hicks, Luft anhalten, erschrecken, Wasser, trinken
Gänsehaut: kalt, gruselig, Arme, Haare, frieren
Schnarchen: schlafen, laut, Nacht, Nase, Geräusch
Niesen: Nase, Hatschi, Gesundheit, Erkältung, Taschentuch
Sonnenbrand: rot, Haut, Creme, Sommer, heiß
Mückenstich: jucken, Sommer, kratzen, Blut, Insekt
Friseur: Haare, schneiden, Schere, Salon, waschen
Tätowierung: Haut, Nadel, Farbe, Bild, schmerzhaft
Lippenstift: Mund, rot, Schminke, küssen, Farbe
Krawatte: Anzug, Hals, Hemd, Knoten, Büro
Gummistiefel: Füße, Regen, Schuhe, Matsch, nass
Bademantel: anziehen, Dusche, Sauna, Stoff, Gürtel
Spaghetti: Nudeln, Italien, Tomate, lang, Gabel
Currywurst: Soße, Pommes, Imbiss, Fleisch, scharf
Sushi: Fisch, Japan, Reis, roh, Stäbchen
Popcorn: Kino, Mais, süß, salzig, Film
Zuckerwatte: Jahrmarkt, rosa, klebrig, Stiel, süß
Knoblauch: Geruch, Vampir, Zehe, Atem, kochen
Zwiebel: weinen, schneiden, Schichten, scharf, Gemüse
Brezel: Salz, Lauge, Bayern, Knoten, Bäcker
Lagerfeuer: Holz, warm, Stockbrot, brennen, Gitarre
Monopoly: Straße, Geld, Brettspiel, kaufen, Gefängnis
Verstecken spielen: suchen, zählen, Kinder, finden, Augen zu
Topfschlagen: Löffel, Kinder, Geburtstag, Augen, verbinden
Limbo: Stange, unten, tanzen, Rücken, Karibik
Tauziehen: Seil, Mannschaft, stark, zwei, Kraft
Minigolf: Schläger, Ball, Loch, Bahn, klein
Bowling: Kugel, Pins, Bahn, Schuhe, Strike
Elfmeter: Tor, Fußball, Torwart, schießen, Punkt
`).map(line => {
    const [term, taboo] = line.split(/:\s+/);
    return { term, taboo: taboo.split(/,\s*/) };
  });

  /* Nur Handlungen, Tiere und Figuren, die man mit dem Körper zeigen kann. */
  cards.panto = words(`
Zähne putzen | Einen Schneemann bauen | Eine Fliege fangen | Auf Glatteis laufen | Ein Geschenk auspacken
Mit dem Hund Gassi gehen | Pizza backen | Einen Fahrradreifen aufpumpen | Einen schweren Koffer tragen | Sich vor einer Spinne erschrecken
Einen Faden einfädeln | Den Wecker ausschalten und weiterschlafen | Ein Selfie machen | Einen Ball fangen | Eine Leiter hinaufsteigen
Einen Luftballon aufblasen | Eine Wespe verscheuchen | Schuhe anprobieren | In eine Zitrone beißen | Schlittschuh laufen
Mit dem Regenschirm gegen den Sturm kämpfen | Einen riesigen Fisch angeln | Wie ein Roboter tanzen | Im Stau stehen | Gewichte heben
In einen Kaugummi treten | Spaghetti essen | Eine zu heiße Suppe essen | Mit Stäbchen essen | Einen Döner essen
Eine Sektflasche öffnen | Mit Sekt anstoßen | Eine Silvesterrakete anzünden | Wunderkerzen schwenken | Polonaise tanzen
Konfetti werfen | Karaoke singen | Luftgitarre spielen | Schlagzeug spielen | Klavier spielen
Geige spielen | Ein Orchester dirigieren | Trompete spielen | Als DJ auflegen | Walzer tanzen
Ballett tanzen | Limbo tanzen | Seilspringen | Hula-Hoop-Reifen kreisen lassen | Jonglieren
Über ein Seil balancieren | Ein Kaninchen aus dem Hut zaubern | Eine unsichtbare Wand abtasten | Ein Zelt aufbauen | Yoga machen
Liegestütze machen | Boxen | Tennis spielen | Tischtennis spielen | Golf spielen
Bowling spielen | Basketball spielen | Einen Elfmeter schießen | Als Torwart einen Ball halten | Skifahren
Surfen | Schwimmen | Vom Sprungturm springen | Tauchen | Rudern
Reiten | Bogenschießen | Fechten | Fallschirmspringen | Bergsteigen
Motorrad fahren | Die Führerscheinprüfung machen | Rückwärts einparken | Ein Auto betanken | Ein Auto waschen
Einen Reifen wechseln | Im vollen Bus stehen | Den Bus verpassen | Im Flugzeug Angst haben | Durch die Sicherheitskontrolle gehen
Staubsaugen | Fenster putzen | Geschirr spülen | Wäsche aufhängen | Ein Hemd bügeln
Ein Bett beziehen | Ein Regal aufbauen | Mit dem Hammer den Daumen treffen | Eine Wand streichen | Holz hacken
Rasen mähen | Blumen gießen | Einen Baum pflanzen | Eine Kuh melken | Ein Spiegelei braten
Einen Pfannkuchen wenden | Zwiebeln schneiden | Einen Kuchen verzieren | Kaffee kochen | Eine Dose öffnen
Sich rasieren | Sich schminken | Haare föhnen | Duschen | Sich die Fingernägel lackieren
Eine Krawatte binden | Eine zu enge Hose anziehen | Einen klemmenden Reißverschluss öffnen | Kontaktlinsen einsetzen | Beim Zahnarzt sitzen
Fieber messen | Eine Spritze bekommen | Schluckauf haben | Niesen und kein Taschentuch finden | Einen Sonnenbrand eincremen
Ein Baby wickeln | Ein Baby in den Schlaf wiegen | Einen Kinderwagen schieben | Einen Heiratsantrag machen | Den Brautstrauß werfen
Den Haustürschlüssel suchen | Durchs Schlüsselloch schauen | Auf Zehenspitzen schleichen | Im Dunkeln den Lichtschalter suchen | Im Aufzug stecken bleiben
Einen Gruselfilm schauen | Bei einem traurigen Film weinen | Im Kino einschlafen | Eine Nachricht ins Handy tippen | Ein Gruppenfoto machen
Am Computer verzweifeln | Einen Brief schreiben und einwerfen | Geld am Automaten abheben | An der Supermarktkasse arbeiten | Mit vollen Einkaufstüten die Tür öffnen
Den Verkehr regeln | Als Kellner ein volles Tablett tragen | Einen Verband anlegen | Einen Schatz ausgraben | Im Treibsand versinken
Ein Känguru | Ein Affe | Ein Elefant | Ein Pinguin | Ein Huhn
Eine Schlange | Ein Krokodil | Ein Faultier | Ein Frosch | Eine Katze, die sich putzt
Ein Vampir | Ein Zombie | Ein Gespenst | Ein Pirat | Ein Cowboy
Ein Astronaut auf dem Mond | Ein Hamster im Laufrad | Ein Pinguin im Urlaub | Ein Elefant am Telefon | Ein Faultier beim Sport
`).map(term => ({ term }));

  /* Dinge und einfache Szenen, die man ohne Buchstaben und Zahlen zeichnen kann. */
  cards.kritzel = words(`
Schneemann mit Sonnenbrille | Rakete | Regenschirm | Pizza | Pinguin
Angelnder Pinguin | Tanzender Roboter | Alien im Supermarkt | Faultier auf einem Ast | Katze vor dem Kühlschrank
Hund mit Sonnenbrille | Giraffe im Auto | Elefant am Telefon | Frosch auf einem Skateboard | Hamster im Laufrad
Pirat beim Staubsaugen | Astronaut mit Pizza | Clown beim Zahnarzt | Schneemann am Strand | Krokodil im Schwimmbad
Huhn auf einem Fahrrad | Kuh auf Rollschuhen | Bär mit Mikrofon | Koch mit riesiger Mütze | Schildkröte mit Rennhelm
Fußball im Kühlschrank | Kaktus mit Kopfhörern | Pinguin unter einer Palme | Vulkan | Ritterburg
Roboterhund | Kuckucksuhr | Riesiges Sandwich | U-Boot | Baumhaus
Schatzkarte | Flugzeug | Gießkanne | Feuerwehrauto | Bratpfanne
Zauberhut | Wecker | Lama mit Schal | Einhorn | Drache
Meerjungfrau | Gespenst | Vampir | Hexe auf dem Besen | Zauberer
Ritter | Prinzessin | König auf dem Thron | Cowboy | Feuerwerk
Sektflasche | Zwei Gläser stoßen an | Glücksschwein | Vierblättriges Kleeblatt | Schornsteinfeger
Hufeisen | Luftballon | Geburtstagstorte | Geschenk mit Schleife | Discokugel
Mikrofon | Gitarre | Klavier | Schlagzeug | Trompete
Kopfhörer | Weihnachtsbaum | Weihnachtsmann im Schlitten | Rentier | Osterhase
Kürbisgesicht | Schneeflocke | Schlittschuh | Skifahrer | Leuchtturm
Segelboot | Piratenschiff | Insel mit Palme | Haifisch | Krake
Wal | Krebs | Seestern | Flaschenpost | Sandburg
Liegestuhl unter dem Sonnenschirm | Eistüte | Sonnenbrille | Taucher | Eiffelturm
Pyramide | Windmühle | Schloss mit Türmen | Iglu | Zelt
Lagerfeuer | Brücke | Achterbahn | Riesenrad | Karussell
Zirkuszelt | Hängematte | Schaukel | Rutsche | Heißluftballon
Hubschrauber | Traktor | Bagger | Motorrad | Straßenbahn
Ampel | Zebrastreifen | Tankstelle | Ufo | Planet mit Ring
Halbmond | Regenbogen | Gewitterwolke | Tornado | Wasserfall
Berg mit Gipfelkreuz | Sonnenblume | Pilz | Bienenstock | Spinnennetz
Schnecke | Marienkäfer | Schmetterling | Igel | Eule
Fledermaus | Papagei | Flamingo | Känguru | Kamel
Schwein | Schaf | Maulwurf | Dinosaurier | Skelett
Mumie | Badewanne | Toilette | Zahnbürste | Waschmaschine
Bügeleisen | Toaster | Kaffeetasse | Teekanne | Korkenzieher
Spiegelei | Hamburger | Pommes | Ananas | Wassermelone
Brezel | Maiskolben | Donut | Hammer | Säge
Leiter | Schere | Kerze | Schlüssel | Vorhängeschloss
Taschenlampe | Fernglas | Krone | Krawatte | Schatztruhe
`).map(term => ({ term }));

  /* Frage | eindeutige Antwort */
  cards.quiz = lines(`
Wie viele Minuten hat ein ganzer Tag? | 1440
Wie viele Sekunden hat eine Stunde? | 3600
Wie viele Monate haben 31 Tage? | 7
Welches ist das größte Landtier der Welt? | Afrikanischer Elefant
Was ist die Hauptstadt von Neuseeland? | Wellington
Wie viele Ringe hat das olympische Symbol? | 5
Welcher Planet ist der Sonne am nächsten? | Merkur
Wie viele Halswirbel hat eine Giraffe? | 7
Für welche Zahl steht das römische Zeichen L? | 50
Für welche Zahl steht das römische Zeichen C? | 100
Wie viele Tasten hat ein übliches Klavier? | 88
Wie viele schwarze Tasten hat ein übliches Klavier? | 36
Wie viele Tage hat ein Schaltjahr? | 366
Welcher Kontinent liegt am Südpol? | Antarktika (Antarktis)
Wie viele Karten hat ein Pokerspiel ohne Joker? | 52
Wie viele Karten hat ein Skatspiel? | 32
Wie viele Felder hat ein Schachbrett? | 64
Welche Himmelsrichtung liegt genau gegenüber von Nordosten? | Südwesten
Wie viele Zähne hat ein Erwachsener mit allen Weisheitszähnen? | 32
Was ist die Hauptstadt von Portugal? | Lissabon
Was ist die Hauptstadt von Australien? | Canberra
Was ist die Hauptstadt von Kanada? | Ottawa
Was ist die Hauptstadt der Türkei? | Ankara
In welcher Stadt sitzt die Regierung der Schweiz? | Bern
Was ist die Hauptstadt von Norwegen? | Oslo
Was ist die Hauptstadt von Dänemark? | Kopenhagen
Was ist die Hauptstadt von Finnland? | Helsinki
Was ist die Hauptstadt von Polen? | Warschau
Was ist die Hauptstadt von Ungarn? | Budapest
Was ist die Hauptstadt von Tschechien? | Prag
Was ist die Hauptstadt von Griechenland? | Athen
Was ist die Hauptstadt von Irland? | Dublin
Was ist die Hauptstadt von Ägypten? | Kairo
Was ist die Hauptstadt von Japan? | Tokio
Was ist die Hauptstadt von Brasilien? | Brasília
Was ist die Hauptstadt von Argentinien? | Buenos Aires
Was ist die Hauptstadt von Kuba? | Havanna
Was ist die Hauptstadt von Thailand? | Bangkok
Wie heißt die Landeshauptstadt von Bayern? | München
Wie heißt die Landeshauptstadt von Niedersachsen? | Hannover
Wie heißt die Landeshauptstadt von Hessen? | Wiesbaden
Wie viele Bundesländer hat Deutschland? | 16
Wie viele Bundesländer hat Österreich? | 9
Welches deutsche Bundesland hat die größte Fläche? | Bayern
Welches deutsche Bundesland hat die meisten Einwohner? | Nordrhein-Westfalen
Wie heißt der höchste Berg Deutschlands? | Zugspitze
Auf welchem Kontinent liegt der Kilimandscharo? | Afrika
In welcher Stadt steht die Sagrada Família? | Barcelona
Welcher Fluss fließt durch London? | Themse
Welcher Fluss fließt durch Paris? | Seine
Welcher Fluss fließt durch Dresden und Hamburg? | Elbe
Welches ist der größte Ozean der Erde? | Pazifik
Welches Land der Erde hat die größte Fläche? | Russland
Welches ist das kleinste Land der Erde? | Vatikanstadt
Wie viele Sterne hat die Flagge der USA? | 50
Wie viele Sterne hat die Flagge der Europäischen Union? | 12
Welches Land hat ein rotes Ahornblatt auf der Flagge? | Kanada
In welchem Land steht die Tempelanlage Angkor Wat? | Kambodscha
In welcher Stadt steht das Kolosseum? | Rom
In welcher Stadt steht die Elbphilharmonie? | Hamburg
In welcher Stadt steht die Freiheitsstatue? | New York
In welchem Land liegt die alte Inkastadt Machu Picchu? | Peru
In welchem Land steht das Taj Mahal? | Indien
Wie heißt die Währung in Japan? | Yen
Wie heißt die Währung in Großbritannien? | Pfund
Wie heißt die Währung in der Schweiz? | Franken
In welchem Jahr fiel die Berliner Mauer? | 1989
In welchem Jahr wurde Deutschland wiedervereinigt? | 1990
In welchem Jahr betrat der erste Mensch den Mond? | 1969
Wer betrat als erster Mensch den Mond? | Neil Armstrong
In welchem Jahr sank die Titanic? | 1912
In welchem Jahr kamen die Euro-Münzen und Euro-Scheine? | 2002
Wer war der erste Bundeskanzler der Bundesrepublik Deutschland? | Konrad Adenauer
Wer malte die Mona Lisa? | Leonardo da Vinci
Welcher Maler schnitt sich ein Ohr ab? | Vincent van Gogh
Wer schrieb das Theaterstück „Faust“? | Johann Wolfgang von Goethe
Wer schrieb „Romeo und Julia“? | William Shakespeare
Wer schrieb die Harry-Potter-Bücher? | J. K. Rowling
Wer erfand Pippi Langstrumpf? | Astrid Lindgren
Wer komponierte „Die Zauberflöte“? | Wolfgang Amadeus Mozart
Welcher berühmte Komponist war am Ende seines Lebens taub? | Ludwig van Beethoven
Aus welcher Stadt kamen die Beatles? | Liverpool
Aus welchem Land kommt die Band ABBA? | Schweden
Wie viele Saiten hat eine normale Gitarre? | 6
Wie viele Saiten hat eine Geige? | 4
Wie viele Punkte zählt ein Touchdown im American Football? | 6
Wie viele Spieler hat eine Basketballmannschaft auf dem Feld? | 5
Wie viele Spieler hat eine Handballmannschaft mit Torwart auf dem Feld? | 7
Wie lang ist ein Marathon, auf ganze Kilometer gerundet? | 42
In welchem Land wurde Deutschland 2014 Fußballweltmeister? | Brasilien
Wie viele Pins stehen beim Bowling am Anfang? | 10
Wie viele Löcher hat ein großer Golfplatz normalerweise? | 18
Wie viele Punkte gibt beim Darts der Treffer genau in die Mitte? | 50
Wie viele Punkte schafft man beim Darts höchstens mit drei Pfeilen? | 180
Was ergeben zwei gegenüberliegende Würfelseiten zusammen? | 7
Wie viele Augen hat ein Würfel auf allen Seiten zusammen? | 21
Wie viele Kanten hat ein Würfel? | 12
Was ergibt 12 mal 12? | 144
Was ergibt 17 mal 6? | 102
Wie viel sind 15 Prozent von 200? | 30
Wie viel sind 25 Prozent von 360? | 90
Wie viele Nullen hat eine Billion? | 12
Wie viele Liter passen in einen Kubikmeter? | 1000
Welche ist die kleinste Primzahl? | 2
Wie viele Nullen hat eine Milliarde? | 9
Wie viele Grad haben die drei Winkel eines Dreiecks zusammen? | 180
Wie viele Grad hat ein ganzer Kreis? | 360
Bei wie viel Grad Fahrenheit gefriert Wasser? | 32
Für welches Element steht das chemische Zeichen K? | Kalium
Für welches Metall steht das chemische Zeichen Au? | Gold
Für welches Metall steht das chemische Zeichen Fe? | Eisen
Aus welchem Gas besteht der größte Teil unserer Luft? | Stickstoff
Wie viele Planeten hat unser Sonnensystem? | 8
Welcher Planet ist der größte in unserem Sonnensystem? | Jupiter
Welcher Planet liegt so schräg, dass er fast um die Sonne rollt? | Uranus
Welches ist das größte Organ des Menschen? | Die Haut
Wie viele Herzen hat ein Krake? | 3
Wie viele Augen hat eine Biene? | 5
Welches ist das schnellste Landtier? | Gepard
Welches ist das größte Tier der Welt? | Blauwal
Welches ist der größte Vogel der Welt? | Strauß
Wie heißt ein männliches Schwein? | Eber
Wie heißt das Junge vom Wildschwein? | Frischling
Wie heißt das Junge vom Reh? | Kitz
Welches Säugetier kann richtig fliegen? | Fledermaus
Welches Tier baut Dämme in Flüssen? | Biber
Aus welcher Pflanze wird Tequila gemacht? | Agave
Aus welcher Hülsenfrucht macht man Hummus? | Kichererbse
Welches Gewürz gilt als das teuerste der Welt? | Safran
Aus welchem Land kommt das Gericht Kimchi? | Korea
Aus welchem Land kommt die Paella? | Spanien
Aus welchem Land kommt der Feta-Käse? | Griechenland
Wie heißt der kleine Hund von Obelix? | Idefix
Wie heißt die Schwester von Elsa in „Die Eiskönigin“? | Anna
Wie heißt die Schnecke von SpongeBob? | Gary
Wie heißt die Eule von Harry Potter? | Hedwig
Wie heißt das Pferd von Pippi Langstrumpf? | Kleiner Onkel
Wie viele Geißlein gibt es im Märchen mit dem bösen Wolf? | 7
Wie heißt der Affe von Pippi Langstrumpf? | Herr Nilsson
Wie heißt der Gegner von Batman mit den grünen Haaren? | Joker
Für welchen Geheimdienst arbeitet James Bond? | MI6
Welches Pokémon hat im Pokédex die Nummer 1? | Bisasam
An welchem Datum ist Heilige Drei Könige? | 6. Januar
An welchem Datum ist Nikolaustag? | 6. Dezember
An welchem Datum ist der Tag der Deutschen Einheit? | 3. Oktober
Welches Land feiert am 4. Juli seine Unabhängigkeit? | USA
Nach welchem Papst ist der 31. Dezember benannt? | Silvester I.
Wie schreibt man die Zahl 2027 mit römischen Zeichen? | MMXXVII
Welches Tier ist das Wappentier von Deutschland? | Adler
Wie viele Streifen hat die Flagge der USA? | 13
Welche Stadt heißt auch „Ewige Stadt“? | Rom
Auf welcher Insel liegt die Stadt Palma? | Mallorca
Zu welchem Land gehört die Insel Kreta? | Griechenland
Wie viele Stunden hat eine ganze Woche? | 168
`).map(line => {
    const [term, answer] = line.split(' | ');
    return { term, answer };
  });

  /* Nur Titel mit einer Melodie, die fast jeder erkennt. */
  cards.summ = words(`
Alle meine Entchen | Bruder Jakob | Happy Birthday | O Tannenbaum | Stille Nacht
Jingle Bells | We Wish You a Merry Christmas | Hänschen klein | Der Mond ist aufgegangen | Auf der Mauer, auf der Lauer
Backe, backe Kuchen | Es tanzt ein Bi-Ba-Butzemann | Kuckuck, Kuckuck, ruft’s aus dem Wald | Ein Männlein steht im Walde | Alle Vögel sind schon da
Fuchs, du hast die Gans gestohlen | Freude schöner Götterfunken | La Cucaracha | O du fröhliche | Lasst uns froh und munter sein
Leise rieselt der Schnee | Schneeflöckchen, Weißröckchen | Morgen kommt der Weihnachtsmann | Kling, Glöckchen, klingelingeling | Ihr Kinderlein, kommet
In der Weihnachtsbäckerei – Rolf Zuckowski | Last Christmas – Wham! | All I Want for Christmas Is You – Mariah Carey | Feliz Navidad – José Feliciano | Rudolph, the Red-Nosed Reindeer
Let It Snow | White Christmas | Driving Home for Christmas – Chris Rea | Ich geh mit meiner Laterne | Sankt Martin
Die Affen rasen durch den Wald | Drei Chinesen mit dem Kontrabass | Old MacDonald Had a Farm | Schlaf, Kindlein, schlaf | Guten Abend, gut’ Nacht
Summ, summ, summ | Häschen in der Grube | Brüderchen, komm tanz mit mir | Das Wandern ist des Müllers Lust | Wie schön, dass du geboren bist – Rolf Zuckowski
Viel Glück und viel Segen | Hoch soll er leben | Hochzeitsmarsch – Mendelssohn | Für Elise – Beethoven | Fünfte Sinfonie – Beethoven
Eine kleine Nachtmusik – Mozart | An der schönen blauen Donau – Strauss | Radetzky-Marsch – Strauss | Deutsche Nationalhymne | Star Wars (Titelmelodie)
Imperial March – Star Wars | James Bond (Titelmelodie) | Mission: Impossible (Titelmelodie) | Indiana Jones (Titelmelodie) | Fluch der Karibik (Titelmelodie)
Der rosarote Panther | Harry Potter (Titelmelodie) | Der weiße Hai (Filmmusik) | Rocky (Titelmelodie) | Ghostbusters – Ray Parker Jr.
Tatort (Titelmelodie) | Die Sendung mit der Maus | Die Simpsons (Titelmelodie) | Biene Maja – Karel Gott | Pippi Langstrumpf (Titellied)
Heidi (Titellied) | Wickie (Titellied) | Pokémon (Titellied) | Super Mario (Spielmusik) | Tetris (Spielmusik)
Sesamstraße (Titellied) | Probier’s mal mit Gemütlichkeit – Dschungelbuch | Hakuna Matata – König der Löwen | Lass jetzt los – Die Eiskönigin | My Heart Will Go On – Titanic
Dancing Queen – ABBA | Mamma Mia – ABBA | Waterloo – ABBA | Money, Money, Money – ABBA | Happy New Year – ABBA
We Will Rock You – Queen | We Are the Champions – Queen | Bohemian Rhapsody – Queen | Another One Bites the Dust – Queen | Yellow Submarine – The Beatles
Hey Jude – The Beatles | Let It Be – The Beatles | Seven Nation Army – The White Stripes | Smoke on the Water – Deep Purple | Highway to Hell – AC/DC
The Final Countdown – Europe | Eye of the Tiger – Survivor | Jump – Van Halen | Wind of Change – Scorpions | Livin’ on a Prayer – Bon Jovi
Billie Jean – Michael Jackson | Beat It – Michael Jackson | Thriller – Michael Jackson | Like a Virgin – Madonna | Girls Just Want to Have Fun – Cyndi Lauper
Sweet Dreams – Eurythmics | Take On Me – a-ha | Wonderwall – Oasis | Wannabe – Spice Girls | Barbie Girl – Aqua
Macarena – Los del Río | Y.M.C.A. – Village People | I Will Survive – Gloria Gaynor | Stayin’ Alive – Bee Gees | Daddy Cool – Boney M.
Rasputin – Boney M. | Sweet Caroline – Neil Diamond | Country Roads – John Denver | Schnappi, das kleine Krokodil | Baby Shark
Gangnam Style – Psy | Despacito – Luis Fonsi | Shape of You – Ed Sheeran | Rolling in the Deep – Adele | Poker Face – Lady Gaga
Bad Romance – Lady Gaga | Umbrella – Rihanna | Wake Me Up – Avicii | Viva la Vida – Coldplay | Flowers – Miley Cyrus
Atemlos durch die Nacht – Helene Fischer | Verdammt, ich lieb’ dich – Matthias Reim | Griechischer Wein – Udo Jürgens | Ich war noch niemals in New York – Udo Jürgens | Aber bitte mit Sahne – Udo Jürgens
Marmor, Stein und Eisen bricht – Drafi Deutscher | Er gehört zu mir – Marianne Rosenberg | Ein Bett im Kornfeld – Jürgen Drews | Anton aus Tirol – DJ Ötzi | Hey Baby – DJ Ötzi
Ein Stern, der deinen Namen trägt – DJ Ötzi | Cordula Grün – Josh. | Skandal im Sperrbezirk – Spider Murphy Gang | 99 Luftballons – Nena | Major Tom – Peter Schilling
Westerland – Die Ärzte | Tage wie diese – Die Toten Hosen | Haus am See – Peter Fox | Auf uns – Andreas Bourani | Viva Colonia – Höhner
Ein Prosit der Gemütlichkeit | Polonäse Blankenese – Gottlieb Wendehals | Das rote Pferd – Markus Becker | Die Hände zum Himmel – Kolibris | Über den Wolken – Reinhard Mey
`).map(term => ({ term }));

  /* Nur Personen, Figuren, Tiere und Berufe: alles, was man „sein“ kann. */
  cards.werbin = words(`
James Bond | Spider-Man | Batman | Superman | Harry Potter
Sherlock Holmes | Homer Simpson | Super Mario | Pikachu | Indiana Jones
Darth Vader | SpongeBob | Shrek | Elsa, die Eiskönigin | Gollum
Lara Croft | Yoda | Asterix | Obelix | Mr. Bean
Albert Einstein | Wolfgang Amadeus Mozart | Leonardo da Vinci | Michael Schumacher | Pippi Langstrumpf
Micky Maus | Donald Duck | Bugs Bunny | Winnie Puuh | Biene Maja
Heidi | Wickie | Benjamin Blümchen | Bibi Blocksberg | Pumuckl
Sandmännchen | Der kleine Maulwurf | Garfield | Snoopy | Scooby-Doo
Popeye | Barbie | Wonder Woman | Hulk | Iron Man
Joker | Catwoman | Captain Jack Sparrow | Gandalf | Frodo
Luke Skywalker | Chewbacca | R2-D2 | Hermine Granger | Voldemort
Dumbledore | Peter Pan | Arielle, die Meerjungfrau | Schneewittchen | Aschenputtel
Dornröschen | Rapunzel | Rotkäppchen | Rumpelstilzchen | Frau Holle
Der Froschkönig | Der gestiefelte Kater | Pinocchio | Dracula | Frankensteins Monster
King Kong | Godzilla | E.T. | Robin Hood | Zorro
Tarzan | Winnetou | König Artus | Robinson Crusoe | Der Weihnachtsmann
Der Osterhase | Die Zahnfee | Kleopatra | Julius Cäsar | Napoleon
Christoph Kolumbus | Martin Luther | Ludwig van Beethoven | Johann Wolfgang von Goethe | William Shakespeare
Vincent van Gogh | Pablo Picasso | Galileo Galilei | Neil Armstrong | Charlie Chaplin
Marilyn Monroe | Elvis Presley | Michael Jackson | Freddie Mercury | Madonna
Lady Gaga | Taylor Swift | Helene Fischer | Udo Lindenberg | Thomas Gottschalk
Günther Jauch | Heidi Klum | Angela Merkel | Barack Obama | Queen Elizabeth II.
Steffi Graf | Boris Becker | Lionel Messi | Cristiano Ronaldo | Usain Bolt
Muhammad Ali | Arnold Schwarzenegger | Polizist | Feuerwehrmann | Zahnarzt
Postbote | Astronaut | Koch | Schiedsrichter | Pilot
Busfahrer | Friseur | Schornsteinfeger | Bäcker | Tierarzt
Richter | Lehrer | Detektiv | Zauberer | Clown
Pirat | Ritter | Cowboy | Vampir | Hexe
Zombie | Gespenst | Roboter | Schneemann | Einhorn
Drache | Pinguin | Giraffe | Eichhörnchen | Känguru
Faultier | Krokodil | Elefant | Igel | Papagei
`).map(term => ({ term }));

  /* Klare Aufgaben für eine Person: Man sieht oder hört sofort, ob es geklappt hat. */
  const challengeHint = 'Die Spielleitung entscheidet, ob es geschafft ist. Mitmachen ist freiwillig.';
  cards.challenge = lines(`
Erfinde einen Werbespruch für eine Banane.
Zähle laut und fehlerfrei von 30 bis 10 rückwärts.
Nenne zu jedem Buchstaben von A bis H ein Tier.
Nenne sechs Filme, in denen ein Tier eine wichtige Rolle spielt.
Nenne vier Wörter, die sich auf „Haus“ reimen.
Zeichne einen Elefanten. Mindestens einer muss ihn erkennen.
Nenne fünf Länder, die mit S anfangen.
Erzähle eine Mini-Geschichte, in der Kaffee und ein Pinguin vorkommen.
Nenne sieben Berufe, bei denen man auch nachts arbeitet.
Nenne acht Obst- oder Gemüsesorten, die nicht rot sind.
Erfinde drei Tiere, die es nicht gibt, und beschreibe sie kurz.
Nenne fünf Städte, die mit B anfangen.
Nenne zehn Wörter, die mit M anfangen.
Erfinde für jeden Mitspieler eine Superkraft.
Nenne sechs Sportarten, für die man keinen Ball braucht.
Beschreibe einen Stuhl so, als wäre er ein Raumschiff.
Nenne sechs Musikrichtungen.
Sage dreimal schnell und fehlerfrei: „Fischers Fritz fischt frische Fische.“
Sage dreimal schnell und fehlerfrei: „Blaukraut bleibt Blaukraut und Brautkleid bleibt Brautkleid.“
Sage dreimal schnell und fehlerfrei: „Zehn zahme Ziegen ziehen zehn Zentner Zucker zum Zoo.“
Sage dreimal schnell und fehlerfrei: „Der Potsdamer Postkutscher putzt den Potsdamer Postkutschkasten.“
Sage dreimal schnell und fehlerfrei: „Zwischen zwei Zwetschgenzweigen zwitschern zwei Schwalben.“
Sage dreimal schnell und fehlerfrei: „Schnecken erschrecken, wenn Schnecken an Schnecken schlecken.“
Sage das Alphabet fehlerfrei auf und klatsche bei A, E, I, O und U.
Sage die Monate rückwärts auf, von Dezember bis Januar.
Sage jeden zweiten Wochentag auf, von Montag an, bis alle sieben dran waren.
Zähle von 100 in Siebenerschritten rückwärts bis 51: 100, 93, 86 und so weiter.
Zähle von 1 bis 40. Statt jeder Zahl, die durch 4 teilbar ist, klatschst du.
Zähle von 1 bis 30. Statt jeder Zahl, in der eine 3 vorkommt, sagst du „Prosit“.
Sage ohne Uhr „Stopp“, wenn 20 Sekunden um sind. Bis zu drei Sekunden daneben zählt.
Schätze ohne Uhr, wie spät es ist. Bis zu zehn Minuten daneben zählt.
Sprich 30 Sekunden lang über Socken, ohne „äh“ zu sagen.
Sprich 30 Sekunden lang über Kartoffeln, ohne länger als drei Sekunden Pause zu machen.
Erzähle deinen heutigen Tag in genau fünf Wörtern.
Beschreibe deinen Lieblingsfilm in einem einzigen Satz. Jemand muss ihn erraten.
Beschreibe einen Mitspieler mit drei netten Eigenschaften. Jemand muss erraten, wer es ist.
Mache jedem Mitspieler ein ehrliches Kompliment.
Erfinde einen Trinkspruch, der sich reimt.
Halte eine feierliche Neujahrsrede. Sie muss mindestens 20 Sekunden dauern.
Moderiere die letzten zehn Sekunden vor Mitternacht wie ein Sportreporter.
Sage das Wetter für die Küche voraus, wie im Fernsehen.
Verkaufe den Mitspielern eine leere Flasche als Luxusprodukt. Einer muss „gekauft“ sagen.
Verkaufe den Mitspielern Schnee im Winter. Einer muss „gekauft“ sagen.
Erfinde eine Ausrede fürs Zuspätkommen, in der ein Kamel vorkommt.
Erfinde eine Ausrede für vergessene Hausaufgaben, in der ein Roboter vorkommt.
Erkläre einem Außerirdischen, warum Menschen Silvester feiern.
Erkläre einem Ritter aus dem Mittelalter, was ein Handy ist.
Erkläre, wie man ein Ei kocht, als wäre es eine Geheimmission.
Erfinde einen neuen Feiertag und erkläre, wie man ihn feiert.
Erfinde ein lustiges Gesetz, das ab morgen für alle in diesem Raum gilt.
Erfinde einen Film über diesen Abend: Titel, Held und Ende.
Erfinde eine Schlagzeile über diesen Abend für die Zeitung von morgen.
Erfinde einen Werbespruch für den Monat November.
Erfinde ein Restaurant für Hunde: einen Namen und drei Gerichte.
Alle Mitspieler sind eine Band. Erfinde den Namen und verteile die Instrumente.
Erfinde drei Eissorten, die es noch nicht gibt.
Erfinde ein neues Wort und erkläre, was es bedeutet.
Erzähle einen Witz. Mindestens einer muss lachen oder lächeln.
Bringe jemanden zum Lachen, ohne zu sprechen und ohne jemanden zu berühren.
Bleibe 30 Sekunden ernst, während die anderen dich zum Lachen bringen wollen.
Schau einem Mitspieler 20 Sekunden in die Augen, ohne zu lachen.
Unterhalte dich 30 Sekunden mit den anderen. Du darfst dabei nur Fragen stellen.
Beantworte fünf Fragen der Mitspieler, ohne „ja“ oder „nein“ zu sagen.
Beantworte fünf Fragen der Mitspieler jedes Mal mit einer Lüge.
Erzähle zwei wahre Dinge und eine Lüge über dich. Geschafft, wenn die Mehrheit falsch tippt.
Nenne drei Wörter mit mindestens fünf Silben.
Nenne fünf Wörter mit doppeltem E, zum Beispiel „Tee“.
Nenne fünf Wörter, die mit „Schnee“ anfangen.
Nenne sechs Wörter, die mit „Haus“ anfangen.
Nenne sechs Wörter, die mit „-ung“ enden.
Bilde einen Satz aus fünf Wörtern, die alle mit M anfangen.
Bilde einen Satz aus vier Wörtern, die alle mit S anfangen.
Bilde einen Satz mit den Wörtern „Pinguin“, „Rakete“ und „Suppe“.
Bilde einen Satz mit den Wörtern „Oma“, „Discokugel“ und „Gurke“.
Bilde drei Wörter aus den Buchstaben von SILVESTER.
Bilde drei Wörter aus den Buchstaben von WEIHNACHTEN.
Buchstabiere deinen Vornamen rückwärts.
Nenne zu jedem Buchstaben deines Vornamens ein Tier oder ein Essen.
Nenne sechs Farben des Regenbogens.
Nenne acht deutsche Bundesländer.
Nenne acht Hauptstädte in Europa.
Nenne fünf Flüsse in Deutschland.
Nenne fünf Planeten unseres Sonnensystems.
Nenne sechs Märchen.
Nenne sechs Disney-Filme.
Nenne acht Automarken.
Nenne sechs Musikinstrumente, in die man nicht hineinbläst.
Nenne sechs Dinge, die man an Silvester braucht.
Nenne acht Dinge, die in jede Küche gehören.
Nenne acht Dinge, die man zum Camping mitnimmt.
Nenne acht Dinge, die rund sind.
Nenne sechs Dinge, die gelb sind.
Nenne vier Dinge, die kleiner als eine Erbse sind.
Nenne sechs Dinge, die größer als ein Haus sind.
Nenne sechs Brett- oder Kartenspiele.
Nenne sechs Gewürze.
Nenne fünf Käsesorten.
Nenne acht Pizzabeläge.
Nenne fünf Dinge in diesem Raum, die aus Holz sind.
Schließe die Augen und nenne acht Dinge, die in diesem Raum stehen.
Schließe die Augen und nenne die Haarfarbe von drei Mitspielern.
Schließe die Augen und nenne die Farbe der Oberteile von drei Mitspielern.
Schließe die Augen. Ein Mitspieler sagt mit verstellter Stimme „Hallo“. Errate, wer es war.
Schließe die Augen. Die anderen verändern eine Sache auf dem Tisch. Finde sie.
Schau zehn Sekunden auf den Tisch, dreh dich um und nenne sechs Dinge, die darauf liegen.
Baue aus fünf Dingen einen Turm, der zehn Sekunden steht. Nimm nichts Zerbrechliches.
Staple sechs Münzen mit nur einer Hand.
Falte einen Papierflieger, der mindestens zwei Meter weit fliegt.
Falte aus einer Serviette eine Figur. Mindestens einer muss sie erkennen.
Wirf eine Papierkugel aus zwei Metern in einen Eimer. Du hast fünf Versuche.
Puste eine Papierkugel über den ganzen Tisch, ohne sie zu berühren.
Schreibe deinen Namen mit der anderen Hand. Alle müssen ihn lesen können.
Zeichne mit geschlossenen Augen ein Haus. Mindestens einer muss es erkennen.
Zeichne einen Mitspieler in 30 Sekunden. Jemand muss erkennen, wer es ist.
Zeichne ein Fahrrad. Räder, Lenker, Sattel, Pedale und Kette müssen darauf sein.
Zeichne eine Katze, ohne den Stift abzusetzen. Mindestens einer muss sie erkennen.
Würfle mit höchstens fünf Würfen eine Sechs.
Gewinne gegen einen Mitspieler bei „Schere, Stein, Papier“. Wer zuerst zwei Siege hat, gewinnt.
Errate eine Zahl von 1 bis 20. Du hast fünf Versuche und hörst „höher“ oder „tiefer“.
Jemand denkt sich ein Tier aus. Errate es mit höchstens zehn Ja/Nein-Fragen.
Jemand denkt an einen Gegenstand in diesem Raum. Errate ihn mit höchstens acht Ja/Nein-Fragen.
Errate bei drei Mitspielern den Geburtsmonat. Einer muss stimmen.
Nenne aus dem Kopf die Augenfarbe von drei Mitspielern. Eine darf falsch sein.
Ein Mitspieler klopft ein Lied auf den Tisch. Errate es mit höchstens zwei Versuchen.
Klopfe ein bekanntes Lied auf den Tisch. Jemand muss es erkennen.
Pfeife eine bekannte Melodie. Jemand muss sie erkennen.
Singe eine Zeile aus einem Kinderlied wie ein Opernsänger.
Sage den Satz „Das Buffet ist eröffnet“ wütend, traurig und verliebt.
Berichte 20 Sekunden lang wie in den Nachrichten, was gerade im Raum passiert.
Kommentiere 20 Sekunden lang wie beim Fußball, was ein Mitspieler gerade macht.
Mache drei Tiere nach. Die anderen müssen alle drei erkennen.
Mache eine berühmte Person oder Figur nach. Jemand muss sie erkennen.
Zeige drei Gefühle nur mit dem Gesicht. Die anderen müssen alle drei erkennen.
Zeige ohne Worte, was du heute gegessen hast. Jemand muss es erraten.
Spiele einen Roboter, dessen Batterie langsam leer wird.
Laufe in Zeitlupe durch den Raum, als würdest du gerade ein Rennen gewinnen.
Klopfe dir auf den Kopf und kreise gleichzeitig mit der anderen Hand über den Bauch. Zehn Sekunden lang.
Denke dir mit einem Mitspieler einen Handschlag aus vier Teilen aus. Führt ihn zweimal gleich vor.
Finde drei Dinge, die alle in der Runde gemeinsam haben.
Finde heraus, wer in der Runde am weitesten gereist ist.
Finde zwei Personen in der Runde, die dasselbe Lieblingsessen haben.
Ordne alle Mitspieler nach ihrer Schuhgröße. Du darfst fragen.
Ordne alle Mitspieler nach ihrem Geburtstag im Jahr. Du darfst fragen.
Bringe alle dazu, eine La-Ola-Welle zu machen.
Nenne drei gute Vorsätze, die du ganz sicher nicht einhalten wirst.
Nenne drei schöne Dinge, die du in diesem Jahr erlebt hast.
Sage drei Mitspielern eine lustige Zukunft für das neue Jahr voraus.
Sage „Frohes neues Jahr“ in drei verschiedenen Sprachen oder Dialekten.
Erfinde ein Gericht aus Gurke, Schokolade und Käse und preise es an wie ein Sternekoch.
Erzähle eine kurze Gruselgeschichte, in der ein Toaster die Hauptrolle spielt.
`).map(term => ({ term, hint: challengeHint }));

  /* Zu jedem Startwort gibt es mindestens vier geläufige Reime. */
  cards.reim = words(`
Haus | Maus | Laus | Strauß | Nacht | Macht | Pracht | Licht | Gesicht | Gedicht
Gewicht | Pflicht | Stern | Kern | Hand | Wand | Sand | Land | Strand | Band
Tisch | Fisch | Ball | Knall | Stall | Stein | Bein | Schwein | Wein | Baum
Traum | Raum | Schaum | Tier | Bier | Papier | Klavier | Zeit | Kleid | Streit
Geld | Feld | Held | Wind | Kind | Rind | Hut | Mut | Wut | Blut
Sonne | Tonne | Regen | Segen | Kuss | Fluss | Nuss | Meer | Wort | Ort
Sport | Saal | Zahl | Wahl | Schal | Brot | Boot | Not | Herz | Schmerz
Klang | Gesang | Spiel | Ziel | Hase | Nase | Vase | Rose | Hose | Dose
Katze | Tatze | Matratze | Hund | Mund | Pfund | Topf | Kopf | Knopf | Tasche
Flasche | Kanne | Pfanne | Tanne | Tanz | Kranz | Schwanz | Bank | Schrank | Fell
Duell | Buch | Tuch | Besuch | Decke | Ecke | Schnecke | Brücke | Mücke | Lücke
Ring | Schmetterling | Ratte | Matte | Krawatte | Welle | Quelle | Forelle | Rock | Stock
Sack | Bett | Brett | Tablett | Fleck | Dreck | Versteck | Glück | Stück | Trick
Suppe | Puppe | Krone | Zitrone | Kanone | Zahn | Bahn | Hahn | Lohn | Thron
Eis | Reis | Kreis | Preis | Wagen | Magen | Schlange | Zange | Laub | Staub
Kamm | Schwamm | Mühle | Seife | Reise | Wiese | Schatz | Blitz | Witz | Butter
Schuh | Kuh | Tee | Schnee | Papagei | Frau | Gabel | Zimmer | Tasse | Kette
`).map(term => ({ term }));

  /* Begriffe, bei denen ein einziges kluges Wort reichen kann. */
  cards.oneword = words(`
James Bond | Batman | Harry Potter | Sherlock Holmes | Super Mario | Pikachu | Darth Vader | SpongeBob | Shrek | Obelix
Albert Einstein | Mozart | Mona Lisa | Titanic | Pinocchio | Dracula | Rapunzel | Schneewittchen | Rotkäppchen | Robin Hood
Pizza | Spaghetti | Sushi | Brezel | Döner | Popcorn | Ketchup | Honig | Zitrone | Banane
Schokolade | Käse | Ei | Brot | Salz | Kaffee | Milch | Bier | Sekt | Wasser
Pinguin | Giraffe | Eichhörnchen | Känguru | Katze | Hund | Biene | Spinne | Elefant | Löwe
Frosch | Igel | Krokodil | Hai | Eule | Kuh | Schaf | Schwein | Papagei | Schnecke
Zahnarzt | Feuerwehr | Postbote | Astronaut | Koch | Schiedsrichter | Friseur | Pilot | Lehrer | Polizist
Pirat | Cowboy | Vampir | Hexe | Clown | König | Ritter | Zauberer | Roboter | Gespenst
Silvester | Weihnachten | Ostern | Halloween | Karneval | Geburtstag | Hochzeit | Urlaub | Montag | Sommer
Fußball | Tennis | Boxen | Schach | Bowling | Marathon | Yoga | Surfen | Skifahren | Angeln
Toaster | Staubsauger | Kühlschrank | Fernbedienung | Waschmaschine | Wecker | Bügeleisen | Taschenlampe | Kopfhörer | Regenschirm
Sonnenbrille | Luftballon | Konfetti | Würfel | Kerze | Schlüssel | Spiegel | Schere | Hammer | Leiter
Paris | London | New York | Berlin | Hamburg | Ägypten | Italien | Australien | China | Hawaii
Schule | Krankenhaus | Kirche | Kino | Bibliothek | Flughafen | Gefängnis | Zoo | Schwimmbad | Sauna
Regenbogen | Vulkan | Wüste | Mond | Sonne | Gewitter | Schnee | Insel | Wald | Meer
Gitarre | Klavier | Schlagzeug | Geige | Karaoke | Ballett | Disco | Oper | Zirkus | Feuerwerk
`).map(term => ({ term }));

  /* Geräusche, die man mit Mund, Händen oder Tisch erzeugen und erkennen kann. */
  cards.sound = words(`
Katze | Hund | Kuh | Schaf | Eule | Frosch | Löwe | Pferd | Schwein | Ente
Hahn | Huhn | Esel | Wolf | Affe | Elefant | Schlange | Biene | Mücke | Specht
Kuckuck | Taube | Krähe | Gans | Truthahn | Möwe | Grille | Bär | Sprechender Papagei | Schnurrende Katze
Trinkender Hund | Galoppierendes Pferd | Maus | Küken | Dinosaurier | Dampflok | Motorrad | Rennauto | Auto, das nicht anspringt | Traktor
Hubschrauber | Flugzeug beim Start | Feuerwehrauto | Schiffshorn | Autohupe | Quietschende Bremsen | Rückwärts fahrender Lkw | Straßenbahn | Blinker im Auto | Scheibenwischer
Mixer | Staubsauger | Föhn | Waschmaschine | Elektrische Zahnbürste | Rasierapparat | Toaster | Mikrowelle | Kaffeemaschine | Wasserkocher
Tickende Uhr | Wecker | Klingelndes Telefon | Vibrierendes Handy | Türklingel | Knarrende Tür | Zuschlagende Tür | Anklopfen | Kirchenglocke | Kuckucksuhr
Tastatur | Drucker | Supermarktkasse | Fotoapparat | Schere | Säge | Hammer | Bohrmaschine | Presslufthammer | Kettensäge
Rasenmäher | Besen | Reißverschluss | Klettverschluss | Papier zerreißen | Sektkorken | Getränk einschenken | Dose öffnen | Mit Gläsern anstoßen | Mit dem Strohhalm trinken
Suppe schlürfen | In einen Apfel beißen | Chips essen | Brutzelnde Pfanne | Platzendes Popcorn | Tropfender Wasserhahn | Toilettenspülung | Dusche | Gluckernder Abfluss | Schnarchen
Gähnen | Niesen | Husten | Schluckauf | Gurgeln | Nase putzen | Weinendes Baby | Kichern | Böses Lachen | Kuss
Zähneklappern | Herzschlag | Sich erschrecken | Außer Atem sein | Applaus | Jubel im Stadion | Buhrufe | Zähne putzen | Regen | Wind
Donner | Meereswellen | Schritte im Schnee | Schritte auf der Treppe | Stöckelschuhe | Lagerfeuer | Sprung ins Wasser | Silvesterrakete | Knallfrosch | Luftballon aufblasen
Platzender Luftballon | Trillerpfeife | Boxkampf | Tischtennis | Basketball | Bowlingkugel | Trommel | Trompete | Geige | E-Gitarre
Kontrabass | Dudelsack | Beatbox | Triangel | Gespenst | Roboter | Ufo | Lichtschwert | Laserpistole | Zombie
Hexe | Pirat mit Holzbein | Spieluhr | Darth Vader
`).map(term => ({ term }));

  /* Kategorien mit vielen möglichen Antworten. */
  cards.drei = words(`
Obst mit Kernen | Berufe mit Uniform | Das findet man an einem Bahnhof | Gelbe Lebensmittel | Tiere mit Schnabel
Dinge in einer Werkzeugkiste | Länder am Meer | Gegenstände mit Rollen | Wörter mit doppeltem L | Das findet man in einem Museum
Essen aus Kartoffeln | Orte, an denen man Schlange steht | Tiere, die im Wasser leben | Instrumente mit Saiten | Dinge mit Knöpfen
Orte mit einer Bühne | Sportarten mit Ball | Sachen, die man falten kann | Planeten | Etwas aus Glas
Dinge, die man zum Camping mitnimmt | Italienische Gerichte | Pflanzen im Garten | Gegenstände mit Reißverschluss | Dinge im Badezimmer
Das findet man in einer Bücherei | Getränke ohne Kohlensäure | Tiere mit Streifen | Dinge mit einem Griff | Dinge bei einer Hochzeit
Süßigkeiten mit Schokolade | Etwas, das man aufhängt | Fahrzeuge ohne Motor | Das findet man im Gefrierfach | Etwas mit Deckel
Brettspiele | Gegenstände aus Papier | Dinge in einer Sporttasche | Das findet man in einer Bäckerei | Dinge an Silvester
Rote Lebensmittel | Grüne Lebensmittel | Weiße Lebensmittel | Sachen, die rund sind | Dinge, die brennen können
Sachen, die klingeln oder piepen | Dinge, die stinken | Sachen, die gut riechen | Dinge, die kleben | Sachen, die glitzern
Sachen, die man nur im Winter braucht | Dinge, die man nur im Sommer braucht | Das findet man am Strand | Dinge im Schwimmbad | Das findet man auf einem Spielplatz
Dinge in einem Krankenhaus | Das findet man in einer Schule | Dinge in einem Büro | Das findet man in einer Handtasche | Dinge in einem Koffer
Das findet man im Kühlschrank | Dinge in einer Küchenschublade | Das findet man auf dem Frühstückstisch | Dinge im Kinderzimmer | Das findet man im Auto
Dinge, die fliegen | Sachen, die schwimmen | Dinge mit Rädern | Etwas mit Batterie | Gegenstände mit Stecker
Dinge aus Holz | Etwas aus Metall | Gegenstände aus Plastik | Dinge aus Leder | Etwas aus Wolle
Etwas, das man oft verliert | Sachen, die man sammeln kann | Dinge, die man verschenkt | Dinge, die leicht kaputtgehen | Etwas, das man werfen kann
Sachen, die es nur im Paar gibt | Sachen, die man an den Füßen trägt | Dinge, die man auf dem Kopf trägt | Etwas, das man morgens macht | Sachen, die man im Kino macht
Dinge, vor denen viele Angst haben | Gründe, zu spät zu kommen | Gründe, zu feiern | Ausreden, um nicht zu spülen | Gute Vorsätze für das neue Jahr
Dinge, die man im Stau macht | Tiere auf dem Bauernhof | Tiere in Afrika | Tiere im Wald | Tiere mit vier Buchstaben
Tiere, die Eier legen | Haustiere | Insekten | Vögel | Fische
Hunderassen | Bäume | Blumen | Gemüsesorten | Beeren
Nüsse | Käsesorten | Brotsorten | Nudelsorten | Eissorten
Pizzabeläge | Kuchen oder Torten | Suppen | Gewürze | Dinge zum Grillen
Heiße Getränke | Cocktails | Fast-Food-Gerichte | Etwas, das man aufs Brot streicht | Lebensmittel mit K
Länder in Europa | Länder in Asien | Länder in Afrika | Inseln | Hauptstädte
Städte mit H | Deutsche Bundesländer | Flüsse | Gebirge | Berühmte Bauwerke
Sprachen | Währungen | Automarken | Sportarten im Wasser | Sportarten im Winter
Sportarten zu zweit | Fußballvereine | Berühmte Sportler | Musikinstrumente zum Blasen | Musikrichtungen
Bands | Sängerinnen | Schauspieler | Superhelden | Zeichentrickfiguren
Märchen | Disney-Filme | Fernsehserien | Bösewichte aus Filmen | Computerspiele
Kartenspiele | Partyspiele | Hobbys | Berufe mit T | Berufe im Freien
Schulfächer | Körperteile mit A | Vornamen mit M | Vornamen mit fünf Buchstaben | Kleidungsstücke
Schmuckstücke | Möbelstücke | Werkzeuge | Haushaltsgeräte | Farben außer Rot, Blau und Gelb
Feste und Feiertage | Dinge am Weihnachtsbaum | Faschingskostüme | Wörter, die mit „Schnee“ anfangen | Wörter mit Z
`).map(term => ({ term }));

  /* Kurze, bekannte Wörter ohne Umlaute. Rückwärts darf nichts Anstößiges herauskommen. */
  cards.rueckwaerts = words(`
ZEBRA | LAMPE | RAKETE | GABEL | KISSEN | WOLKE | KAMERA | SANDUHR | KONFETTI | FEUERWERK
BIENE | MELONE | KAPPE | PALME | GARTEN | STERN | MAUER | PIRAT | KOMPASS | TORTE
SILBER | SOCKE | INSEL | FENSTER | LATERNE | TIGER | TROMMEL | KAKTUS | PAPAGEI | EISBERG
AMPEL | MITTWOCH | KALENDER | WINDRAD | GLETSCHER | MONDLICHT | APFEL | BANANE | BIRNE | KIRSCHE
TOMATE | GURKE | ZWIEBEL | KARTOFFEL | BUTTER | HONIG | KUCHEN | PIZZA | NUDEL | SUPPE
SALAT | ZUCKER | KAFFEE | WASSER | FLASCHE | TELLER | TASSE | MESSER | PFANNE | KANNE
TISCH | STUHL | ZITRONE | SCHRANK | SPIEGEL | TEPPICH | WECKER | KERZE | BESEN | EIMER
HAMMER | NAGEL | LEITER | PINSEL | SCHERE | ZANGE | SCHRAUBE | BOHRER | SCHLAUCH | BATTERIE
HANDTUCH | KATZE | PFERD | ELEFANT | GIRAFFE | KAMEL | ADLER | PINGUIN | DELFIN | SPINNE
SCHNECKE | FROSCH | SCHLANGE | HAMSTER | FLAMINGO | KROKODIL | AMEISE | FUCHS | HIMBEERE | PYRAMIDE
BAHNHOF | FAHRRAD | TRAKTOR | FLUGZEUG | BAGGER | SCHIFF | ROLLER | FLUGHAFEN | TUNNEL | KREUZUNG
SOMMER | WINTER | HERBST | STURM | NEBEL | BLITZ | DONNER | SCHNEE | SONNE | PLANET
GITARRE | KLAVIER | TROMPETE | GEIGE | MUSIK | DISCO | PARTY | ABENTEUER | MASKE | KRONE
SCHATTEN | RITTER | DRACHE | HEXE | KOFFER | STRAND | HAFEN | ANKER | MUSCHEL | WELLE
SCHULE | TAFEL | FEDER | BRIEF | ZEITUNG | COMPUTER | TELEFON | ROBOTER | MAGNET | GEHEIMNIS
DEZEMBER | JANUAR | KNOBLAUCH | KORKEN | MINUTE | SEKUNDE | WUNDER | GESCHENK | SCHLEIFE | BALLON
`).map(term => ({ term, answer: [...term].reverse().join(' ') }));

  /* 150 Merkkarten aus fünf Gruppen mit je 30 bekannten Wörtern.
     Zwei Karten haben höchstens ein Wort gemeinsam. */
  const memoryWords = [
    'Pinguin Fuchs Giraffe Delfin Kaninchen Papagei Schildkröte Biene Elefant Schwan Igel Frosch Tiger Hamster Eule Krokodil Pferd Schnecke Affe Wal Zebra Ente Bär Maus Schmetterling Kamel Huhn Spinne Wolf Ziege',
    'Zitrone Brezel Kartoffel Kakao Melone Käse Mandarine Waffel Apfel Honig Tomate Pizza Banane Nudeln Gurke Kuchen Erdbeere Brot Zwiebel Popcorn Karotte Schokolade Suppe Pommes Kirsche Salat Ketchup Milch Wurst Keks',
    'Schlüssel Schere Trommel Bürste Kompass Kissen Lineal Kerze Koffer Glocke Hammer Lampe Teppich Wecker Spiegel Gabel Eimer Regenschirm Brille Gitarre Teller Seife Besen Leiter Kamera Ball Hut Fernseher Rucksack Würfel',
    'Schnee Nebel Wind Regenbogen Vulkan Blitz Mond Stern Wolke Sonne Donner Regen Wüste Wiese Fluss Blume Baum Stein Sand Feuer Eis Pilz Höhle Wasserfall Sturm Blatt Planet Komet Kaktus Muschel',
    'Bahnhof Leuchtturm Bäckerei Zirkus Schule Museum Kino Hafen Brücke Insel Burg Zoo Flughafen Küche Kirche Schwimmbad Garten Tankstelle Friseur Hotel Keller Balkon Supermarkt Strand Krankenhaus Spielplatz Restaurant Büro Bauernhof Stadion'
  ].map(column => column.split(' '));
  cards.merkduell = Array.from({ length: 150 }, (_, i) => {
    const shift = Math.floor(i / 30);
    const list = memoryWords.map((column, j) => column[(i + shift * j + 7 * j) % column.length]);
    const start = (i + shift) % list.length;
    return { term: [...list.slice(start), ...list.slice(0, start)].join(' · ') };
  });
})();
