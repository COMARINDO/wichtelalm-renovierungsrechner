# BauPro-Kalkulation (04.10.2022) — Analyse und Vergleich

> Quellen: `docs/berechnungen/BauPro-Kalkulation.pdf`, `BauPro-EG-OG.pdf` (Entwurf Grundrisse), `BauPro-Spitzboden.pdf` (Grundriss + Schnitt 2. DG).
> Strukturiert in `data/offers/baupro-2022.json`.

## Kontext

BauPro GmbH (1060 Wien, UID ATU63743907) hat am **04.10.2022** eine detaillierte Kostenschätzung für den Umbau der Wichtlalm erstellt. Beauftragt offenbar von einem Vor-Interessenten (nicht uns). Preisbasis 2022, User-Vorgabe für Fortschreibung: **+15% auf 2026** (konsistent mit dem österreichischen Baupreisindex Hochbau: 2022 = 122,7 → 2026 Prognose ~141 bei Basis 2020 = 100).

## Was BauPro plant — das Konzept

BauPro plant einen **kompletten Entfall der Gastronomie** und den Umbau zu:

- **10 Wohneinheiten** (5 im EG + 5 im DG)
- **1 Seminarraum** (54 m²) im Spitzboden (2. Dachgeschoss)
- Plus gemeinschaftliche Tee-Küche, Garderobe und WCs im Spitzboden

Das ist ein **grundlegend anderes Konzept** als der aktuelle WEG-Stand (5 Tops) und als mein bisher diskutiertes Szenario „EG Gastraum bleibt, DG wird 3 Wohnungen".

### Geplante Flächen (aus Flächenaufstellung BauPro Seite 3)

| | Wohnfläche | Balkon | Balkon 50% gew. | Terrasse | Terrasse 20% gew. |
|---|---:|---:|---:|---:|---:|
| **EG Top 1** | 70,20 m² | — | — | 64 m² | 12,80 m² |
| **EG Top 2** | 59,93 m² | — | — | 14 m² | 7,00 m² |
| **EG Top 3** | 47,35 m² | — | — | 16 m² | 8,00 m² |
| **EG Top 4** | 65,70 m² | — | — | 22 m² | 11,00 m² |
| **EG Top 5** | 44,10 m² | — | — | — | — |
| **EG Summe** | **287,28 m²** | | | **116 m²** | **38,8 m²** |
| **DG Top 6** | 61,90 m² | 4,40 m² | 2,20 m² | — | — |
| **DG Top 7** | 68,05 m² | 4,60 m² | 2,30 m² | — | — |
| **DG Top 8** | 45,50 m² | 5,50 m² | 2,75 m² | — | — |
| **DG Top 9** | 62,85 m² | 6,40 m² | 3,20 m² | — | — |
| **DG Top 10** | 51,53 m² | — | — | — | — |
| **DG Summe** | **289,83 m²** | **20,9 m²** | **10,45 m²** | — | — |
| **Gesamt** | **577,11 m²** | **20,9 m²** | **10,45 m²** | **116 m²** | **38,8 m²** |
| + Seminarraum Spitzboden | 54 m² | | | | |

→ **Nutzflächen-Äquivalent ca. 631 m²** (577 + 54 Seminar) bzw. gewichtet ~640 m² inkl. Balkon/Terrasse.

### Bauliches Konzept (technische Schicht aus den Positionen)

**Gebäudehülle:**
- Massiv-Fassade (310 m²): **WDVS Austrotherm EPS F-PLUS 22 cm** + 2 mm Reibputz inkl. Gerüst → 165 €/m²
- Blockwand Holz: **Innendämmung** 22 cm Steinwolle + Dampfbremse + 2×1,5 cm GKPL-Brandschutz + 5 cm Installationsebene + 1,5 cm GKPL — 110 m² EG + 60 m² DG = 170 m² @ 180 €/m²
- Blockwand Schwellenbereich: 50 cm **Vorsatz** zur Feuchtigkeits-Abdichtung, Betonplatte Yutong, Elastomer-Hochzug, Verblechung — 40 lfm @ 250 €/m
- Sichtholzschalung unter Krüppelwalmdach auf WDF-System (2 Seiten) — 28 m² @ 160 €/m²
- Dach **Innensparrendämmung Steinwolle 30 cm** — 204 m² @ 85 €/m²
- **5 neue Gauben** Satteldach 1,60 × 1,60 m — 5 Stk à 7.700 € (Zimmermann 6.500 + Spengler 1.200)
- Dach Gesamt-Übersteigung und Ausbesserungen — 510 m² @ 20 €/m²

