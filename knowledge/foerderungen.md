# Förderungen — Modell, Formel, Programme (Stand April 2026)

> Zentrale Dokumentation, **wie** der Szenario-Rechner Förderungen berechnet, **welche** Programme er annimmt und **wo die Grenzen** dieser Schätzung liegen. Gilt für die **Wichtelalm** in KG Schildbachrotte, Gemeinde Türnitz (NÖ), **Seehöhe 950 m** (korrigiert 2026-04-23 — war vorher mit 461 bzw. 1.150 m falsch geführt).

---

## 0 — TL;DR: Was sich 2026 geändert hat

| Was | Vorher im Modell | Stand April 2026 | Impact |
|---|---|---|---|
| **Bundes-Sanierungsbonus** (thermisch) | 14.000 €, Quote 20 % | **GESCHLOSSEN seit 02.02.2026** | Alle Dämm- und Fenster-Förderungen um ~50 % gekürzt |
| **Raus-aus-Öl-und-Gas** (Heizung) | 23.000 € Deckel, 40 % Quote | Heißt jetzt **"Kesseltausch 2026"**: Pauschale **8.500 € Holzheizung / 7.500 € WP** | Heizungstausch-Förderung ca. 60 % niedriger |
| **NÖ Eigenheim-Sanierung** | 15.000 € Zuschuss | **Annuitätenzuschuss 4 %/10 J**, Barwert ~18.000 €, max. 78.000 € förderbare Kosten, nur bei Hauptwohnsitz | Ähnlicher Betrag, aber als Zinszuschuss (nicht Cash heute) |
| **EAG PV-Förderung** | 285 €/kWp | **150 €/kWp** + 150 €/kWh Speicher | PV-Förderung fast halbiert |
| **Sauber Heizen für Alle** | war nicht modelliert | **100 % Kostenübernahme** — aber nur einkommensschwache Haushalte | Für uns nicht relevant |

**Konsequenz für Wichtelalm-Gruppe:** Die 2026er Förderlandschaft ist deutlich schlechter als noch vor 2 Jahren. Der Rechner rechnet aktuell mit realistischen (reduzierten) Quoten. Sollte 2027 ein neues Sanierungsbonus-Programm kommen, kann durch Änderung der `share_of_grade`-Werte in `measures.json` wieder hochskaliert werden.

---

## 1 — Grundformel pro Maßnahme

```
förderung_je_maßnahme = min(
    kosten_brutto_bei_band × förderquote,
    förder_deckel
)
```

mit

- **kosten_brutto_bei_band** = `totalCost_eur_estimate[low|mid|high]` der Maßnahme, optional multipliziert mit `bergZuschlagFactor` (1,03 seit 2026-04-23 auf Gruppen-Entscheidung — nur minimaler Logistik-Puffer; reale Alpin-Aufschläge werden erst bei konkreten Handwerker-Angeboten sichtbar, nicht doppelt im Rechner eingepreist).
- **förderquote** = `foerdergrad_estimate` der Maßnahme (z. B. 0,15 = 15 %). Aktuell reduziert gegenüber Vorgängerversion.
- **förder_deckel** = `foerderung_max_eur` der Maßnahme (falls gesetzt, sonst ∞).

Das steckt heute in `src/lib/data.ts::measureFundingBreakdown()`.

### Beispiel: m-fenstertausch-3fach (mid-Band, Stand 2026)

| Wert | Betrag |
|---|---:|
| Kosten mid (ohne Berg) | 43.400 € |
| × Berg-Zuschlag 1,03 | 44.702 € |
| × Förderquote 0,15 (nur NÖ-Eigenheim) | **6.705 €** |
| Deckel `foerderung_max_eur` | nicht gesetzt |
| **Förderung** | **6.705 €** |

> Vor der 2026-Kalibrierung lag dieselbe Maßnahme bei **15.560 €** Förderung (Sanierungsbonus 20 % + NÖ 10 %). Der Bundes-Sanierungsbonus ist aber seit 02.02.2026 GESCHLOSSEN — darum fällt dieser Anteil weg.

### Beispiel: m-heiz-hackschnitzel (mid-Band, Stand 2026)

| Wert | Betrag |
|---|---:|
| Kosten mid | 30.000 € |
| × Berg-Zuschlag 1,03 | 30.900 € |
| × Förderquote 0,30 | 9.270 € |
| Deckel `foerderung_max_eur` | 11.000 € |
| min(9.270, 11.000) | **9.270 €** |

Hier deckelt der `foerderung_max_eur` die Quote nicht — die 8.500 € Kesseltausch-Pauschale + NÖ-Anteil (5 %) ergeben zusammen ~9.300 €.

---

## 2 — Förderprogramme 2026 (Wichtelalm-relevant)

