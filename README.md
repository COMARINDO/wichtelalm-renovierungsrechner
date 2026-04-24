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
├── src/                   # Next.js App (App Router, TypeScript)
│   ├── app/               # Seiten: /, /immobilie, /raeume, /massnahmen, /szenario, /flaggen, /recht
│   ├── components/        # UI-Komponenten (Sidebar, KPI-Karten, ...)
│   └── lib/               # data.ts (JSON-Loader), utils.ts (Formatierung)
│
├── scripts/               # Utility-Skripte (z.B. Plan-Extraktion)
└── PLAN.md                # Entwicklungsplan und Phasen
```

## Starten

```bash
npm install
npm run dev        # Dev-Server auf http://localhost:3000
npm run build
npm start
```

## Workflow

1. **Upload:** Dokumente in die passenden `docs/*`-Unterordner legen
2. **Studium:** Agent extrahiert und strukturiert Daten nach `data/`
3. **App-Entwicklung:** Next.js-App liest direkt aus `data/*.json`
4. **Szenarien:** Im Szenario-Rechner der App durchspielen oder als JSON in `data/scenarios/` speichern

## Tech-Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS 3 mit Wichtel-Farbpalette
- lucide-react (Icons)
- Recharts (Visualisierung, für spätere Diagramme)

## Status

- [x] Projektstruktur angelegt
- [x] Dokumente hochgeladen und studiert (Grundbuch, Exposé, Energieausweis, Pläne)
- [x] Datenmodell befüllt (`data/property.json`, `rooms.json`, `components.json`, `measures.json`, `energetik.json`)
- [x] Wissensbasis angelegt (`knowledge/`)
- [x] Next.js-App initialisiert
- [x] MVP: Dashboard + Immobilie + Räume + Maßnahmen-Katalog + Szenario-Rechner + Rote Flaggen + Rechtliches
- [ ] Szenarien speichern & vergleichen
- [ ] Eigentümer-/Gruppen-Aufteilung (Kostensplit pro Person)
- [ ] Interaktive Grundrisse (klickbare Räume)
- [ ] PDF-Export pro Szenario
# wichtelalm-renovierungsrechner
