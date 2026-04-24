# Eigenleistung — Annahmen, Potenziale, Rechenmodell

> Zentrale Annahmen für den Eigenleistungs-Regler im Szenario-Rechner.

## Rechenmodell

Jede Maßnahme (und jedes Paket) hat eine **Kostenstruktur**:

```
material_share           ∈ [0..1]  : Anteil Material an der Gesamtsumme
labor_share              ∈ [0..1]  : Anteil Arbeit an der Gesamtsumme
eigenleistung_potential  ∈ [0..1]  : Anteil der Arbeit, der realistisch selber gemacht werden KANN
```

Der Slider (0-100 %) bestimmt, wieviel von diesem Potenzial tatsächlich genutzt wird — und ein **Stundensatz-Modus** bestimmt, was die selbst/nachbarschaftlich geleistete Arbeit kostet:

```
stunden    = kosten × labor_share × eigenleistung_potential × slider / 85 €/h
bezahlt    = stunden × stundensatz_selbst
ersparnis  = stunden × (85 − stundensatz_selbst) €/h
adjusted   = kosten − ersparnis
```

**Material bleibt immer voll bezahlt** (auch bei 100 % Eigenleistung).

### Drei Stundensatz-Modi

| Modus | €/h | Logik | Typische Nutzung |
|---|---:|---|---|
| **Eigenleistung** | 0 | Niemand wird bezahlt, die Stunden werden selbst geleistet. Volle Kosten-Ersparnis in Höhe der anteiligen Arbeits-Kosten. | Kernteam der Gruppe arbeitet selbst, Wochenend-Baustelle. |
| **Nachbarschaftshilfe** | 40 | Helfer:innen aus dem Umfeld bekommen 40 €/h bar / per Aufwandsentschädigung. Ersparnis gegenüber Profi: **45 €/h** × Stunden (= 53 % der anteiligen Arbeits-Kosten). | Entfernte Bekannte, Pensionist:innen aus dem Ort, geringfügig Angestellte. |
| **Profi (Referenz)** | 85 | Entspricht dem Handwerker-Richtwert 2026, der bereits in den Maßnahmen-Preisen steckt. Keine Ersparnis. | Default-Fall: alle Gewerke durch Fachbetrieb. |

Der Profi-Referenzsatz **85 €/h** liegt in `data/measures.json` unter `eigenleistungHourlyRate_eur`.

### Rechtlicher Hinweis zur Nachbarschaftshilfe

- Unentgeltlich, gegenseitig, aus Gefälligkeit → uneingeschränkt erlaubt.
- Bezahlt, aber nicht gewerblich, gelegentlich → geringfügige Anstellung (≤ 551 €/Monat 2026) oder Werkvertrag.
- Regelmäßig gegen Geld → Pfuscherei-Risiko, sauber nur über Gewerbeschein.
- **Förderungen:** Alle thermischen, PV- und WP-Förderungen verlangen Rechnungen vom Fachbetrieb. Bezahlte Nachbarschaftshilfe ist **nicht förderfähig**. Nur reine Hilfs- und Abrissarbeiten (Baustellen-Logistik, Alt-Entsorgung, Malerarbeiten am Ende) sind unkritisch.

## Kategorie-Defaults (wenn Maßnahme selbst nichts anderes angibt)

| Kategorie | Material | Arbeit | EL-Potenzial | Begründung |
|---|---:|---:|---:|---|
| **Gebäudehülle** (`huelle`) | 45 % | 55 % | 35 % | Dämmungs-Verlegung, Lattung, einfache Schalung — ja. Gerüst, Putz, Anschlussdetails — Profi. |
| **Heizung** (`heiz`) | 70 % | 30 % | 5 % | Heizung braucht Fachbetrieb wg. Gewährleistung + Inbetriebnahme. Nur Hilfsarbeiten (Transport, Vorbereitung Bodenplatte) möglich. |
| **Elektro & PV** (`strom`) | 60 % | 40 % | 10 % | Abnahmepflicht durch E-Konzessionärsbetrieb. PV-Montage wegen Höhe + DC-Seite fast immer Profi. |
| **Wasser & Abwasser** (`wasser`) | 65 % | 35 % | 10 % | Dichtheitsprüfung, Hygiene-Standards. Vorbereitungsarbeiten (Gräben ziehen, Leitungen verlegen in Baugrube) teils möglich. |
| **DG-Ausbau** (`dg`) | 45 % | 55 % | 55 % | Klassischer Eigenleistungs-Bereich: Trockenbau, Maler, Böden verlegen, Sanitär-Vorbereitung. |
| **Sonstiges** (`sonst`) | 50 % | 50 % | 45 % | Terrassen, Fassade-Optik, Bäder-Innenausbau. |

