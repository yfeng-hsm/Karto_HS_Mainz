import html
import json
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd
from IPython.display import HTML


class GreenEquityExplorer:
    """Presentation-only exporter for precomputed spatial analysis results."""

    REQUIRED_ANALYSIS = {
        "grid_id", "radius_m", "population_neighborhood",
        "population_density_km2", "green_area_neighborhood_m2",
        "green_per_capita_m2", "green_share_pct", "equity_type",
        "priority_score", "priority_rank",
    }

    def __init__(self, title="Green Equity Explorer", basemap="osm-de"):
        self.title = title
        self.basemap = basemap
        self.geometry = None
        self.analysis = None
        self.indicators = []
        self.scatter = None
        self.ranking = None

    def set_geometry(self, data, id_column="grid_id"):
        if not isinstance(data, gpd.GeoDataFrame):
            raise TypeError("map_data muss ein GeoDataFrame sein.")
        if id_column not in data.columns:
            raise ValueError(f'Spalte "{id_column}" fehlt in map_data.')
        if data[id_column].duplicated().any():
            raise ValueError("Jede Geometrie benötigt eine eindeutige grid_id.")
        if data.crs is None:
            raise ValueError("map_data benötigt ein CRS.")
        self.geometry = data[[id_column, "geometry"]].rename(columns={id_column: "grid_id"}).to_crs(4326).copy()
        return self

    def set_analysis(self, data):
        if not isinstance(data, pd.DataFrame):
            raise TypeError("analysis_data muss ein pandas DataFrame sein.")
        missing = self.REQUIRED_ANALYSIS.difference(data.columns)
        if missing:
            raise ValueError("Fehlende Analysespalten: " + ", ".join(sorted(missing)))
        if data.duplicated(["grid_id", "radius_m"]).any():
            raise ValueError("grid_id und radius_m müssen gemeinsam eindeutig sein.")
        if not data["equity_type"].dropna().isin(list("ABCD")).all():
            raise ValueError("equity_type darf nur A, B, C oder D enthalten.")
        if not data["green_share_pct"].between(0, 100).all():
            raise ValueError("green_share_pct muss zwischen 0 und 100 liegen.")
        numeric = [
            "radius_m", "population_neighborhood", "population_density_km2",
            "green_area_neighborhood_m2", "green_per_capita_m2",
            "green_share_pct", "priority_score", "priority_rank",
        ]
        if not np.isfinite(data[numeric].to_numpy(dtype=float)).all():
            raise ValueError("Die numerischen Analysespalten enthalten fehlende oder unendliche Werte.")
        self.analysis = data.copy()
        return self

    def add_indicator(self, column, label, unit, palette, kind="continuous", categories=None):
        self.indicators.append({
            "column": column, "label": label, "unit": unit,
            "palette": palette, "kind": kind, "categories": categories or {},
        })
        return self

    def add_scatterplot(self, x, y, color, x_label, y_label):
        self.scatter = {"x": x, "y": y, "color": color, "x_label": x_label, "y_label": y_label}
        return self

    def add_ranking(self, score="priority_score", rank="priority_rank", top_n=10):
        self.ranking = {"score": score, "rank": rank, "top_n": int(top_n)}
        return self

    def validate(self):
        if self.geometry is None or self.analysis is None:
            raise ValueError("Rufen Sie set_geometry() und set_analysis() vor dem Export auf.")
        geometry_ids = set(self.geometry["grid_id"])
        analysis_ids = set(self.analysis["grid_id"])
        if geometry_ids != analysis_ids:
            raise ValueError("Geometrie und Analyse enthalten unterschiedliche grid_id-Werte.")
        required_columns = {item["column"] for item in self.indicators}
        if self.scatter:
            required_columns.update([self.scatter["x"], self.scatter["y"], self.scatter["color"]])
        missing = required_columns.difference(self.analysis.columns)
        if missing:
            raise ValueError("Konfigurierte Spalten fehlen: " + ", ".join(sorted(missing)))
        return True

    def _render(self):
        self.validate()
        static = Path(__file__).parent / "static"
        template = (static / "explorer.html").read_text(encoding="utf-8")
        css = (static / "explorer.css").read_text(encoding="utf-8")
        javascript = (static / "explorer.js").read_text(encoding="utf-8")
        geometry_json = self.geometry.to_json(drop_id=True)
        analysis_json = self.analysis.to_json(orient="records", force_ascii=False)
        config = {
            "title": self.title,
            "basemap": self.basemap,
            "indicators": self.indicators,
            "scatter": self.scatter,
            "ranking": self.ranking,
            "radii": sorted(int(value) for value in self.analysis["radius_m"].unique()),
        }
        return (
            template.replace("__APP_TITLE__", html.escape(self.title))
            .replace("__APP_CSS__", css)
            .replace("__APP_JS__", javascript)
            .replace("__CONFIG_JSON__", json.dumps(config, ensure_ascii=False))
            .replace("__GEOMETRY_JSON__", geometry_json)
            .replace("__ANALYSIS_JSON__", analysis_json)
        )

    def save(self, path):
        output = Path(path)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(self._render(), encoding="utf-8")
        return output

    def display(self, height=780):
        document = self._render()
        escaped = html.escape(document, quote=True)
        return HTML(
            f'<iframe srcdoc="{escaped}" style="width:100%;height:{int(height)}px;'
            'border:1px solid #bbb" loading="lazy"></iframe>'
        )
