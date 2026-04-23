# Entwicklungsplan — Wichtelalm Renovierungsrechner

## Phasen

### Phase 0 — Fundament (jetzt)
- [x] Ordnerstruktur
- [x] README & docs/README
- [x] Datenmodell-Templates
- [ ] Git-Repo initialisiert
- [ ] **User lädt Dokumente in `docs/` hoch**
- [ ] Agent studiert Dokumente, füllt `data/` und `knowledge/`

### Phase 1 — MVP
- [ ] Next.js 15 + TypeScript + Tailwind + shadcn/ui initialisieren
- [ ] Layout mit Sidebar-Navigation
- [ ] Seite: **Dashboard** (Gesamtkosten, KPIs)
- [ ] Seite: **Immobilie** (Stammdaten, Fotos, Grundrisse)
- [ ] Seite: **Räume** (Liste, Details)
- [ ] Seite: **Maßnahmen-Katalog** (CRUD)
- [ ] Seite: **Szenario** (Maßnahmen auswählen, Live-Kosten)
- [ ] Seite: **Finanzierung** (Gruppenaufteilung, Eigenkapital, Kredit)

### Phase 2 — Vergleich & Export
- [ ] Mehrere Szenarien speichern (in LocalStorage + JSON-Export)
- [ ] Szenarien-Vergleich (Tabelle + Balkendiagramm)
- [ ] Eigenleistung differenziert (Material/Arbeit)
- [ ] Förderungen berücksichtigen
- [ ] PDF-Export pro Szenario

### Phase 3 — Polish
- [ ] Interaktive Grundrisse (Räume klickbar → Detailansicht)
- [ ] Sensitivitätsanalyse (Was-wäre-wenn-Slider)
- [ ] Zeitplan / Gantt pro Szenario
- [ ] Deploy auf Vercel (passwortgeschützt oder per Link)

## Offene Fragen

- Katasterdaten und genaue Adresse?
- Welches Bundesland? (Förderungen, MWSt-Sätze)
- Finanzierungszinssatz?
- Anzahl Miteigentümer und Anteile?
- Zielzustand: Privatnutzung, Vermietung, Mischnutzung?
