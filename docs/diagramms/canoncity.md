# Canonicity: Quellen und alternative Personenvarianten

## 1. Zielbild und Status

**Core ist die gemeinsame Basis. Eine zusätzlich ausgewählte Quelle liefert einen eigenen Variantenkontext, keine neue fachliche Person und keine Mischung mit anderen Quellen.**

- Standardansicht: Core.
- Eine aktive Alternative ersetzt die Core-Darstellung der betroffenen Person.
- Anzeigeart **Ersetzen**: Der vollständige Kontext der höchstpriorisierten aktiven Zusatzquelle wird dargestellt.
- Anzeigeart **Vergleichen**: Mehrere aktive Alternativen derselben Person werden **getrennt und quellenbeschriftet** angezeigt.
- Jede Alternative übernimmt unveränderte Attribute aus der ursprünglichen Person und definiert nur ihre Abweichungen.
- Beziehungen bleiben an die ursprüngliche Personenidentität gebunden. Abweichende Beziehungen werden durch explizite Widerrufe und neue Beziehungen beschrieben.
- `priority` ist pro Quellenkopf kuratiert und eindeutig. Sie steuert die Kontextwahl im Ersetzen-Modus, nicht die Wahrheit einzelner Aussagen. Klasse, Datum, Dateireihenfolge und GUID wählen keinen Gewinner.

**Status:** Konkretes Zielkonzept, noch nicht implementiert. Grundlage sind die letzte Diskussion in [canoncity-notes.md](../notes/canoncity-notes.md) und die anschließend bestätigten Entscheidungen. Dieses Dokument ersetzt das frühere `sourceRefs`-/`workId`-/Zentralkatalog-Konzept. [currentState.md](../../currentState.md) enthält die Kurzfassung für die Übergabe.

Alle JSON-Beispiele sind synthetisch. Namen, Jahreszahlen, GUIDs und Fundstellen sind **keine recherchierten Tolkien-Aussagen**. Sie zeigen das geplante Format, nicht dessen Unterstützung durch die aktuellen Schemas.

```mermaid
flowchart TB
    core["Core<br/>Ursprüngliche Personen und Beziehungen"]
    sourceA["Ausgewählte Quelle A<br/>Personen-Deltas, Beziehungen, Widerrufe"]
    sourceB["Ausgewählte Quelle B<br/>Personen-Deltas, Beziehungen, Widerrufe"]
    contextA["Kontext A<br/>Core + ausschließlich Quelle A"]
    contextB["Kontext B<br/>Core + ausschließlich Quelle B"]
    view["GUI<br/>Ersetzen: höchstpriorisierter Kontext<br/>Vergleichen: getrennte Varianten"]
    core --> contextA
    sourceA --> contextA
    core --> contextB
    sourceB --> contextB
    contextA --> view
    contextB --> view
```

## 2. Grundbegriffe und Identität

| Begriff | Bedeutung |
| --- | --- |
| Core | Basisdatensätze ohne `sourceId`; Projektvorgabe, kein Beweis einer bestimmten literarischen Fundstelle |
| Quelle | Eigener Quellenkopf mit GUID; beschreibt einen konkreten Text bzw. Beleg |
| Datei-ID `id` | Eindeutige GUID eines gespeicherten Objekts: Person, Variante, Beziehung, Widerruf oder Quellenkopf |
| Personenidentität | `id` der ursprünglichen Person, nicht die Datei-ID einer Variante |
| `sourceId` | GUID des zugehörigen Quellenkopfs; genau eine Quelle pro Datei |
| `extends` | Nur bei Personenvarianten: GUID der ursprünglichen Person |
| Variantenkontext | Aufgelöste Darstellung der Basis unter genau einer ausgewählten Quelle |
| Widerruf | Quellengebundene Anweisung, eine bestimmte Basisbeziehung im eigenen Kontext nicht zu übernehmen |

### 2.1 Datei-ID ist nicht immer Personenidentität

- Ursprüngliche Person ohne `extends`: Datei-ID und Personenidentität sind gleich.
- Variante mit `extends`: eigene Datei-ID; Personenidentität ist `extends`.
- **Keine `extends`-Ketten.** Eine Variante darf keine andere Variante erweitern.
- Die ursprüngliche Person kann Core oder die erste Anlage in einer Quelle sein. Eine neue quellengebundene Person ohne `extends` ist eine echte neue Personenidentität.
- Beziehungen referenzieren über `from` und `to` ausschließlich ursprüngliche Personenidentitäten, niemals Varianten-Datei-IDs.
- Variantenkontexte und Ehepartner-Projektionen sind unterschiedliche Dinge. Eine Projektion zeigt eine Person in einem weiteren Familienkontext; eine Variante beschreibt eine andere literarische Ausprägung derselben Identität.

```mermaid
flowchart TB
    base["Ursprüngliche Person<br/>id = Personenidentität"]
    variantA["Varianten-Datei A<br/>eigene id, sourceId A, extends = Basis-id"]
    variantB["Varianten-Datei B<br/>eigene id, sourceId B, extends = Basis-id"]
    relation["Beziehung<br/>from / to = ursprüngliche Personen-id"]
    displayA["Darstellung A<br/>Basisidentität + Quellenkontext A"]
    displayB["Darstellung B<br/>Basisidentität + Quellenkontext B"]
    variantA -->|"extends"| base
    variantB -->|"extends"| base
    relation -->|"Identität, nicht Varianten-Datei"| base
    base --> displayA
    variantA --> displayA
    base --> displayB
    variantB --> displayB
```

