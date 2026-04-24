# Morgen-Briefing — Wichtelalm

> Stand: Ende der Nacht-Analyse. Basis: Grundbuch KG 19325 EZ 43, Exposé 3302, Energieausweis 2017, alle Originalpläne (8 Seiten).

## TL;DR in 90 Sekunden

Die **Wichtelalm** (Am Berg 12, 3184 Türnitz, **950 m Seehöhe** — echte Almlage am Eibl-Berg) ist eine Gaststätte/Schutzhütte am ehem. Eibl-Sessellift, **Baujahr 1990/92**. Sie wird als **Wohnungseigentum** mit 5 Tops verkauft — aber:

1. **Nur 4 von 5 Tops werden verkauft** (Top 1 Gasthaus + Top 3/4/5 geplante DG-Apartments = 1434/1562 Anteile = 91,8 %).
2. **Top 2 (Garage 130 m² mit Montagegrube)** gehört aktuell **EIBL Lifte Türnitz GmbH** und wird **ab 2026-04-23 mit-gekauft** (zweiter, separater Kaufvertrag, kalkulatorisch 20.000 €). Damit hält die Gruppe 100 % der Anteile.
3. **Zwei Vorkaufsrechte** von insg. **12 Personen** (Fam. Westermayr + Fam. Tröstl) sind eingetragen → **höchstes Transaktionsrisiko**.
4. Das Gebäude ist **substanziell**, aber **energetisch auf Stand 1990** (HWB **188 kWh/m²a, Klasse E**) mit **Öl-Heizung am Lebensende** (Bj. 1978–1994, 34,9 kW). Vollständige Modernisierung notwendig.
5. **Dachgeschoss (~340 m²)** steht als **Rohdachboden** — aber die Originalpläne zeigen einen **genehmigungsfähigen Ausbau zu 3 Apartments** entsprechend der WEG-Tops 3/4/5.

## Zahlen, die du morgen brauchst

| Kennzahl | Wert |
|---|---|
| Kaufpreis (lt. Exposé) | siehe `data/property.json` |
| BGF gesamt | **376,27 m²** |
| Beheiztes Brutto-Volumen | **1.234,43 m³** |
| Nutzbare Fläche EG (aktuell) | ~313 m² (Gastraum, Küche, WC, Extrazimmer) |
| Geplante DG-Wohnfläche (Ausbau) | ~150–200 m² Netto + Flure |
| Terrasse Süd | ca. 100 m² |
| Grundstück gesamt | **2.367 m²** auf 4 Parzellen |
| HWB Standortklima | **188,2 kWh/m²a** (Klasse E) |
| PEB | 480 kWh/m²a (Klasse G) |
| Heizlast | **41,2 kW** |
| Heizölverbrauch (rechnerisch) | **~10.150 L/Jahr** |
| Energiekosten Ist (Voll-Gastro) | **~19.000 €/Jahr** |

## Drei Sanierungs-Pfade (aus `data/measures.json`)

| Paket | Mid-Invest brutto | Nach Förderung | Ergebnis |
|---|---:|---:|---|
| **Minimal** (Betriebsfertig) | **30.400 €** | ~26.000 € | Elektro neu + Wasser/Klär + Heiz-Quick-Wins |
| **Thermisch** (Öl raus, Hülle saniert) | **170.000 €** | ~135.000 € | HWB ~60–80, Hackschnitzel-Heizung, 3-fach-Fenster, Dach-/Fassaden-Dämmung, Block-Außendämmung |
| **Wohnen Basic** (EG Gasthaus + 3 DG-Apartments) | **465.000 €** | ~405.000 € | Thermisch + DG-Ausbau Standard + PV 18 kWp |
| **Wohnen Premium** | **790.000 €** | ~755.000 € | Zusätzlich Außendämmung Blockbau, Balkon, Terrasse, Premium-Innenausbau (KWL bewusst nicht enthalten — Almlage, Fensterlüftung reicht) |

→ **Jede Variante kann in Szenarien modelliert und mit der individuellen Ownerstruktur verteilt werden** (dafür ist das App-Datenmodell vorbereitet).

## Die 6 roten Flaggen (Details in `knowledge/rote-flaggen.md`)