## Spezifische Overrides (je Maßnahme)

### Außendämmung Blockwand — hinterlüftete Holzvorhangfassade
- Material 50 % / Arbeit 50 % / EL-Potenzial 40 %
- Begründung: Passt zur Gruppen-Eigenrecherche (170 m² × 100 €/m² Material + 100 €/m² Arbeit = 50/50). Gerüst und Anschlussdetails bleiben Profi, aber Kreuzlattung + Dämmung + Schalung ist handwerklich gut machbar.

## Paket-Overrides

### Paket Thermisch
- Material 50 % / Arbeit 50 % / EL-Potenzial 25 %
- Mischpaket Hülle + Heizung; durch Heizungs-Anteil sinkt das EL-Potenzial gegenüber reiner Hülle.

### Paket Wohnen Basic
- Material 48 % / Arbeit 52 % / EL-Potenzial 35 %
- DG-Ausbau zieht Potenzial hoch.

### Paket Wohnen Premium
- Material 50 % / Arbeit 50 % / EL-Potenzial 30 %
- Hochwertige Materialien erhöhen Material-Anteil; trotzdem EL beim Innenausbau möglich.

### Gruppen-Eigenkalkulation
- Material 74 % / Arbeit 26 % / EL-Potenzial 80 %
- Die Tabelle hat bereits sehr viel Arbeit implizit als Eigenleistung angenommen; der ausgewiesene 42k-Arbeitsanteil betrifft vor allem Fassade/WDVS. Bei 100 % Slider fallen die 42k komplett weg.

### BauPro-Pakete (Vollausbau)
- Material 42 % / Arbeit 58 % / EL-Potenzial 15-18 %
- BauPro ist schlüsselfertig durch GU. Realistisch können nur ~15 % der Arbeit durch die Gruppe übernommen werden (Innenausbau der 10 Tops in der Endphase, Malerarbeiten, einfacher Bodenbelag, Küchen-Selbstmontage). Restliches ist Gewährleistung / Zeitdruck / Sicherheit.

## Realismus-Check: Was ist in der Praxis machbar?

### Klassisch Eigenleistungs-Bereich (hohe Ersparnis möglich)
- **Maler / Tapezierer** — 80-90 % der Arbeit selber machen = typisch 8-15 €/m² gespart
- **Bodenbelag** (Parkett-Klick, Laminat, Vinyl) — 60-70 %
- **Trockenbau Zwischenwände** — 50-60 %
- **Dämmung in offene Konstruktionen einblasen/verlegen** — 40-60 %
- **Abriss-Arbeiten** (Wände rausreißen, Altmaterial entsorgen) — 70 %
- **Küchenmontage** aus Modulen — 100 %
- **Einfache Gartenarbeit / Außenanlagen** — 80 %

### Mittel (mit Anleitung / Unterstützung)
- **Fliesen legen** — 30-50 % (wenn jemand mit Erfahrung dabei ist)
- **Sanitär-Vorbereitung** (Leitungen verlegen, WC-Becken montieren) — 30-40 %
- **Dach-Eindeckung** — 20-30 % (Sicherheit!)
- **Fenster-Einbau** bei bestehender Öffnung — 30-40 %