Für Rendering, Auswahl und Connectoren reicht die Personen-GUID künftig nicht als alleiniger Darstellungsschlüssel: Die Darstellung braucht zusätzlich ihren Quellen-/Variantenkontext. Das ist Laufzeitzustand, keine neue gespeicherte Personenidentität.

## 3. Quellenkopf und Granularität

### 3.1 Eine Quelle ist eine logische Einheit

Eine Quelle besteht aus:

1. einer kleinen Kopfdatei unter `datasets/sources/`;
2. beliebig vielen Personen-, Beziehungs- und Widerrufsdateien mit derselben `sourceId`.

Der Quellenkopf enthält **keine eingebetteten Personen- oder Beziehungslisten**. Die Köpfe sind gemeinsam nutzbar; `demo`, `testing` und `prod` behalten ihre eigenen Daten.

| Feld im Quellenkopf | Zweck |
| --- | --- |
| `id` | Quellen-GUID |
| `label` | Lesbare Bezeichnung des konkreten Texts/Belegs |
| `class` | `core`, `supplementary`, `secondary` oder `fan` |
| `date` | Optional: Entstehungszeit mit `from`, `to`, `approx`; kein Konfliktentscheid |
| `publications` | Optionale Veröffentlichungshinweise mit `title`, `locator`; keine eigenständige Quellenwahl |
| `sets` | Optionale Gruppen, z. B. `late-canon`; keine Rangfolge |
| `priority` | Verpflichtende kuratierte ganze Zahl; höhere Zahl bevorzugt im Ersetzen-Modus; im gesamten Quellenbestand eindeutig |
| `defaultActive` | Standardauswahl; alternative Quellen standardmäßig nicht aktiv |

Ein Quellenkopf ist auch für Sekundär- und Fanmaterial erforderlich; es gibt keine parallele Inline-Quellenklasse auf Person oder Beziehung. Es gibt keinen stillen Standardwert für `priority`: fehlende oder doppelte Prioritäten sind Datensatzfehler.

### 3.2 Quellenklasse ist keine Variantenpriorität

| Quellenklasse | Projektbedeutung |
| --- | --- |
| `core` | Core-Literatur: Hobbit, Herr der Ringe, Silmarillion |
| `supplementary` | Ergänzende Texte, z. B. konkrete UT-/HoME-Texte |
| `secondary` | Konkret zugeordneter Sekundärbeleg |
| `fan` | Konkret zugeordnetes Fanmaterial |

Das Silmarillion zählt per Projektentscheidung zu Core, unabhängig von seinem Veröffentlichungsdatum.

- Eine Core-Datei ohne `sourceId` wird als Core / `canonical` angezeigt.
- Eine quellengebundene Datei wird anhand ihres Quellenkopfs eingeordnet.
- Eine aufgelöste Personenvariante wird mit ihrer Variante/Quelle beschriftet, auch wenn sie viele Core-Attribute übernimmt.
- Übernommene Attribute und Beziehungen behalten ihre Herkunft. Die Quelle der Personenvariante belegt nicht automatisch ihre gesamte Biografie oder alle Beziehungen.
- Es gibt keine neue manuell gepflegte autoritative `canonicity` auf Datensätzen. Quellenklasse und kuratierte Darstellungspriorität sind unabhängig; eine höhere Priorität bedeutet nicht „kanonischer“ oder „zuverlässiger“.

### 3.3 HoME: einzelnes Kapitel bzw. einzelner Aufsatz

**Ein Kapitel oder Aufsatz ist eine separat referenzierbare und auswählbare potenzielle Quelle.** Nicht die gesamte Reihe oder der gesamte Band.

Innerhalb von HoME können widersprüchliche Aussagen stehen, etwa zu Galadriel/Celeborn. Deshalb:

- eigene Quellen-GUID pro relevantem Kapitel/Aufsatz;
- Reihe/Band im Label bzw. in `publications` als bibliografischer Kontext;
- `locator` an einer Datendatei präzisiert die Stelle innerhalb dieser Quelle;
- zwei widersprüchliche Texte werden nicht als kompatibler Sammelbeleg behandelt.

```mermaid
flowchart TB
    volume["HoME / Band<br/>Bibliografischer Kontext"]
    essayA["Aufsatz A<br/>Quellen-GUID A, separat auswählbar"]
    essayB["Kapitel B<br/>Quellen-GUID B, separat auswählbar"]
    variantA["Variante A"]
    variantB["Variante B"]
    volume --> essayA
    volume --> essayB
    essayA --> variantA
    essayB --> variantB
```

`sourceLinks` bleiben weiterführende Links. Ein Website-Host erzeugt weder automatisch einen Quellenkopf noch eine literarische Zuordnung.

## 4. Dateistruktur und Pflegeorte

Die folgende Struktur ist das **geplante Ziel**, nicht eine Aufforderung zur sofortigen Umbenennung vorhandener Dateien:

```text
datasets\
  sources\
    index.json
    <quellen-guid>_<lesbarer-text>.json
  demo\
    persons\
      index.json
      <basis-guid>_<lesbarer-text>.json
      <varianten-guid>_<lesbarer-text>.json
    relations\
      index.json
      <relations-guid>_<lesbarer-text>.json
    retractions\
      index.json
      <widerrufs-guid>_<lesbarer-text>.json
  testing\
    ... dieselbe Datensatzstruktur ...
  prod\
    ... dieselbe Datensatzstruktur ...
```

- Bestehende Einzeldateien und `index.json` mit `items` werden weiterverwendet.
- `sources` und `retractions` samt Lade-/Indexunterstützung sind neue Implementierungsaufgaben.
- Zielkonvention: Dateiname beginnt mit der Objekt-GUID, danach `_` und freier Text. Der Text ist nie eine ID oder fachliche Regel.
- Bestehende abweichende Dateinamen müssen separat auditiert werden; keine pauschale Behauptung, der Bestand erfülle bereits die Zielkonvention.
- Die fachliche Identifikation erfolgt aus JSON-Feldern, nicht aus Dateinamen.

### 4.1 Quellenköpfe: zwei unabhängig auswählbare Texte

**Neue Datei:** `datasets/sources/3f2b9c1e-7a44-4d0e-b6a1-5c8e2d9f0a17_beispielaufsatz-a.json`.

```json
{
  "id": "3f2b9c1e-7a44-4d0e-b6a1-5c8e2d9f0a17",
  "label": "HoME / Beispielband / Beispielaufsatz A",
  "class": "supplementary",
  "date": { "from": 1973, "to": 1973, "approx": true },
  "publications": [
    { "title": "HoME: Beispielband", "locator": "Beispielaufsatz A" }
  ],
  "sets": ["example-variants"],
  "priority": 10,
  "defaultActive": false
}
```

**Neue Datei:** `datasets/sources/6a90b124-5872-4d83-923e-07ca9184b652_beispielkapitel-b.json`.

```json
{
  "id": "6a90b124-5872-4d83-923e-07ca9184b652",
  "label": "HoME / Beispielband / Beispielkapitel B",
  "class": "supplementary",
  "publications": [
    { "title": "HoME: Beispielband", "locator": "Beispielkapitel B" }
  ],
  "sets": ["example-variants"],
  "priority": 20,
  "defaultActive": false
}
```

**Geplanter Index:** `datasets/sources/index.json`.

```json
{
  "items": [
    "3f2b9c1e-7a44-4d0e-b6a1-5c8e2d9f0a17_beispielaufsatz-a.json",
    "6a90b124-5872-4d83-923e-07ca9184b652_beispielkapitel-b.json"
  ]
}
```

### 4.2 Basis-Person: unverändertes Core-Format

