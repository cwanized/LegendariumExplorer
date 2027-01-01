# Dataset State – `datasets/demo`

Lebendes Dokument: Todo-Liste für den Demo-Datensatz. Nach jedem Batch Status, Zähler und Abschnitt „Changelog“ aktualisieren.

## Referenz & Methodik

- Referenz: <https://lotrproject.com/family-tree/?c=imin> (`?c=` markiert nur eine Person; der Baum ist identisch).
- Die Seite rendert per JS. Die Daten liegen als JS-Literal im Bundle `/_astro/index.astro_astro_type_script_index_0_lang.*.js` (`characters:[{id,name,race,born,died,canon,parents[],…}]`). Extraktion: Bundle laden, Array per Klammerzählung ausschneiden, mit `node` evaluieren (`!0` → `true`).
- Online gibt es keine expliziten Ehen. Paare = zwei Eltern eines gemeinsamen Kindes.
- Lokale Richtung: `biological_parent.from` = Elternteil, `to` = Kind (144/145 geprüft).
- Matching per Name (ohne Diakritika, ohne Klammerzusatz). Mehrdeutige Namen (Haleth, Beren, Númendil, Valandil, Eärendur) sind **nicht** automatisch verglichen → manuell prüfen.
- Stand der Analyse: 2026-12-30. Online ist nicht Wahrheit, nur Referenz; Abweichungen gegen Tolkien-Quellen (Tolkien Gateway) gegenprüfen.

## Kennzahlen (lokal 2027-01-01, Online-Abgleich 2026-12-31)

| | Lokal | Online |
|---|---|---|
| Personen | 435 | 992 |
| Relationen | 565 (415 Eltern, 22 Vorfahren, 58 Ehen, 2 Geschwister, 50 Schöpfungsverbindungen, 17 Dienstverhältnisse, 1 Lehrbeziehung) | nur `parents` |
| Eindeutig matchbar | 332 | |
| Eltern identisch | 307 | |
| Eltern abweichend | 25 | |
| Lokal ohne Match | 42 | |
| Online ohne lokal | 520 verschiedene normalisierte Namen | 26 direkt verwandte Personen mit eindeutig zugeordnetem Elternteil oder Kind |

## Korrekt

307 von 332 eindeutig gematchten Personen haben identische Eltern. Der Vergleich erkennt die vier Maiar mit vorangestelltem Aman-Namen nicht automatisch. Bei Marhari ist die Abweichung beabsichtigt: Vidugavia ist ein entfernter Vorfahr, kein belegter Vater. „Malach Aradan“ entspricht online „Malach“, wird aber vom Namensvergleich nicht erkannt. „Morwen of Lossarnach“ wird bewusst nicht automatisch mit einer der drei online als „Morwen“ bezeichneten Personen gleichgesetzt. Fastred (son of Folcwine) und Baranor (son of Baran) haben online Namensvetter. Der engere Abgleich direkt verwandter fehlender Personen zählt nur online fehlende lokale Entsprechungen mit eindeutigem Anschluss (Phase 7 nach dieser Definition: 44 statt 74).

## Todo-Liste

Legende: `[ ]` offen, `[x]` erledigt, `[?]` Entscheidung nötig.

### A. Namen / Duplikate / Bereinigung

