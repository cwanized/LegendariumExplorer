
Quellen-IDs als GUID, und was das für die Dateistruktur bedeutet

Dann nehmen wir GUIDs auch für Quellen. Das ist die einheitliche Lösung, und die Slug-Frage erledigt sich damit.

Dein Hinweis zu den Dateinamen zeigt aber, dass ich bisher von einer anderen Struktur ausgegangen bin. Ich hatte pro Quelle eine Datei mit Listen für Personen und Relationen angenommen. Bei dir scheint jede Person und jede Relation eine eigene Datei zu sein (<guid></guid>_text.json). Das ändert zwei Dinge.

⚠️ Ich kenne euer Dataset nicht. Bitte prüfe, ob das so stimmt. Falls ja, gilt der Rest dieser Antwort.

1. Quellen-Datei

Die Quelle wird eine eigene, kleine Datei, die nur den Kopf enthält:

datasets/sources/3f2b9c1e-7a44-4d0e-b6a1-5c8e2d9f0a17_late-note-teleporno.json

{
  "id": "3f2b9c1e-7a44-4d0e-b6a1-5c8e2d9f0a17",
  "label": "Späte Notiz Teleporno",
  "class": "supplementary",
  "date": { "from": 1973, "to": 1973, "approx": true },
  "publications": [{ "title": "Unfinished Tales", "locator": "…" }],
  "sets": ["late-canon"],
  "priority": 0,
  "defaultActive": false
}

Die GUIDs in den Beispielen sind frei erfunden.

2. Was auf Person und Relation gesetzt wird

Hier korrigiere ich mich. Ich hatte gesagt, auf Person und Relation stehe nichts Variantenspezifisches, weil die Datei die Quelle sei. Bei Einzeldateien funktioniert das nicht mehr. Die Zuordnung muss in jeder Datei stehen, und das passt zu deiner Vorgabe.

Feld	Bedeutung
sourceId	GUID der Quelle. Fehlt das Feld, gilt Core.
extends	nur bei Personen: GUID der Person, die diese Datei überschreibt. Fehlt es, ist die Person neu.

Im Detail:

Core-Dateien bleiben unverändert, denn ohne sourceId gelten sie als Core.

Dateiname und id: Der Dateiname beginnt mit der id der Datei, danach folgt ein Unterstrich und ein freier Text. Der Validator prüft nur, dass das Präfix mit der id übereinstimmt. Den Text liest er nicht aus.

Der Haken beim Überschreiben einer Person

Eine Variante überschreibt Celeborn. Zwei Dateien mit der GUID von Celeborn gäbe es nicht, denn jede Datei braucht ihren eigenen Namen. Deshalb unterscheide ich zwei Dinge:

id ist die GUID dieser Datei und immer eindeutig.

Identität der Person ist die id der Core-Datei. Eine Variante verweist mit extends darauf.

// datasets/persons/a91d44c0-…_celeborn-teleporno.json
{
  "id": "a91d44c0-2b7e-4f35-9c68-0d1e5a3b7f92",
  "sourceId": "3f2b9c1e-7a44-4d0e-b6a1-5c8e2d9f0a17",
  "extends": "7c1e0d52-9a3b-4f6e-8d21-5b0a4c9e1f37",
  "people": "teleri",
  "altNames": ["Teleporno"]
}

Relationen zeigen immer auf die Identität, also auf die GUID der Core-Person. Die Heirat mit Galadriel bleibt deshalb gültig, ohne dass man sie anfasst. Die Variantendatei hat keine eigene Identität, sie ist nur eine Schicht auf der Core-Person.

Der Vorteil: Wer für eine bekannte Person aus Versehen eine neue GUID ohne extends anlegt, erzeugt eine zweite Person. Der Editor setzt extends deshalb automatisch, wenn man über die Personensuche bearbeitet.

Relationen und Widerrufe

Relationen haben eine eigene GUID und sourceId. Ob sie ersetzen oder ergänzen, ergibt sich wie bisher aus dem Slot des Relationstyps.

Widerrufe sind eigene kleine Dateien mit sourceId, target (GUID der Ziel-Relation) und locator. So bleibt alles eine Datei pro Objekt.

3. Folgen für die bisherigen Regeln

Regel	Neu
«Eine Quelle ist eine Datei»	Eine Quelle ist ein Kopf plus beliebig viele Dateien mit passender sourceId. Dein Grundsatz bleibt inhaltlich bestehen. Die Quelle ist eine logische Einheit, aber nicht mehr eine physische Datei.
Struktur für alle gleich	gilt weiter. Core und Varianten nutzen dasselbe Format, der Unterschied ist nur sourceId.
Konsistenz in der Quelle (V02)	wird über alle Dateien einer sourceId geprüft. Zwei Väter für Amroth in derselben Quelle sind ein Fehler.
Neue Fehler	sourceId zeigt auf keinen Kopf (Fehler). extends zeigt auf keine Person (Fehler). extends zeigt auf eine Person, die selbst nur eine Variante ist (Fehler, Identität ist immer die Core-Person oder die erste Anlage).
Core in sich	Doppelte Slots im Core bleiben ein Fehler. Das fängt Variantendateien ab, bei denen sourceId vergessen wurde.
_label-Feld	entfällt. Der Dateiname leistet das schon.
Kopf-Pflicht in variants/	entfällt. Stattdessen gilt: Eine Datei mit unbekannter sourceId ist ein Fehler.

4. URL-Länge

36 Zeichen pro aktiver Quelle sind bei 15 Quellen zu lang. Mein Vorschlag: Die URL nutzt die ersten 8 Zeichen der GUID (src=3f2b9c1e,a1b2c3d4). Der Validator prüft, dass diese Präfixe im Katalog eindeutig sind, und gibt bei einer Kollision einen Fehler aus. Das reicht für wenige Dutzend Quellen sicher aus.

❓ Zur Bestätigung

Stimmt die Annahme «eine Datei pro Person und pro Relation»? Falls nein, korrigiere ich die Antwort.

Passt die Trennung zwischen Datei-id und Person-Identität (extends)? Das ist der heikelste Punkt des neuen Modells. Gibt es im Bestand schon ein Feld, das etwas Ähnliches leistet?

Sind Widerrufe als eigene Dateien in Ordnung?

Wenn das passt, arbeite ich alles in den Vertrag ein und gebe ihn als handover-canonicity.md aus, jetzt mit Einzeldateien, GUIDs, sourceId, extends und der Core-Vorgabe.