**Datei:** `datasets/demo/persons/550e8400-e29b-41d4-a716-446655440001_beispielperson.json`.

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "name": "Beispielperson",
  "gender": "unknown",
  "species": "Elf",
  "birth": { "era": "First Age", "year": 100 },
  "death": null,
  "houses": ["Beispielhaus"],
  "sourceLinks": [
    { "label": "Hintergrundseite", "url": "https://example.org/person" }
  ],
  "metadata": {
    "description": "Synthetische Basisbiografie.",
    "notes": "Optionale Basisnotiz"
  }
}
```

Ohne `sourceId` gilt die Datei als Core. Das ist die bestätigte Rückwärtskompatibilitätsregel. Es bedeutet **nicht**, dass bereits eine konkrete Hobbit-/LOTR-/Silmarillion-Fundstelle recherchiert wurde.

### 4.3 Personenvarianten: nur die Abweichungen

**Datei:** `datasets/demo/persons/a91d44c0-2b7e-4f35-9c68-0d1e5a3b7f92_beispielperson-a.json`.

```json
{
  "id": "a91d44c0-2b7e-4f35-9c68-0d1e5a3b7f92",
  "sourceId": "3f2b9c1e-7a44-4d0e-b6a1-5c8e2d9f0a17",
  "extends": "550e8400-e29b-41d4-a716-446655440001",
  "locator": "Platzhalter: geprüfte Seite in Aufsatz A",
  "birth": { "year": 120 },
  "houses": [],
  "metadata": {
    "description": "Synthetische abweichende Biografie A.",
    "notes": null
  }
}
```

**Datei:** `datasets/demo/persons/8b57f216-0e42-4fc8-96c1-d5083172a409_beispielperson-b.json`.

```json
{
  "id": "8b57f216-0e42-4fc8-96c1-d5083172a409",
  "sourceId": "6a90b124-5872-4d83-923e-07ca9184b652",
  "extends": "550e8400-e29b-41d4-a716-446655440001",
  "locator": "Platzhalter: geprüfte Stelle in Kapitel B",
  "birth": { "year": 130 }
}
```

Für B gelten weiterhin Basisbeschreibung, Basisnotiz und Basishäuser. A verändert diese Felder. **B übernimmt nichts aus A.**

`sourceId`, `extends` und der optionale `locator` stehen auf oberster Ebene. `locator` ist eine Fundstelle in der zugehörigen Quelle, kein zusätzlicher Quellenbeleg.

### 4.4 Beziehungen: Herkunft unabhängig von Personenvarianten

Für das Beispiel werden drei weitere ursprüngliche Core-Personen als Fixtures vorausgesetzt; ihre vollständigen Personendateien sind hier nicht abgedruckt:

| Personenidentität | Bedeutung |
| --- | --- |
| `550e8400-e29b-41d4-a716-446655440002` | Beispiel-Elternperson A |
| `550e8400-e29b-41d4-a716-446655440003` | Beispiel-Elternperson B |
| `550e8400-e29b-41d4-a716-446655440004` | Beispiel-Elternperson Core |

**Basisbeziehung:** `datasets/demo/relations/550e8400-e29b-41d4-a716-446655441001_basis-elternteil.json`.

```json
{
  "id": "550e8400-e29b-41d4-a716-446655441001",
  "type": "biological_parent",
  "from": "550e8400-e29b-41d4-a716-446655440004",
  "to": "550e8400-e29b-41d4-a716-446655440001"
}
```

**Neue Beziehung A:** `datasets/demo/relations/550e8400-e29b-41d4-a716-446655441002_alternative-a-elternteil.json`.

```json
{
  "id": "550e8400-e29b-41d4-a716-446655441002",
  "sourceId": "3f2b9c1e-7a44-4d0e-b6a1-5c8e2d9f0a17",
  "locator": "Platzhalter: geprüfter Elternbeleg in Aufsatz A",
  "type": "biological_parent",
  "from": "550e8400-e29b-41d4-a716-446655440002",
  "to": "550e8400-e29b-41d4-a716-446655440001"
}
```

**Neue Beziehung B:** `datasets/demo/relations/550e8400-e29b-41d4-a716-446655441003_alternative-b-elternteil.json`.

```json
{
  "id": "550e8400-e29b-41d4-a716-446655441003",
  "sourceId": "6a90b124-5872-4d83-923e-07ca9184b652",
  "locator": "Platzhalter: geprüfter Elternbeleg in Kapitel B",
  "type": "biological_parent",
  "from": "550e8400-e29b-41d4-a716-446655440003",
  "to": "550e8400-e29b-41d4-a716-446655440001"
}
```

Beide Beziehungen zeigen auf die ursprüngliche Person, nicht auf `a91d...` oder `8b57...`. Eine unveränderte Core-Ehe bleibt dadurch gültig, ohne ihre gespeicherten Endpunkte zu ändern.

### 4.5 Widerrufe: gezielte Ersetzung statt Slot-Heuristik

Die neue Elternbeziehung ersetzt die alte **nicht automatisch**. Jede Quelle widerruft ausdrücklich die Basisbeziehung in ihrem eigenen Kontext.

**Datei A:** `datasets/demo/retractions/550e8400-e29b-41d4-a716-446655442001_basis-elternteil-a-widerruf.json`.

```json
{
  "id": "550e8400-e29b-41d4-a716-446655442001",
  "sourceId": "3f2b9c1e-7a44-4d0e-b6a1-5c8e2d9f0a17",
  "target": "550e8400-e29b-41d4-a716-446655441001",
  "locator": "Platzhalter: widersprechende Stelle in Aufsatz A"
}
```

**Datei B:** `datasets/demo/retractions/550e8400-e29b-41d4-a716-446655442002_basis-elternteil-b-widerruf.json`.

```json
{
  "id": "550e8400-e29b-41d4-a716-446655442002",
  "sourceId": "6a90b124-5872-4d83-923e-07ca9184b652",
  "target": "550e8400-e29b-41d4-a716-446655441001",
  "locator": "Platzhalter: widersprechende Stelle in Kapitel B"
}
```

Ein Widerruf verändert oder löscht keine Basisdatei. Er wirkt nur im Kontext seiner `sourceId`. In diesem Core-plus-eine-Quelle-Modell widerruft er eine übernommene Basisbeziehung, nicht Beziehungen aus einer konkurrierenden Quelle. Ein solcher quellenübergreifender Widerruf hätte keine Wirkung im eigenen Kontext und wird als ungültig gemeldet.

Neue Dateien müssen zusätzlich in den jeweiligen `persons`, `relations` und `retractions`-Indizes eingetragen werden.

## 5. Auflösung einer Personenvariante

### 5.1 Verbindliche Merge-Regeln

| Eingabe im Varianten-JSON | Aufgelöstes Ergebnis |
| --- | --- |
| Feld fehlt | Basiswert übernehmen |
| Skalar angegeben | Basiswert ersetzen |
| Objekt angegeben | Rekursiv feldweise zusammenführen |
| Array angegeben | Ganzes Array ersetzen, nicht anhängen |
| `[]` angegeben | Array bewusst leeren |
| `null` für ein optionales Feld | Optionalen Wert ausdrücklich entfernen |
| `null` für einen fachlich nullable Wert, z. B. `birth` | Explizit unbekannten Wert setzen, nicht zur Basis zurückfallen |
| Löschung eines Pflichtfelds | Validierungsfehler |

- Die genaue Pflicht-/Nullable-Einteilung folgt dem gemeinsamen Schema; leere Pflichtstrings werden nicht als Löschung akzeptiert.
- Bei `metadata.notes: null` entfällt die optionale Notiz im aufgelösten Objekt. Bei `birth: null` bleibt der erlaubte unbekannte Geburtswert bestehen.
- `id`, `sourceId`, `extends` und `locator` sind Steuer-/Herkunftsfelder, keine überschreibbaren Personenattribute.
- Die aufgelöste Person behält die Basisidentität; Varianten-Datei-ID und Quellenkontext werden separat im Laufzeitmodell geführt.
- `extends` löst immer gegen die ursprüngliche Person auf, nie gegen die gerade sichtbare Variante.
- Die Herkunft übernommener und überschriebener Felder muss nachvollziehbar bleiben; sie wird nicht durch pauschales Umetikettieren der gesamten Person ersetzt.

### 5.2 Konkretes Ergebnis des Beispiels

| Feld | Core | Variante A | Variante B |
| --- | --- | --- | --- |
| Personenidentität | `550e...440001` | gleich | gleich |
| Geburtsära | First Age | First Age, übernommen | First Age, übernommen |
| Geburtsjahr | 100 | 120 | 130 |
| Häuser | Beispielhaus | leeres Array | Beispielhaus, übernommen |
| Beschreibung | Basisbiografie | Biografie A | Basisbiografie, übernommen |
| Optionale Notiz | Basisnotiz | entfernt | Basisnotiz, übernommen |
| Elternbeziehung | Core-Elternperson | Elternperson A | Elternperson B |

Eine Variante mit geändertem Geburtsjahr erzeugt keine neue Person. Eine geänderte Elternschaft benötigt zusätzlich die Beziehungs- und Widerrufsdateien; sie wird nicht aus einem Personenattribut abgeleitet.

## 6. Mehrere Quellen: Anzeigearten und Kontextwahl

### 6.1 Sichtbarkeit

| Auswahl | Ersetzen | Vergleichen |
| --- | --- | --- |
| Core | Core-Ausprägung | Core-Ausprägung |
| Core + A | Vollständiger Kontext A | Variante A ersetzt die Core-Karte |
| Core + B | Vollständiger Kontext B | Variante B ersetzt die Core-Karte |
| Core + A + B | Vollständiger Kontext B, da `20 > 10` | A und B getrennt, jeweils mit Quelle; keine zusätzliche Core-Karte für diese Person |

**Core bleibt die Basis und Standardansicht.** Der Benutzer aktiviert zusätzliche Quellen über Checkboxen, nicht über eine zusätzliche manuelle Hauptquellenwahl.

- Ersetzen wählt **eine vollständige Quelle für den Hauptkontext**, nicht je Person oder Attribut einen anderen Gewinner.
- Eine niedrigpriorisierte aktivierte Quelle bleibt ausgewählt und im Vergleich verfügbar; ihre Personen, Beziehungen und Widerrufe werden nicht teilweise in den Hauptkontext gemischt.
- Ersetzt werden die in der gewählten Quelle beschriebenen Abweichungen; unveränderte Core-Daten bleiben Teil des Kontexts.
- Die Anzeigeart ist unabhängig vom technischen Baumplatzierungsmodus, etwa R3B/R3C.
- Ein eigener Overlay-Anzeigemodus ist derzeit nicht Teil des bestätigten Umfangs.

- Eine Quelle, die nur Beziehungen ergänzt/widerruft, verändert trotzdem den betreffenden Familienkontext; eine Personen-Delta-Datei ist dafür nicht zwingend nötig.
- Unveränderte Personen müssen nicht künstlich zu alternativen Biografien erklärt werden. Wenn sie in mehreren Familienkontexten dargestellt werden, bleibt ihre Identität gemeinsam und der Kontext eindeutig.
- Eine neue Person mit `sourceId`, aber ohne `extends`, ist nur bei aktiver Quelle sichtbar.
- Die Core-Basis wird für die Vererbung weiterhin geladen, auch wenn ihre Karte durch Alternativen ersetzt wird.
- Die genaue GUI-Anordnung gemeinsamer/unveränderter Teilbäume ist eine Renderaufgabe. Kontextübergreifendes Zusammenziehen ist nur zulässig, wenn es keine unterschiedlichen Beziehungen oder Ausprägungen vermischt.

### 6.2 Unabhängige Auflösung

Für jede ausgewählte Quelle S:

1. Ursprüngliche Personen und Core-Beziehungen laden.
2. Neue Personen von S hinzufügen.
3. Personenvarianten von S jeweils direkt gegen ihre ursprüngliche Person auflösen.
4. Widerrufe von S auf übernommene Basisbeziehungen anwenden.
5. Beziehungen von S hinzufügen; keine Beziehungen anderer alternativer Quellen übernehmen.
6. Den daraus entstehenden biologischen Graphen **pro Kontext** validieren und interpretieren.
7. Erst dann initiale Platzierung, Connectoren und Overlays erzeugen.

Wenn eine Variante eine erstmals in einer anderen Quelle angelegte ursprüngliche Person erweitert, muss diese Basisquelle ebenfalls aktiv sein. Ihre ursprünglichen Personendaten bilden die Basis; ihre abweichenden Beziehungen werden nicht automatisch in S übernommen. Fehlende sichtbare Endpunktidentitäten oder nicht erfüllte Basisabhängigkeiten sind explizite Auswahl-/Validierungsfehler, keine stillen Fallbacks.

```mermaid
flowchart TB
    load["Dateien laden<br/>GUIDs, Quellen und Referenzen prüfen"]
    select["Core + ausgewählte Quellen"]
    split["Je Quelle eigenen Kontext bilden"]
    merge["Personen: Basis + Delta"]
    edges["Beziehungen: Basis - Widerrufe + Quelle"]
    validate["Biologischen Graphen pro Kontext validieren"]
    layout["Initiales Layout pro eindeutigem Kontext"]
    render["Varianten beschriftet darstellen<br/>Connectoren bleiben im Kontext"]
    load --> select
    select --> split
    split --> merge
    split --> edges
    merge --> validate
    edges --> validate
    validate --> layout
    layout --> render