- [x] A1 Ausführliche Namen behalten: Elwë (Thingol), Finrod Felagund, Eorl the Young, Fréaláf Hildeson, Helm Hammerhand, Elfwine the Fair. Gidlis → Gildis. Beleg Cúthalion ist nicht Beleg von Arthedain.
- [?] A2 In *The Book of Lost Tales* ist [Maidros](https://tolkiengateway.net/wiki/Maidros_(grandfather_of_F%C3%ABanor)) über [Bruithwir](https://tolkiengateway.net/wiki/Bruithwir) Fëanors Grossvater. Die unbelegte Elternzuordnung Tata + Tatië ist archiviert. Frühe Linie als separate Quellenvariante prüfen; keine Gleichsetzung mit Maedhros.
- [x] A3 [Beren (son of Belemir)](https://tolkiengateway.net/wiki/Beren_(son_of_Belemir)) ist der Grossvater von Beren Erchamion. Keine Zusammenführung.
- [x] A3b „Beren (the Elder)“ und die Relation Beor → Beren archiviert. Die Beschreibung nennt abweichend Boron als Vater und wiederholt die Rolle des Grossvaters aus A3.
- [x] A4 Haleth (Haladin/Rohan), Valandil (Andúnië/Arnor) und Eärendur (Andúnië/Arnor) getrennt. Je eine unverbundene Kopie von Eärendur und Númendil aus Andúnië archiviert.
- [x] A5 Celebrindor und Vardamir Nólimon korrigiert. [Lalwen](https://tolkiengateway.net/wiki/Lalwen) ist Írimë, [Ilwen](https://tolkiengateway.net/wiki/Ilwen) Ingwës Frau. [Nurwë](https://tolkiengateway.net/wiki/Nurw%C3%AB) ist in einer frühen Fassung Avari-Anführer; seine Eltern sind unbekannt.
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
- [x] B10 `ancestor`: Tata und Tatië → Finwë; Enel und Enelyë → Elwë und Olwë; Imin und Iminyë → [Ilion](https://tolkiengateway.net/wiki/Ilion). Ilion ist Ingwës Vater. Ingwë und Ilwen bleiben direkte Eltern Ingwions.
- [ ] B10a [Elmo](https://tolkiengateway.net/wiki/Elmo): Bis zur Umsetzung des Canonicity-Features bleiben seine Geschwisterbeziehungen zu Elwë und Olwë sowie der bestehende Zweig unverändert. Erst dann die beiden möglichen `ancestor`-Verbindungen von Enel und Enelyë im jeweiligen Quellenkontext prüfen.
- [x] B11 [Lúthien](https://tolkiengateway.net/wiki/L%C3%BAthien): `Elf` (Sinda), Tochter von Thingol und der Maia Melian. [Half-elven](https://tolkiengateway.net/wiki/Half-elven) bezeichnet elbisch-menschliche Abstammung. Die Wahl der Sterblichkeit ändert ihre Herkunft nicht. Melian bleibt Maia.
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
- [x] D4 Alle sieben im Vergleich fehlenden Ehen bei Tolkien Gateway bestätigt und in `attributes.source` belegt: Elwë (Thingol) + Melian, Gildis + Hador, Beren Erchamion + Lúthien, Enel + Enelyë, Imin + Iminyë, Ilwen + Ingwë, Tata + Tatië. Bestehende Datierungen unverändert.

### E. Fehlende Personen (41 mit eindeutigem Anschluss, Auswahl)

- [x] E1 Elros-Linie / Númenor: Manwendil, Atanalcar, Tindómiel, Isilmë, Mairen, Gimilzagar, Inzilbêth, Tar-Míriel, Almiel, Ailinel, Hallacar, Herucalmo, Almarian, Erendis.
- [x] E1 Folgeprüfung: Vëantur → Almarian, Beregar und Núneth → Erendis, Hallatan → Hallacar, Lindórië → [Inzilbêth](https://tolkiengateway.net/wiki/Inzilb%C3%AAth). Inzilbêths unbenannter Vater ist als Urenkel Gimilzagars erfasst. Für Herucalmo keinen Online-Platzhalter „?“ übernehmen.
- [ ] E1 Weitere Anschlüsse separat prüfen: Orchaldor als Vater Sorontos, Cemendur (Sohn Axanturs) als Vater Hallatans und Beleth → [Beregar](https://tolkiengateway.net/wiki/Beregar) als indirekte Abstammung über die Zeitalter hinweg.
- [x] E2 vorgezogen: Elendil → [Isildur](https://tolkiengateway.net/wiki/Isildur) → [Valandil](https://tolkiengateway.net/wiki/Valandil_(King_of_Arnor)) und Elendil → [Anárion](https://tolkiengateway.net/wiki/An%C3%A1rion).
- [x] E2 Arnor: [Elendur, Sohn Isildurs](https://tolkiengateway.net/wiki/Elendur_(son_of_Isildur)), Aratan und Ciryon ergänzt. Davon getrennt Valandur → [Elendur, König von Arnor](https://tolkiengateway.net/wiki/Elendur_(King_of_Arnor)) → Eärendur. Geburtsjahre der betroffenen Nordlinie und Elternrelationen abgeglichen.
- [x] E2 Gondor: Abstammung von Anárion über Meneldil bis Ondoher und [Fíriel](https://tolkiengateway.net/wiki/F%C3%ADriel), einschliesslich Ornendil. Fíriel und Arvedui als Eltern Aranarths. Ehejahr offen gelassen: 1940 D. Z. liegt nach Aranarths überliefertem Geburtsjahr 1938.
- [ ] E2 [R3C-Testfall Arvedui, Fíriel und Aranarth](../../currentState.md#deferred-test-case-arvedui-fíriel-and-aranarth) – zurückgestellt. Fíriels Original steht fünf Reihen unter Arvedui, Aranarth sechs. Keine fehlenden Generationen. Wie bei Ar-Gimilzôr und Inzilbêth eine direkte Verbindung der Originale statt beider Projektionen prüfen. Zusätzlich die Fortsetzung direkt unter Arvedui gegen die Platzierung unter beiden Eltern abwägen. Keine Datenkorrektur nötig.
- [x] E2b Dol Amroth: [Adrahil](https://tolkiengateway.net/wiki/Adrahil) → Ivriniel, Finduilas und [Imrahil](https://tolkiengateway.net/wiki/Imrahil) → Elphir, Erchirion, Amrothos und [Lothíriel](https://tolkiengateway.net/wiki/Loth%C3%ADriel). Finduilas bleibt mit Denethor II verbunden. Lothíriel und Éomer heirateten 3021 D. Z.; [Elfwine](https://tolkiengateway.net/wiki/Elfwine) wurde im frühen Vierten Zeitalter geboren, genaues Jahr unbekannt.
- [x] E2b Core-Entscheidung: [Imrazôr](https://tolkiengateway.net/wiki/Imraz%C3%B4r) und [Mithrellas](https://tolkiengateway.net/wiki/Mithrellas) mit ihren Kindern [Galador](https://tolkiengateway.net/wiki/Galador) und [Gilmith](https://tolkiengateway.net/wiki/Gilmith) als `canonical` erfasst. Legolas erkennt Imrahils elbische Abstammung in *Die Rückkehr des Königs*. Die konkrete Familie ist in *Nachrichten aus Mittelerde* als Überlieferung des Hauses beschrieben. Galador → Adrahil ist eine `ancestor`-Verbindung, keine direkte Vaterschaft.
- [x] E3 Rohan: Baldor, Eofor, Fastred (son of Folcwine), Folcred. Eofor → Éomund als `ancestor`, nicht als Vater. Die unbenannte Schwester der Zwillinge ist nicht Teil dieses Namensabgleichs.
- [x] E3/E6 Ecthelion II → [Denethor II](https://tolkiengateway.net/wiki/Denethor). Mit Finduilas von Dol Amroth Vater von Boromir und [Faramir](https://tolkiengateway.net/wiki/Faramir). Faramir und [Éowyn](https://tolkiengateway.net/wiki/%C3%89owyn), Tochter von Éomund und Théodwyn, sind Eltern von Elboron.
- [x] E4 Sechs Namen geprüft. [Eluréd und Elurín](https://tolkiengateway.net/wiki/Elur%C3%A9d_and_Elur%C3%ADn) als Söhne Diors und Nimloths ergänzt, Todesjahr wegen ungewissem Schicksal offen. [Lalaith (Urwen)](https://tolkiengateway.net/wiki/Lalaith) ist eine Person, Tochter Húrins und Morwens. [Galathilion](https://tolkiengateway.net/wiki/Galathilion) ist der Weisse Baum von Tirion, nicht der Elf Galathil.
- [ ] E4 **Prüffall für das [Canonicity-Feature](../diagramms/canoncity.md): [Orodreth von Nargothrond](https://tolkiengateway.net/wiki/Orodreth#Parentage_and_children) und [Gil-galad](https://tolkiengateway.net/wiki/Gil-galad#Parentage).** Sobald das Feature verfügbar ist, beide Abstammungen gemeinsam prüfen:
  - **Core** umfasst *Der Herr der Ringe*, *Der Hobbit* und das veröffentlichte *Silmarillion*. Nach letzterem gilt: Finarfin → Orodreth und Fingon → Gil-galad.
  - **Spätere Genealogie (1965):** Angrod und Eldalótë → Orodreth; Orodreth → Gil-galad. Diese Variante getrennt von Core abbilden, ohne Personen zu duplizieren.
  - **Offener Widerspruch:** [Angrods Beschreibung](../../datasets/demo/persons/d4e5f6a7-b8c9-4d0e-1f2a-3b4c5d6e7f02_angrod.json) nennt ihn bereits als Vater Orodreths. Bei der Prüfung Beschreibung und Elternrelationen je Quelle abgleichen. Bis dahin keine Datenänderung. Der gleichnamige Truchsess von Gondor ist nicht betroffen.
- [ ] E4 [Ingil](https://tolkiengateway.net/wiki/Ingil) ist Inwës Sohn in *The Book of Lost Tales*. Weder als weiteren Sohn Ingwës anlegen noch ungeprüft mit Ingwion gleichsetzen.
- [ ] **Prüffall für das [Canonicity-Feature](../diagramms/canoncity.md): Forthwini → Frumgar (Éothéod).** [Frumgar](https://tolkiengateway.net/wiki/Frumgar) war möglicherweise Forthwinis Enkel. Die Abstammung selbst ist ungesichert, nicht nur die Zahl der Zwischengenerationen. Bis dahin keine Relation anlegen. Sobald das Feature verfügbar ist, prüfen, ob sich die Hypothese als `ancestor` mit `canonicity: uncertain` darstellen lässt, ohne sie bei Verwandtschaftsberechnungen als gesichert zu behandeln.
- [x] E5 Haus Bëor / Hador / Haleth: Baranor (son of Baran), Belegor, Hirwen, Gilwen, Bregil, Hathol, Glóredhel, Gundor, Handir, Hunleth, Hundad, Beleth, Meleth.
- [x] E5 Folgeprüfung: [Magor](https://tolkiengateway.net/wiki/Magor) → Hathol, [Enthor](https://tolkiengateway.net/wiki/Enthor) und Hiril → Meleth. Bregil und [Arachon](https://tolkiengateway.net/wiki/Arachon) → Brandir (409) und [Beldis](https://tolkiengateway.net/wiki/Beldis); Beldis und Handir → [Brandir](https://tolkiengateway.net/wiki/Brandir) (465–499). Enthors mögliche Hador-Abstammung ist nicht gesichert.
- [x] E6 Eigenständiges Haus Húrin von Pelendur bis Ecthelion II, keine künstliche Elternverbindung zum Königshaus. [Rían](https://tolkiengateway.net/wiki/R%C3%ADan_(daughter_of_Steward_Barahir)) und [Morwen](https://tolkiengateway.net/wiki/Morwen_(daughter_of_Belecthor)) nach *The Heirs of Elendil*. Morwen → Egalmoth als `ancestor` (Grossmutter, Elternteil unbekannt).
- [x] E6 [Vidumavi](https://tolkiengateway.net/wiki/Vidumavi) als Frau Valacars und Mutter Eldacars von Gondor. [Caliondo](https://tolkiengateway.net/wiki/Caliondo) gehört nach Númenor: Tar-Amandil → Eärendur → Caliondo.
- [x] E6 Folgeprüfung: [Vidugavia](https://tolkiengateway.net/wiki/Vidugavia) → Vidumavi als `biological_parent`, [Húrin von Emyn Arnen](https://tolkiengateway.net/wiki/H%C3%BArin_of_Emyn_Arnen) → [Pelendur](https://tolkiengateway.net/wiki/Pelendur) als `ancestor`. Online-Namensabweichungen bei Eärnil I und Mardil Voronwë nicht als zusätzliche Personen importieren.
- [x] E7 Phase 10: Für die nächste Ausbaurunde bestehende Familien priorisieren. Kein Vollimport; neue eigenständige Stammbäume (z. B. Hobbits, Zwerge, Orks) separat entscheiden.
- [ ] E8 Canon-Handling `[?]`: Online markiert `noncanon`, `fanfiction`, `nonconsistent`. Vor Import Mapping auf `metadata.canonicity` festlegen (Thorondur, Aldarion, Eldathorn, Forodacil sind online fanfiction).

## Phase 10 – Umfang und Prüfliste

Stand nach 9d: Die 38 direkt anschliessenden Online-Einträge sind keine 38 fehlenden Personen. Die Zahl zählt Datensätze, nicht eindeutige Namen. Die folgende Einteilung ist eine Arbeitsliste, keine Importfreigabe.

- **11 bereits vorhanden:** Vardamir, Finrod, Thingol, Malach, Eärnil (Vater Ciryandils), Eorl, Helm, Fréalaf, Elfwine, Mardil und Adrahil II (Vater Imrahils). Keine Duplikate für Kurzformen oder abweichende Nummerierung anlegen.
- **6 unbenannte Platzhalter:** `?` bei Andúnië, Rohan, Dol Amroth (2) und Númenor (2). Nicht pauschal als Personen importieren. Bestehende Zwischenpersonen und `ancestor`-Relationen zuerst prüfen.
- **2 Quellenvarianten:** Ingil und Orodreth von Nargothrond bleiben bei E4 zurückgestellt.
- **19 benannte Kandidaten:** Nachfolgend je Gruppe Quellen, Identitäten und Familienanschluss prüfen. Nur belegte Ergänzungen übernehmen, danach jeweils visuelle Abnahme.

| Runde | Kandidaten aus dem Vergleich | Besonders beachten |
|---|---|---|
| 10a – Gondor, Arnor und Dol Amroth (7) | Orodreth (Truchsess), Narmacil I, Telemnar, Artamir, Arciryas, Gilbarad, Alphros | [Orodreth](https://tolkiengateway.net/wiki/Orodreth_(Steward_of_Gondor)) ist Belecthors I. Sohn und Morwens Bruder. Sein kinderloser Sohn [Ecthelion I](https://tolkiengateway.net/wiki/Ecthelion_I) ist ein zusätzlicher Anschluss ausserhalb der 38 Treffer. [Gilbarad](https://tolkiengateway.net/wiki/Gilbarad) ist Ivorwens Vater. |
| 10b – Númenor (7, umgesetzt) | Malantur, Hallatan, Vëantur, Beregar, Núneth, Lindórië, Soronto | [Hallatans](https://tolkiengateway.net/wiki/Hallatan) Vater ist Cemendur **Sohn Axanturs**, nicht der vorhandene König von Gondor. Anschluss über Hallacar. |
| 10c – Edain (4, umgesetzt) | Hardang, Hunthor, Manthor, Amlach | [Agathor](https://tolkiengateway.net/wiki/Agathor) zusätzlich als Ehemann Meleths und Vater beider Söhne erfasst. |
| 10d – Rhovanion (1, umgesetzt) | Marhari | [Marhari](https://tolkiengateway.net/wiki/Marhari) ist ein entfernter Nachfahre Vidugavias. Nur Vidumavi ist als direktes Kind erfasst. |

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
| 6b | Dol Amroth: Gründungsfamilie bis Imrahils Kinder, Verbindungen zu den Truchsessen und Rohan | E2b | mittel |
| 7 | Rohan-Linie (umgesetzt) | E3 | niedrig |
| 8 | Haus Bëor/Hador/Haleth (umgesetzt) | E5 | mittel (Namensduplikate) |
| 9 | Elfen-Urahnen/Canon-Entscheidung und Rassen-Labels | B10, B11, D4, E8 | `[?]` |
| 9b | Erstes Zeitalter (geprüft, Varianten zurückgestellt) | E4 | mittel |
| 9c | Edain: beide Brandirs, Magor und Enthor (umgesetzt) | E5 | mittel |
| 9d | Gondor: Vidugavia und Húrin von Emyn Arnen (umgesetzt) | E6 | niedrig |
| 10 | Bestehende Familien priorisiert, Prüfliste 10a–10d erstellt | E7 | mittel |
| 10a | Gondor, Arnor und Dol Amroth: sieben Kandidaten und Ecthelion I ergänzt | E7 | mittel |
| 10b | Númenor: sieben Personen und neun Relationen ergänzt | E1, E7 | mittel |
| 10c | Edain: fünf Personen und sieben Relationen ergänzt | E5, E7 | niedrig |
| 10d | Rhovanion: Marhari und eine Vorfahrenrelation ergänzt | E7 | niedrig |

Empfohlene Reihenfolge: 3 → 4 (risikoarm, schneller Gewinn) → 1 → 2 → 5–8 → 9/10.

## Prüf-Checkliste pro Batch

- Schema-Validierung gegen `datasets/schema`.
- Keine dangling Relationen; neue IDs als UUID.
- Relation-Richtung und `attributes.date` (Era/Jahr) wie bei bestehenden Einträgen.
- `metadata.canonicity` gesetzt, `sourceLinks` vorhanden.
- Analyse (Vergleich mit Online-Referenz) neu laufen lassen; Kennzahlen oben aktualisieren.

## Changelog

- 2027-01-01: Der 14. Herr von Andúnië ist nun das Ziel von Valandils `ancestor`-Relation und direkter Vater von [Lindórië](https://tolkiengateway.net/wiki/Lind%C3%B3ri%C3%AB) und Eärendur. Die separate `sibling`-Relation entfällt, da beide denselben Vater haben. Gimilzagars `ancestor`-Relation führt zu seinem unbenannten Urenkel, dem Vater [Inzilbêths](https://tolkiengateway.net/wiki/Inzilb%C3%AAth). Tolkien Gateway nennt ihn als Lindóriës Ehemann, markiert die Angabe aber mit „source?“. Dieser Hinweis steht im Kommentarfeld `attributes.notes` der Ehe.

- 2026-12-31: Drei `eternal_connection` mit Rolle `created` von Eru zu den Häusern der [Edain](https://tolkiengateway.net/wiki/Edain). Bëor, Marach und Haldad stehen stellvertretend für Bëor, Hador und Haleth. Die Bögen zeigen die Erschaffung der [Menschen](https://tolkiengateway.net/wiki/Men), keine individuelle Erschaffung oder Elternschaft.

- 2026-12-31: **11c – [Elbenväter](https://tolkiengateway.net/wiki/Elf-fathers)**. Drei `eternal_connection` mit Rolle `created` von Eru zu Imin, Tata und Enel. Die Linien enden an den gemeinsamen Hausüberschriften, die Relationen gelten jeweils dem Elbenvater und zählen nicht als Elternschaft. Die Namen stammen aus der *Cuivienyarna* in *The War of the Jewels*, ausserhalb der drei Core-Werke.

- 2026-12-31: **Aman-Namen**: Olórin (Gandalf), Curumo (Saruman), Aiwendil (Radagast), Mairon (Sauron). [Nienna lehrte Olórin Mitgefühl und Geduld](https://tolkiengateway.net/wiki/Maiar). `teacher` verläuft von Nienna zu Olórin und erscheint nur bei Auswahl eines Endpunkts. Die beiden Dienstbeziehungen zu Manwë und Varda bleiben unverändert.

- 2026-12-31: **11b.2 – [Istari](https://tolkiengateway.net/wiki/Wizards) und weitere [Maiar](https://tolkiengateway.net/wiki/Maiar)**. Istari ist eine zusätzliche Hauszuordnung ohne eigenen Startanker. Gandalf dient Manwë und Varda, Saruman Aulë, Radagast Yavanna, Alatar und Pallando Oromë. Die Namen und Zuordnungen der Blauen Zauberer folgen *Unfinished Tales*, nicht einer Gleichsetzung mit den späteren Überlieferungen. Tilion steht bei Oromë, Arien bei Vána und Salmar bei Ulmo. Sauron, Gothmog und Durin's Bane stehen bei Melkor. Saurons frühere Zugehörigkeit zu Aulë ist nur bei Auswahl sichtbar. Melian bleibt in Doriath. Lungorthin und die Einordnung der Adler als Maiar bleiben für Canonicity offen.

- 2026-12-31: **11b.1 – [Maiar](https://tolkiengateway.net/wiki/Maiar)**. `served` verläuft vom Maia zum Vala: Eönwë → Manwë, Ilmarë → Varda, Ossë und Uinen → Ulmo. Die [Ehe von Ossë und Uinen](https://tolkiengateway.net/wiki/Uinen) ist separat erfasst. Die vier `created`-Linien von Eru erscheinen bei Auswahl eines Endpunkts. Melian bleibt in Doriath.

- 2026-12-31: [Telchar](https://tolkiengateway.net/wiki/Telchar), Schmied von Narsil, als Einzelperson ergänzt. Nogrod bezeichnet seine Herkunft, keine belegte Abstammung von einem der sieben Zwergenväter.

- 2026-12-31: **[Petty-dwarves](https://tolkiengateway.net/wiki/Petty-dwarves)** als eigener Zweig im Ersten Zeitalter mit [Mîm](https://tolkiengateway.net/wiki/M%C3%AEm) und seinen Söhnen Ibun und Khîm. Der Startanker dient nur der Darstellung, nicht als achtes ursprüngliches Zwergenhaus. Mîms Abstammung von einem bestimmten Zwergenvater ist nicht belegt.

- 2026-12-31: **Longbeards – [Haus Durin](https://tolkiengateway.net/wiki/House_of_Durin)** nach der Stammtafel in HdR, Anhang A: 34 neue Personen, 28 direkte Elternbeziehungen und sechs `ancestor`-Verbindungen. Die fünf Abschnitte von Durin I bis VI und Thorin III → [Durin VII](https://tolkiengateway.net/wiki/Durin_VII) überbrücken unbekannte Generationen. Die alternative direkte Vaterschaft Thorins bleibt dem Canonicity-Feature vorbehalten. Die Könige Glóin und Óin sind nicht die gleichnamigen Söhne Gróins. Gimlis Überfahrt ist kein Todesdatum. Dori, Nori und Ori sind entferntere Verwandte ohne belegten Anschluss an einen konkreten Seitenzweig und nicht Teil dieser Stammtafel.

- 2026-12-31: **Zwergenhäuser** rechts der Menschen (Reihenfolge 200–260). Broadbeams, Firebeards, Ironfists, Longbeards (Durin’s Folk), Stiffbeards, Blacklocks und Stonefoots sind eigene Starthäuser. *Seven Fathers of the Dwarves* bleibt Zweitzuordnung der Gründer. Aulë steht über Durin I, Melkor links mit zusätzlichem Abstand.

- 2026-12-31: **Zwischenphase 11d – [Sieben Zwergenväter](https://tolkiengateway.net/wiki/Fathers_of_the_Dwarves)**. Durin I (Longbeards) und sechs nach ihren Stämmen bezeichnete, namentlich unbekannte Gründer. Die Clanbezeichnungen stammen teilweise aus ergänzender Überlieferung. Aulë formte sie (`formed`), Eru verlieh ihnen eigenes Leben (`gave_life`). Keine biologischen Eltern. Melkor steht links, Yavanna und Aulë rechts. Die horizontale Ausrichtung über dem Zwergenblock ist noch offen.

- 2026-12-31: **11a – Eru Ilúvatar, die [14 Valar und Melkor](https://tolkiengateway.net/wiki/Valar)**. Melkor ist als Ainu erfasst, nicht als fünfzehnter Vala. Sechs Ehen und 15 gerichtete `eternal_connection` mit `attributes.role: "created"` von Eru zu den einzelnen Ainur. Keine Eltern- oder Geschwisterbeziehungen aus der Schöpfung ableiten. Maiar, Elbenväter und Zwergenväter folgen separat.

- 2026-12-31: Rhovanion/Éothéod(Eorlingas)/Rohan-Line: Marhari → [Marhwini](https://tolkiengateway.net/wiki/Marhwini) → Forthwini sowie Frumgar → Fram, Fram → [Léod](https://tolkiengateway.net/wiki/L%C3%A9od) (`ancestor`) und Léod → Eorl. [Frumgars](https://tolkiengateway.net/wiki/Frumgar) mögliche Abstammung von Forthwini bleibt ohne Relation. Die beiden Abschnitte sind optisch ausgerichtet. Vidugavia → Marhari und Fram → Léod überspannen neun bzw. sechs Layoutreihen, keine behaupteten Generationenzahlen.

- 2026-12-31: Phase 10d: Vidugavia → Marhari als `ancestor`. Rhovanion hat nun einen eigenen Startanker (`order: 69`, `yOffset: 47`), da Vidugavias Zweig nicht mehr nur Vidumavi umfasst. Vidumavi und Valacar bleiben auf gleicher Höhe. Marhari steht wegen der komprimierten Vorfahrenrelation in Vidumavis Reihe, nicht als ihr Bruder.

- 2026-12-31: Phase 10c: Hundad → Hardang, Imlach → Amlach sowie Meleth und Agathor → Hunthor und Manthor ergänzt. Agathors Herkunft bleibt offen; eine [Abstammung aus dem Haus Hador](https://tolkiengateway.net/wiki/Enthor) ist weder ihm noch Enthor eindeutig zuzuordnen.

- 2026-12-31: Phase 10b: Neben den unter E1 genannten Elternrelationen Caliondo → Malantur und Ailinel → Soronto ergänzt. Beregar und Núneth sind als Ehepaar erfasst. Lindórië ist die Schwester Eärendurs (15. Herr von Andúnië), nicht die Ehefrau Gimilzagars.

- 2026-12-31: Phase 10a: Belecthor I → Orodreth (Truchsess) → Ecthelion I, Atanatar II → Narmacil I, Minardil → Telemnar, Ondoher → Artamir, Telumehtar → Arciryas, Gilbarad → Ivorwen und Elphir → Alphros. Arciryas folgt seinem älteren Bruder Narmacil II in der Anzeige, ohne ein Geburtsjahr zu erfinden. Der gleichnamige Elb Orodreth bleibt bei E4 zurückgestellt.

- 2026-12-31: Phase 9d: Vidugavia als Vater Vidumavis am Königshaus von Gondor ergänzt (Rhovanion ohne eigenen Startanker). Das Haus Húrin beginnt mit Húrin von Emyn Arnen bei `yOffset: 57`. Die unbekannten Generationen bis Pelendur werden durch eine Vorfahrenverbindung überbrückt. Pelendur bleibt auf Höhe Ondohers.

- 2026-12-31: Phase 9c erweitert: [Marach](https://tolkiengateway.net/wiki/Marach) als Gründer des späteren Hauses Hador (`yOffset: 11`), seine Söhne Malach Aradan und Imlach sowie [Zimrahin (Meldis)](https://tolkiengateway.net/wiki/Zimrahin) und [Adanel](https://tolkiengateway.net/wiki/Adanel) ergänzt. Adanel war Belemirs Frau, nicht seine Tochter. Geburt von Belemir auf 339 und von ihrem Sohn Beren auf 374 korrigiert, einschliesslich Elternrelationen.

- 2026-12-31: Phase 9c: sechs Personen, acht Elternrelationen und drei Ehen ergänzt. Magor startet Haus Hador eine Reihe höher (`yOffset: 13`). Bregolas steht zur Darstellung links vor Bregil, damit Morwens Zweig nahe bei Húrin bleibt. Bëors Zusatzabstand bleibt bei fünf Kartenbreiten.

- 2026-12-31: Doriath als primäre Anzeige für Thingol, Melian, Lúthien, Dior, Nimloth und ihre drei Kinder, ohne eigenen Startanker. Dior und seine Kinder behalten House of Bëor und Teleri als Herkunft. [Diors Thronfolge](https://tolkiengateway.net/wiki/Dior) ist in der Beschreibung vermerkt, nicht als zusätzliche Abstammungsrelation.

- 2026-12-31: Phase 9b: Drei Personen und sechs Elternrelationen ergänzt. Unbelegtes Geburtsjahr 485 bei [Nimloth](https://tolkiengateway.net/wiki/Nimloth_of_Doriath) und der Relation Galathil → Nimloth entfernt. Gesamt: 318 Personen, 399 Relationen.

- 2026-12-31: Phase 9, B11 und D4: Lúthien als Elbin eingeordnet und sieben bestehende Ehen mit Quellen versehen. Keine Änderung der Verwandtschaften (315 Personen, 393 Relationen).

- 2026-12-31: UUID-Migration im aktiven Demo-Dataset: 12 Personen- und 37 Relations-IDs durch UUIDv4 ersetzt, Dateinamen, Indizes und Verweise angepasst. Alle 315 Personen und 393 Relationen bleiben inhaltlich unverändert. Ilion → Ingwë entspricht nun dem Relationsschema.

- 2026-12-31: Phase 9, B10: Acht direkte Elternrelationen durch Vorfahrenrelationen ersetzt, Ilion und seine Vaterschaft ergänzt. Vier unbelegte Elternrelationen zu Maidros und Nurwë nach `_disabledData` verschoben. Beide Personen bleiben aktiv. Elmo unverändert (B10a). Gesamt: 315 Personen, 393 Relationen.

- 2026-12-31: Edain von links nach rechts: Haleth (60), Hador (65), Bëor (67). Vertikale Startpunkte unverändert. Platzbedarf der versetzten Häuser pro Generation statt über die gesamte Breite des Nachbarbaums berechnet.

- 2026-12-31: Phase 8 Review: Hador `yOffset: 14`, Haleth `yOffset: 12`. Doppelhochzeit unverändert ausgerichtet, Huor/Rían und Húrin/Morwen direkt über ihren Kindern. Die Geschwisterreihe berücksichtigt sichtbare Partnerkarten statt der Breite von Galdors gesamter Nachkommenschaft.

- 2026-12-31: Phase 8: 13 Personen, 16 Elternrelationen und die Ehe Haldir–Glóredhel ergänzt. [Doppelhochzeit 436](https://tolkiengateway.net/wiki/First_Age_436) mit Galdor–Hareth. Hador, Galdor, Haldir, Hundar und Barahir zeitlich abgeglichen. Für Gundor gilt [455](https://tolkiengateway.net/wiki/First_Age_455) wie für Hador, abweichend von der Angabe 456 im Fliesstext zu Gundor. Hador startet mit Hathol (`yOffset: 12`, `anchor.order: 65`) zwischen Haleth und den Truchsessen. Gesamt: 314 Personen, 396 Relationen.

- 2026-12-30: Phase 7: Bregos Söhne [Baldor](https://tolkiengateway.net/wiki/Baldor) und [Eofor](https://tolkiengateway.net/wiki/Eofor) sowie Folcwines [Zwillinge](https://tolkiengateway.net/wiki/Folcred_and_Fastred) ergänzt. Reihenfolge Baldor – Aldor – Eofor ohne erfundene Geburtsjahre. Geburtsjahre Fréaláf bis Folcwine korrigiert, Hilds unbelegte Lebensdaten entfernt. Gesamt: 301 Personen, 379 Relationen. Layout-Testfall: Der eine `ancestor`-Schritt von Eofor zu Éomund setzt dessen Original weit oberhalb Théodwyns; Éomer und Éowyn bleiben auf Höhe ihrer Partner. Bei späterer variabler Vorfahrenlänge berücksichtigen.

- 2026-12-30: Phase 6b Review: Gründungsfamilie von Dol Amroth ergänzt. `yOffset` von 83 auf 81 reduziert, damit Adrahil und Ecthelion II auf derselben Höhe bleiben. Gesamt: 297 Personen, 374 Relationen.
- 2026-12-30: Layout Phase 6b: Tar-Elendils Kinder bewusst nach Anzeige statt Geburt sortiert (`metadata.order`: Tar-Meneldur, Isilmë, Silmariën). Andúnië liegt rechts der númenórischen Königslinie. Elrond und Elros unverändert. House of Húrin jetzt rechts von Gondor (`anchor.order: 70`), danach Dol Amroth (80) und Eorl (110). Ersetzt die frühere Vorgabe „Truchsessen links“; vertikale Versätze unverändert.
- 2026-12-30: Phase 6b: House of Dol Amroth als Starthaus rechts neben House of Húrin (`anchor.order: 56`, `layout.yOffset: 83`). Adrahil auf Höhe Ecthelions II, Finduilas auf Höhe Denethors II. Sieben Personen, acht Elternrelationen und eine Ehe ergänzt. Gesamt: 293 Personen, 368 Relationen.
- 2026-12-30: Phase 6 Review: Haus Húrin bis Elboron ergänzt und mit Rohan verbunden. Sechs Personen, neun Elternrelationen und zwei Ehen hinzugefügt. Gesamt: 286 Personen, 359 Relationen.
- 2026-12-30: House of Húrin als eigenes Starthaus links der Königslinie Gondors aktiviert (`anchor.order: 55`, `layout.yOffset: 58`). Pelendur steht in derselben Reihe wie Ondoher. Bei zusätzlichen Generationen vor Ondoher den Versatz prüfen.
- 2026-12-30: Phase 6: 62 Personen und 64 Relationen (61 Eltern, zwei Ehen, eine indirekte Abstammung) ergänzt. Bestehende Elternrelation zu Eärendur von Arnor korrigiert. 280 Personen, 348 Relationen.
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