| ID | Programm | Ebene | Status Apr 2026 | Max |
|---|---|---|---|---:|
| `bund-sanierungsbonus-2026` | Sanierungsbonus Bund (umfassende thermische Sanierung) | Bund | **GESCHLOSSEN seit 02.02.2026** | (hätte 20.000 € bei klimaaktiv-Standard) |
| `bund-kesseltausch` | Kesseltausch "Raus aus Öl und Gas" 2026 | Bund | **AKTIV bis 31.12.2026** | 8.500 € Holz / 7.500 € WP |
| `sauber-heizen-fuer-alle` | Sauber Heizen für Alle 2026 | Bund+Land | AKTIV (nur einkommensschwach) | bis 100 % |
| `noe-eigenheim` | NÖ Wohnbauförderung Eigenheim-Sanierung | Land NÖ | AKTIV | Annuitätenzuschuss, Barwert ~18.000 € |
| `eag-pv` | EAG-Investitionszuschuss PV + Speicher (ÖMAG) | Bund | AKTIV (3 Calls 2026) | 150 €/kWp + 150 €/kWh |
| `noe-pv-land` | NÖ Landesförderung PV | Land NÖ | AKTIV | ~1.000–2.500 € |
| `estg-bonus` | § 18 EStG Sonderausgaben (Steuer-Absetzung) | Bund Steuer | AKTIV | 2.500 €/a × 5 J (nicht im Rechner) |

### 2.1 — Bundes-Sanierungsbonus: Was ist passiert?

- Bis Anfang 2026 konnte der Bundes-Sanierungsbonus für "umfassende thermische Sanierungen" bis **20.000 €** (klimaaktiv-Standard) bzw. 15.000 € (guter Standard) Zuschuss leisten, plus 5.000 € für Einzelbauteilsanierung.
- Seit **02.02.2026** ist das Programm für NEUE Registrierungen **geschlossen**, weil das Budget erschöpft wurde. Alt-Anträge werden noch abgearbeitet.
- Ob 2027 ein Nachfolge-Programm aufgelegt wird, ist **nicht bestätigt**. WKO und Energieinstitute drängen politisch darauf.
- **Im Rechner aktuell mit share_of_grade = 0.0** behandelt — d. h. rechnerisch gibt es diese Förderung nicht mehr. Sollte sie wiederkommen, genügt das Anheben der `share_of_grade`-Werte in `measures.json`.

### 2.2 — NÖ Eigenheim-Sanierung: Kein Cash, sondern Zinszuschuss

**Wichtiger Unterschied zum Vorgänger-Modell:** Die NÖ-Förderung ist KEIN direkter Zuschuss, sondern ein **4 % Annuitätenzuschuss auf ein Landes-Sanierungsdarlehen über 10 Jahre**.

- **Anerkennbare Kosten:** max. 600 €/m² Wohnnutzfläche × max. 130 m² = **78.000 €**.
- **Bei Kauf binnen 3 Jahren:** +20.000 € ⇒ **98.000 €** anerkennbare Kosten möglich. Das trifft für uns zu.
- **Jungfamilien-Bonus:** +10.000 € bei Partnern/Einzelperson unter 35 mit Kind.
- **Punktesystem für Förderhöhe:** Basispunkte + Zuschläge für Heizung/Ökologie/Sicherheit/Lage.
- **Barwert-Äquivalent ~18.000 €** bei einem Darlehen über 78.000 € und 4 % Zins über 10 Jahre → faktisch zinsfreies Darlehen.
- **Voraussetzung:** Hauptwohnsitz im Objekt (nach Fertigstellung anzumelden).

**⚠️ Implikation für die Wichtelalm:** Wenn das Objekt als Zweit-/Freizeitwohnsitz genutzt wird (was für eine Kaufgruppe aus Wien plausibel ist), **entfällt diese Förderung komplett**. Alternativen: Einer der Miteigentümer meldet Hauptwohnsitz an, oder wir gehen in die Gewerbeförderung (Tourismusbetrieb).

### 2.3 — Kesseltausch Öl → Hackschnitzel

**Voraussetzung für Wichtelalm erfüllt:** Bestandsheizung ist Öl (6.000 L Tank, Baujahr 1978–1994 laut EA 2017).

**Pauschalen 2026:**
- Holzzentralheizung (Hackschnitzel, Pellets, Stückholz): **8.500 €**
- Wärmepumpe: **7.500 €**
- Fernwärme: 6.500 €
- Zuschlag thermische Solar: +2.500 €
- Zuschlag Tiefenbohrung (nur bei Sole-WP): +5.000 €

**Max 30 % der förderfähigen Kosten.** Bei 30.000 € Hackschnitzel-Invest → Quote = 8.500 / 30.000 = 28 % → Pauschale greift.

