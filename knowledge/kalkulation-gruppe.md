# Gruppen-Eigenkalkulation (01.02.2026) — Analyse

> Quelle: `docs/berechnungen/Kostenaufstellung_Wichtelalm_01.02.2026.numbers`
> Strukturiert in `data/offers/gruppe-2026.json`.

## Charakter der Kalkulation

Eigenrecherche durch sebastianstrasser, mit ansatzweiser Trennung von **Material** und **Arbeit**. Preise sind 2026-aktuell und teils aus konkreten Anbietern (Fröling S4 für Stückholzkessel, fensterversand.at für Fenster, Austrotherm-Referenzen). **Nicht alles aktiviert** — viele Positionen warten auf Entscheidung.

## Aktivierte Positionen (Σ 406.840 €)

### Kauf (297.840 €)

| Posten | Betrag | Bemerkung |
|---|---:|---|
| Kaufpreis | 240.000 € | Basis |
| Grunderwerbsteuer 3,5 % | 8.400 € | |
| Grundbuch 1,1 % | 2.640 € | |
| Notar 1 % | 2.400 € | |
| Makler 3 % | 7.200 € | |
| Weitere Nebenkosten 3 % | 7.200 € | (Treuhand, Bearbeitung) |
| Garage TOP 2 EIBL (Zusatz-KV) | 20.000 € | **Entscheidung Gruppe 2026-04-23: wird mitgekauft.** 20.000 € sind Annahme — konkret mit EIBL verhandeln (realistisch 15.000–40.000 €). + ~920 € GrESt/Eintragung. |
| Weggemeinschaft Einkauf | 10.000 € | **ANGENOMMEN** — Satzung prüfen |

### Sanierung (109.000 €)

| Posten | Material | Arbeit | Σ |
|---|---:|---:|---:|
| Stückholzkessel 35 kW (Fröling S4) | 8.000 € | — | 8.000 € |
| Pufferspeicher 2000 l 2-Register | 2.500 € | — | 2.500 € |
| **Blockhaus Außendämmung 170 m²** (Holzfaser + Lärche, U 0,2) | 17.000 € | 17.000 € | **34.000 €** |
| Zwischendecke Block Ost 156 m² | 4.500 € | — | 4.500 € |
| Zwischendecke Block West 196 m² | 5.000 € | — | 5.000 € |
| **EG-West Massiv-Fassade WDVS** 250 m² | 15.000 € | 25.000 € | **40.000 €** |
| Blockhaus Fußboden 150 m² (FBH + Parkett) | 15.000 € | — | 15.000 € |

**Arbeits-Anteil ausgewiesen: 42.000 €**. Die restlichen Positionen haben die Arbeit implizit als Eigenleistung angenommen (sonst wären pro Position nochmal ~50-80 % obendrauf fällig).

## Inaktive Positionen (Summe 532.700 €)

Warten auf Entscheidung und können im Szenario-Rechner aktiviert werden:

- **Luftwärmepumpe 25 kW** — 20.000 € (Alternative zu Stückholz; BauPro hat 65.000 € inkl. Installation)
- **2 Duschen/Bäder EG** — 5.000 €
- **PV 10 kWp** — 6.000 € (nur Material)
- **Dachschrägen-Dämmung 450 m²** — 15.000 €
- **Alle Fenster und Türen** — **nach Update 2026-04-23 auf Holz-Alu + teilweise bodentief (Oberkante bleibt): 60.290 € Material + 32.600 € Arbeit = 92.890 €**. Vorheriger Ansatz (Kunststoff, alle 1:1): 19.200 € + 8.000 € war grobe Unterschätzung — Holz-Alu kostet 2-3× mehr als Kunststoff. Da die Oberkante bestehen bleibt, entfallen Sturz-Einbau und Statik-Prüfung, dadurch ~10 k günstiger als eine echte Vergrößerung. Details: Block 5 Fenster 120×120→120×210 (17.640 € Material + 9.000 € Bodentief-Aufpreis), EG-West 2 Fenster 100×100→100×200 (5.600 + 3.600 €), Rest Holz-Alu 1:1 (37.050 €), Einbau 20 Stk (20.000 €). Siehe `knowledge/entscheidungen.md#fenster`.
- **Wassersystem** — Tank 13k + UV 2,5k + Hauswasserwerk 2k = **17.500 €** (BauPro: 120k!)
- **Zwischenwände 100 m²** — 10.000 €
- **Dachboden-Ausbau** — 400.000 € (1.000 €/m² × 400 m² Richtwert)
- **Reserve** — 30.000 €

## Kalibrierung gegen BauPro (Realitätscheck)

| Gewerk | Gruppe 2026 | BauPro 2026 adapted | Verhältnis |
|---|---:|---:|---|
| Blockwand-Außendämmung 170 m² | 34.000 € | 53.763 € | Gruppe 63 % der BauPro-Zahl |
| WDVS Massiv EG-West 250 m² | 40.000 € | ~60.000 € (anteilig 310 m²) | Gruppe 67 % |
| Heizung (Stückholz vs. Luft-WP) | 10.500 € | 95.450 € | Gruppe 11 % (!) |
| Wasseraufbereitung | 17.500 € (inaktiv) | 138.000 € | Gruppe 13 % |
| DG-Komplettausbau | nicht aktiviert | 549.953 € | — |
| EG-Komplettausbau (FBH, Sanitär, Fenster, Parkett) | ~27.500 € (Fußboden + Kessel) | 396.433 € | Gruppe 7 % |

### Interpretation

