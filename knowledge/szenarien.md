# Szenarien — Rechen-Ergebnisse der Pakete

Datum: 2026-04-23. Preise im Rechner kalibriert auf April 2026 (Baupreisindex
+8,8 % gegenüber 2022-Q4, Berg-Zuschlag 1,03 als minimaler Logistik-Puffer
für 950 m Seehöhe — Gruppen-Entscheidung: reale Alpin-Aufschläge sollen erst
über konkrete Handwerker-Angebote sichtbar werden, nicht im Rechner doppelt
eingepreist).

## EG-Block-Minimal — 2 Wohneinheiten à 50 m² + thermische Sanierung nur Blockbohlen

**Paket-ID:** `pkg-eg-block-minimal` (in `data/measures.json`).

### Idee

Sofort nutzbare Wohnfläche schaffen, aber nur dort wo es bauphysikalisch am
wichtigsten ist und wo der Euro pro eingesparter Kilowattstunde am besten
greift: der Holz-Blockbohlenteil.

- **EG Blockteil** → Umbau zu 2 Wohneinheiten à 50 m² (100 m² netto).
- **Thermische Sanierung nur Block:** Außendämmung Blockwand (hinterlüftete
  Holzfaser + Lärchenschalung), Dachschrägen Blockbau, Fenstertausch
  Holz-Alu 3-fach.
- **Massivbau-Westanbau bleibt außen vor:** kein WDVS, keine Kellerdecke.
- **Heizung:** Hackschnitzel-Zentralheizung (30–40 kW) + Öltank-Entsorgung.
- **DG bleibt Rohdachboden** — kein Ausbau, keine Gauben. Optional später.

### Zusammensetzung (mid-Schätzung, ohne Berg-Zuschlag)

| Position | mid |
|---|---:|
| EG-Ausbau 2 WE à 50 m² (`m-eg-2wohnungen-50m2`) | 170.000 € |
| Außendämmung Blockwand hinterlüftet (`m-aw-block-aussend-vorhang`) | 47.600 € |
| Dachschrägen-Dämmung Blockbau (`m-dach-zwsparrend`) | 31.200 € |
| Fenstertausch Holz-Alu 3-fach (`m-fenstertausch-3fach`) | 43.400 € |
| Hackschnitzel-Heizung komplett (`m-heiz-hackschnitzel`) | 30.000 € |
| Öltank-Entsorgung (`m-oeltank-entsorgung`) | 3.500 € |
| Grund-Infrastruktur: Wasser-Bohrung, Klär-Revision, Hydraulik-Abgleich, Heizleitungen | ~15.000 € |
| **Summe netto ohne Berg-Zuschlag** | **~340.000 €** |

Im Szenario-Rechner mit **Berg-Zuschlag 1,03** aktiv:
`340.000 × 1,03 ≈ 350.200 €` Brutto-Invest (grosseff vor Förderung und
Eigenleistung).

Der JSON-Wert `totalCost_eur_estimate.mid` ist mit **366.000 €** konservativ
gesetzt (inkl. ~25 k Reserve, aber ohne Berg).

### Förderung (best case, realistisch)

| Förderquelle | Annahme | Betrag |
|---|---|---:|
| NÖ-Eigenheim-Sanierung (Annuitätenzuschuss, Barwert) | nur bei Hauptwohnsitz-Nutzung einer der 2 WE | 18.000 € |
| Kesseltausch 2026 (Hackschnitzel, Pauschale) | feste Pauschale | 8.500 € |
| Bundes-Sanierungsbonus thermisch | seit 02.02.2026 **geschlossen** | 0 € |
| **Förderung max** | | **~27.000 €** |

### Netto-Invest (mid)

- Brutto mit Berg-Zuschlag ≈ 350.200 €
- Förderung ≈ −27.000 €
- **Netto ≈ 323.200 €** (Bandbreite ~240–470 k mit Eigenleistungs-Slider)

### Eigenleistung (EL)

- Material-Anteil im Paket: ~52 %
- Arbeits-Anteil: ~48 %
- EL-Potenzial auf Arbeits-Anteil: ~35 %

Bei Slider 50 % EL:
- ~350.200 × 0,48 × 0,35 × 0,50 ≈ **29.400 € Ersparnis**
- Entspricht ~346 Std. Eigenleistung der Gruppe à 85 €/h

Bei Slider 75 % EL:
- ~44.000 € Ersparnis, ~520 Std.

### Gesamtprojekt inkl. Kauf

