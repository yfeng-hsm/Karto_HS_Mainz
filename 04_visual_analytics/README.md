# Übung 04 · Green Equity Explorer für Mainz

[![In Colab öffnen](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/yfeng-hsm/Karto_HS_Mainz/blob/main/04_visual_analytics/exercise_04_visual_analytics_mainz.ipynb)

In dieser ca. 90-minütigen Colab-Übung implementieren Studierende ein kleines räumliches Visual-Analytics-Werkzeug zur explorativen Untersuchung von Bevölkerungsdruck und kartierter Grünflächenversorgung.

## Verknüpfte Ansichten

- **Folium-Karte:** OSM-DE-Basemap, Mainzer Zensuszellen und ein dynamisches Legendensystem für alle vier Kartenindikatoren,
- **Scatterplot:** Bevölkerungsdichte gegen Grünfläche pro Person,
- **Top-10-Rangliste:** hoher Bevölkerungsdruck und geringe Grünversorgung,
- **Was-wäre-wenn-Szenario:** 0–100 % der verbleibenden Nicht-Grünfläche im ausgewählten Gitter umwandeln.

Eine Auswahl in Karte, Scatterplot oder Rangliste aktualisiert alle Ansichten. Der Analyseradius kann zwischen 300 und 1.000 m verändert werden.

## Von Studierenden zu ergänzende Methoden

1. analytisch relevante OSM-Grünflächen auswählen,
2. Daten nach EPSG:3035 transformieren,
3. Grünflächen und Zensusgitter verschneiden,
4. Grünflächenanteil und Bevölkerungsdichte berechnen,
5. eine distanzbasierte Nachbarschaft bestimmen,
6. Nachbarschaftsindikatoren räumlich aggregieren,
7. einen transparenten Prioritätswert aus Perzentilen bilden.

Vor der Flächenberechnung werden überlappende OSM-Grünflächen vereinigt, damit keine Fläche doppelt gezählt wird. Das Szenario wandelt höchstens die im ausgewählten 100-m-Gitter verbleibende Nicht-Grünfläche um; Grünflächen können dadurch weder auf Zell- noch auf Nachbarschaftsebene die Gesamtfläche überschreiten.

Die Folium-Oberfläche und die browserseitige Verknüpfung sind vorbereitet; es gibt keine Lückentexte zu Buttons oder kosmetischen Einstellungen.

## Dateien

- [`exercise_04_visual_analytics_mainz.ipynb`](exercise_04_visual_analytics_mainz.ipynb): Studierendenfassung
- `exercise_04_visual_analytics_mainz_solution.ipynb`: vollständige Lehrendenfassung
- `mainz_green_equity_explorer.html`: direkt im Browser nutzbare vollständige Version

Die Notebooks verwenden die versionierten Daten aus [`01_visual_variables_color/data/`](../01_visual_variables_color/data/). Quellen und Grenzen stehen in [`README_ZENSUS.md`](../01_visual_variables_color/data/README_ZENSUS.md) und [`README_OSM.md`](../01_visual_variables_color/data/README_OSM.md).

## Ablauf für 90 Minuten

| Zeit | Aktivität |
|---:|---|
| 0–10 min | Fragestellung und verknüpfte Ansichten verstehen |
| 10–25 min | Grünflächen auswählen und Projektion begründen |
| 25–45 min | Spatial Overlay und Zellindikatoren berechnen |
| 45–60 min | Distanznachbarschaft und räumliche Aggregation |
| 60–70 min | Perzentile und Prioritätswert berechnen |
| 70–82 min | Explorer mit verschiedenen Radien und Szenarien nutzen |
| 82–90 min | Ergebnisse, Maßstabssensitivität und Grenzen diskutieren |

## Lokal ausführen

```bash
source .venv/bin/activate
jupyter lab
```

Die vollständige Lehrendenfassung kann von oben nach unten ausgeführt werden. Für Leaflet und die OSM-DE-Basemap ist beim Anzeigen eine Internetverbindung erforderlich.

## Interpretation

Der OSM-basierte Grünflächenindikator beschreibt weder Zugänglichkeit noch Qualität, Eigentum oder tatsächliche Nutzung. Der Prioritätswert ist eine transparente explorative Sortierung, kein Gerechtigkeitsurteil und keine planerische Empfehlung.
