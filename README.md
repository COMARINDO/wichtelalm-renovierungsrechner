# Wichtelalm Renovierungsrechner

Planungs- und Kalkulations-App für den Kauf und die Sanierung der **Wichtelalm**.
Ziel: verschiedene Sanierungsszenarien durchspielen, Kosten vergleichen und auf eine Miteigentümer-Gruppe umlegen.

## Projektstruktur

```
.
├── docs/                  # Originaldokumente (Input vom User)
│   ├── grundrisse/        # Grundrisse (PDF, JPG, PNG, DWG)
│   ├── fotos/             # Fotos der Liegenschaft
│   ├── berechnungen/      # Bestehende Sanierungs-/Kostenberechnungen
│   ├── vertraege-exposees/# Kaufvertrag, Exposé, Angebote
│   └── sonstiges/         # Alles andere (Energieausweis, Gutachten, etc.)
│
├── data/                  # Strukturierte Daten (JSON, Source of Truth)
│   ├── property.json      # Stammdaten der Immobilie
│   ├── rooms.json         # Räume mit Flächen und Zustand
│   ├── components.json    # Bauteile (Dach, Fassade, Heizung, ...)
│   ├── measures.json      # Katalog aller Sanierungsmaßnahmen
│   ├── owners.json        # Miteigentümer / Gruppe
│   └── scenarios/         # Gespeicherte Sanierungsszenarien
│
├── knowledge/             # Aus Dokumenten extrahiertes Wissen (Notizen, Zusammenfassungen)
│
├── app/                   # Next.js App (wird nach Dokumenten-Studium angelegt)
│
└── PLAN.md                # Entwicklungsplan und Phasen
```

## Workflow

1. **Upload:** Dokumente in die passenden `docs/*`-Unterordner legen
2. **Studium:** Agent extrahiert und strukturiert Daten nach `data/`
3. **App-Entwicklung:** Next.js-App greift auf `data/` zu
4. **Szenarien:** In der App oder direkt in `data/scenarios/` pflegen

## Tech-Stack (geplant)

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Zustand (State), LocalStorage/Dexie (Persistenz der User-Edits)
- Recharts (Visualisierung)
- react-pdf / jsPDF (Export)

## Status

- [x] Projektstruktur angelegt
- [ ] Dokumente hochgeladen und studiert
- [ ] Datenmodell befüllt
- [ ] Next.js-App initialisiert
- [ ] MVP: Dashboard + Immobilien-Seite + Maßnahmen-Katalog
- [ ] Szenarien-Editor + Vergleich
- [ ] Finanzierung / Gruppenaufteilung
- [ ] PDF-Export
