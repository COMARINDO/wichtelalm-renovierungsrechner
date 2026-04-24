"use client";

import { useMemo, useState } from "react";
import {
  property,
  measures,
  measuresById,
  applyEigenleistung,
  getAllOfferItems,
  offerItemsById,
  type OfferItem,
  type MeasureComponent,
} from "@/lib/data";
import {
  BAUSTEINE,
  BAUSTEIN_BY_ID,
  BAUSTEIN_GROUPS,
  PRESETS,
  getDefaultSelection,
  getOrphanMeasures,
  type Baustein,
  type Variant,
  type Band,
  type CostCtx,
  type SourceTag,
} from "@/lib/comparisons";
import { formatEuro, formatPercent, formatInt, cn } from "@/lib/utils";
import {
  HardHat,
  Info,
  Check,
  AlertTriangle,
  ChevronDown,
  Sparkles,
  RotateCcw,
  FileText,
  BookOpen,
} from "lucide-react";
import { ScenarioSaveExportPanel } from "@/components/scenario-save-export";
import type { ScenarioPdfInput } from "@/lib/scenario-pdf";
import type { ScenarioState } from "@/lib/scenario-storage";

const EL_STEPS = [0, 0.25, 0.5, 0.75, 1] as const;
const HOURLY_RATE = measures.eigenleistungHourlyRate_eur ?? 85;
const BERG_FACTOR = measures.bergZuschlagFactor ?? 1.03;
const BERG_PERCENT = Math.round((BERG_FACTOR - 1) * 100);

type ElMode = "selbst" | "nachbarschaft" | "profi";
const EL_MODES: Array<{
  id: ElMode;
  label: string;
  shortLabel: string;
  rate: number;
  description: string;
}> = [
  {
    id: "selbst",
    label: "Eigenleistung (0 €/h)",
    shortLabel: "Selbst",
    rate: 0,
    description:
      "Die Gruppe macht die Arbeit komplett selbst — kein Geldfluss für die Arbeitszeit, voller Kostenabzug.",
  },
  {
    id: "nachbarschaft",
    label: "Nachbarschaftshilfe (40 €/h)",
    shortLabel: "Nachbarschaft",
    rate: 40,
    description:
      "Helfer:innen aus dem Umfeld bekommen 40 €/h (bar / auf Werkvertrag / Aufwandsentschädigung). Die Ersparnis ist der Delta zum Profi-Satz 85 €/h.",
  },
  {
    id: "profi",
    label: `Profi-Firma (${HOURLY_RATE} €/h)`,
    shortLabel: "Profi",
    rate: HOURLY_RATE,
    description:
      "Alles Fachbetrieb — keine Kosten-Ersparnis, voller Handwerker-Richtpreis.",
  },
];

// ---------- Helpers ----------

function sourceBadge(tag: SourceTag): { label: string; cls: string } {
  switch (tag) {
    case "measures":
      return {
        label: "measures.json",
        cls: "bg-emerald-100 text-emerald-800",
      };
    case "baupro":
      return {
        label: "BauPro 2022",
        cls: "bg-amber-100 text-amber-800",
      };
    case "gruppe":
      return {
        label: "Gruppe 2026",
        cls: "bg-sky-100 text-sky-800",
      };
    case "none":
      return { label: "keine", cls: "bg-wichtel-100 text-wichtel-700" };
    case "custom":
      return { label: "custom", cls: "bg-purple-100 text-purple-800" };
  }
}

// ---------- Page ----------