```

### 6.3 Vergleich bleibt unabhängig von Priorität

```mermaid
flowchart TB
    subgraph A["Kontext A"]
        parentA["Elternperson A"]
        personA["Beispielperson / Quelle A<br/>Geburtsjahr 120"]
        parentA --> personA
    end
    subgraph B["Kontext B"]
        parentB["Elternperson B"]
        personB["Beispielperson / Quelle B<br/>Geburtsjahr 130"]
        parentB --> personB
    end
    identity["Gemeinsame Basisidentität<br/>Nicht ein gemischter Graph"]
    personA -.-> identity
    personB -.-> identity
```

Im Vergleich sind beide Varianten sichtbar; ihre Prioritäten blenden keine davon aus. Die unterschiedliche Elternschaft ist kein Over-parent-Fehler, solange sie in getrennten Kontexten bleibt.

Ein tatsächlicher Widerspruch **innerhalb derselben Quelle** ist dagegen ein Validierungsproblem. Er darf nicht durch Dateireihenfolge oder GUID-Sortierung aufgelöst werden. Quellen müssen so granular erfasst werden, dass verschiedene literarische Varianten nicht unbemerkt dieselbe Quelleneinheit bilden.

### 6.4 Kuratierte Quellenpriorität

1. Nur Core aktiv: Core darstellen; die implizite Core-Basis braucht keinen künstlichen Prioritätswert.
2. Zusatzquellen aktiv und Ersetzen gewählt: Quelle mit der höchsten `priority` auswählen.
3. Ihren vollständigen Kontext aus Basis, Personen-Deltas, eigenen Widerrufen und eigenen Beziehungen auflösen.
4. Im Vergleich stattdessen alle aktivierten Kontexte darstellen.

Die Prioritätswerte werden im **gesamten Quellenbestand** auf Eindeutigkeit geprüft, nicht nur bei den gerade aktivierten Quellen. Zwei gleiche Werte sind ein Datensatzfehler; es gibt deshalb keinen Gleichstandsentscheid durch Datum, GUID oder Benutzerwahl. Eine fehlerhafte Prioritätskonfiguration wird sichtbar gemeldet und nicht still repariert.

**Vorteil:** übersichtlicher Hauptbaum mit reproduzierbarer, kuratierter Kontextwahl.

**Grenze:** im Ersetzen-Modus werden Aussagen niedriger priorisierter Quellen nicht gleichzeitig dargestellt. Dafür bleibt Vergleichen verfügbar. Das verhindert eine künstliche Mischbiografie, bedeutet aber auch, dass nicht widersprüchliche Zusatzinformationen einer anderen Quelle nicht automatisch in den Hauptkontext einfließen.

Die Priorität ist eine globale Darstellungspräferenz des Quellenkopfs. Sie kann keine unterschiedliche Bevorzugung einer Quelle je Person ausdrücken; das wäre ein anderes, komplexeres Konzept.

## 7. Validierungsvertrag

| Regel | Prüfung / Fehler |
| --- | --- |
| Eindeutige GUIDs | Objekt-IDs sind eindeutig; Varianten haben eigene IDs |
| Dateinamenspräfix | Im Zielbestand stimmt die GUID im Präfix mit `id` überein; Textsuffix wird nicht interpretiert |
| Quellenreferenz | Jede explizite `sourceId` verweist auf einen vorhandenen Quellenkopf |
| Quellenpriorität | Jeder Quellenkopf hat eine ganze `priority`; Werte sind im gesamten Quellenbestand eindeutig; fehlende oder doppelte Werte sind Fehler |
| Core-Zuordnung | Fehlende `sourceId` bedeutet Core; `null`, leere oder unbekannte IDs sind keine Core-Abkürzung |
| Variantenbasis | `extends` verweist auf eine ursprüngliche Person, nicht auf eine Variante oder sich selbst |
| Variantenquelle | Ein Personen-Delta mit `extends` benötigt eine gültige `sourceId` |
| Ein Delta je Quelle/Identität | Mehrere Delta-Dateien für dieselbe Basis in derselben Quelle sind ein Fehler, kein Merge nach Dateireihenfolge |
| Aufgelöste Person | Nach Merge erfüllt sie Pflichtfelder, Nullable-Regeln und Datentypen |
| Beziehungsendpunkte | `from` / `to` verweisen auf ursprüngliche Personen, nicht Varianten-Datei-IDs |
| Widerruf | Eigene GUID, gültige `sourceId`, vorhandene Basis-Zielbeziehung; keine konkurrierende Quellenbeziehung als Ziel |
| Doppelte Beziehungen | Identische Typ-/Endpunkt-Beziehungen innerhalb eines Kontexts werden als Datenfehler gemeldet |
| Biologischer Graph | Fehlende Endpunkte, Selbst-Elternschaft, Zyklen und zu viele biologische Eltern werden pro aufgelöstem Kontext geprüft |
| Quellenintern konsistent | Alle Dateien einer Quelle gemeinsam prüfen, nicht nur jede Einzeldatei |

Keine neue geschlechtsbasierte Vater-/Mutter-Slot-Heuristik: Die bestehende biologische Validierung bleibt maßgeblich. Ein expliziter widersprüchlicher Anspruch innerhalb einer Quelle muss sichtbar gemeldet werden; ein Konflikt zwischen zwei separat dargestellten Quellen wird nicht fälschlich als ein gemeinsamer Elternsatz validiert.

Bestehende deterministische Warnungs-/Kantenunterdrückung kann als technische Fehlerbehandlung erhalten bleiben. Sie ist **kein fachlicher Variantenentscheid** und darf ungültige Eingaben nicht als erfolgreich aufgelöste Quelle ausgeben.

## 8. GUI, Quellenprofil und URL

- Core ist standardmäßig ausgewählt.
- Weitere Quellen werden einzeln über Checkboxen aktiviert; das gilt auch für Sekundär-/Fanquellen mit eigenem Kopf.
- Anzeigeart Ersetzen oder Vergleichen wählen; keine separate manuelle Hauptquellenwahl.
- Ersetzen bevorzugt den vollständigen Kontext der höchsten aktiven Zusatzquellenpriorität. Vergleichen zeigt alle aktivierten Kontexte.
- Kapitel/Aufsätze können unter Reihe/Band und `sets` gruppiert werden. Eine Gruppe ist kein pauschaler Beleg.
- `defaultActive` steuert Defaults; die konkreten alternativen Beispielquellen sind nicht standardmäßig aktiv.
- Variantenkarten zeigen Quelle und gemeinsame Personenidentität. Inspector/Selektion müssen Variantenkontext und Person auseinanderhalten.
- Widerrufene Beziehungen beeinflussen im betreffenden Kontext weder Generationen noch Platzreservierungen oder Connectoren.
- Abwahl einer Quelle entfernt ihren Kontext; ohne aktive Alternative erscheint wieder die Core-Ausprägung.
- Ob Core selbst abwählbar sein soll, ist noch eine UI-Entscheidung. Das darf die intern benötigte Basisvererbung nicht zerstören.

**Übernommene URL-Idee:** `src=3f2b9c1e,6a90b124`.

- URL-Präfixe bestehen aus den ersten acht Zeichen der Quellen-GUID.
- JSON-Dateien verwenden immer die vollständige GUID.
- Präfixe müssen im gesamten geladenen Quellenkatalog eindeutig sein; Kollisionen werden als Fehler gemeldet, nicht geraten.
- Unbekannte oder mehrdeutige URL-Präfixe werden sichtbar gemeldet, nicht still als Core bzw. als andere Quelle interpretiert.
- Sortierung zur stabilen URL-Ausgabe ist erlaubt, aber erzeugt keine fachliche Priorität.
- Das interne Core-Basisprofil ist kein erfundener Quellenkopf mit kurzer GUID.

## 9. Editor und redaktionelle Pflege

1. Einen konkreten Text/Beleg recherchieren und als Quellenkopf anlegen.
2. Für eine bekannte Person im Editor „Variante anlegen“ über die Personensuche wählen: eigene Datei-ID erzeugen, `extends` auf die ursprüngliche Identität setzen.
3. Nur abweichende Attribute speichern; Übernahme, Arrayersetzung und explizite Entfernung sichtbar unterscheiden.
4. Für eine neue Person ohne bekannte Basis einen vollständigen Datensatz ohne `extends`, aber mit `sourceId` anlegen.
5. Beziehungen separat mit Basisidentitäten und eigener `sourceId` erfassen.
6. Bei geänderter Elternschaft/Ehe zuerst den gezielten Widerruf und dann die neue Beziehung erfassen. Keine implizite Slot-Ersetzung.
7. Personen, Beziehungen und Widerrufe in die jeweiligen Indizes aufnehmen.
8. Quelle und aufgelösten Kontext validieren und mit Core vergleichen.

| Pflegeort | Geplante Änderung |
| --- | --- |
| [person-schema.json](../../datasets/schema/person-schema.json) | Vollständige ursprüngliche Person von partieller Variante unterscheiden; `sourceId`, `extends`, `locator`, Merge-/Löschregeln |
| [relation-schema.json](../../datasets/schema/relation-schema.json) | `sourceId`, `locator`, Endpunktidentität |
| Neue Schema-/Ladeverträge | Quellenköpfe und Widerrufe |
| [HTMLEditor/app.js](../../HTMLEditor/app.js), [index.html](../../HTMLEditor/index.html) | Quellenverwaltung, Delta-Editor, Widerrufe, Vorschau des aufgelösten Kontexts |
| [Update-HtmlEditorData.ps1](../../HTMLEditor/Update-HtmlEditorData.ps1) | Quellenköpfe und Widerrufe laden/generieren; Datensatzrollen erhalten |
| [HTMLEditor/data.js](../../HTMLEditor/data.js) | Generiert; nicht manuell bearbeiten |

Bestehende `metadata`, `attributes` und `sourceLinks` müssen beim Speichern erhalten bleiben. Der Editor darf nicht aus einer aufgelösten Variante versehentlich einen vollständigen zweiten Personen-Datensatz machen.

## 10. Abgrenzung zum bisherigen Entwurf

| Frühere Idee | Aktuell beschlossen |
| --- | --- |
| Gemeinsamer `datasets/source-catalog.json` mit Slug-IDs | Quellenköpfe als GUID-Einzeldateien unter `datasets/sources/` |
| `sourceRefs[]` / `workId` / Inline-Belege | Genau eine `sourceId` pro Datendatei |
| Fehlende Provenienz immer ungeklärt | Ohne `sourceId` gilt Core; tatsächliche Fundstellen müssen trotzdem auditiert werden |
| Keine Publikationsinformationen nötig | Optionale `publications` und `date` im Quellenkopf |
| Variantenrepräsentation offen | Partielle Personen-Dateien mit eigener `id` und `extends` |
| Quellenpriorität als fachliche Konfliktauflösung | Kuratierte, global eindeutige Priorität nur für vollständige Kontextwahl im Ersetzen-Modus; Vergleich zeigt alle |
| Automatische Slot-Ersetzung aus den Notizen | Expliziter Widerruf plus neue Beziehung |
| Höchste Quellenklasse entscheidet Anzeige | Quellengebundene Ausprägung und Herkunft anzeigen; keine Gewinnerklasse über alle Varianten |

Mehrere unabhängige Quellen, die dieselbe Aussage unterstützen, lassen sich in diesem Modell durch entsprechende Dateien je Quelle ausdrücken. Es wird kein zusätzliches Multi-Referenz-Feld eingeführt. Gleichlautende Aussagen verschiedener Quellen sind deshalb nicht automatisch dieselbe gespeicherte Beziehung.

Bestehende `metadata.canonicity` / `attributes.canonicity` bleiben vor einer kontrollierten Migration Altbestand. Sie dürfen nicht automatisch Quellen-GUIDs erzeugen oder als Priorität verwendet werden.

## 11. Implementierungsplan und Abnahmekriterien

### Reihenfolge

1. Gemeinsamen Vertrag für Quellenkopf, ursprüngliche Person, Delta, Beziehung, Widerruf und Kontextidentität implementieren.
2. Quellen-/Widerrufsindizes laden und Referenzen validieren.
3. Personen-Merge sowie kontextlokale Beziehungsersetzung implementieren.
4. Einen synthetischen Core/A/B-Fixture wie oben prüfen.
5. Getrennte Kontexte vor der initialen Layoutplanung integrieren; Rendering und Selektion kontextsicher machen.
6. Quellen-GUI, URL-Profil und Editor-Roundtrips ergänzen.
7. Erst dann recherchierte Tolkien-Daten migrieren; keine Vermutungszuordnungen aus Dateinamen, Hosts oder alten Canonicity-Werten.

### Konkrete Abnahme

- Core allein: Basisjahr 100 und Basis-Elternbeziehung.
- Core + A: Jahr 120, leere Häuser, entfernte Notiz, Elternperson A; keine zusätzliche Core-Karte der Beispielperson.
- Core + B: Jahr 130, übernommene Basishäuser/-notiz, Elternperson B.
- Core + A + B im Vergleich: zwei beschriftete Ausprägungen derselben Identität; keine Übernahme von A-Attributen nach B und keine gemischte Elternschaft.
- Core + A + B im Ersetzen-Modus: vollständiger Kontext B wegen Priorität 20; keine Personenattribute, Beziehungen oder Widerrufe von A im Hauptkontext.
- Zwei Quellenköpfe mit gleicher Priorität oder fehlender Priorität: expliziter Datensatzfehler, kein automatischer Gleichstands-Fallback.
- Widerruf A beeinflusst weder Core allein noch Kontext B; dort wirkt nur dessen eigener Widerruf.
- Unveränderte Basis-Ehe bleibt erhalten und verbindet im jeweiligen Kontext die richtige sichtbare Ausprägung.
- Unbekannte `sourceId`, Variantenketten, ungültige Endpunkte und mehrdeutige URL-Präfixe werden ausdrücklich gemeldet.
- Export speichert das Delta, nicht unbemerkt die vollständig materialisierte Person; erneutes Laden liefert dasselbe Ergebnis.

### Verbleibende Ausarbeitung

- Konkreter recherchierter Quellenbestand und bibliografische Labels.
- Detaillierte GUI-Platzierung paralleler Varianten und gemeinsamer Teilbäume.
- Darstellung feldweiser Herkunft sowie variantensichere Suche, LCA und Export.
- Optionale Abwahl der Core-Anzeige und technische Behandlung von Quellenabhängigkeiten.

Diese Punkte ändern nicht die bestätigten Grundregeln: **gemeinsame Identität, direkte Basisvererbung, getrennte Quellenkontexte und explizite Widerrufe. Priorität wählt im Ersetzen-Modus einen vollständigen Kontext; Vergleichen zeigt alle aktivierten Kontexte.**
