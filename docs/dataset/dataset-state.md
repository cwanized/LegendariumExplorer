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
| Personen | 188 | 992 |
| Relationen | 242 (210 Eltern, 30 Ehen, 2 Geschwister) | nur `parents` |
| Eindeutig matchbar | 143 | |
| Eltern identisch | 118 | |
| Eltern abweichend | 25 | |
| Lokal ohne Match | 16 | |
| Online ohne lokal | 726 verschiedene normalisierte Namen | 87 direkt verwandte Personen |

## Korrekt

118 von 143 eindeutig gematchten Personen haben identische Eltern. „Morwen of Lossarnach“ wird bewusst nicht automatisch mit einer der drei online als „Morwen“ bezeichneten Personen gleichgesetzt.

## Todo-Liste

Legende: `[ ]` offen, `[x]` erledigt, `[?]` Entscheidung nötig.

### A. Namen / Duplikate / Bereinigung

- [ ] A1 Namensvarianten klären (gleiche Person, anderer Name): Beleg Cúthalion↔Beleg, Elwë (Thingol)↔Thingol, Finrod Felagund↔Finrod, Éorl the Young↔Eorl, Fréaláf Hildeson↔Fréalaf, Helm Hammerhand↔Helm, Elfwine the Fair↔Elfwine, Maidros↔Maedhros, Gidlis↔Gildis (Tippfehler?). Entscheidung: Namenskonvention (lokal ausführlich, Alias online?).
- [ ] A2 Maidros und Maedhros: beides lokal vorhanden? Duplikat prüfen/mergen.
- [ ] A3 „Beren Erchamion“ vs. „Beren“: vermutlich Duplikat → mergen, Ehe-Relation Beren Erchamion+Lúthien konsolidieren.
- [ ] A4 Mehrdeutige Namen manuell abgleichen: Haleth ×2, Beren ×2, Númendil ×2, Valandil ×2, Eärendur ×3.
- [ ] A5 Unklare lokale Personen prüfen: Celebrendil (online evtl. Celebrindor), Vardamë Nólimon (online evtl. Vardamir), Ilwen, Lalwen, Nurwe.

### B. Falsche / abweichende Eltern

- [ ] B1 Tar-Minastir: lokal Tar-Telperiën, online Isilmo.
- [ ] B2 Ar-Adûnakhôr: lokal Tar-Calmacil, online Tar-Ardamin.
- [ ] B3 Ar-Pharazôn: lokal Ar-Gimilzôr, online Gimilkhâd.
- [ ] B4 Boron: lokal Beor, online Baran. Bregor: lokal Baran, online Boromir (Generationenkette Haus Bëor prüfen).
- [ ] B5 Malvegil: lokal Celebrendil, online Celebrindor.
- [ ] B6 Arathorn I: lokal Araphant, online Arassuil.
- [ ] B7 Galathil: lokal Elmo, online Galadhon.
- [ ] B8 Tar-Amandil: lokal Vardamë Nólimon, online Vardamir.
- [ ] B9 Hild: lokal Helm Hammerhand, online Gram.
- [ ] B10 Finwë (lokal Tata+Tatië), Olwë (Enel+Enelyë), Ingwë (Imin+Iminyë), Ingwion (Ingwë+Ilwen): online keine/andere Eltern. Entscheidung `[?]`: Elfen-Urahnen als bewusste Ergänzung behalten und als `noncanon` markieren, oder entfernen. Imin online: Elf, noncanon, ohne Relationen.
- [ ] B11 Lúthien: lokal Half-elf, online Elf (Tolkien: Elfe/Maia-Mutter → fachlich prüfen). Melian Maia↔Ainur nur Label-Unterschied (kein Fix nötig).

### C. Fehlende zweite Elternteile (Relation + ggf. Person)