**Innenausbau (EG @ 1.200 €/m² + DG @ 1.650 €/m²):**
- Heizestrich
- Haustechnik wassergeführte **Fußbodenheizung**
- Sanitärgegenstände **System Laufen**
- Fenster/Balkontüren **Kunststoff 3-fach Uw 0,8** — Holzfenster sind Aufpreis (+550 €/m² für 29 m² gesamt = 15.950 €)
- Innentüren Füllungstüre weiß
- Wohnungseingangstür **WK2, EI2 30, 43 dB**
- Wand-/Bodenbeläge **Fertigparkett + Technostein** (Fliesen im Nassbereich)

**Haustechnik:**
- **Luftwärmepumpe** auf Betonsockel hinter Gebäude — 65.000 € pauschal
- **Wasseraufbereitung Benckiser o.ä.** (Trinkwasser + Gebrauchswasser getrennt, Sammelbehälter, getrenntes Zuleitungssystem) — 120.000 € pauschal
- Anschlussregelung und Steigleitungen — 18.000 €
- 5 neue Kamine EG + 5 neue Kamine DG (Fertigteil-System Schidel) — 78 lfm @ 280 €/m + 10 Kaminköpfe @ 800 €

**Terrassen und Balkone:**
- EG-Terrassen 116 m² à 350 €/m² (Feuchtigkeitsisolierung, Wandhochzug, Randverblechung, Lärchenbelag)
- Terrassen-Geländer + Spengler-Rinne 55 lfm à 450 €/m
- DG-Balkone 20,9 m² à 1.800 €/m² (Geländer + Bodenbelag)

**Allgemein:**
- Allgemeinflächen EG + DG (Stiegenhaus, Flure) — 65,18 m² à 300 €/m²
- Dachflächen-Adaption nach Kamin- und Gaubeneinbau — 18.000 € pauschal

## Zahlen im Detail

### Preisbasis 2022 (netto)

| Kategorie | 2022 Netto |
|---|---:|
| EG-Ausbau (287,27 m² × 1.200) | 344.724 € |
| Holzfenster Aufpreis EG | 9.900 € |
| EG-Innendämmung (110 m² × 180) | 19.800 € |
| EG-Terrassen Aufbau (116 m² × 350) | 40.600 € |
| EG-Terrassen Geländer (55 lfm × 450) | 24.750 € |
| DG-Ausbau (289,83 m² × 1.650) | 478.220 € |
| Holzfenster Aufpreis DG | 6.050 € |
| DG-Innendämmung (60 m² × 180) | 10.800 € |
| Dachdämmung (204 m² × 85) | 17.340 € |
| 5 Gauben à 7.700 | 38.500 € |
| DG-Balkone (20,9 m² × 1.800) | 37.620 € |
| Allgemeinflächen (65,18 m² × 300) | 19.554 € |
| Blockfassade Vorsatz (40 lfm × 250) | 10.000 € |
| WDVS Massivbau (310 m² × 165) | 51.150 € |
| Sichtholzschalung (28 m² × 160) | 4.480 € |
| Kamine (78 lfm × 280) | 21.840 € |
| Kaminköpfe (10 × 800) | 8.000 € |
| Dachadaption pauschal | 18.000 € |
| Dachfläche Übersteigung (510 × 20) | 10.200 € |
| **Wasseraufbereitung pauschal** | **120.000 €** |
| **Luftwärmepumpe pauschal** | **65.000 €** |
| Anschlussregelung / Steigleitungen | 18.000 € |
| **Summe Positionen** | **1.374.528 €** |
| + 5% Zuschlag geografisch erschwert | 68.726 € |
| **Summe Bau inkl. Zuschlag** | **1.443.254 €** |
| + 15% Baunebenkosten (Architekt + Fachplaner) | 216.488 € |
| **GESAMT NETTO 2022** | **1.659.742 €** |
| + 20% USt | 331.948 € |
| **GESAMT BRUTTO 2022** | **1.991.690 €** |

### Eskalation auf 2026 (+15%)

| Kategorie | 2026 Netto |
|---|---:|
| Summe Positionen | 1.580.707 € |
| Geografischer Zuschlag | 79.035 € |
| Summe Bau inkl. Zuschlag | 1.659.742 € |
| Baunebenkosten 15% | 248.961 € |
| **GESAMT NETTO 2026** | **1.908.703 €** |
| **GESAMT BRUTTO 2026 (inkl. 20% USt)** | **2.290.444 €** |

### Pro m² (auf 2026 hochgerechnet)

- **Pro m² Wohnfläche** (631 m² inkl. Seminar): 1.909.000 / 631 = **3.025 €/m² netto** bzw. 3.630 €/m² brutto
- Das ist ein **günstiger Vollumbau-Preis** (Neubau Mehrfamilienhaus Österreich 2026 eher 3.500-5.000 €/m² netto)
- Inkl. Kaufpreis 240.000 € + Nebenkosten ~28.000 € = Gesamt-Projekt **~2,2 Mio € netto / 2,56 Mio € brutto**

