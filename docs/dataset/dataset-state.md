# Dataset State – `datasets/demo`

Lebendes Dokument: Todo-Liste für den Demo-Datensatz. Nach jedem Batch Status, Zähler und Abschnitt „Changelog“ aktualisieren.

## Referenz & Methodik

- Referenz: <https://lotrproject.com/family-tree/?c=imin> (`?c=` markiert nur eine Person; der Baum ist identisch).
- Die Seite rendert per JS. Die Daten liegen als JS-Literal im Bundle `/_astro/index.astro_astro_type_script_index_0_lang.*.js` (`characters:[{id,name,race,born,died,canon,parents[],…}]`). Extraktion: Bundle laden, Array per Klammerzählung ausschneiden, mit `node` evaluieren (`!0` → `true`).
- Online gibt es keine expliziten Ehen. Paare = zwei Eltern eines gemeinsamen Kindes.
- Lokale Richtung: `biological_parent.from` = Elternteil, `to` = Kind (144/145 geprüft).
- Matching per Name (ohne Diakritika, ohne Klammerzusatz). Mehrdeutige Namen (Haleth, Beren, Númendil, Valandil, Eärendur) sind **nicht** automatisch verglichen → manuell prüfen.
- Stand der Analyse: 2026-12-30. Online ist nicht Wahrheit, nur Referenz; Abweichungen gegen Tolkien-Quellen (Tolkien Gateway) gegenprüfen.

## Kennzahlen (Stand 2026-12-30)

| | Lokal | Online |
|---|---|---|
| Personen | 218 | 992 |
| Relationen | 284 (244 Eltern, 2 Vorfahren, 36 Ehen, 2 Geschwister) | nur `parents` |
| Eindeutig matchbar | 178 | |
| Eltern identisch | 160 | |
| Eltern abweichend | 18 | |
| Lokal ohne Match | 14 | |
| Online ohne lokal | 691 verschiedene normalisierte Namen | 79 direkt verwandte Personen |

## Korrekt

160 von 178 eindeutig gematchten Personen haben identische Eltern. „Morwen of Lossarnach“ wird bewusst nicht automatisch mit einer der drei online als „Morwen“ bezeichneten Personen gleichgesetzt.

## Todo-Liste

Legende: `[ ]` offen, `[x]` erledigt, `[?]` Entscheidung nötig.

### A. Namen / Duplikate / Bereinigung