1. **Bei technischen Einzelpositionen** (Dämmung, Fassade) ist die Gruppe ~60-70 % von BauPro — realistisch, weil BauPro als GU immer 15-20 % Marge + 15 % Nebenkosten + 5 % Berg-Zuschlag draufschlägt.
2. **Bei Haustechnik** ist die Gruppe dramatisch günstiger, weil sie **andere Technologie** wählt (Stückholz vs. WP, einfache UV vs. Benckiser-System).
3. **Bei Komplett-Umbau des EG und DG** fehlt in der Gruppen-Kalkulation praktisch alles — die Gruppe rechnet derzeit nur mit **Instandsetzung des Bestandes**, nicht mit dem Vollumbau zu 10 Wohnungen.

## Lücken gegenüber einem Vollausbau

Folgende Posten fehlen in der Gruppen-Tabelle komplett und müssen bei einem Vollausbau eingerechnet werden:

| Position | Schätzung 2026 |
|---|---:|
| 10 Bäder + Armaturen (wenn 10 Wohneinheiten) | 50.000-80.000 € |
| 10 Küchen Basis-Anschlüsse (ohne Möbel) | 15.000-25.000 € |
| Elektro-Unterverteiler pro neuer Wohneinheit (5 statt 10 — Bestand 1×, Verteiler-Hauptanlage in Ordnung lt. Befund 2026-04-23) | 10.000-20.000 € |
| Brandschutz WE-Türen, Leitungsanlagen | 15.000-25.000 € |
| Allgemeinflächen (Stiegenhaus, Flure) | 20.000-30.000 € |
| Architekt / Einreichplanung | 25.000-45.000 € |
| Statik / Bauphysik / HKLS-Planer | 15.000-30.000 € |
| Behörde / Einreichgebühren / Anschlussgebühren | 10.000-20.000 € |
| Dachstuhl-Feuchte-Sanierung (laut EA) | 15.000-80.000 € |
| Kläranlage / Abwasser Ertüchtigung | 20.000-50.000 € |
| Risikoreserve 10-15 % | 30.000-80.000 € |

→ Bei Vollausbau **fehlen strukturell ca. 280.000 – 570.000 €** in der Gruppen-Kalkulation.

## Realistisches Spanne für drei Szenarien

| Szenario | Gruppen-Basis | + realistische Ergänzungen | Summe 2026 |
|---|---:|---:|---:|
| **Minimal-Betrieb** (Bestand + Energie) | 406.840 € | + Fenster Holz-Alu teils bodentief 92,9k + Wasser 17,5k + PV 18k + Reserve 30k = 158k | **~ 565.000 €** |
| **Mittel** (+ DG zu 3-5 WE ausbauen) | 406.840 € | + DG-Ausbau 250k + Allg. 20k + Planer 35k + Reserve 50k = 355k | **~ 760.000 €** |
| **Vollausbau** (10 WE wie BauPro) | 406.840 € | + DG-Komplett 550k + EG-Umbau 350k + Haustechnik-Plus 150k + Planer 60k + Reserve 80k = 1.190k | **~ 1.600.000 €** |

Der Vollausbau-Gruppe liegt damit ~300.000 € unter dem BauPro-Angebot (1.927.276 €) — das ist die **realistische Einsparung durch Eigenregie statt GU + Eigenleistungs-Anteil**.

## App-Integration

- **`/angebote`**: Tabellarische Darstellung BauPro vs. Gruppe, Summen-Vergleich, alle Positionen einzeln.
- **Szenario-Rechner**: Paket `pkg-gruppe-eigenkalk` als Ein-Klick-Szenario. Eigenleistungs-Regler wirkt darauf.
- **`data/offers/gruppe-2026.json`**: Strukturierte Daten mit `material_eur` / `labor_eur` pro Position, `active`-Flag für (De)Aktivierung.

## Offene Folgefragen für die Gruppen-Kalkulation

1. **Garage-Preis mit EIBL Lifte verhandeln** — Annahme 20.000 € ist Platzhalter. Realistisch 15-40k. **Entscheidung Gruppe 2026-04-23: TOP 2 wird mit-erworben**, damit 100 % der Anteile in einer Hand. Zusätzlich zu klären: EVN-Trafostation (Mietvertrag übernehmen?), Altlasten-Check Montagegrube (ehem. Lift-Werkstatt).
2. **Weggemeinschaft** — Satzung und Einkaufspreis prüfen.
3. **Stückholz-Versorgung** — gehört zur Alm ein Wald? Bei Holz-Kauf: ~4-6 t/a × 140 €/t ≈ 700 €/a.
4. **Fenster-Entscheidung** — ERLEDIGT 2026-04-23: Holz-Alu außen, 7 Fenster **bodentief verlängert (Oberkante bleibt)**. Bestands-Fenster Uw 1,587 → neu Uw 0,85. Details siehe `knowledge/entscheidungen.md#fenster`. Offen: Welche Fenster genau bodentief (Vor-Ort-Begehung), Baubehörden-Rücksprache Ortsbild, Absturzsicherung OG/DG (entfällt hier weil Oberkante bleibt und keine neue Brüstungshöhe-Thematik).
5. **Wasseraufbereitung** — BauPro 120k ist extrem hoch. Wirklich nötig? Bestand (UV + 40k-l-Tanks) ertüchtigen statt neu: ~17,5k möglich.
6. **PV-Gesamtpreis** klären — nur Material 6k ist sehr optimistisch für 10 kWp; realistisch 15-20k inkl. Wechselrichter, Montage, DC-Kabel.
7. **Dachboden-Ausbau 400k** — präzisieren (Raumaufteilung, Zugang, Statik).
8. **Reserve 30k aktivieren** — bei Altbau unabdingbar.