## Was FEHLT im BauPro-Angebot

1. **Photovoltaik** — explizit ausgeschlossen. Wäre 25-35k € für 15-20 kWp + Speicher.
2. **Abwasser / Kläranlage** — nicht explizit. Evtl. in 120k-Pauschale Benckiser enthalten (unwahrscheinlich).
3. **Küchen-Einrichtung** pro Wohnung — üblicherweise Mieter-Sache; aber bei Verkauf oder Vermietung zu kalkulieren.
4. **Mobiliar / Einrichtung**.
5. **Außenanlagen** / Gartengestaltung / Terrassierung.
6. **Zufahrt / Güterweg-Ertüchtigung**.
7. **Grundstück, Kaufnebenkosten** (Kauf + 3,5 % GrESt + 1,1 % GB + 3 % Makler ≈ 270.000 €).
8. **Behördenverfahren** / Einreichgebühren / Anschlussgebühren EVN, etc.
9. **Finanzierungskosten** / Zwischenfinanzierung.
10. **Risikoreserve** (empfohlen +10 % bei Altbau mit Unbekannten wie Feuchteschaden Dachstuhl).
11. **Dachstuhl-Feuchtigkeits-Sanierung** (aus EA 2017) — nicht adressiert. Je nach Befund 15-80k €.
12. **Elektrik Neubau** pro Wohneinheit (vermutlich in DG/EG-Ausbau 1.200-1.650 €/m² enthalten, aber nicht explizit).

## Vergleich BauPro vs. meine Low/Mid/High-Schätzungen (`data/measures.json`)

| Gewerk | BauPro 2022 | BauPro 2026 (+15%) | Meine Schätzung Mid | Abweichung |
|---|---:|---:|---:|---:|
| DG-Ausbau Komplett (Innenausbau) | 478.220 € | 549.953 € | 360.000 € | BauPro **+53 %** |
| EG-Ausbau Komplett (analog DG) | 344.724 € | 396.433 € | — | keine direkte Vergleichsgröße (wir hatten nur DG im Rechner) |
| WDVS Massivbau Fassade (310 m²) | 51.150 € | 58.823 € | 12.000 € für 80 m² Hauptfassade | BauPro berücksichtigt mehr Fläche (alle Massivteile, nicht nur 80 m²) |
| Innendämmung Blockwand (170 m²) | 30.600 € | 35.190 € | 20.800 € für 160 m² | konsistent |
| Dachdämmung (204 m²) | 17.340 € | 19.941 € | 33.000 € | meine teurer, weil zusätzliche Leistungen eingerechnet |
| Fenstertausch (inkl. 3-fach, Kunststoff) | in EG-/DG-Ausbau | in EG-/DG-Ausbau | 29.700 € separat | nicht direkt vergleichbar (BauPro aggregiert) |
| Luftwärmepumpe + Anschluss + Regelung | 83.000 € | 95.450 € | 38.000 € | BauPro **+151 %** — auf 950 m Seehöhe ist Luft-WP ohnehin technisch ungünstig (JAZ ≤ 2,5), Hackschnitzel realistischer |
| Wasseraufbereitung | 120.000 € | 138.000 € | 6.000 € | **Gigantische Differenz** — BauPro plant kompletten Neubau der Wasserversorgung (2 Tanks, UV, Leitungen); mein Ansatz war nur „Quellfassung prüfen + UV erneuern" |
| Kamine + Kaminköpfe | 29.840 € | 34.316 € | 0 € | in meiner Liste nicht vorhanden — Pflicht bei 10 neuen Wohneinheiten |
| Gauben 5 Stk | 38.500 € | 44.275 € | 0 € | nicht in meiner Liste |
| Terrassen Aufbau + Geländer | 65.350 € | 75.153 € | 15.000 € | BauPro baut 116 m² komplett neu auf, meine Schätzung war nur „Instandhaltung" |
| DG-Balkone | 37.620 € | 43.263 € | — | — |
| Elektro-Verteiler | in Ausbau enthalten | in Ausbau enthalten | 18.000 € | meine war separat |

**Hauptfazit:** BauPro-Preise sind in vielen Punkten **realistischer als meine Low/Mid-Schätzung**, weil BauPro alle Folgearbeiten (Gauben, Kamine, Bäder 10×, Elektrik 10×) mitrechnet. Mein bisheriges "Paket Wohnen Basic" bei 465.000 € mid ist **deutlich zu optimistisch** gewesen — das wäre eher eine Grobrechnung mit viel Eigenleistung.

## Unsere Abweichungen zum BauPro-Konzept

### 1. Blockwand wird AUSSEN gedämmt (nicht innen)