- [x] A1 Ausführliche Namen behalten: Elwë (Thingol), Finrod Felagund, Eorl the Young, Fréaláf Hildeson, Helm Hammerhand, Elfwine the Fair. Gidlis → Gildis. Beleg Cúthalion ist nicht Beleg von Arthedain.
- [?] A2 In *The Book of Lost Tales* ist [Maidros](https://tolkiengateway.net/wiki/Maidros_(grandfather_of_F%C3%ABanor)) über [Bruithwir](https://tolkiengateway.net/wiki/Bruithwir) Fëanors Grossvater. Das belegt weder die lokale Elternzuordnung Tata + Tatië noch eine Identität mit Fëanors Sohn Maedhros. Lokalen Eintrag bis B10 unverändert lassen; frühe Linie als separate Quellenvariante prüfen.
- [x] A3 [Beren (son of Belemir)](https://tolkiengateway.net/wiki/Beren_(son_of_Belemir)) ist der Grossvater von Beren Erchamion. Keine Zusammenführung.
- [x] A3b „Beren (the Elder)“ und die Relation Beor → Beren archiviert. Die Beschreibung nennt abweichend Boron als Vater und wiederholt die Rolle des Grossvaters aus A3.
- [x] A4 Haleth (Haladin/Rohan), Valandil (Andúnië/Arnor) und Eärendur (Andúnië/Arnor) getrennt. Je eine unverbundene Kopie von Eärendur und Númendil aus Andúnië archiviert.
- [x] A5 Celebrindor und Vardamir Nólimon korrigiert. [Lalwen](https://tolkiengateway.net/wiki/Lalwen) ist Írimë, [Ilwen](https://tolkiengateway.net/wiki/Ilwen) Ingwës Frau. [Nurwë](https://tolkiengateway.net/wiki/Nurw%C3%AB) ist als Avari-Anführer belegt, seine lokale Abstammung bleibt mit B10 zu prüfen.
- [x] Andúnië: [Eärendur](https://tolkiengateway.net/wiki/E%C3%A4rendur_(Lord_of_And%C3%BAni%C3%AB)) ist der 15. Herr, [Númendil](https://tolkiengateway.net/wiki/N%C3%BAmendil) der 17. und sein Enkel. Valandil → Eärendur und Eärendur → Númendil archiviert, keine erfundenen Zwischengenerationen.
- [x] Phase 4 Review: Valandil → Eärendur als `ancestor` (belegte Abstammung, direkte Elternfolge unbekannt). Platzierung und Linienführung wie `biological_parent`, aber keine direkte Elternschaft im Datenvergleich. Eärendur → [16. Herr von Andúnië](https://tolkiengateway.net/wiki/N%C3%BAmendil#Genealogy) → Númendil als direkte Elternfolge.
- `ancestor`: Ein kleiner Zickzack im senkrechten Linienabschnitt markiert übersprungene Generationen. Die Kartenpositionen bleiben unverändert.
- [ ] Andúnië: Lebensdaten separat prüfen.

### B. Falsche / abweichende Eltern

- [x] B1 Tar-Súrion → Isilmo → Tar-Minastir. Tar-Telperiën ist seine Tante.
- [x] B2 Tar-Calmacil → Tar-Ardamin → Ar-Adûnakhôr.
- [x] B3 Ar-Gimilzôr → Gimilkhâd → Ar-Pharazôn. Inzilbêth für beide Söhne in Phase 5 ergänzen.
- [x] B4 Bëor → Baran → Boron → Boromir (Lord of Ladros) → Bregor.
- [x] B5 Malvegil: Vater Celebrindor, Namenskorrektur genügt.
- [x] B6 Zwischen Araphant und Arathorn I sind Arvedui und alle elf [Häuptlinge bis Arassuil](https://tolkiengateway.net/wiki/Chieftains_of_the_D%C3%BAnedain) ergänzt.
- [x] B7 Galathil und Celeborn sind Söhne von Galadhon, Enkel von Elmo.
- [x] B8 Tar-Amandil: Vater Vardamir Nólimon, Namenskorrektur genügt.
- [x] B9 Hild ist Tochter von Gram und Schwester von Helm Hammerhand.
- [ ] B10 Finwë (lokal Tata+Tatië), Olwë (Enel+Enelyë), Ingwë (Imin+Iminyë), Ingwion (Ingwë+Ilwen): online keine/andere Eltern. Entscheidung `[?]`: Elfen-Urahnen als bewusste Ergänzung behalten und als `noncanon` markieren, oder entfernen. Imin online: Elf, noncanon, ohne Relationen.
- [ ] B11 Lúthien: lokal Half-elf, online Elf (Tolkien: Elfe/Maia-Mutter → fachlich prüfen). Melian Maia↔Ainur nur Label-Unterschied (kein Fix nötig).
- [ ] B12 [Indis](https://tolkiengateway.net/wiki/Indis#Other_versions_of_the_legendarium) als Canonicity-Testfall: Im Core bleiben ihre Eltern bewusst offen. Die Zugehörigkeit zu den Minyar/Vanyar belegt keine direkte Abstammung. Für Replace und Compare prüfen, dass die unterschiedlichen Verwandtschaftsverhältnisse zu Ingwë nur im jeweiligen Quellenkontext erscheinen und nicht vermischt werden.

### C. Fehlende zweite Elternteile (Relation + ggf. Person)

- [x] C1 [Idril](https://tolkiengateway.net/wiki/Idril): Turgon und Elenwë als Eltern ergänzt.
- [x] C2 Gilraen: Dírhael + Ivorwen.
- [x] C3 Nerdanel: Mahtan.
- [x] C4 Fingon, Turgon, Aredhel, Argon: Mutter Anairë.
- [x] C5 Finrod Felagund, Angrod, Aegnor, Galadriel: [Eärwen](https://tolkiengateway.net/wiki/E%C3%A4rwen) als Mutter ergänzt.
- [x] C6 Éomer: Théodwyn; Théoden und Théodwyn: Morwen of Lossarnach + Thengel; Théodred: Elfhild.
- [x] C7 Tar-Ancalimë: Erendis; Tar-Aldarion, Ailinel und Almiel: Almarian; Tar-Palantir und Gimilkhâd: Inzilbêth.
- [x] C8 Tar-Anárion: Hallacar; Tar-Alcarin: Herucalmo (Tar-Anducal).

### D. Fehlende Ehen

- [x] D1 Beren Erchamion + Lúthien: Ehe bereits vorhanden.
- [x] D2 Morwen of Lossarnach + Thengel.
- [x] D3 Ehen für C1–C8 erfasst. Zusätzlich die erzwungene Ehe von [Tar-Míriel](https://tolkiengateway.net/wiki/Tar-M%C3%ADriel) mit Ar-Pharazôn dokumentiert.
- [ ] D4 Lokale Ehen ohne Online-Beleg prüfen: Elwë+Melian (nur Namensvariante?), Gildis+Hador, Beren Erchamion+Lúthien, Enel+Enelyë, Imin+Iminyë, Ilwen+Ingwë, Tata+Tatië (Letztere vier siehe B10).

### E. Fehlende Personen (79 direkt verwandte, Auswahl)

- [x] E1 Elros-Linie / Númenor: Manwendil, Atanalcar, Tindómiel, Isilmë, Mairen, Gimilzagar, Inzilbêth, Tar-Míriel, Almiel, Ailinel, Hallacar, Herucalmo, Almarian, Erendis.
- [ ] E1 Folgeprüfung: Vëantur (Almarian), Beregar und Núneth (Erendis), Hallatan (Hallacar), Lindórië und der unbenannte Urenkel Gimilzagars ([Inzilbêth](https://tolkiengateway.net/wiki/Inzilb%C3%AAth)). Gimilzagar → Inzilbêth ist als `ancestor` erfasst, nicht als Vater. Für Herucalmo keinen Online-Platzhalter „?“ übernehmen.
- [x] E2 vorgezogen: Elendil → [Isildur](https://tolkiengateway.net/wiki/Isildur) → [Valandil](https://tolkiengateway.net/wiki/Valandil_(King_of_Arnor)) und Elendil → [Anárion](https://tolkiengateway.net/wiki/An%C3%A1rion).
- [ ] E2 Elendil-Linie / Gondor + Arnor: Elendur, Aratan, Ciryon, Meneldil, Fíriel (Ehe mit Arvedui, Mutter von Aranarth), Anardil, Cemendur, Aldamir, Ornendil, Minastan, Valacar, Telumehtar.
- [ ] E3 Rohan: Baldor, Eofor, Fastred, Folcred, Éowyn, Elboron.
- [ ] E4 Erstes Zeitalter / Eldar: Orodreth, Eluréd, Elurín, Lalaith, Galathilion, Ingil.
- [ ] E5 Haus Bëor / Hador / Haleth: Baranor, Belegor, Hirwen, Gilwen, Bregil, Hathol, Glóredhel, Gundor, Handir, Hunleth, Hundad, Beleth, Meleth.
- [ ] E6 Gondor-Truchsessen u. a.: Ecthelion II, Túrin I/II, Denethor I, Belecthor I, Beregond, Egalmoth, Pelendur, Caliondo, Vidumavi.
- [ ] E7 Übrige Online-Namen: Scope entscheiden `[?]` (Demo klein halten vs. Vollimport; Hobbits, Zwerge, Orks usw. nicht Teil von „demo“?).
- [ ] E8 Canon-Handling `[?]`: Online markiert `noncanon`, `fanfiction`, `nonconsistent`. Vor Import Mapping auf `metadata.canonicity` festlegen (Thorondur, Aldarion, Eldathorn, Forodacil sind online fanfiction).

## Vorschlag für Implementations-Batches

Reihenfolge nach Risiko und Abhängigkeit; je Batch eigenes Review (Schema-Validierung, keine dangling Relationen, Relation-Richtung `from`=Elternteil).

| Batch | Inhalt | Todo | Risiko |
|---|---|---|---|
| 1 | Bereinigung: Duplikate und Namen (Entscheidung zur Namenskonvention zuerst) | A1–A5 | mittel (Mergen ändert IDs/Relationen) |
| 2 | Eltern-Korrekturen Númenor + Rohan + Haus Bëor | B1–B9 | mittel (Quellen prüfen) |
| 3 | Vorhandene Personen: fehlende Mutter/Vater-Relationen und Ehen | C1, C5, C6 (Théoden/Théodred), D1, D2 | niedrig |
| 4 | Neue Eltern-Personen + Relationen (Eldar/Noldor) | C2–C4, E4, D3 | niedrig |
| 5 | Númenor-Königslinie (Elros-Linie) | C7, C8, E1 | mittel |
| 6 | Gondor/Arnor (Elendil-Linie) | E2, E6 | mittel |
| 7 | Rohan-Linie | E3 | niedrig |
| 8 | Haus Bëor/Hador/Haleth | E5 | mittel (Namensduplikate) |
| 9 | Elfen-Urahnen/Canon-Entscheidung und Rassen-Labels | B10, B11, D4, E8 | `[?]` |
| 10 | Scope-Entscheidung für Restmenge | E7 | `[?]` |

Empfohlene Reihenfolge: 3 → 4 (risikoarm, schneller Gewinn) → 1 → 2 → 5–8 → 9/10.

## Prüf-Checkliste pro Batch

- Schema-Validierung gegen `datasets/schema`.
- Keine dangling Relationen; neue IDs als UUID.
- Relation-Richtung und `attributes.date` (Era/Jahr) wie bei bestehenden Einträgen.
- `metadata.canonicity` gesetzt, `sourceLinks` vorhanden.
- Analyse (Vergleich mit Online-Referenz) neu laufen lassen; Kennzahlen oben aktualisieren.

## Changelog

- 2026-12-30: Elros’ Kinder per `metadata.order` in Geburtsreihenfolge sortiert: Vardamir, [Tindómiel](https://tolkiengateway.net/wiki/Tind%C3%B3miel), [Manwendil](https://tolkiengateway.net/wiki/Manwendil), [Atanalcar](https://tolkiengateway.net/wiki/Atanalcar). Unbekannte Geburtsjahre bleiben offen.
- 2026-12-30: Phase 5 Review: 218 Personen, 284 Relationen. `houses[0]` bezeichnet den sichtbaren Zweig, nicht zwingend ein genealogisches Haus. Imladris für Elronds Familie, Númenor ab Elros, Andúnië ab Silmariën bis Amandil, Arnor ab Elendil bis Eärendur von Arnor, Gondor für Anárion, Arthedain von Amlaith bis Arvedui, Chieftains of the Dúnedain von Aranarth bis Aragorn II. Isildur und Anárion vorgezogen; Valandils Geburt auf 3430 Z. Z. korrigiert.
- 2026-12-30: Phase 5: 14 Personen, 17 Elternrelationen, sechs Ehen und eine indirekte Abstammung ergänzt. [Tar-Aldarion](https://tolkiengateway.net/wiki/Tar-Aldarion) geboren 700 statt 736 Z.Z. Gesamt: 216 Personen, 282 Relationen.
- 2026-12-30: Phase 4 Review: Andúnië wieder verbunden, 202 Personen und 258 Relationen.
- 2026-12-30: Phase 4: 16 Personen und 16 Elternrelationen ergänzt, acht Elternzuordnungen korrigiert und zwei unbelegte direkte Abstammungen in `_disabledData` archiviert. Geburtsjahre in den betroffenen Linien mit den Relationsdaten abgeglichen. 201 Personen, 255 Relationen; 19 statt 25 Abweichungen beim automatischen Elternvergleich.
- 2026-12-30: Phase 3, Nachtrag: „Beren (the Elder)“ samt seiner einzigen Elternrelation nach `_disabledData` verschoben. Beide belegten Beren und der lokale Maidros bleiben aktiv.
- 2026-12-30: Phase 3: Namen und Identitäten abgeglichen, keine Relation geändert. In `_disabledData` archiviert: Númendil `9963eb23…` (aktiv `5c25ed30…`) und Eärendur `b4e3ca74…` (aktiv `96e5fbf0…`). Bei Írimë bleibt die bestehende nicht UUID-konforme ID erhalten. Lebensdaten sind nicht Teil dieses Abgleichs.
- 2026-12-30: Phase 2 (C2–C4, C6, D2, teilweise D3): sieben Personen, zwölf Elternrelationen und fünf belegte Ehen ergänzt. [Éomers Geburt](https://tolkiengateway.net/wiki/%C3%89omer) auf 2991 D.Z. korrigiert; 2989 war das [Hochzeitsjahr seiner Eltern](https://tolkiengateway.net/wiki/Th%C3%A9odwyn). Das Schema akzeptiert `marriage`. Alle neuen Einträge sind schemakonform; 44 ältere Relationen enthalten IDs ausserhalb des UUID-Formats. Preview4: 188 Personenkarten ohne Überlappungen.
- 2026-12-30: Phase 1, Nachtrag zu C5: Eärwen als Mutter von Finrod Felagund ergänzt. Der automatische Namensabgleich erfasst „Finrod Felagund“ ↔ „Finrod“ nicht; die 107 Übereinstimmungen bleiben unverändert.
- 2026-12-30: Phase 1 (C1, C5): fünf Elternrelationen ergänzt, Personen und Ehen unverändert. Beim erneuten LOTR-Project-Abgleich stimmen die Eltern von 107 statt 103 Personen überein. Neue Relationen schemakonform, keine fehlenden Endpunkte oder Abstammungszyklen. Bereits vor Phase 1 wurden die Personen-IDs von Enel, Enelyë und Eärwen auch als Relations-IDs verwendet; keine neuen Überschneidungen.
- 2026-12-30: Initiale Analyse und Erstellung dieser Liste (kein Datensatz geändert).