- [x] C1 [Idril](https://tolkiengateway.net/wiki/Idril): Turgon und Elenwë als Eltern ergänzt.
- [x] C2 Gilraen: Dírhael + Ivorwen.
- [x] C3 Nerdanel: Mahtan.
- [x] C4 Fingon, Turgon, Aredhel, Argon: Mutter Anairë.
- [x] C5 Finrod Felagund, Angrod, Aegnor, Galadriel: [Eärwen](https://tolkiengateway.net/wiki/E%C3%A4rwen) als Mutter ergänzt.
- [x] C6 Éomer: Théodwyn; Théoden und Théodwyn: Morwen of Lossarnach + Thengel; Théodred: Elfhild.
- [ ] C7 Tar-Ancalimë: Erendis; Tar-Aldarion: Almarian; Tar-Palantir: Inzilbêth.
- [ ] C8 Tar-Anárion: Hallacar; Tar-Alcarin: Herucalmo.

### D. Fehlende Ehen

- [ ] D1 Beren + Lúthien (beide Personen existieren, Ehe fehlt).
- [x] D2 Morwen of Lossarnach + Thengel.
- [ ] D3 Ehen für C1–C6 erfasst; C7–C8 noch offen (u. a. Erendis + Tar-Aldarion).
- [ ] D4 Lokale Ehen ohne Online-Beleg prüfen: Elwë+Melian (nur Namensvariante?), Gildis+Hador, Beren Erchamion+Lúthien, Enel+Enelyë, Imin+Iminyë, Ilwen+Ingwë, Tata+Tatië (Letztere vier siehe B10).

### E. Fehlende Personen (87 direkt verwandte, Auswahl)

- [ ] E1 Elros-Linie / Númenor: Vardamir, Manwendil, Atanalcar, Tindómiel, Isilmë, Isilmo, Mairen, Tar-Ardamin, Gimilzagar, Inzilbêth, Gimilkhâd, Tar-Míriel, Almiel, Ailinel, Hallacar, Herucalmo, Almarian, Erendis.
- [ ] E2 Elendil-Linie / Gondor + Arnor: Isildur, Anárion, Elendur, Arvedui, Arassuil, Anardil, Cemendur, Aldamir, Ornendil, Minastan, Valacar, Telumehtar.
- [ ] E3 Rohan: Eorl, Baldor, Eofor, Helm, Fréalaf, Fastred, Folcred, Éowyn, Elfwine, Elboron.
- [ ] E4 Erstes Zeitalter / Eldar: Finrod, Orodreth, Írimë, Eluréd, Elurín, Lalaith, Galathilion, Ingil.
- [ ] E5 Haus Bëor / Hador / Haleth: Boromir, Baranor, Belegor, Hirwen, Gilwen, Bregil, Hathol, Glóredhel, Gundor, Handir, Hunleth, Hundad, Beleth, Meleth.
- [ ] E6 Gondor-Truchsessen u. a.: Ecthelion II, Túrin I/II, Denethor I, Belecthor I, Beregond, Egalmoth, Pelendur, Caliondo, Celebrindor, Vidumavi.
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

- 2026-12-30: Phase 2 (C2–C4, C6, D2, teilweise D3): sieben Personen, zwölf Elternrelationen und fünf belegte Ehen ergänzt. [Éomers Geburt](https://tolkiengateway.net/wiki/%C3%89omer) auf 2991 D.Z. korrigiert; 2989 war das [Hochzeitsjahr seiner Eltern](https://tolkiengateway.net/wiki/Th%C3%A9odwyn). Das Schema akzeptiert `marriage`. Alle neuen Einträge sind schemakonform; 44 ältere Relationen enthalten IDs ausserhalb des UUID-Formats. Preview4: 188 Personenkarten ohne Überlappungen.
- 2026-12-30: Phase 1, Nachtrag zu C5: Eärwen als Mutter von Finrod Felagund ergänzt. Der automatische Namensabgleich erfasst „Finrod Felagund“ ↔ „Finrod“ nicht; die 107 Übereinstimmungen bleiben unverändert.
- 2026-12-30: Phase 1 (C1, C5): fünf Elternrelationen ergänzt, Personen und Ehen unverändert. Beim erneuten LOTR-Project-Abgleich stimmen die Eltern von 107 statt 103 Personen überein. Neue Relationen schemakonform, keine fehlenden Endpunkte oder Abstammungszyklen. Bereits vor Phase 1 wurden die Personen-IDs von Enel, Enelyë und Eärwen auch als Relations-IDs verwendet; keine neuen Überschneidungen.
- 2026-12-30: Initiale Analyse und Erstellung dieser Liste (kein Datensatz geändert).