export default function ScenarioPage() {
  const [selection, setSelection] = useState<Record<string, string>>(
    getDefaultSelection()
  );
  const [band, setBand] = useState<Band>("mid");
  const [bergAktiv, setBergAktiv] = useState(true);
  const [elShare, setElShare] = useState(0);
  const [elMode, setElMode] = useState<ElMode>("selbst");
  const elRate = EL_MODES.find((m) => m.id === elMode)?.rate ?? 0;
  const [onlyActive, setOnlyActive] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [selectedOffers, setSelectedOffers] = useState<Set<string>>(new Set());

  const bergFactor = bergAktiv ? BERG_FACTOR : 1;

  const applyPreset = (id: string) => {
    const preset = PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setSelection({ ...getDefaultSelection(), ...preset.selection });
    setActivePresetId(id);
    setSelectedOffers(new Set(preset.offerIds ?? []));
  };

  const selectVariant = (bausteinId: string, variantId: string) => {
    setSelection((prev) => ({ ...prev, [bausteinId]: variantId }));
    setActivePresetId(null);
  };

  const reset = () => {
    setSelection(getDefaultSelection());
    setActivePresetId(null);
    setElShare(0);
    setElMode("selbst");
    setSelectedOffers(new Set());
  };

  const toggleOffer = (id: string) => {
    setSelectedOffers((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // --- Live-Rechnung ---

  const ctx: CostCtx = { band, bergFactor };

  const perBaustein = useMemo(() => {
    return BAUSTEINE.map((b) => {
      const variantId = selection[b.id] ?? b.defaultVariantId;
      const variant = b.variants.find((v) => v.id === variantId);
      if (!variant)
        return {
          baustein: b,
          variant: b.variants[0],
          variantId: b.variants[0].id,
          result: b.variants[0].compute(ctx),
        };
      return {
        baustein: b,
        variant,
        variantId,
        result: variant.compute(ctx),
      };
    });
  }, [selection, ctx.band, ctx.bergFactor]);

  /**
   * Szenario-Gesamtsumme in allen drei Bändern (low/mid/high) — zur
   * transparenten Anzeige im Band-Panel. Die jeweiligen Berg-Faktoren
   * bleiben gleich, nur das Band ändert sich.
   */
  const bandTotals = useMemo(() => {
    const bands: Band[] = ["low", "mid", "high"];
    const out: Record<Band, { gross: number; funding: number; net: number }> = {
      low: { gross: 0, funding: 0, net: 0 },
      mid: { gross: 0, funding: 0, net: 0 },
      high: { gross: 0, funding: 0, net: 0 },
    };
    for (const b of bands) {
      const c: CostCtx = { band: b, bergFactor };
      let gross = 0;
      let funding = 0;
      for (const bs of BAUSTEINE) {
        const vid = selection[bs.id] ?? bs.defaultVariantId;
        const v = bs.variants.find((x) => x.id === vid) ?? bs.variants[0];
        const r = v.compute(c);
        gross += r.gross;
        funding += r.foerderung;
      }
      const fundingCapped = Math.min(funding, gross);
      out[b] = {
        gross,
        funding: fundingCapped,
        net: gross - fundingCapped,
      };
    }
    return out;
  }, [selection, bergFactor]);

  const offers = useMemo(() => {
    const all = getAllOfferItems();
    const items: OfferItem[] = [];
    let total = 0;
    for (const id of selectedOffers) {
      const o = offerItemsById[id];
      if (!o) continue;
      items.push(o);
      total += o.total_eur;
    }
    return { items, total, all };
  }, [selectedOffers]);

  const totals = useMemo(() => {
    let gross = 0;
    let funding = 0;
    let energy = 0;
    let annual = 0;
    let co2 = 0;
    let wMaterial = 0;
    let wLabor = 0;
    let wElSavings = 0;
    let wElPaid = 0;
    let wElHours = 0;

    for (const { result } of perBaustein) {
      gross += result.gross;
      funding += result.foerderung;
      energy += result.energySaved_kWh_a;
      annual += result.annualSaving_eur;
      co2 += result.co2Saved_kg_a;
      const el = applyEigenleistung(
        result.gross,
        result.breakdown,
        elShare,
        elRate
      );
      wMaterial += el.material;
      wLabor += el.labor;
      wElSavings += el.savings;
      wElPaid += el.paid;
      wElHours += el.hours;
    }

    const grossWithOffers = gross + offers.total;
    const fundingCapped = Math.min(funding, grossWithOffers);
    const netBeforeEL = grossWithOffers - fundingCapped;

    const grossEff = grossWithOffers - wElSavings;
    const netEff = grossEff - fundingCapped;

    return {
      gross,
      grossWithOffers,
      funding: fundingCapped,
      netBeforeEL,
      grossEff,
      netEff,
      wMaterial,
      wLabor,
      wElSavings,
      wElPaid,
      elHours: wElHours,
      energy,
      annual,
      co2,
    };
  }, [perBaustein, offers.total, elShare, elRate]);

  // Purchase
  const purchaseBase =
    property.purchase.price_eur +
    property.purchase.price_eur *
      (property.purchase.incidentalCosts.realEstateTransferTaxRate +
        property.purchase.incidentalCosts.landRegistryFeeRate) +
    (property.purchase.incidentalCosts.brokerCommission_eur ?? 0);
  const totalWithPurchase = purchaseBase + totals.netEff;

  const bgf = property.building.grossFloorArea_m2;
  const currentHWB = property.energy.hwb_kWh_m2a;
  const absoluteHWB = currentHWB * bgf;
  const projectedHWB =
    totals.energy > 0
      ? Math.max(40, (absoluteHWB - totals.energy) / bgf)
      : currentHWB;

  const orphanMeasures = useMemo(() => getOrphanMeasures(), []);

  const getScenarioState = (): ScenarioState => ({
    selection: { ...selection },
    band,
    bergAktiv,
    elShare,
    elMode,
    onlyActive,
    selectedOfferIds: Array.from(selectedOffers),
    activePresetId,
  });

  const applyScenarioState = (s: ScenarioState) => {
    setSelection(s.selection);
    setBand(s.band);
    setBergAktiv(s.bergAktiv);
    setElShare(s.elShare);
    setElMode(s.elMode);
    setOnlyActive(s.onlyActive);
    setSelectedOffers(new Set(s.selectedOfferIds));
    setActivePresetId(s.activePresetId);
  };

  const makePdfInput = (): ScenarioPdfInput => {
    const addr = `${property.address.street}, ${property.address.zip} ${property.address.city}`;
    const presetZeile = activePresetId
      ? `Preset: ${PRESETS.find((p) => p.id === activePresetId)?.name ?? activePresetId}`
      : "Preset: — (manuell eingestellt)";
    const bandLabel =
      band === "low"
        ? "Low (unteres Band)"
        : band === "high"
          ? "High (oberes Band)"
          : "Mid (mittleres Band)";
    const elLabel = EL_MODES.find((m) => m.id === elMode)?.label ?? elMode;
    const bausteinZeilen = perBaustein.map(({ baustein, variant, result }) => ({
      gruppe: baustein.groupLabel,
      baustein:
        baustein.title +
        (baustein.subtitle ? ` — ${baustein.subtitle}` : ""),
      variante: variant.label,
      quelle: variant.sourceLabel,
      brutto: formatEuro(result.gross),
      foerderung: formatEuro(result.foerderung),
    }));
    const positionsZeilen = offers.items.map((o) => ({
      kalkulation: o.offerLabel,
      bereich: o.section,
      posten: o.name,
      betrag: formatEuro(o.total_eur),
    }));
    const summenZeilen: [string, string][] = [
      ["Summe Bausteine (Brutto, gewähltes Band)", formatEuro(totals.gross)],
      ["Summe Zusatzpositionen (Angebote)", formatEuro(offers.total)],
      ["Brutto gesamt (Bausteine + Zusatz)", formatEuro(totals.grossWithOffers)],
      ["Förderung (gedeckelt)", formatEuro(totals.funding)],
      [
        "Eigenleistung — rechnerische Ersparnis",
        `− ${formatEuro(totals.wElSavings)}`,
      ],
      ["Brutto nach Eigenleistung", formatEuro(totals.grossEff)],
      ["Netto nach Förderung & Eigenleistung", formatEuro(totals.netEff)],
      [
        "Kauf inkl. Nebenkosten + Netto-Sanierung (Rechner)",
        formatEuro(totalWithPurchase),
      ],
    ];
    const auswahlTechnisch = BAUSTEINE.map((b) => {
      const vid = selection[b.id] ?? b.defaultVariantId;
      return [b.id, vid] as [string, string];
    });
    return {
      titel: "Wichtelalm — Renovierungsrechner",
      untertitel: addr,
      presetZeile,
      parameterBlock: [
        `Preisband: ${bandLabel}`,
        `Berg-Zuschlag +${BERG_PERCENT} %: ${bergAktiv ? "aktiv" : "aus"}`,
        `Eigenleistung: ${elLabel}, Umfang ${Math.round(elShare * 100)} %`,
        `Ansicht „nur aktive Bausteine“: ${onlyActive ? "ein" : "aus"}`,
      ],
      bausteinZeilen,
      positionsZeilen,
      summenZeilen,
      hinweise: [
        "Brutto- und Förderbeträge je Zeile beziehen sich auf das gewählte Preisband (low/mid/high) und den Berg-Zuschlag gemäß Rechner.",
        "Die Zusatzpositionen sind die im Rechner angehakten Posten aus Gruppen- und BauPro-Kalkulation.",
        "Kauf inkl. Sanierung: Kaufpreis laut property.json inkl. Nebenkosten zzgl. Netto nach Förderung und Eigenleistung — keine steuerliche oder finanzielle Beratung.",
      ],
      auswahlTechnisch,
    };
  };

  return (
    <div className="space-y-6">
      {/* ===== HEADER ===== */}
      <header className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-3xl font-semibold text-wichtel-900">
            Szenario-Rechner
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-wichtel-700">
            Wähle pro <b>Baustein</b> eine Variante. Ähnliche Positionen aus{" "}
            <span className="font-medium text-emerald-700">
              measures.json (kalibriert)
            </span>
            ,{" "}
            <span className="font-medium text-amber-700">
              BauPro 2022 (eskaliert)
            </span>{" "}
            und der{" "}
            <span className="font-medium text-sky-700">
              Gruppen-Kalkulation
            </span>{" "}
            stehen nebeneinander und sind vergleichbar. Formeln und Quellen
            findest du in den Detail-Menüs.
          </p>
        </div>
        <button
          className="flex items-center gap-2 rounded-lg border border-wichtel-200 bg-white px-3 py-1.5 text-sm font-medium text-wichtel-900 hover:bg-wichtel-50"
          onClick={reset}
        >
          <RotateCcw className="h-4 w-4" />
          Zurücksetzen
        </button>
      </header>

      <ScenarioSaveExportPanel
        getState={getScenarioState}
        onLoadState={applyScenarioState}
        buildPdfInput={makePdfInput}
      />

      {/* ===== PRESETS ===== */}
      <section className="card">
        <div className="card-header">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-wichtel-700" />
            <span className="font-semibold">Presets — Ein-Klick-Szenarien</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            {/* Band-Switch */}
            <div className="flex overflow-hidden rounded-lg border border-wichtel-200">
              {(["low", "mid", "high"] as const).map((b) => (
                <button
                  key={b}
                  className={cn(
                    "px-3 py-1 text-sm font-medium",
                    band === b
                      ? "bg-wichtel-700 text-white"
                      : "bg-white text-wichtel-800 hover:bg-wichtel-50"
                  )}
                  onClick={() => setBand(b)}
                  title={
                    b === "low"
                      ? "Untere Preisschätzung"
                      : b === "high"
                      ? "Obere Preisschätzung"
                      : "Wahrscheinliche mittlere Preisschätzung"
                  }
                >
                  {b}
                </button>
              ))}
            </div>
            {/* Berg */}
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={bergAktiv}
                onChange={(e) => setBergAktiv(e.target.checked)}
              />
              Berg-Zuschlag +{BERG_PERCENT} % (950 m)
            </label>
          </div>
        </div>
        <div className="grid gap-2 p-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => applyPreset(p.id)}
              className={cn(
                "flex flex-col gap-1 rounded-xl border p-3 text-left transition",
                activePresetId === p.id
                  ? "border-wichtel-600 bg-wichtel-100 shadow-sm"
                  : "border-wichtel-200 bg-wichtel-50 hover:border-wichtel-400 hover:shadow-sm"
              )}
            >
              <div className="font-semibold text-wichtel-900 text-sm">
                {p.name}
              </div>
              <div className="line-clamp-2 text-xs text-wichtel-700">
                {p.description}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ===== STICKY-LIKE KPI-BAR ===== */}
      <section className="sticky top-2 z-20">
        <div className="card border-wichtel-300 bg-white/95 backdrop-blur">
          <div className="grid grid-cols-2 gap-0 divide-x divide-wichtel-100 md:grid-cols-6">
            <KpiCell
              label="Brutto-Invest"
              value={formatEuro(totals.grossEff)}
              hint={
                elShare > 0
                  ? `ohne EL: ${formatEuro(totals.grossWithOffers)}`
                  : undefined
              }
            />
            <KpiCell
              label={
                elMode === "nachbarschaft"
                  ? "Nachbarschaft"
                  : elMode === "profi"
                  ? "Profi"
                  : "Eigenleistung"
              }
              value={`− ${formatEuro(totals.wElSavings)}`}
              hint={
                totals.elHours > 0
                  ? `~ ${formatInt(totals.elHours)} h · ${
                      elMode === "nachbarschaft"
                        ? `${formatEuro(totals.wElPaid)} an Helfer`
                        : elMode === "profi"
                        ? "keine Ersparnis"
                        : `à ${formatEuro(HOURLY_RATE)} Profi-Äquiv.`
                    }`
                  : undefined
              }
              tone={totals.wElSavings > 0 ? "ok" : undefined}
            />
            <KpiCell
              label="Förderung"
              value={`− ${formatEuro(totals.funding)}`}
              tone="ok"
            />
            <KpiCell
              label="Netto-Invest"
              value={formatEuro(totals.netEff)}
              hint="Brutto(EL) − Förderung"
            />
            <KpiCell
              label="Total inkl. Kauf+NK"
              value={formatEuro(totalWithPurchase)}
              hint={`Kauf ${formatEuro(purchaseBase)} + Netto`}
            />
            <KpiCell
              label="HWB (Prognose)"
              value={`${projectedHWB.toFixed(0)} kWh/m²a`}
              hint={`Ist: ${currentHWB.toFixed(1)} (Klasse ${property.energy.hwbClass})`}
              tone={
                projectedHWB < 100
                  ? "ok"
                  : projectedHWB < 150
                  ? "warn"
                  : "danger"
              }
            />
          </div>
        </div>
      </section>

      {/* ===== PREIS-BAND / KALIBRIERUNG ===== */}
      <section className="card border-wichtel-300 bg-wichtel-50">
        <div className="card-header border-wichtel-200">
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-wichtel-700" />
            <span className="font-semibold text-wichtel-900">
              Preis-Band — wie konservativ soll gerechnet werden?
            </span>
          </div>
          <span className="text-xs tabular-nums text-wichtel-700">
            Spannweite: {formatEuro(bandTotals.low.gross)} –{" "}
            {formatEuro(bandTotals.high.gross)}
          </span>
        </div>
        <div className="card-body space-y-3">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
            {(
              [
                {
                  id: "low" as const,
                  title: "Low — Optimistisch",
                  subtitle: "Untere Preisschätzung",
                  description:
                    "Viel Eigenleistung, einfache Materialien, günstige lokale Handwerker, keine Überraschungen im Altbau. Realistisch wenn die Gruppe viel Vorbereitung & Organisation selbst macht.",
                  tone: "emerald",
                },
                {
                  id: "mid" as const,
                  title: "Mid — Wahrscheinlich",
                  subtitle: "Mittlerer Erwartungswert",
                  description:
                    "Mittelklasse-Ausstattung, seriöse Fachbetriebe zu Richtpreisen 2026, übliche Altbau-Überraschungen eingeplant. Das ist die empfohlene Default-Annahme.",
                  tone: "wichtel",
                },
                {
                  id: "high" as const,
                  title: "High — Konservativ",
                  subtitle: "Worst-Case / Premium",
                  description:
                    "Hochwertige Materialien, Alpen-Handwerker-Zuschläge, Überraschungen im Bestand (Statik, Schimmel, Altlasten). Sicherheitsreserve für Finanzierungs-Planung — immer höchsten Fall zeigen.",
                  tone: "amber",
                },
              ] as const
            ).map((b) => {
              const active = band === b.id;
              const bt = bandTotals[b.id];
              const deltaMid = bt.gross - bandTotals.mid.gross;
              return (
                <button
                  key={b.id}
                  onClick={() => setBand(b.id)}
                  className={cn(
                    "flex flex-col gap-1 rounded-xl border p-3 text-left transition",
                    active
                      ? b.tone === "emerald"
                        ? "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600"
                        : b.tone === "amber"
                        ? "border-amber-600 bg-amber-50 ring-2 ring-amber-600"
                        : "border-wichtel-700 bg-white ring-2 ring-wichtel-700"
                      : "border-wichtel-200 bg-white hover:border-wichtel-400"
                  )}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-wichtel-900">
                      {b.title}
                    </span>
                    <span className="text-[10px] uppercase tracking-wide text-wichtel-500">
                      {b.subtitle}
                    </span>
                  </div>
                  <div className="tabular-nums text-lg font-bold text-wichtel-900">
                    {formatEuro(bt.gross)}
                  </div>
                  <div className="text-[11px] tabular-nums text-wichtel-600">
                    Netto nach Förderung: {formatEuro(bt.net)}
                    {b.id !== "mid" && Math.abs(deltaMid) > 1 && (
                      <span
                        className={cn(
                          "ml-1",
                          deltaMid < 0 ? "text-emerald-700" : "text-amber-800"
                        )}
                      >
                        ({deltaMid < 0 ? "−" : "+"}
                        {formatEuro(Math.abs(deltaMid))} vs. mid)
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-wichtel-700">
                    {b.description}
                  </div>
                </button>
              );
            })}
          </div>

          <details className="text-xs text-wichtel-700">
            <summary className="cursor-pointer select-none font-medium text-wichtel-800">
              Woher kommen die drei Bänder? ▾
            </summary>
            <div className="mt-2 space-y-2 rounded bg-white p-3">
              <p>
                Jede Maßnahme in <code>data/measures.json</code> hat drei
                Preise:{" "}
                <code>totalCost_eur_estimate = &#123; low, mid, high &#125;</code>
                . Sie sind aus mehreren Quellen trianguliert:
              </p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  <b>BauPro-Angebot 2022</b> (Ist-Preise, Profi-GU) + 15 %
                  Baupreisindex-Eskalation auf 2026.
                </li>
                <li>
                  <b>Gruppen-Eigenkalkulation Feb 2026</b> (Material- +
                  Arbeits-Anteile getrennt, eher Low-Ende).
                </li>
                <li>
                  <b>Richtwerte WKO / Baupreisindex / Energieberatung NÖ 2026</b>{" "}
                  als Plausibilisierung.
                </li>
                <li>
                  <b>Komponenten-Bottom-Up</b> bei detaillierten Maßnahmen (je
                  m²- und Pauschal-Positionen), sichtbar im Detail-Panel der
                  jeweiligen Variante.
                </li>
              </ul>
              <p>
                <b>Low = mid × 0,65</b> (typisch), <b>high = mid × 1,4</b>.
                Einzelne Maßnahmen weichen ab, wenn die Unsicherheit größer
                oder kleiner ist.
              </p>
              <p>
                Der <b>Berg-Zuschlag +{BERG_PERCENT} %</b> (Wichtelalm 950 m
                Seehöhe: Anfahrt, Wetter-Pausen, Logistik) wird{" "}
                <b>zusätzlich</b> auf das gewählte Band multipliziert — außer
                bei Positionen aus dem BauPro-Angebot, die schon Alpin-Preise
                enthalten.
              </p>
            </div>
          </details>
        </div>
      </section>

      {/* ===== EIGENLEISTUNG / NACHBARSCHAFTSHILFE ===== */}
      <section className="card border-wichtel-300 bg-wichtel-50">
        <div className="card-header border-wichtel-200">
          <div className="flex items-center gap-2">
            <HardHat className="h-5 w-5 text-wichtel-700" />
            <span className="font-semibold text-wichtel-900">
              Eigenleistung &amp; Nachbarschaftshilfe
            </span>
          </div>
          <span className="text-sm tabular-nums text-wichtel-800">
            {Math.round(elShare * 100)} % selbst ·{" "}
            {EL_MODES.find((m) => m.id === elMode)?.shortLabel}
            {elRate > 0 ? ` (${formatEuro(elRate)}/h)` : ""}
          </span>
        </div>
        <div className="card-body space-y-4">
          {/* Mode-Switch */}
          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-wichtel-700">
              Stundensatz — wer macht die Arbeit?
            </div>
            <div className="flex flex-wrap gap-2">
              {EL_MODES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setElMode(m.id)}
                  className={cn(
                    "min-w-[140px] flex-1 rounded-lg border px-3 py-2 text-left text-sm transition",
                    elMode === m.id
                      ? "border-wichtel-700 bg-wichtel-700 text-white shadow-sm"
                      : "border-wichtel-200 bg-white text-wichtel-800 hover:border-wichtel-400"
                  )}
                >
                  <div className="font-semibold">{m.shortLabel}</div>
                  <div
                    className={cn(
                      "text-xs tabular-nums",
                      elMode === m.id
                        ? "text-wichtel-100"
                        : "text-wichtel-600"
                    )}
                  >
                    {formatEuro(m.rate)} / h
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-1.5 text-xs text-wichtel-600">
              {EL_MODES.find((m) => m.id === elMode)?.description}
            </div>
          </div>

          {/* Slider */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-wichtel-700">
              <span>Anteil der selbst/nachbarschaftlich gemachten Arbeit</span>
              <span className="tabular-nums text-wichtel-900">
                {Math.round(elShare * 100)} %
              </span>
            </div>
            <div className="mb-2 flex gap-2">
              {EL_STEPS.map((s) => (
                <button
                  key={s}
                  onClick={() => setElShare(s)}
                  disabled={elMode === "profi"}
                  className={cn(
                    "flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition",
                    Math.abs(elShare - s) < 0.01
                      ? "border-wichtel-700 bg-wichtel-700 text-white"
                      : "border-wichtel-200 bg-white text-wichtel-800 hover:border-wichtel-400",
                    elMode === "profi" && "opacity-50"
                  )}
                >
                  {Math.round(s * 100)} %
                </button>
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={elShare}
              onChange={(e) => setElShare(parseFloat(e.target.value))}
              className="w-full accent-wichtel-700"
              disabled={elMode === "profi"}
            />
          </div>

          {/* Ergebnis-Zeile */}
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-white p-3 text-xs md:grid-cols-4">
            <div>
              <div className="text-wichtel-600">Stunden gesamt</div>
              <div className="font-semibold tabular-nums text-wichtel-900">
                ~ {formatInt(totals.elHours)} h
              </div>
            </div>
            <div>
              <div className="text-wichtel-600">
                {elMode === "nachbarschaft"
                  ? "An Helfer ausbezahlt"
                  : elMode === "profi"
                  ? "An Profi"
                  : "Selbst erbracht"}
              </div>
              <div className="font-semibold tabular-nums text-wichtel-900">
                {elMode === "selbst" ? "0 €" : formatEuro(totals.wElPaid)}
              </div>
            </div>
            <div>
              <div className="text-wichtel-600">Kosten-Ersparnis</div>
              <div className="font-semibold tabular-nums text-emerald-700">
                − {formatEuro(totals.wElSavings)}
              </div>
            </div>
            <div>
              <div className="text-wichtel-600">
                Effektiv pro Stunde gespart
              </div>
              <div className="font-semibold tabular-nums text-wichtel-900">
                {totals.elHours > 0
                  ? `${formatEuro(totals.wElSavings / totals.elHours)}/h`
                  : "—"}
              </div>
            </div>
          </div>

          <details className="text-xs text-wichtel-700">
            <summary className="cursor-pointer select-none font-medium text-wichtel-800">
              Formel Eigenleistung &amp; Nachbarschaftshilfe ▾
            </summary>
            <div className="mt-2 space-y-2 rounded bg-white p-3">
              <code className="block">
                stunden = kosten × arbeits_anteil × el_potenzial × slider /{" "}
                {HOURLY_RATE} €/h
              </code>
              <code className="block">
                an_helfer_bezahlt = stunden × stundensatz_selbst
              </code>
              <code className="block">
                ersparnis = stunden × ({HOURLY_RATE} − stundensatz_selbst) €/h
              </code>
              <div>
                Material ist immer 100 % bezahlt — nur der Arbeits-Anteil ist
                reduzierbar. Der <b>Profi-Referenzsatz {HOURLY_RATE} €/h</b>{" "}
                ist der Richtwert 2026 im Bauhauptgewerbe (inkl. Gerät,
                Anfahrt, Overhead).{" "}
                <b>Nachbarschaftshilfe 40 €/h</b> ist die typische bar/
                Aufwandsentschädigungs-Größe in NÖ für handwerklich geübte
                Helfer:innen ohne Gewerbeschein (geringfügig /
                Werkvertrag). <b>Reine Eigenleistung</b> = 0 €/h, weil niemand
                aus der Gruppe für die eigenen Stunden bezahlt wird.
              </div>
              <div className="mt-1 tabular-nums text-wichtel-600">
                Dieses Szenario — Material-Anteil:{" "}
                <b>
                  {formatPercent(
                    totals.grossWithOffers > 0
                      ? totals.wMaterial / totals.grossWithOffers
                      : 0
                  )}
                </b>
                , Arbeits-Anteil:{" "}
                <b>
                  {formatPercent(
                    totals.grossWithOffers > 0
                      ? totals.wLabor / totals.grossWithOffers
                      : 0
                  )}
                </b>
              </div>
              <div className="rounded bg-amber-50 p-2 text-[11px] text-amber-900">
                <b>Rechtlicher Hinweis:</b> Unentgeltliche Nachbarschaftshilfe
                (gegenseitig, nicht gewerblich) ist erlaubt. Sobald jemand
                regelmäßig gegen Bezahlung arbeitet (auch 40 €/h), sauber
                absichern: geringfügige Anstellung, Werkvertrag oder Tageszettel
                über ein Gewerbe. Förderungen verlangen Rechnungen von
                Fachbetrieben — bezahlte Nachbarschaftshilfe ist{" "}
                <b>nicht förderfähig</b>.
              </div>
            </div>
          </details>
        </div>
      </section>

      {/* ===== BAUSTEINE-HEADER mit Filter ===== */}
      <section className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-wichtel-900">
            Bausteine
          </h2>
          <p className="text-xs text-wichtel-600">
            Je Baustein eine Variante wählen. Inaktive Bausteine sind
            eingeklappt — per Klick auf den Titel aufklappen.
          </p>
        </div>
        <label className="flex cursor-pointer select-none items-center gap-2 rounded-lg border border-wichtel-200 bg-white px-3 py-1.5 text-sm font-medium text-wichtel-800 hover:bg-wichtel-50">
          <input
            type="checkbox"
            checked={onlyActive}
            onChange={(e) => setOnlyActive(e.target.checked)}
            className="accent-wichtel-700"
          />
          Nur aktive Bausteine zeigen
          <span className="tabular-nums text-xs text-wichtel-500">
            (
            {
              perBaustein.filter((x) => x.variant.sourceTag !== "none").length
            }{" "}
            / {perBaustein.length})
          </span>
        </label>
      </section>

      {/* ===== BAUSTEINE ===== */}
      {BAUSTEIN_GROUPS.map((group) => {
        const allItems = perBaustein.filter(
          (x) => x.baustein.group === group.id
        );
        if (allItems.length === 0) return null;
        const items = onlyActive
          ? allItems.filter((x) => x.variant.sourceTag !== "none")
          : allItems;
        if (items.length === 0) return null;
        const groupSum = allItems.reduce((s, x) => s + x.result.gross, 0);
        const activeCount = allItems.filter(
          (x) => x.variant.sourceTag !== "none"
        ).length;
        return (
          <section key={group.id} className="space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <h2 className="text-lg font-semibold text-wichtel-900">
                  {group.label}
                </h2>
                <p className="text-xs text-wichtel-600">{group.description}</p>
              </div>
              <div className="tabular-nums text-sm text-wichtel-700">
                <span className="text-xs text-wichtel-500">
                  {activeCount} / {allItems.length} aktiv ·
                </span>{" "}
                Σ Gruppe:{" "}
                <b className="text-wichtel-900">{formatEuro(groupSum)}</b>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {items.map(({ baustein, variant, result }) => (
                <BausteinCard
                  key={baustein.id}
                  baustein={baustein}
                  selectedVariantId={variant.id}
                  selectedVariant={variant}
                  ctx={ctx}
                  elShare={elShare}
                  elRate={elRate}
                  elMode={elMode}
                  result={result}
                  onSelect={(vid) => selectVariant(baustein.id, vid)}
                />
              ))}
            </div>
          </section>
        );
      })}

      {/* ===== FÖRDERUNG ÜBERSICHT ===== */}
      <FundingPanel perBaustein={perBaustein} totalsFunding={totals.funding} />

      {/* ===== OFFER-POSITIONEN (EXTRA) ===== */}
      <OfferExtraPanel
        allItems={offers.all}
        selected={selectedOffers}
        onToggle={toggleOffer}
      />

      {/* ===== ORPHAN-MEASURES (WENIG GENUTZTE EINZEL-MASSNAHMEN) ===== */}
      {orphanMeasures.length > 0 && (
        <section className="card border-wichtel-200">
          <details>
            <summary className="flex cursor-pointer items-center justify-between gap-2 p-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-wichtel-700" />
                <span className="font-semibold text-wichtel-900">
                  Weitere Einzel-Maßnahmen aus measures.json (
                  {orphanMeasures.length})
                </span>
              </div>
              <span className="text-xs text-wichtel-600">
                Maßnahmen, die nicht in Bausteinen stecken — rein zur Referenz.
              </span>
            </summary>
            <ul className="divide-y divide-wichtel-100 border-t border-wichtel-100 text-sm">
              {orphanMeasures.map((m) => (
                <li
                  key={m.id}
                  className="flex items-start justify-between gap-3 px-4 py-2"
                >
                  <div>
                    <div className="font-medium text-wichtel-900">
                      {m.name}
                    </div>
                    {m.comment && (
                      <div className="mt-0.5 text-xs text-wichtel-600">
                        {m.comment}
                      </div>
                    )}
                  </div>
                  <div className="text-right tabular-nums text-wichtel-700">
                    {formatEuro(m.totalCost_eur_estimate?.mid ?? 0)}
                  </div>
                </li>
              ))}
            </ul>
          </details>
        </section>
      )}
    </div>
  );
}

// ---------- Sub-Components ----------

/**
 * Preis-Herleitung einer Variante: Zeigt alle drei Bänder (low/mid/high)
 * nebeneinander und — wenn hinterlegt — die Komponenten-Tabelle und den
 * Comment aus measures.json.
 */
function VariantPriceBreakdown({
  variant,
  ctx,
  activeBand,
}: {
  variant: Variant;
  ctx: CostCtx;
  activeBand: Band;
}) {
  const isNone = variant.sourceTag === "none";
  if (isNone) return null;

  // Alle drei Band-Werte für diese Variante
  const bands: Array<{ id: Band; label: string }> = [
    { id: "low", label: "Low" },
    { id: "mid", label: "Mid" },
    { id: "high", label: "High" },
  ];
  const bandResults = bands.map((b) => ({
    ...b,
    result: variant.compute({ band: b.id, bergFactor: ctx.bergFactor }),
  }));

  // Bei Measure-Varianten: Komponenten & Comment aus measures.json
  const measureId = variant.measureIds?.[0];
  const measure = measureId ? measuresById[measureId] : undefined;
  const components: MeasureComponent[] | undefined = measure?.components;
  const area = measure?.scope?.area_m2_estimate ?? 0;
  const unitCosts = measure?.unitCost_eur_per_m2;

  return (
    <div className="space-y-2">
      <div>
        <div className="font-semibold text-wichtel-900">Preis-Bandbreite</div>
        <div className="mt-1 grid grid-cols-3 gap-1">
          {bandResults.map((b) => (
            <div
              key={b.id}
              className={cn(
                "rounded border px-2 py-1.5 tabular-nums",
                activeBand === b.id
                  ? "border-wichtel-700 bg-wichtel-700 text-white"
                  : "border-wichtel-200 bg-white text-wichtel-800"
              )}
            >
              <div className="text-[10px] uppercase opacity-80">{b.label}</div>
              <div className="text-[12px] font-semibold">
                {formatEuro(b.result.gross)}
              </div>
              {b.result.foerderung > 0 && (
                <div
                  className={cn(
                    "text-[10px]",
                    activeBand === b.id
                      ? "opacity-80"
                      : "text-emerald-700"
                  )}
                >
                  − {formatEuro(b.result.foerderung)} Förd.
                </div>
              )}
            </div>
          ))}
        </div>
        {measure && unitCosts && area > 0 && (
          <div className="mt-1 text-[10px] tabular-nums text-wichtel-600">
            m²-Preis: {formatEuro(unitCosts.low)} / {formatEuro(unitCosts.mid)}{" "}
            / {formatEuro(unitCosts.high)} pro m² × {area} m²
          </div>
        )}
        {measure?.unitCost_eur_per_m2_note && (
          <div className="mt-1 text-[11px] italic text-wichtel-600">
            {measure.unitCost_eur_per_m2_note}
          </div>
        )}
      </div>

      {components && components.length > 0 && (
        <details className="rounded bg-wichtel-50 p-2">
          <summary className="cursor-pointer select-none text-[11px] font-semibold text-wichtel-900">
            Komponenten-Herleitung ({components.length} Positionen) ▾
          </summary>
          <ul className="mt-1.5 space-y-0.5 text-[11px] tabular-nums">
            {components.map((c, i) => {
              const units = c.units ?? 1;
              const perUnit = (c.cost_per_unit ?? 0) * units;
              const perM2 = (c.cost_per_m2 ?? 0) * (area || 0);
              const fix = c.cost_eur ?? 0;
              const pauschal = c.pauschal_eur ?? 0;
              const rowSum = perUnit + perM2 + fix + pauschal;
              const detail =
                c.cost_per_m2 !== undefined
                  ? `${formatEuro(c.cost_per_m2)}/m² × ${area} m²`
                  : c.cost_per_unit !== undefined
                  ? `${formatEuro(c.cost_per_unit)} × ${units}`
                  : c.pauschal_eur !== undefined
                  ? "Pauschale"
                  : "Fix";
              return (
                <li
                  key={i}
                  className="flex items-baseline justify-between gap-2 border-b border-wichtel-100 py-0.5 last:border-b-0"
                >
                  <span className="flex-1 text-wichtel-800">{c.item}</span>
                  <span className="text-[10px] text-wichtel-500">
                    {detail}
                  </span>
                  <span className="w-16 text-right font-medium text-wichtel-900">
                    {formatEuro(rowSum)}
                  </span>
                </li>
              );
            })}
            <li className="flex items-baseline justify-between gap-2 pt-1 text-wichtel-900">
              <span className="flex-1 font-semibold">Σ Komponenten</span>
              <span className="w-16 text-right font-semibold">
                {formatEuro(
                  components.reduce((s, c) => {
                    const units = c.units ?? 1;
                    return (
                      s +
                      (c.cost_per_unit ?? 0) * units +
                      (c.cost_per_m2 ?? 0) * (area || 0) +
                      (c.cost_eur ?? 0) +
                      (c.pauschal_eur ?? 0)
                    );
                  }, 0)
                )}
              </span>
            </li>
          </ul>
          <div className="mt-1 text-[10px] text-wichtel-500">
            Bottom-Up-Plausibilisierung — der Gesamtpreis kann höher sein durch
            Profi-Margen, Planung, Genehmigung, Reserve.
          </div>
        </details>
      )}

      {measure?.comment && (
        <div className="rounded border-l-2 border-amber-400 bg-amber-50 p-2 text-[11px] leading-snug text-amber-900">
          <div className="font-semibold">Hinweis / Nicht enthalten</div>
          <div className="mt-0.5">{measure.comment}</div>
        </div>
      )}

      {variant.sourceTag === "baupro" && (
        <div className="rounded border-l-2 border-blue-400 bg-blue-50 p-2 text-[11px] leading-snug text-blue-900">
          <div className="font-semibold">Quellen-Herleitung BauPro</div>
          <div className="mt-0.5">
            Ist-Preis aus BauPro-Angebot Oktober 2022, eskaliert um{" "}
            <b>+15 % Baupreisindex 2022→2026</b> (Q1 2026 Baupreisindex
            Hochbau). Alpin-Zuschläge sind in den Original-Preisen oft schon
            enthalten — deshalb wird der Berg-Zuschlag hier konservativ
            trotzdem angewendet, kann aber leicht doppelt gerechnet sein.
          </div>
        </div>
      )}

      {variant.sourceTag === "gruppe" && (
        <div className="rounded border-l-2 border-teal-400 bg-teal-50 p-2 text-[11px] leading-snug text-teal-900">
          <div className="font-semibold">Quellen-Herleitung Gruppe</div>
          <div className="mt-0.5">
            Selbst-recherchierter Preis aus der Gruppen-Eigenkalkulation
            Februar 2026 (<code>data/offers/gruppe-2026.json</code>). Material
            und Arbeit getrennt — Eigenleistung teilweise schon implizit
            eingerechnet. Tendenziell näher am Low-Band.
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCell({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "ok" | "warn" | "danger";
}) {
  const toneCls =
    tone === "ok"
      ? "text-emerald-700"
      : tone === "warn"
      ? "text-amber-700"
      : tone === "danger"
      ? "text-red-700"
      : "text-wichtel-900";
  return (
    <div className="px-3 py-2">
      <div className="text-xs font-medium uppercase tracking-wide text-wichtel-600">
        {label}
      </div>
      <div className={cn("mt-0.5 text-lg font-semibold tabular-nums", toneCls)}>
        {value}
      </div>
      {hint && <div className="text-xs text-wichtel-500">{hint}</div>}
    </div>
  );
}

function BausteinCard({
  baustein,
  selectedVariantId,
  selectedVariant,
  ctx,
  elShare,
  elRate,
  elMode,
  result,
  onSelect,
}: {
  baustein: Baustein;
  selectedVariantId: string;
  selectedVariant: Variant;
  ctx: CostCtx;
  elShare: number;
  elRate: number;
  elMode: ElMode;
  result: ReturnType<Variant["compute"]>;
  onSelect: (variantId: string) => void;
}) {
  const badge = sourceBadge(selectedVariant.sourceTag);
  const el = applyEigenleistung(
    result.gross,
    result.breakdown,
    elShare,
    elRate
  );
  const net = result.gross - result.foerderung;
  const isNone = selectedVariant.sourceTag === "none";
  // Kollabiert bei "keine Maßnahme" per Default — User kann manuell öffnen.
  const [userExpanded, setUserExpanded] = useState(false);
  const expanded = !isNone || userExpanded;

  return (
    <div
      className={cn(
        "card overflow-hidden transition-shadow",
        isNone
          ? "border-wichtel-200 opacity-80"
          : "border-wichtel-300 shadow-sm"
      )}
    >
      <button
        type="button"
        onClick={() => setUserExpanded((x) => !x)}
        className="card-header flex w-full flex-col items-stretch gap-2 !py-3 text-left transition-colors hover:bg-wichtel-50"
        aria-expanded={expanded}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <ChevronDown
                className={cn(
                  "h-4 w-4 flex-shrink-0 text-wichtel-500 transition-transform",
                  expanded ? "rotate-0" : "-rotate-90"
                )}
              />
              <span
                className={cn(
                  "font-semibold",
                  isNone ? "text-wichtel-600" : "text-wichtel-900"
                )}
              >
                {baustein.title}
              </span>
              {selectedVariant.recommended && (
                <span className="pill-ok flex items-center gap-1">
                  <Check className="h-3 w-3" />
                  empfohlen
                </span>
              )}
              {selectedVariant.warning && (
                <span className="pill-warn flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  Achtung
                </span>
              )}
              {isNone && (
                <span className="rounded bg-wichtel-100 px-1.5 py-0.5 text-[10px] font-medium text-wichtel-600">
                  inaktiv
                </span>
              )}
            </div>
            {baustein.subtitle && (
              <div className="ml-6 text-xs text-wichtel-600">
                {baustein.subtitle}
              </div>
            )}
          </div>
          <div className="text-right">
            {isNone ? (
              <div className="text-xs italic text-wichtel-500">
                keine Maßnahme
              </div>
            ) : (
              <>
                <div className="text-sm font-semibold tabular-nums text-wichtel-900">
                  {formatEuro(result.gross)}
                </div>
                {result.foerderung > 0 && (
                  <div className="text-xs tabular-nums text-emerald-700">
                    − {formatEuro(result.foerderung)} Förd.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        {!isNone && (
          <div className="ml-6 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "rounded px-1.5 py-0.5 font-medium",
                  badge.cls
                )}
              >
                {badge.label}
              </span>
              <span className="truncate text-wichtel-700">
                {selectedVariant.label}
              </span>
            </div>
          </div>
        )}
      </button>

      {/* Body — nur wenn aktiv oder manuell aufgeklappt */}
      {expanded && (
      <div className="card-body space-y-3 !py-3">
        <p className="text-xs text-wichtel-700">{baustein.description}</p>
        {baustein.helpText && (
          <div className="rounded bg-wichtel-50 p-2 text-[11px] text-wichtel-600">
            {baustein.helpText}
          </div>
        )}

        {/* Varianten-Liste */}
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wide text-wichtel-600">
            Varianten vergleichen ({baustein.variants.length})
          </div>
          {baustein.variants.map((v) => {
            const r = v.compute(ctx);
            const active = v.id === selectedVariantId;
            const vBadge = sourceBadge(v.sourceTag);
            return (
              <div
                key={v.id}
                className={cn(
                  "rounded-lg border transition",
                  active
                    ? "border-wichtel-600 bg-wichtel-50"
                    : "border-wichtel-200 bg-white hover:border-wichtel-400"
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelect(v.id)}
                  className="flex w-full items-start gap-2 px-3 py-2 text-left"
                >
                  <div className="mt-1">
                    <div
                      className={cn(
                        "h-4 w-4 rounded-full border-2",
                        active
                          ? "border-wichtel-700 bg-wichtel-700"
                          : "border-wichtel-300"
                      )}
                    >
                      {active && (
                        <div className="h-full w-full rounded-full bg-white" style={{ transform: "scale(0.4)" }} />
                      )}
                    </div>
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 text-[10px] font-medium",
                          vBadge.cls
                        )}
                      >
                        {vBadge.label}
                      </span>
                      {v.recommended && (
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800">
                          empfohlen
                        </span>
                      )}
                      {v.warning && (
                        <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-medium text-red-800">
                          Achtung
                        </span>
                      )}
                      {v.badges?.map((b) => (
                        <span
                          key={b}
                          className="rounded bg-wichtel-100 px-1.5 py-0.5 text-[10px] text-wichtel-700"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                    <div className="text-sm font-medium text-wichtel-900">
                      {v.label}
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={cn(
                        "text-sm font-semibold tabular-nums",
                        active ? "text-wichtel-900" : "text-wichtel-700"
                      )}
                    >
                      {formatEuro(r.gross)}
                    </div>
                    {r.foerderung > 0 && (
                      <div className="text-[11px] tabular-nums text-emerald-700">
                        − {formatEuro(r.foerderung)} Förd.
                      </div>
                    )}
                  </div>
                </button>
                {active && (
                  <div className="border-t border-wichtel-100">
                    <details>
                      <summary className="flex cursor-pointer items-center gap-1 px-3 py-2 text-xs font-medium text-wichtel-700 select-none hover:bg-wichtel-50">
                        <ChevronDown className="h-3 w-3" />
                        Formel, Quelle und Hinweise
                      </summary>
                      <div className="space-y-2 border-t border-wichtel-100 bg-white px-3 py-2 text-xs text-wichtel-800">
                        {v.warning && (
                          <div className="flex items-start gap-1 rounded bg-red-50 p-2 text-red-900">
                            <AlertTriangle className="mt-0.5 h-3 w-3 flex-shrink-0" />
                            <span>{v.warning}</span>
                          </div>
                        )}
                        <div>
                          <div className="font-semibold text-wichtel-900">
                            Formel
                          </div>
                          <code className="mt-1 block rounded bg-wichtel-50 px-2 py-1 text-[11px]">
                            {v.formula}
                          </code>
                        </div>
                        {v.formulaDetails && v.formulaDetails.length > 0 && (
                          <div>
                            <div className="font-semibold text-wichtel-900">
                              Rechenweg
                            </div>
                            <ul className="mt-1 space-y-0.5 pl-3">
                              {v.formulaDetails.map((f, i) => (
                                <li key={i} className="list-disc text-[11px]">
                                  {f}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <VariantPriceBreakdown
                          variant={v}
                          ctx={ctx}
                          activeBand={ctx.band}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          {v.pros && v.pros.length > 0 && (
                            <div className="rounded bg-emerald-50 p-2">
                              <div className="font-semibold text-emerald-900">
                                Plus
                              </div>
                              <ul className="mt-1 space-y-0.5 pl-3 text-emerald-900">
                                {v.pros.map((p, i) => (
                                  <li key={i} className="list-disc text-[11px]">
                                    {p}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {v.cons && v.cons.length > 0 && (
                            <div className="rounded bg-amber-50 p-2">
                              <div className="font-semibold text-amber-900">
                                Minus
                              </div>
                              <ul className="mt-1 space-y-0.5 pl-3 text-amber-900">
                                {v.cons.map((p, i) => (
                                  <li key={i} className="list-disc text-[11px]">
                                    {p}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                        {v.notes && (
                          <div className="rounded bg-wichtel-50 p-2 italic text-wichtel-700">
                            {v.notes}
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-3 border-t border-wichtel-100 pt-2 text-[11px] text-wichtel-600">
                          <span>
                            Quelle:{" "}
                            <code className="rounded bg-wichtel-100 px-1">
                              {v.reference}
                            </code>
                          </span>
                          <span>{v.sourceLabel}</span>
                        </div>
                        {elShare > 0 && el.hours > 0 && (
                          <div className="flex items-center justify-between gap-2 rounded bg-wichtel-50 p-2">
                            <span>
                              {elMode === "nachbarschaft"
                                ? "Nachbarschaftshilfe"
                                : elMode === "profi"
                                ? "Profi"
                                : "Eigenleistung"}{" "}
                              bei {Math.round(elShare * 100)} % Slider:
                            </span>
                            <b className="tabular-nums text-emerald-700">
                              − {formatEuro(el.savings)} (~
                              {formatInt(el.hours)} h
                              {el.paid > 0
                                ? `, ${formatEuro(el.paid)} bezahlt`
                                : ""}
                              )
                            </b>
                          </div>
                        )}
                      </div>
                    </details>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer-Recap */}
        {selectedVariant.sourceTag !== "none" && (
          <div className="flex items-center justify-between gap-3 rounded bg-wichtel-50 px-3 py-2 text-xs text-wichtel-700">
            <span>Netto (diese Variante):</span>
            <b className="tabular-nums text-wichtel-900">{formatEuro(net)}</b>
          </div>
        )}
      </div>
      )}
    </div>
  );
}

function FundingPanel({
  perBaustein,
  totalsFunding,
}: {
  perBaustein: Array<{ baustein: Baustein; variant: Variant; result: ReturnType<Variant["compute"]> }>;
  totalsFunding: number;
}) {
  const items = perBaustein.filter(
    (x) => x.result.foerderung > 0 || x.result.fundingBreakdown
  );
  if (items.length === 0) return null;

  return (
    <section className="card border-wichtel-300 bg-wichtel-50">
      <details>
        <summary className="flex cursor-pointer items-center justify-between gap-2 p-4">
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-wichtel-700" />
            <span className="font-semibold text-wichtel-900">
              Förderungs-Details & Formeln
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm text-wichtel-700">
            Σ <b className="tabular-nums text-emerald-700">− {formatEuro(totalsFunding)}</b>
          </div>
        </summary>
        <div className="space-y-3 border-t border-wichtel-200 p-4 text-sm">
          <div className="rounded bg-white p-3 text-xs leading-relaxed">
            <div className="mb-1 font-semibold text-wichtel-900">
              Formel pro Maßnahme
            </div>
            <code className="block">
              förderung = min(kosten × förderquote, förder_deckel)
            </code>
            <div className="mt-2 text-wichtel-700">
              Quoten und Deckel stehen pro Maßnahme in{" "}
              <code className="rounded bg-wichtel-100 px-1">
                data/measures.json
              </code>
              . Details zum Förder-Modell 2026 (Bund, NÖ, Kesseltausch):{" "}
              <code className="rounded bg-wichtel-100 px-1">
                knowledge/foerderungen.md
              </code>
              .
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-wichtel-200 text-left">
                  <th className="py-2 pr-2">Baustein / Variante</th>
                  <th className="py-2 pr-2 text-right">Kosten</th>
                  <th className="py-2 pr-2 text-right">Quote</th>
                  <th className="py-2 pr-2 text-right">Deckel</th>
                  <th className="py-2 pr-2 text-right">Förderung</th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ baustein, variant, result }) => {
                  const fb = result.fundingBreakdown;
                  return (
                    <tr
                      key={baustein.id}
                      className="border-b border-wichtel-100 align-top"
                    >
                      <td className="py-2 pr-2">
                        <div className="font-medium text-wichtel-900">
                          {baustein.title}
                        </div>
                        <div className="text-wichtel-600">
                          {variant.label}
                        </div>
                      </td>
                      <td className="py-2 pr-2 text-right tabular-nums">
                        {formatEuro(fb?.cost ?? result.gross)}
                      </td>
                      <td className="py-2 pr-2 text-right tabular-nums">
                        {fb ? `${(fb.rate * 100).toFixed(0)} %` : "—"}
                      </td>
                      <td className="py-2 pr-2 text-right tabular-nums">
                        {fb?.cap ? formatEuro(fb.cap) : "—"}
                      </td>
                      <td className="py-2 pr-2 text-right tabular-nums text-emerald-700">
                        − {formatEuro(result.foerderung)}
                        {fb?.capApplied && (
                          <div className="text-[10px] text-amber-700">
                            Deckel greift
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-wichtel-100 font-semibold">
                  <td className="py-2 pr-2">Summe</td>
                  <td />
                  <td />
                  <td />
                  <td className="py-2 pr-2 text-right tabular-nums text-emerald-700">
                    − {formatEuro(totalsFunding)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="text-[11px] text-wichtel-600">
            Caveats: Bei hoher Eigenleistung wird die Förderung im Rechner
            <b> nicht</b> reduziert — in der Realität sind selbst erbrachte
            Stunden meist nicht förderfähig. Bei WEG-Vervielfachung (mehrere
            Tops) können sich Deckel pro Einheit multiplizieren.
          </div>
        </div>
      </details>
    </section>
  );
}

function OfferExtraPanel({
  allItems,
  selected,
  onToggle,
}: {
  allItems: OfferItem[];
  selected: Set<string>;
  onToggle: (id: string) => void;
}) {
  const byOffer = new Map<
    string,
    { label: string; sections: Map<string, OfferItem[]> }
  >();
  for (const o of allItems) {
    if (!byOffer.has(o.offerId)) {
      byOffer.set(o.offerId, {
        label: o.offerLabel,
        sections: new Map(),
      });
    }
    const group = byOffer.get(o.offerId)!;
    if (!group.sections.has(o.section)) group.sections.set(o.section, []);
    group.sections.get(o.section)!.push(o);
  }
  const sel = Array.from(selected)
    .map((id) => allItems.find((o) => o.id === id))
    .filter((o): o is OfferItem => !!o);
  const selTotal = sel.reduce((s, o) => s + o.total_eur, 0);

  return (
    <section className="card border-wichtel-200">
      <details>
        <summary className="flex cursor-pointer items-center justify-between gap-2 p-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-wichtel-700" />
            <span className="font-semibold text-wichtel-900">
              Zusatzposten aus Angeboten ({selected.size} gewählt)
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm text-wichtel-700">
            Σ{" "}
            <b className="tabular-nums text-wichtel-900">
              {formatEuro(selTotal)}
            </b>
          </div>
        </summary>
        <div className="border-t border-wichtel-100 p-4 text-sm">
          <p className="mb-3 text-xs text-wichtel-600">
            Wenn die Bausteine oben nicht ausreichen: hier sind alle
            Einzelposten aus dem BauPro-Angebot und der Gruppen-Kalkulation
            direkt wählbar. Diese Summen werden <b>1:1</b> zum Brutto-Invest
            addiert — ohne Berg-Zuschlag (Preise sind bereits angepasst), ohne
            Eigenleistung/Förderung.
          </p>
          {Array.from(byOffer.entries()).map(([offerId, group]) => (
            <details key={offerId} className="mb-3 rounded border border-wichtel-100">
              <summary className="cursor-pointer bg-wichtel-50 px-3 py-2 text-sm font-medium text-wichtel-900">
                {group.label}
              </summary>
              <div className="divide-y divide-wichtel-100">
                {Array.from(group.sections.entries()).map(([sec, items]) => (
                  <div key={sec}>
                    <div className="bg-wichtel-50/60 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-wichtel-600">
                      {sec}
                    </div>
                    <ul className="divide-y divide-wichtel-50">
                      {items.map((o) => {
                        const checked = selected.has(o.id);
                        return (
                          <li
                            key={o.id}
                            onClick={() => onToggle(o.id)}
                            className={cn(
                              "flex cursor-pointer items-start gap-3 px-3 py-2",
                              checked ? "bg-wichtel-50" : "hover:bg-wichtel-50/50"
                            )}
                          >
                            <input
                              type="checkbox"
                              readOnly
                              checked={checked}
                              className="mt-1 h-4 w-4 rounded border-wichtel-300"
                            />
                            <div className="flex-1 text-xs">
                              <div className="font-medium text-wichtel-900">
                                {o.name}
                              </div>
                              {o.description && (
                                <div className="line-clamp-2 text-wichtel-600">
                                  {o.description}
                                </div>
                              )}
                            </div>
                            <div className="text-right text-xs">
                              <div className="font-semibold tabular-nums text-wichtel-900">
                                {formatEuro(o.total_eur)}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      </details>
    </section>
  );
}
