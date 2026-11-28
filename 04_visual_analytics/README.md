# 04 · Visual Analytics: Green Equity Explorer

[![Übung in Colab öffnen](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/yfeng-hsm/Karto_HS_Mainz/blob/main/04_visual_analytics/exercise_04_visual_analytics_mainz.ipynb)
[![Lösung in Colab öffnen](https://img.shields.io/badge/Colab-vollständige%20Lösung-F9AB00?logo=googlecolab)](https://colab.research.google.com/github/yfeng-hsm/Karto_HS_Mainz/blob/main/04_visual_analytics/exercise_04_visual_analytics_mainz_solution.ipynb)

**[Green Equity Explorer als HTML-Webseite öffnen](https://yfeng-hsm.github.io/Karto_HS_Mainz/04_visual_analytics/mainz_green_equity_explorer.html)**

## Lernziel

In dieser 90-minütigen Übung implementieren Studierende eine kleine Visual-Analytics-Anwendung zur Grünraumgerechtigkeit in Mainz. Karte, Scatterplot, Ranking und Detailansicht sind verknüpft. Ein Wechsel des Radius wählt eine **vorher in Python berechnete** Ergebnistabelle aus.

Die Auswahl polygonaler OSM-Grünflächen ist als vorbereiteter Schritt vollständig vorgegeben. Die Studierenden implementieren anschließend drei fachliche Methodenblöcke:

1. Grünflächenanteil und Bevölkerungsdichte je 100-m-Zelle berechnen;
2. Nachbarschaftsindikatoren für Radien von 300 bis 1.000 m aggregieren;
3. vier Equity-Typen sowie Prioritätswert und Rang berechnen.

## Berechnete Variablen

Je Zelle werden `cell_area_m2`, `green_area_m2`, `green_share_pct` und `population_density_km2` berechnet. Für jede Kombination aus `grid_id` und `radius_m` folgen `population_neighborhood`, `green_area_neighborhood_m2`, `neighborhood_area_m2`, `green_per_capita_m2` und der Grünanteil der gesamten Nachbarschaft. Alle Formeln und Variablennamen stehen direkt vor dem jeweiligen TODO im Notebook.

Flächen, Puffer und räumliche Nachbarschaften werden durchgehend in `EPSG:3035` (ETRS89 / LAEA Europe), dem flächentreuen metrischen Bezugssystem des Zensusrasters, berechnet. Nur für die Darstellung im Web wird die Geometrie anschließend nach `EPSG:4326` transformiert.

Die Equity-Typen vergleichen Dichte und Grünversorgung mit dem Median des jeweiligen Radius: A = hohe Dichte/wenig Grün, B = hohe Dichte/viel Grün, C = niedrige Dichte/wenig Grün, D = niedrige Dichte/viel Grün. Der Lehrindikator

`priority_score = 50 × density_percentile + 50 × (1 − green_percentile)`

gewichtet hohen Bevölkerungsdruck und geringe Grünversorgung gleich stark. `priority_rank = 1` steht für die höchste Priorität.

Die Aufgaben sind im Notebook in den Blöcken `TODO 2` bis `TODO 4` markiert. Jede Funktion enthält ein ausführbares Codegerüst: Die Studierenden ergänzen die fachlich entscheidenden Methoden und die rechten Seiten der Berechnungen. Es sind bewusst keine Lücken für Button-Ereignisse oder HTML-Details.

## Trennung von Analyse und Darstellung

`green_equity_app/` ist ein wiederverwendbarer, möglichst kurzer HTML-Baukasten. Er berechnet **keine** Nachbarschaften, Klassen oder Scores. Er erwartet:

- ein GeoDataFrame mit `grid_id` und `geometry`;
- eine vorberechnete Tabelle mit genau einer Zeile je `grid_id × radius_m`;
- die Konfiguration der Kartenindikatoren und Diagramme.

Dadurch sehen Studierende keinen langen HTML-/JavaScript-Block und können trotzdem weitere berechnete Indikatoren als neue Kartenebene ergänzen.

## Google Colab

Den ersten Button oben öffnen und anschließend **Laufzeit → Alle ausführen** wählen. Das Notebook klont das Repository, installiert die Pakete und erzeugt nach Fertigstellung der Aufgaben:

`mainz_green_equity_explorer.html`

Die letzte Zelle lädt die eigenständige HTML-Datei herunter. Die Lösungsvariante lässt sich direkt vollständig ausführen.

> Die Colab-Links verwenden den Stand des `main`-Branches auf GitHub. Neue Änderungen funktionieren dort erst nach Commit und Push.

## Lokal in VS Code

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
code .
```

Dann `04_visual_analytics/exercise_04_visual_analytics_mainz.ipynb` öffnen, den Kernel `.venv` wählen und alle Zellen ausführen. Die HTML-Datei wird im Ordner `04_visual_analytics/` gespeichert und kann direkt im Browser geöffnet werden.

## Erweiterung

Ein zusätzlicher Indikator wird zuerst in `analysis` berechnet und danach registriert:

```python
explorer.add_indicator(
    "my_indicator", "Mein Indikator", "Einheit", "YlOrRd"
)
```

So bleibt die fachliche Berechnung sichtbar im Notebook, während der Darstellungsrahmen wiederverwendbar bleibt.