- Kauf Haupt-KV Schacherl: 240.000 €
- Kauf Garage TOP 2 (EIBL, kalkuliert): 20.000 €
- Kaufnebenkosten (GrESt, Eintragung, Makler, Notar): ~22.000 €
- **Zwischensumme Kauf inkl. NK:** ~282.000 €
- Netto-Invest Sanierung+Ausbau (mid, ohne EL): ~323.000 €
- **Gesamt inkl. Kauf (mid, ohne EL):** **~605.000 €**
- Bei 50 % EL: ~576.000 € → ~29 k Ersparnis durch Eigenleistung

### Offene Baubehörden-/Rechtsfragen

- **WEG-Umwidmung:** TOP 1 (1116/1562, als "Wohnung / Gasthaus /
  Geschäftslokal" gewidmet) muss in 2 separate Wohneinheiten aufgeteilt
  werden. Nötig: geänderter Aufteilungsvertrag, Vermesser, Notar, neue
  Nutzwertermittlung. Kosten ca. **3.000–6.000 € zusätzlich** — im Paket
  NICHT enthalten.
- **Widmung Schildbachrotte:** vor Planung mit Baubehörde Türnitz klären,
  ob die Aufteilung Gasthaus → 2 WE zulässig ist (könnte als Umwidmung
  gelten).
- **Ortsbildschutz:** die Fenster werden teilweise bodentief geplant
  (Oberkante bleibt, Brüstung raus) — bei Block-Außenwänden
  zimmermannsmäßig lösbar; vorher Ortsbildkommission konsultieren.

### Abgrenzung zu anderen Paketen

| Paket | Scope | mid brutto |
|---|---|---:|
| `pkg-thermisch` | Vollthermik (Block + Massiv + Dach + Fenster + Heizung) **ohne** Ausbau | 210.000 € |
| `pkg-eg-block-minimal` (**dieses**) | Block-Thermik + Heizung + **EG-Ausbau 2 WE à 50** | 366.000 € |
| `pkg-wohnen-basic` | Vollthermik + **DG-Ausbau 3 WE** + PV | 560.000 € |
| `pkg-wohnen-premium` | wie Basic, Premium-Ausstattung + Balkon + Terrasse | 767.500 € |
| `pkg-baupro-adapted` | schlüsselfertig 10 WE + Seminar, wie BauPro 2022 + Block außen | 1.927.276 € |

### Warum dieses Paket attraktiv sein kann

- **Kleinster Eintritt in Nutzung:** 2 Wohneinheiten sofort bewohnbar oder
  vermietbar nach ~1 Jahr Bauzeit — kein Warten auf DG-Ausbau.
- **Bauphysik sauber:** der kritische Blockbohlenteil wird vollständig
  thermisch saniert, der ohnehin besser dastehende Massivteil wird nicht
  angegriffen.
- **Heizlast passt:** 30–40 kW Hackschnitzel ist auch für eine spätere
  Erweiterung (DG-Ausbau) dimensioniert — keine doppelte Investition.
- **Schritt 2 bleibt offen:** DG-Ausbau zu 3 Apartments oder
  WDVS-Nachrüstung am Massivteil kann 3–5 Jahre später drangesetzt werden,
  die Heizung ist dafür schon vorhanden.

### Risiken dieses Pakets

- **Vermietungsförderung:** NÖ-Eigenheim ist an Hauptwohnsitz gekoppelt —
  bei reiner Vermietung entfallen 18 k Barwert-Förderung.
- **Massivbau bleibt schlecht gedämmt:** U-Wert der West-Fassade bleibt
  hoch (~0,9 W/m²K Bestand), HWB sinkt weniger als bei Vollthermik.
  Wenn dort später Räume genutzt werden (Gemeinschaftsraum, Küche,
  Gastraum), muss WDVS nachgerüstet werden (~40 k, Gerüst ohnehin dann
  zweimal aufzustellen → Kosten höher).
- **Dachboden nutzbar nur als Lager:** Kein Wohnwert aus ~400 m²
  Spitzboden. Langfristig unausgeschöpft.
- **Reserve:** im Paket ~25 k Reserve eingerechnet — bei Altbau mit
  Feuchteschäden Dachstuhl kann mehr nötig sein.

---

## Quellen

- `data/measures.json`: `pkg-eg-block-minimal`, `m-eg-2wohnungen-50m2`,
  `m-aw-block-aussend-vorhang`, `m-dach-zwsparrend`,
  `m-fenstertausch-3fach`, `m-heiz-hackschnitzel`.
- Preis-Kalibrierung: `knowledge/foerderungen.md`,
  `knowledge/baupro-kalkulation.md`, `data/offers/gruppe-2026.json`.
- Altitude-Annahme 950 m: `data/property.json#altitude_m`.
