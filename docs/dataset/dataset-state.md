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
| Personen | 181 | 992 |
| Relationen | 219 (192 Eltern, 25 Ehen, 2 Geschwister) | nur `parents` |
| Eindeutig matchbar | 137 | |
| Eltern identisch | 103 | |
| Eltern abweichend | 34 | |
| Lokal ohne Match | 15 | |
| Online ohne lokal | 732 (davon 92 direkt verwandt) | |

## Korrekt

103 von 137 eindeutig gematchten Personen haben identische Eltern (u. a. Fëanor-Söhne, Elrond, Elros, Eärendil, Aragorn).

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

- [ ] C1 Idril: Turgon + Elenwë (beide Personen existieren? Relationen fehlen).
- [ ] C2 Gilraen: Dírhael + Ivorwen (Personen fehlen).
- [ ] C3 Nerdanel: Mahtan (Person fehlt).
- [ ] C4 Fingon, Aredhel, Argon: Mutter Anairë (Person fehlt).
- [ ] C5 Angrod, Aegnor, Galadriel: Mutter Eärwen (Person vorhanden, Relation fehlt).
- [ ] C6 Éomer: Théodwyn; Théoden: Morwen (von Lossarnach); Théodred: Elfhild.
- [ ] C7 Tar-Ancalimë: Erendis; Tar-Aldarion: Almarian; Tar-Palantir: Inzilbêth.
- [ ] C8 Tar-Anárion: Hallacar; Tar-Alcarin: Herucalmo.

### D. Fehlende Ehen

- [ ] D1 Beren + Lúthien (beide Personen existieren, Ehe fehlt).
- [ ] D2 Morwen + Thengel.
- [ ] D3 Ehen für ergänzte Elternpaare aus Abschnitt C (Turgon+Elenwë, Finarfin+Eärwen, Théodwyn+Éomund, Erendis+Tar-Aldarion usw.).
- [ ] D4 Lokale Ehen ohne Online-Beleg prüfen: Elwë+Melian (nur Namensvariante?), Gildis+Hador, Beren Erchamion+Lúthien, Enel+Enelyë, Imin+Iminyë, Ilwen+Ingwë, Tata+Tatië (Letztere vier siehe B10).

### E. Fehlende Personen (92 direkt verwandte, Auswahl)

- [ ] E1 Elros-Linie / Númenor: Vardamir, Manwendil, Atanalcar, Tindómiel, Isilmë, Isilmo, Mairen, Tar-Ardamin, Gimilzagar, Inzilbêth, Gimilkhâd, Tar-Míriel, Almiel, Ailinel, Hallacar, Herucalmo, Almarian, Erendis.
- [ ] E2 Elendil-Linie / Gondor + Arnor: Isildur, Anárion, Elendur, Arvedui, Arassuil, Dírhael, Ivorwen, Anardil, Cemendur, Aldamir, Ornendil, Minastan, Valacar, Telumehtar.
- [ ] E3 Rohan: Eorl, Baldor, Eofor, Helm, Fréalaf, Fastred, Folcred, Théodwyn, Elfhild, Éowyn, Elfwine, Elboron.
- [ ] E4 Erstes Zeitalter / Eldar: Finrod, Orodreth, Írimë, Mahtan, Anairë, Eluréd, Elurín, Lalaith, Galathilion, Ingil.
- [ ] E5 Haus Bëor / Hador / Haleth: Boromir, Baranor, Belegor, Hirwen, Gilwen, Bregil, Hathol, Glóredhel, Gundor, Handir, Hunleth, Hundad, Beleth, Meleth.
- [ ] E6 Gondor-Truchsessen u. a.: Ecthelion II, Túrin I/II, Denethor I, Belecthor I, Beregond, Egalmoth, Pelendur, Caliondo, Celebrindor, Vidumavi.
- [ ] E7 Rest der 732 Online-Charaktere: Scope entscheiden `[?]` (Demo klein halten vs. Vollimport; Hobbits, Zwerge, Orks usw. nicht Teil von „demo“?).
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

- 2026-12-30: Initiale Analyse und Erstellung dieser Liste (kein Datensatz geändert).