**Antrag:** Online auf sanierungsoffensive.gv.at, nach Registrierung 9 Monate Zeit für Umsetzung. Energieberatungs­protokoll ist Voraussetzung bei Registrierung.

### 2.4 — EAG-PV-Förderung 2026

- **Satz:** 150 €/kWp PV (Kategorie A, bis 10 kWp) + 150 €/kWh Speicher — **VIEL weniger als vorher (285 €/kWp)**.
- **Speicher-Bedingung:** mind. 0,5 kWh pro kWp PV.
- **3 Fördercalls 2026:** 23.04.–11.05. · 16.06.–30.06. · 08.10.–22.10.
- **Antrag vor Inbetriebnahme** zwingend.
- **USt.-Status:** Seit 01.04.2025 gilt wieder Regelsteuersatz 20 % (Nullsteuersatz ausgelaufen).

**Für Wichtelalm (18 kWp + 15 kWh Speicher):**
- PV: 18 × 150 = 2.700 €
- Speicher: 15 × 150 = 2.250 €
- Bund gesamt: **4.950 €**
- NÖ-Landesanteil: zusätzlich ~1.000–2.500 € (variiert)
- **Gesamt ~5.000–7.500 €** statt früher ~10.000+ €.

---

## 3 — Typische Förderquoten je Maßnahmen-Kategorie (kalibriert April 2026)

Diese Quoten stehen hinter `foerdergrad_estimate` im Code. Deutlich reduziert gegenüber Vor-Version, weil Sanierungsbonus entfällt.

| Kategorie | Quote Stand Apr 2026 | vorher | Typischer Deckel | Erklärung |
|---|---:|---:|---:|---|
| Dämmung Oberste Geschoßdecke / Dach | **15 %** | 30 % | — | nur NÖ-Eigenheim aktiv |
| Außendämmung Fassade (WDVS / VHF) | **15 %** | 30 % | — | nur NÖ-Eigenheim aktiv |
| Fenstertausch (Uw ≤ 1,1) | **15 %** | 30 % | — | nur NÖ-Eigenheim aktiv |
| Kellerdecke / Erdberührter Boden | **10 %** | 25 % | — | geringerer NÖ-Punktanteil |
| **Kesseltausch Öl → Hackschnitzel** | **30 %** | 50 % | 11.000 € | Kesseltausch-Pauschale 8.500 € + NÖ-Anteil 5 % |
| **Kesseltausch Öl → Wärmepumpe** | **25 %** | 50 % | 12.500 € | 7.500 € WP + 5.000 € Tiefenbohrung bei Sole-WP |
| PV + Speicher | **10 %** | 25 % | 5.000 € | EAG 150 €/kWp + NÖ-Land ~2.500 € |
| Solarthermie (standalone) | **10 %** | 30 % | — | nur als Zuschlag zum Kesseltausch (+2.500 €) |
| Innenausbau / Grundriss-Umbau | **5–10 %** | 10 % | — | Nur Energie-Bestandteile förderfähig |
| Umbauten ohne Energiebezug (z. B. Fenster bodentief verlängern) | **0 %** | 0 % | — | Keine eigene Förderung |

---

## 4 — Was der Rechner **nicht** kann / Caveats

- **Kein Steuer-Bonus**: Öko-Sonderausgabenpauschale nach § 18 EStG (bis 2.500 €/Jahr × 5 Jahre nach thermischer Sanierung / Heizungstausch) ist **nicht in den Zahlen** — käme oben drauf.
- **Keine Gewerbeförderung**: BUFI / KPC / NÖ-Tourismusförderung sind für Sanierungen zu Beherbergungsbetrieb / Seminarhaus deutlich großzügiger (bis 35 % Investitionszuschuss). Sobald klar ist, dass es ein Betrieb wird, sind ALLE Zahlen neu zu rechnen.
- **Hauptwohnsitz-Pflicht NÖ nicht abgeprüft**: Wenn kein Gruppenmitglied Hauptwohnsitz anmeldet, entfallen ~18.000 € NÖ-Eigenheim-Förderung. Der Rechner geht aktuell davon aus, dass die Voraussetzung erfüllt ist.
- **Eigenleistung reduziert Förderung**: EL-Stunden sind nicht förderfähig, nur Material zählt bei Eigenleistung. Unser Rechner zieht aktuell keine EL-Stunden von der Förderbasis ab → Förderung ist bei hoher EL-Quote **zu optimistisch**.
- **Berg-Zuschlag wird in Förderbasis eingerechnet**: Fördertöpfe zahlen nur auf "angemessene Kosten" — Berg-Zuschlag wird meist nicht voll anerkannt. Macht Förderung ~5–10 % zu optimistisch wo Berg-Zuschlag greift.
- **Keine WEG-Aufteilung modelliert**: Bei 5–10 Tops vervielfachen sich manche Pauschalen theoretisch. Nicht abgebildet.
- **EU-Beihilfe-Cap 50 %**: Gesamte öffentliche Unterstützung oft auf 50 % der förderfähigen Kosten gedeckelt. Nicht geprüft.
- **Antrag-Reihenfolge**: Viele Förderungen verlangen Antrag **VOR** Auftragsvergabe. Wenn in falscher Reihenfolge gehandelt wird, verfällt die Förderung — unabhängig von Rechnerwerten.

