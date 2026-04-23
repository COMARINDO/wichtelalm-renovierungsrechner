# Hilfs-Skripte

## `extract_plans.py`

Rendert die Grundrisse (Seiten 8-14) und den Energieausweis (Seiten 15-45) aus dem Exposé-PDF als PNG-Bilder nach `docs/grundrisse/extracted/`. Pläne werden um 90° gedreht, damit die handschriftlichen Maße richtig herum zu lesen sind.

Setup (einmalig):
```bash
pip3 install pymupdf pillow
```

Ausführen:
```bash
python3 scripts/extract_plans.py
```

Die extrahierten Bilder liegen in `docs/grundrisse/extracted/` und sind per `.gitignore` vom Repo ausgenommen (ca. 84 MB), können aber jederzeit neu erzeugt werden.