1. **Feuchteschaden Dachstuhl** (EA 2017, wörtlich notiert!) — wenn 9 Jahre ignoriert: Schimmel-/Fäulnis-Risiko, kann 11–80k€ kosten.
2. **Vorkaufsrechte 12 Personen** — Kaufvertrag kann platzen, 2–5k€ frustrierte Aufwendungen möglich.
3. ~~Elektroverteiler nicht am Stand der Technik~~ — **entschärft 2026-04-23 (Gruppen-Befund vor Ort: Verteiler ist in Ordnung).** Bei DG-Ausbau zu mehreren Wohneinheiten sind eigene Zählerkästen pro Top trotzdem nötig — aber das ist Teil des DG-Ausbaus, nicht Pflicht-Sanierung.
4. **Wasserversorgung über Quelle/Regenwasser** — Wasserrechtsbescheid + Trinkwasseranalyse + UV-Anlage prüfen.
5. **Purator-Kläranlagen** — Bewilligung + Wartungsvertrag + Bescheide.
6. **Garage TOP 2** — wird mitgekauft (20.000 € kalkuliert). Verbleibende Punkte: konkreter Verkaufspreis mit EIBL verhandeln, EVN-Trafostation-Mietvertrag klären, Altlasten-Check (ehem. Lift-Werkstatt). WEG-Vertrag (TZ 684/1996) trotzdem beschaffen — Wasserspeicher, Gemeinschaftseinrichtungen.

## Wo stehen wir im Projekt?

### Fertig
- ✅ Projektstruktur (Next.js-Plan, Ordner, Git)
- ✅ Dokumenten-Ablage (`docs/`) mit Rohmaterial
- ✅ 36 hochaufgelöste Plan- und EA-Seiten extrahiert (`docs/grundrisse/extracted/`)
- ✅ **Vollständiges Datenmodell** in `data/*.json`:
  - `property.json` (Eckdaten, Rechtliches, Kauf)
  - `rooms.json` (alle Räume KG/EG/DG mit Flächen + Geometrie)
  - `components.json` (Bauteile mit U-Werten)
  - `energetik.json` (komplette EA-Daten)
  - `measures.json` (Sanierungskatalog mit Kosten + Förderungen)
  - `owners.json` (leer, wartet auf Gruppen-Input)
- ✅ **Wissensbasis** in `knowledge/`:
  - `bestand-zusammenfassung.md` (große Übersicht)
  - `rechtliche-lage.md` (WEG, Servituten, Vorkaufsrechte)
  - `rote-flaggen.md` (priorisierte Prüfpunkte)
  - `offene-fragen.md` (38 Fragen kategorisiert)
  - `annahmen.md` (dokumentierte Annahmen)
  - `morning-brief.md` (dieses File)

### Als Nächstes (in meiner Empfehlung)
1. **Inputs vom User einholen** für `owners.json`: Wer ist in der Gruppe, Anteilsschlüssel, Zielnutzung.
2. **Nutzungs-Szenarien** in `data/scenarios/*.json` konkretisieren (wer wohnt wie, wer zahlt wie).
3. **Besichtigung** mit strukturierter Checkliste (aus `rote-flaggen.md`), insbesondere **Dachstuhl-Feuchte** verifizieren.
4. **Notar-/Anwalts-Gespräch** zu den Vorkaufsrechten → vor allem sonst.
5. **App-MVP bauen** (Next.js) mit Fokus:
   - Dashboard mit Kennzahlen + Fotos
   - Pläne mit klickbaren Räumen (SVG-Overlay)
   - Szenario-Rechner: Paket wählen → Kosten, Förderung, HWB-Prognose, Restrisiko
   - Teile-Rechner: Owner × Anteil × Szenario = €/Person

## Offene Entscheidungen, die DU treffen musst

Wenn du heute früh aufwachst, sind das die Fragen mit der größten Hebelwirkung:

1. **Nutzungsziel**: Privat-Gruppe / Ferienvermietung / Gasthaus bleibt in Betrieb / Mischform?
2. **Ausbauziel DG**: Alle 3 Apartments? Phasenweise? Premium oder Basic?
3. **Heizsystem**: Hackschnitzel (empfohlen auf 950 m — autark) / Stückholz (bei eigenem Holz) / Sole-WP (nur nach Dämmung)? Pellets entfällt (Gruppen-Entscheidung 2026-04-23).
4. **Eigenleistung-Anteil** in der Gruppe?
5. **Verhandlungsbedarf zum Kauf**: Garage TOP 2 wird mitgekauft (20.000 € Annahme) — konkret mit EIBL verhandeln, parallel zum Haupt-KV. Vorkaufsrechte-Klärung vor Unterschrift?

Alles andere kann das Tool simulieren, sobald diese 5 Richtungsentscheidungen feststehen.

---

**Guten Morgen. Ich bin bereit, mit dir die Berechnungen zu starten, sobald du sagst „los".**