---

## 5 — Prüf-Schritte vor einem Antrag

1. **Welche Rechtsform?** Privat (mit Hauptwohnsitz), Miteigentümer-Gemeinschaft, Gewerbe? → bestimmt welches Förderprogramm überhaupt zugänglich ist.
2. **Nutzungsart klären**: Hauptwohnsitz eines Mitglieds? Zweitwohnsitz? Ferienwohnung zur Vermietung? Jede Variante hat andere Förderkulisse.
3. **Energieberatungsprotokoll holen** (NÖ Energie- und Umweltagentur) — Pflichtdokument für alle thermischen Förderungen.
4. **Reihenfolge klären**: Einige Programme haben Antrag-vor-Auftragsvergabe als K.O.-Kriterium.
5. **Energieausweis aktuell?** EA 2017 ist bis 2027 gültig. Neuer EA nach Sanierung nötig für den Nachweis der HWB-Verbesserung (−40 % für "umfassende Sanierung").
6. **Fristen**: EAG-PV 3 Calls pro Jahr, Kesseltausch bis 31.12.2026 offen. Ein neuer Sanierungsbonus 2027 wird erwartet aber nicht garantiert.

---

## 6 — Offene Arbeiten am Förder-Modell (Backlog)

- [ ] **Förderung mit Eigenleistungs-Slider koppeln** — EL-Stunden sind nicht förderfähig, nur Material.
- [ ] **WEG-Aufteilung modellieren** — Deckel-Vervielfachung bei 5–10 Tops.
- [ ] **Zwei Förder-Modi im UI**: "Stand April 2026 aktuell" (Default) vs. "Optimistisch mit Sanierungsbonus 2027 zurück" (Toggle).
- [ ] **Hauptwohnsitz-Toggle** — bei Deaktivierung entfällt NÖ-Eigenheim komplett.
- [ ] **Gewerbe-Szenario** als eigenes Szenario mit BUFI-Sätzen und Tourismus-Landesförderung.
- [ ] **Steuer-Bonus separat ausweisen** (2.500 € × 5 J als Nachsorge-Effekt auf Liquidität über 5 Jahre).
- [ ] **Antragsreihenfolge visualisieren** (Gantt: Energieberatung → Antrag → Auftrag → Umsetzung → Abrechnung).

---

## 7 — Quellen (geprüft April 2026)

- [Sanierungsoffensive Bund 2026 — Übersicht](https://www.oesterreich.gv.at/de/themen/umwelt_und_klima/energie_und_ressourcen_sparen/1/sanierungsoffensive)
- [Infoblatt Sanierungsbonus 2026 EFH (PDF, GESCHLOSSEN seit 02.02.2026)](https://www.sanierungsoffensive.gv.at/fileadmin/user_upload/2026/Infoblatt_Sanierungsbonus_2026_EFH.pdf)
- [Infoblatt Kesseltausch 2026 EFH (PDF, AKTIV)](https://www.sanierungsoffensive.gv.at/fileadmin/user_upload/2026/Infoblatt_Kesseltausch_2026_EFH.pdf)
- [NÖ Wohnbauförderung Eigenheim-Sanierung (Broschüre März 2026, PDF)](https://www.noe.gv.at/noe/Sanieren-Renovieren/WEB_WBF_25_013_EHS-Broschuere_20260311.pdf)
- [Verbund — PV-Förderung Österreich Stand April 2026](https://www.verbund.com/de/privat/photovoltaik/photovoltaik-foerderung)
- [Umweltförderung — Sauber Heizen für Alle 2026](https://www.umweltfoerderung.at/privatpersonen/sauber-heizen-fuer-alle-2026)
- [§ 18 EStG — Sonderausgaben thermische Sanierung / Heizkessel](https://www.ris.bka.gv.at/Dokument.wxe?Abfrage=Bundesnormen&Dokumentnummer=NOR40225196)
- [Energieinstitut Vorarlberg — Förderkompass Bund 2026](https://www.energieinstitut.at/privatpersonen/foerderkompass/bundesfoerderungen-fuer-private/sanierungsfoerderung-des-bundes-fuer-private-wohngebaeude)
