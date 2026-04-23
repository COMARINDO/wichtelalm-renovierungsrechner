# docs/ — Dokumenten-Ablage

Hier kommen alle **Original-Dokumente** zur Wichtelalm rein. Der Agent liest sie,
extrahiert die relevanten Daten und legt sie strukturiert in `../data/` ab.

## Wohin gehört was?

| Unterordner | Inhalt | Beispiele |
|---|---|---|
| `grundrisse/` | Grundrisse, Ansichten, Schnitte | EG.pdf, OG.jpg, Schnitt-Nord.png |
| `fotos/` | Fotos innen/außen | aussenansicht-01.jpg, kueche.jpg |
| `berechnungen/` | Bestehende Kosten- und Mengenberechnungen | dach-sanierung.xlsx, heizung-angebot.pdf |
| `vertraege-exposees/` | Kaufvertrag, Exposé, Makler-Unterlagen, Angebote | expose.pdf, kaufanbot.pdf |
| `sonstiges/` | Energieausweis, Gutachten, Katasterauszug, Pläne Versorger | energieausweis.pdf, kataster.pdf |

## Benennungs-Konvention (optional, aber hilft)

```
<bereich>-<beschreibung>-<nr>.<ext>
```

Beispiele:
- `grundrisse/grundriss-eg-2020.pdf`
- `fotos/aussen-nordseite-01.jpg`
- `fotos/kueche-bestand-03.jpg`
- `berechnungen/dach-daemmung-angebot-mueller.pdf`

Wenn du keine Zeit für saubere Namen hast: einfach reinwerfen, ich schau es mir an und
schlage dir eine Umbenennung vor.

## Was der Agent damit macht

1. Liest PDFs, Bilder, Excel, Text
2. Extrahiert: Maße, Räume, Materialien, Preise, Zustand
3. Legt strukturiert in `data/` ab (JSON)
4. Legt Zusammenfassungen in `knowledge/` ab
5. Fragt nach, wo etwas unklar ist