**Status:** beschlossen am 2026-04-23. Details siehe [`knowledge/entscheidungen.md#blockwand-daemmung`](entscheidungen.md#blockwand-daemmung).

BauPro plant für die Holzblock-Wände (EG 110 m² + DG 60 m² = 170 m²) **Innendämmung** mit 22 cm Steinwolle + Dampfbremse + GKPL-Brandschutz + Installationsebene (Positionen 3 + 8, zusammen 30.600 € netto 2022).

Wir setzen stattdessen **Außendämmung als hinterlüftete Holzvorhangfassade** um:
- 22 cm Holzfaserdämmung zwischen Kreuzlattung
- Hinterlüftungs-Ebene
- Lärchenschalung vorgehängt (wie Bestands-Optik)
- U-Wert ca. 0,17 W/m²K

Gründe: Bauphysik (Tauwasser-Risiko bei Innendämmung von Holzblock), kein Wohnflächen-Verlust (~45 m² über alle Tops), Schutz der alten Blockbohlen.

**Mehrkosten:** +18.573 € netto auf 2026-Basis. Neue Gesamtsumme BauPro-adaptiert 2026: **1.927.276 € netto / 2.312.732 € brutto**.

## Fazit und Empfehlungen

### 1. BauPro als realistische Obergrenze nehmen

Die BauPro-Kalkulation repräsentiert eine **professionelle, schlüsselfertige Vollumsetzung** durch einen Generalunternehmer. Für uns heißt das:

- **Neuer realistischer Rahmen:** 2,0 – 2,3 Mio € brutto Bau-Invest (2026-Basis)
- Das ist **5× unser bisheriges Wohnen-Basic-Szenario** bei 465k mid
- → Wir brauchen mehr Szenarien im Rechner (Eigenleistung-Anteile, Phasen-Bauweise, teilweise Gastro-Erhalt, Reduktion auf z.B. 5-6 Tops statt 10)

### 2. Die Wasseraufbereitung ist kritisch

120.000 € sind **überraschend viel**. Klärung nötig:
- Ist das wirklich nötig, oder reicht Ertüchtigung der bestehenden Anlage (6.000 €)?
- Wurde die Behörde konsultiert, ob das Benckiser-System bewilligungsfähig ist?

### 3. Wärmepumpe überdenken — Entscheidung Gruppe: Hackschnitzel statt Pellets

83.000 € Luftwärmepumpe auf **950 m Seehöhe** (nicht 461 m wie zuerst angenommen) mit realistisch -18 bis -20 °C Norm-Außentemperatur ist **technisch ungünstig**:
- JAZ bei diesen Bedingungen typischerweise ≤ 2,5 (Luft-Wasser) — Heizstab kommt oft
- **Gruppen-Entscheidung 2026-04-23:** Hackschnitzel wird Primärheizung. Pellets entfällt (Lieferlogistik bergauf im Winter kritisch). Wärmepumpe optional als Ergänzung nach Dämmung.
- **Kosten-Vergleich 2026:**
  - Hackschnitzel 30–40 kW komplett: ~30.000 € (mit Kesseltausch-Förderung 8.500 € → ~21.500 € netto)
  - Stückholz-Kessel (Selbstversorgung): ~26.000 € (mit Kesseltausch-Förderung → ~17.500 €)
  - Sole-Wärmepumpe mit Tiefenbohrung: ~38.000 € (mit Förderung 12.500 € → ~25.500 €) — nur NACH thermischer Sanierung
  - Luft-Wärmepumpe Standalone auf 950 m: **nicht empfohlen**

### 4. WEG-Aufteilung

Aktuell nur 5 Tops grundbücherlich. Für 10 Tops brauchen wir:
- Neue Nutzwertberechnung durch einen Ziviltechniker
- Neuen Aufteilungsvertrag
- Grundbuchs-Eintragung
- Schätzkosten: 3.000 – 8.000 € Einmal

### 5. Wert dieser BauPro-Zahlen für uns

- **Super realistische Preisreferenz** für alle Gewerke
- Wichtiger **Sparring-Partner für andere Angebote** — kein Handwerker kann uns mehr erzählen
- **Minimum-Szenario** abzuleiten: Was kann rausfallen bei Eigenleistung? (Realistisch: 10-20% einsparbar bei maximaler Eigenleistung auf Innenausbau, Maler, Bodenbelag, Küchen-Selbstmontage)

## Was ich jetzt tue (App-Integration)

1. ✅ `data/offers/baupro-2022.json` mit allen Positionen angelegt
2. Im Szenario-Rechner hinzufügen: **Ein weiteres Paket-Preset "BauPro 2026 Vollausbau"** mit 1,9 Mio € netto Mid
3. Neue App-Seite `/angebote` mit tabellarischer BauPro-Darstellung + Vergleich zu meinen Schätzungen
4. Zusätzliches Szenario „BauPro minus Eigenleistung 15 %" (~1,6 Mio €)