### Nicht oder sehr selten eigenleistungsfähig
- **Heizung anschließen + Inbetriebnahme** — Fachbetrieb-Pflicht
- **Elektrik finales Anschließen und Abnahme** — Konzessionärsbetrieb
- **Dichtheitsprüfung Gas/Wasser** — Profi
- **WDVS-Putz** — Qualitätsrisiko, Gewährleistung
- **Statik-relevante Durchbrüche** — Profi + Statiker
- **Dachdecker-Arbeiten** auf geneigtem Dach — Sicherheit
- **Gerüst auf- und abbauen** — Haftung / Versicherung

## Stundensatz-Annahme: 85 €/h (Profi-Referenz)

Bauhauptgewerbe-Richtwert Österreich 2026 netto, inkl. Gerät, Anfahrt, Verwaltung. Reine Lohnkosten eines Facharbeiters sind ~35-50 €/h — der Aufschlag kommt durch Lohnnebenkosten, Leerlaufzeiten, Baustellen-Overhead.

Die **Stunden-Anzahl** im Rechner ist eine professionelle Arbeitszeit-Äquivalenz. Laien brauchen für dieselbe Arbeit oft 1,5-2× länger — das ist in die Zeitplanung einzupreisen, ändert aber die Kostenersparnis nicht.

Für Nachbarschaftshilfe wird **40 €/h** angesetzt. Das ist der typische Bargeld-/Aufwandssatz in NÖ für handwerklich geübte Helfer ohne Gewerbeschein. Realistisch liegt die Bandbreite bei 30-50 €/h — 40 ist eine sichere Mitte.

## Realistische Zeitaufwände (für die Gruppe)

Eine Gruppe von 4-6 Personen, die aktiv mithilft, kann realistisch **200-400 Stunden pro Person pro Jahr** in die Baustelle investieren. Das wären bei 5 Personen × 300 h/a × 80 €/h ≈ **120.000 € Eigenleistungs-Wert pro Jahr**.

Bei einem 2-3-Jahres-Projekt also **240.000 – 360.000 € theoretisches Potenzial** — praktisch wird es weniger, weil:
- Wochenend-Baustellen brauchen Anfahrts- und Aufräumzeit
- Koordination mit Profis braucht Zeit
- Lernkurve bei ungeübten Arbeiten
- Wetter / Winter-Pausen in Alpenlage

**Realistisch über 2-3 Jahre:** 100.000 – 200.000 € Eigenleistungs-Wert.

Das deckt sich gut mit dem EL-Slider auf Vollausbau-Paketen: BauPro 1,9 Mio € × 58 % Arbeit × 15 % EL-Potenzial × 100 % Slider ≈ **165.000 €** Ersparnis. Passt.

## Formel im Code

Siehe `src/lib/data.ts`:

```typescript
export function applyEigenleistung(
  cost: number,
  breakdown: CostBreakdown,
  eigenleistungShare: number,
  paidHourlyRate: number = 0   // 0 = Eigenleistung, 40 = Nachbarschaft, 85 = Profi
): EigenleistungResult {
  const material = cost * breakdown.material_share;
  const labor = cost * breakdown.labor_share;
  const profiRate = measures.eigenleistungHourlyRate_eur ?? 85;
  const reducible =
    labor * breakdown.eigenleistung_potential_share * eigenleistungShare;
  const hours = profiRate > 0 ? reducible / profiRate : 0;
  const paid = hours * paidHourlyRate;
  const savings = Math.max(0, reducible - paid);
  return {
    original: cost,
    material,
    labor,
    savings,
    adjusted: cost - savings,
    hours,
    paid,
    paidRate: paidHourlyRate,
    profiRate,
  };
}
```

### Beispielrechnung

Maßnahme Außendämmung Blockwand, 34.000 € brutto, 50 % Arbeit, 40 % EL-Potenzial, 100 % Slider:

| Modus | reducible | bezahlt | Ersparnis | Stunden |
|---|---:|---:|---:|---:|
| Profi | 6.800 € | 6.800 € | **0 €** | 80 h |
| Nachbarschaft (40 €/h) | 6.800 € | 3.200 € | **3.600 €** | 80 h |
| Eigenleistung (0 €/h) | 6.800 € | 0 € | **6.800 €** | 80 h |

Ersparnis = 80 h × (85 − stundensatz_selbst) €/h.
