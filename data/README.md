# data/ — Strukturierte Daten (Source of Truth)

Diese JSON-Dateien sind die **Wahrheit** für die App. Alles in `docs/` ist Rohmaterial,
hier liegt die aufbereitete, maschinenlesbare Version.

## Dateien

| Datei | Inhalt |
|---|---|
| `property.json` | Stammdaten der Immobilie (Adresse, Baujahr, Flächen, Kauf) |
| `rooms.json` | Räume mit Flächen, Umfang, Höhe, Zustand |
| `components.json` | Bauteile (Dach, Fassade, Heizung...) mit Zustand, Baujahr |
| `measures.json` | Katalog aller möglichen Sanierungsmaßnahmen mit Preisen |
| `owners.json` | Miteigentümer, Anteile, Eigenkapital |
| `scenarios/*.json` | Einzelne Sanierungsszenarien (Auswahl von Maßnahmen) |

## Regeln

- Alle Preise in **EUR netto** (MWSt wird separat berechnet)
- Flächen in **m²**, Längen in **m**, Volumen in **m³**
- IDs sind **kebab-case Strings**, stabil (nicht umbenennen nach Erstanlage)
- Zustandsskala: `1 = neu`, `2 = gut`, `3 = mittel`, `4 = schlecht`, `5 = ruine`
