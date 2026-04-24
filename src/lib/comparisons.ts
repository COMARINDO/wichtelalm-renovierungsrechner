/**
 * Bausteine & Varianten-Vergleich für den Szenario-Rechner.
 *
 * Ein BAUSTEIN ist eine Sanierungs-Entscheidung (z.B. "Blockwand dämmen").
 * Pro Baustein gibt es mehrere VARIANTEN aus unterschiedlichen Quellen
 * (measures.json, baupro-2022.json, gruppe-2026.json, oder "keine").
 * Der User wählt je Baustein genau EINE Variante.
 *
 * Kosten & Förderung werden live berechnet — wenn sich die JSON ändert,
 * sind die Zahlen hier sofort konsistent.
 */

import {
  measures,
  measuresById,
  measureCost,
  measureFunding,
  measureFundingBreakdown,
  getMeasureCostBreakdown,
  baupro,
  gruppe,
  type Measure,
  type CostBreakdown,
  type FundingBreakdown,
} from "./data";

// ---------- Types ----------

export type Band = "low" | "mid" | "high";
export type SourceTag = "measures" | "baupro" | "gruppe" | "none" | "custom";

export interface CostCtx {
  band: Band;
  bergFactor: number;
}

export interface VariantCost {
  low: number;
  mid: number;
  high: number;
}

export interface VariantResult {
  gross: number;
  foerderung: number;
  energySaved_kWh_a: number;
  annualSaving_eur: number;
  co2Saved_kg_a: number;
  breakdown: CostBreakdown;
  fundingBreakdown?: FundingBreakdown;
}

export interface Variant {
  id: string;
  label: string;
  shortLabel?: string;
  sourceTag: SourceTag;
  sourceLabel: string;
  recommended?: boolean;
  warning?: string;
  badges?: string[];
  pros?: string[];
  cons?: string[];
  notes?: string;
  formula: string;
  formulaDetails?: string[];
  reference: string;
  measureIds?: string[];
  compute: (ctx: CostCtx) => VariantResult;
}

export interface Baustein {
  id: string;
  group: "huelle" | "heiz" | "ausbau" | "strom" | "wasser" | "kauf" | "sonst";
  groupLabel: string;
  title: string;
  subtitle?: string;
  description: string;
  defaultVariantId: string;
  variants: Variant[];
  helpText?: string;
}

// ---------- Helpers ----------

function zeroBreakdown(): CostBreakdown {
  return { material_share: 0, labor_share: 0, eigenleistung_potential_share: 0 };
}

function zeroResult(): VariantResult {
  return {
    gross: 0,
    foerderung: 0,
    energySaved_kWh_a: 0,
    annualSaving_eur: 0,
    co2Saved_kg_a: 0,
    breakdown: zeroBreakdown(),
  };
}

/** Variante, die "Keine Maßnahme / Bestand bleibt" repräsentiert. */
function noneVariant(id: string, cons?: string[]): Variant {
  return {
    id,
    label: "Keine Maßnahme — Bestand bleibt",
    sourceTag: "none",
    sourceLabel: "—",
    formula: "0 €",
    reference: "—",
    cons,
    compute: () => zeroResult(),
  };
}

function measureVariant(
  id: string,
  opts: {
    measureId: string;
    label?: string;
    shortLabel?: string;
    recommended?: boolean;
    badges?: string[];
    pros?: string[];
    cons?: string[];
    notes?: string;
    warning?: string;
    applyBerg?: boolean;
  }
): Variant {
  const m: Measure | undefined = measuresById[opts.measureId];
  if (!m) {
    return {
      id,
      label: opts.label ?? `[fehlt] ${opts.measureId}`,
      sourceTag: "measures",
      sourceLabel: "data/measures.json",
      formula: `Measure "${opts.measureId}" nicht gefunden`,
      reference: `data/measures.json#${opts.measureId}`,
      measureIds: [opts.measureId],
      compute: () => zeroResult(),
    };
  }
  const applyBerg = opts.applyBerg ?? true;
  const label = opts.label ?? m.name;
  const area = m.scope?.area_m2_estimate;
  const unitCost = m.unitCost_eur_per_m2?.mid;
  const totalMid = m.totalCost_eur_estimate?.mid ?? 0;

  const formulaDetails: string[] = [];
  if (area && unitCost) {
    formulaDetails.push(
      `Fläche ${area} m² × ${unitCost} €/m² (mid-Band) = ${Math.round(area * unitCost).toLocaleString("de-AT")} €`
    );
  }
  if (m.components && m.components.length > 0) {
    const compSum = m.components.reduce((s, c) => {
      const perUnit = c.cost_per_unit ?? 0;
      const perM2 = c.cost_per_m2 ?? 0;
      const pauschal = c.pauschal_eur ?? 0;
      const fix = c.cost_eur ?? 0;
      const units = c.units ?? 1;
      return s + fix + pauschal + perUnit * units + perM2 * (area ?? 0);
    }, 0);
    if (compSum > 0)
      formulaDetails.push(
        `Σ Komponenten ~ ${Math.round(compSum).toLocaleString("de-AT")} €`
      );
  }
  if (applyBerg) {
    const bergF = measures.bergZuschlagFactor ?? 1.03;
    const bergPct = Math.round((bergF - 1) * 100);
    formulaDetails.push(
      `× Berg-Zuschlag (${bergF.toString().replace(".", ",")} = +${bergPct} % bei 950 m Seehöhe, falls aktiviert)`
    );
  }
  if (m.foerdergrad_estimate) {
    const cap = m.foerderung_max_eur;
    formulaDetails.push(
      `Förderung: min(Kosten × ${Math.round(m.foerdergrad_estimate * 1000) / 10}%${
        cap ? `, Deckel ${cap.toLocaleString("de-AT")} €` : ""
      })`
    );
  }

  const baseFormula = area && unitCost
    ? `${area} m² × ${unitCost} €/m² = ${Math.round(area * unitCost).toLocaleString("de-AT")} € (mid)`
    : `mid ${totalMid.toLocaleString("de-AT")} €`;

  return {
    id,
    label,
    shortLabel: opts.shortLabel,
    sourceTag: "measures",
    sourceLabel: "data/measures.json (kalibriert April 2026)",
    recommended: opts.recommended,
    badges: opts.badges,
    pros: opts.pros,
    cons: opts.cons,
    notes: opts.notes ?? m.comment,
    warning: opts.warning,
    formula: baseFormula,
    formulaDetails,
    reference: `measures.json#${m.id}`,
    measureIds: [m.id],
    compute: ({ band, bergFactor }) => {
      const f = applyBerg ? bergFactor : 1;
      const cost = measureCost(m, band) * f;
      const fund = measureFunding(m, band) * f;
      const b = getMeasureCostBreakdown(m);
      const fb = measureFundingBreakdown(m, band);
      return {
        gross: cost,
        foerderung: fund,
        energySaved_kWh_a: m.energyReduction_kWh_a ?? 0,
        annualSaving_eur: m.annualRunningCostReduction_eur ?? 0,
        co2Saved_kg_a: m.co2_reduction_kg_a ?? 0,
        breakdown: b,
        fundingBreakdown: {
          ...fb,
          cost: fb.cost * f,
          rawCalculated: fb.rawCalculated * f,
          final: fb.final * f,
          sources: fb.sources.map((s) => ({
            ...s,
            amount_eur: s.amount_eur * f,
          })),
        },
      };
    },
  };
}

/** Mehrere Maßnahmen zu einer Variante zusammenfassen (z.B. für EG-Ausbau + Block-Dämmung). */
function combinedMeasureVariant(
  id: string,
  opts: {
    measureIds: string[];
    label: string;
    shortLabel?: string;
    recommended?: boolean;
    badges?: string[];
    pros?: string[];
    cons?: string[];
    notes?: string;
    warning?: string;
    applyBerg?: boolean;
  }
): Variant {
  const applyBerg = opts.applyBerg ?? true;
  const ms: Measure[] = opts.measureIds
    .map((id) => measuresById[id])
    .filter((m): m is Measure => !!m);
  const missing = opts.measureIds.filter((id) => !measuresById[id]);

  return {
    id,
    label: opts.label,
    shortLabel: opts.shortLabel,
    sourceTag: "measures",
    sourceLabel: `data/measures.json (${ms.length} Maßnahmen kombiniert)`,
    recommended: opts.recommended,
    badges: opts.badges,
    pros: opts.pros,
    cons: opts.cons,
    notes: opts.notes,
    warning: opts.warning ?? (missing.length > 0 ? `Fehlende IDs: ${missing.join(", ")}` : undefined),
    formula: `Σ ${ms.map((m) => m.id).join(" + ")}`,
    formulaDetails: ms.map(
      (m) =>
        `${m.id}: mid ${(m.totalCost_eur_estimate?.mid ?? 0).toLocaleString("de-AT")} €`
    ),
    reference: ms.map((m) => `measures.json#${m.id}`).join(", "),
    measureIds: ms.map((m) => m.id),
    compute: ({ band, bergFactor }) => {
      const f = applyBerg ? bergFactor : 1;
      let gross = 0;
      let fund = 0;
      let eSaved = 0;
      let annualSaved = 0;
      let co2Saved = 0;
      let wMaterial = 0;
      let wLabor = 0;
      let wEl = 0;
      for (const m of ms) {
        const c = measureCost(m, band) * f;
        const fu = measureFunding(m, band) * f;
        const b = getMeasureCostBreakdown(m);
        gross += c;
        fund += fu;
        eSaved += m.energyReduction_kWh_a ?? 0;
        annualSaved += m.annualRunningCostReduction_eur ?? 0;
        co2Saved += m.co2_reduction_kg_a ?? 0;
        wMaterial += c * b.material_share;
        wLabor += c * b.labor_share;
        wEl += c * b.labor_share * b.eigenleistung_potential_share;
      }
      const breakdown: CostBreakdown =
        gross > 0
          ? {
              material_share: wMaterial / gross,
              labor_share: wLabor / gross,
              eigenleistung_potential_share: wLabor > 0 ? wEl / wLabor : 0,
            }
          : zeroBreakdown();
      return {
        gross,
        foerderung: fund,
        energySaved_kWh_a: eSaved,
        annualSaving_eur: annualSaved,
        co2Saved_kg_a: co2Saved,
        breakdown,
      };
    },
  };
}

// --- BauPro-Positionen ---

interface BauProPos {
  pos: number;
  section: string;
  name: string;
  description?: string;
  quantity?: number;
  unit?: string;
  unitPrice_eur?: number;
  total_eur: number;
}

const BAUPRO_POSITIONS: BauProPos[] =
  (baupro as unknown as { positions: BauProPos[] }).positions ?? [];
const BAUPRO_ESCALATION_RATE =
  (baupro as unknown as { escalation_to_2026?: { rate?: number } })
    .escalation_to_2026?.rate ?? 0.15;

function bauproPositionsByIds(posIds: number[]): BauProPos[] {
  return posIds
    .map((n) => BAUPRO_POSITIONS.find((p) => p.pos === n))
    .filter((p): p is BauProPos => !!p);
}

function bauproVariant(
  id: string,
  opts: {
    posIds: number[];
    label: string;
    shortLabel?: string;
    recommended?: boolean;
    badges?: string[];
    pros?: string[];
    cons?: string[];
    notes?: string;
    warning?: string;
    /** Split Material/Labor wenn BauPro keine Angabe macht */
    breakdown?: CostBreakdown;
    /** Berg-Zuschlag anwenden? BauPro hat schon 5 % geogr. Zuschlag, wir setzen zusätzlich 15 % extra wenn bergFactor aktiv → realistisch. */
    applyBerg?: boolean;
  }
): Variant {
  const positions = bauproPositionsByIds(opts.posIds);
  const escalation = 1 + BAUPRO_ESCALATION_RATE;
  const sumBase = positions.reduce((s, p) => s + p.total_eur, 0);
  const escalatedMid = sumBase * escalation;
  const applyBerg = opts.applyBerg ?? false;
  const breakdown: CostBreakdown = opts.breakdown ?? {
    material_share: 0.45,
    labor_share: 0.55,
    eigenleistung_potential_share: 0.1,
    note: "BauPro ist schlüsselfertig kalkuliert — EL-Potenzial gering.",
  };

  return {
    id,
    label: opts.label,
    shortLabel: opts.shortLabel,
    sourceTag: "baupro",
    sourceLabel: `BauPro-Angebot 04.10.2022 (eskaliert +${Math.round(
      BAUPRO_ESCALATION_RATE * 100
    )} % auf 2026)`,
    recommended: opts.recommended,
    badges: opts.badges,
    pros: opts.pros,
    cons: opts.cons,
    notes: opts.notes,
    warning: opts.warning,
    formula: `Σ BauPro-Pos. ${opts.posIds.join("+")} = ${sumBase.toLocaleString(
      "de-AT"
    )} € (2022) × ${escalation.toFixed(2)} = ${Math.round(
      escalatedMid
    ).toLocaleString("de-AT")} € (2026)`,
    formulaDetails: positions.map(
      (p) =>
        `Pos ${p.pos} "${p.name}": ${p.quantity ?? ""} ${p.unit ?? ""} × ${
          p.unitPrice_eur?.toLocaleString("de-AT") ?? "—"
        } €/Einh. = ${p.total_eur.toLocaleString("de-AT")} € (2022)`
    ),
    reference: `baupro-2022.json#positions ${opts.posIds.join(",")}`,
    compute: ({ bergFactor }) => {
      const f = applyBerg ? bergFactor : 1;
      const gross = escalatedMid * f;
      return {
        gross,
        foerderung: 0,
        energySaved_kWh_a: 0,
        annualSaving_eur: 0,
        co2Saved_kg_a: 0,
        breakdown,
      };
    },
  };
}

// --- Gruppen-Positionen ---

interface GruppeItem {
  id: string;
  active?: boolean;
  posten: string;
  beschreibung?: string;
  material_eur?: number;
  labor_eur?: number;
  qty?: number;
  area_m2?: number;
  eigenleistung_geeignet?: boolean;
  note?: string;
}
interface GruppeSection {
  label: string;
  items: GruppeItem[];
  sectionNote?: string;
}

const GRUPPE_SECTIONS: Record<string, GruppeSection> =
  (gruppe as unknown as { sections?: Record<string, GruppeSection> })
    .sections ?? {};

function gruppeItems(sectionKey: string, itemIds: string[]): GruppeItem[] {
  const sec = GRUPPE_SECTIONS[sectionKey];
  if (!sec) return [];
  return itemIds
    .map((id) => sec.items.find((i) => i.id === id))
    .filter((i): i is GruppeItem => !!i);
}

function gruppeVariant(
  id: string,
  opts: {
    sectionKey: string;
    itemIds: string[];
    label: string;
    shortLabel?: string;
    recommended?: boolean;
    badges?: string[];
    pros?: string[];
    cons?: string[];
    notes?: string;
    warning?: string;
    applyBerg?: boolean;
  }
): Variant {
  const items = gruppeItems(opts.sectionKey, opts.itemIds);
  const material = items.reduce((s, i) => s + (i.material_eur ?? 0), 0);
  const labor = items.reduce((s, i) => s + (i.labor_eur ?? 0), 0);
  const total = material + labor;
  const elShare = items.some((i) => i.eigenleistung_geeignet) ? 0.5 : 0.2;
  const breakdown: CostBreakdown = total > 0
    ? {
        material_share: material / total,
        labor_share: labor / total,
        eigenleistung_potential_share: elShare,
        note: "Gruppen-Kalkulation trennt Material/Arbeit explizit — EL-Potenzial höher wenn die Gruppe geeignet selbst arbeitet.",
      }
    : zeroBreakdown();
  const applyBerg = opts.applyBerg ?? false;

  return {
    id,
    label: opts.label,
    shortLabel: opts.shortLabel,
    sourceTag: "gruppe",
    sourceLabel: "Gruppen-Kalkulation 2026 (eigene Recherche)",
    recommended: opts.recommended,
    badges: opts.badges,
    pros: opts.pros,
    cons: opts.cons,
    notes: opts.notes,
    warning: opts.warning,
    formula: `Σ Gruppe ${opts.sectionKey}/${opts.itemIds.join("+")} = ${
      material.toLocaleString("de-AT")
    } € Material + ${labor.toLocaleString("de-AT")} € Arbeit = ${total.toLocaleString(
      "de-AT"
    )} €`,
    formulaDetails: items.map(
      (i) =>
        `${i.posten}: ${(i.material_eur ?? 0).toLocaleString("de-AT")} € Material + ${(
          i.labor_eur ?? 0
        ).toLocaleString("de-AT")} € Arbeit${i.note ? ` — ${i.note}` : ""}`
    ),
    reference: `gruppe-2026.json#sections.${opts.sectionKey}`,
    compute: ({ bergFactor }) => {
      const f = applyBerg ? bergFactor : 1;
      return {
        gross: total * f,
        foerderung: 0,
        energySaved_kWh_a: 0,
        annualSaving_eur: 0,
        co2Saved_kg_a: 0,
        breakdown,
      };
    },
  };
}

// ---------- Bausteine ----------

export const BAUSTEINE: Baustein[] = [
  // ========== HÜLLE ==========
  {
    id: "blockwand",
    group: "huelle",
    groupLabel: "Hülle & Thermik",
    title: "Blockwand-Außenwände (Holz-Teil, ca. 170 m²)",
    subtitle: "EG + DG Blockbau-Fassade",
    description:
      "Das Blockbohlen-Mauerwerk ist bauphysikalisch sensibel. Die Wahl zwischen Außen- und Innendämmung bestimmt, ob das Holz trocken bleibt.",
    defaultVariantId: "keine",
    helpText:
      "Bestand: 17 cm Massiv-Holzbohlen, U-Wert ca. 0,6 W/m²K. Ziel nach Sanierung: U ≤ 0,20 W/m²K.",
    variants: [
      noneVariant("keine", [
        "HWB bleibt hoch — Heizkosten steigen weiter",
        "Holz-Bohlen werden thermisch stark belastet (Taupunkt innen)",
      ]),
      measureVariant("measures-aussen-vhf", {
        measureId: "m-aw-block-aussend-vorhang",
        label: "Außendämmung hinterlüftet — Holzfaser + Lärchenschalung",
        shortLabel: "Außen hinterlüftet (empfohlen)",
        recommended: true,
        badges: ["beste Bauphysik", "kein Raumverlust"],
        pros: [
          "Diffusionsoffen, Holz kann nach außen austrocknen",
          "Kein Wohnflächen-Verlust",
          "Optisch konsistent mit Alm-Ästhetik (neue Lärche)",
          "Gut eigenleistungsgeeignet (Lattung, Dämmungs-Verlegung)",
        ],
        cons: [
          "Höhere Kosten als Innendämmung (~13 k mehr)",
          "Gerüst nötig (hoher Anteil Fassadenhöhe)",
        ],
      }),
      gruppeVariant("gruppe-aussen", {
        sectionKey: "therm",
        itemIds: ["therm-block-ausfassade"],
        label: "Gruppen-Kalkulation Außendämmung (schlanker gerechnet)",
        shortLabel: "Außen (Gruppen-Kalk)",
        badges: ["eigene Recherche"],
        pros: [
          "Material + Arbeit getrennt ausgewiesen (je 17 k)",
          "50/50-Split, gut für EL-Planung",
        ],
        cons: [
          "Preisannahme 200 €/m² — könnte bei Alpin-Lage knapp werden (measures: 280 €/m² mid)",
        ],
        notes:
          "Dieselbe Maßnahme wie measures-aussen-vhf, nur ~28 % günstiger gerechnet. Realistisch liegt das Delta zwischen den beiden Ansätzen — Wahl hier vor allem eine Frage der Preis-Erwartung.",
      }),
      bauproVariant("baupro-innen", {
        posIds: [3, 8],
        label: "Innendämmung Steinwolle + Dampfbremse + GKPL (BauPro-Variante)",
        shortLabel: "Innen Steinwolle (BauPro, heikel)",
        warning:
          "Bei Blockholz bauphysikalisch riskant: Tauwasser hinter der Dampfbremse, Holz kann nicht austrocknen, Schimmelgefahr.",
        cons: [
          "Wohnflächen-Verlust ~30 cm pro Wandlänge",
          "Tauwasser-Risiko, Schimmel hinter Dampfbremse",
          "Von der Gruppe 2026-04-23 ausdrücklich abgelehnt",
        ],
        pros: ["Günstig (ca. 23 k netto)"],
      }),
    ],
  },
  {
    id: "massivwand",
    group: "huelle",
    groupLabel: "Hülle & Thermik",
    title: "Massiv-Fassade West-Anbau (Ziegel, ca. 250 m²)",
    description:
      "Der West-Anbau ist gemauert. WDVS ist hier baubiologisch unproblematisch.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine", [
        "U-Wert bleibt ~0,9 W/m²K — weiter hoher Heizbedarf West",
        "Wenn später Räume West genutzt werden (Küche, Bad), Gerüst 2× aufzustellen → teurer",
      ]),
      measureVariant("measures-wdvs", {
        measureId: "m-aw-massiv-wdvs",
        label: "WDVS 18 cm EPS + Putz",
        shortLabel: "WDVS (empfohlen)",
        recommended: true,
        pros: [
          "Standardlösung für Ziegel-Massivbau",
          "Günstig pro m² (ca. 160 €/m² mid)",
        ],
        cons: [
          "EPS ist nicht diffusionsoffen — aber bei Massivbau unkritisch",
          "Optischer Bruch zum Blockhaus-Teil",
        ],
      }),
      gruppeVariant("gruppe-wdvs", {
        sectionKey: "therm",
        itemIds: ["therm-egwest-wdvs"],
        label: "Gruppen-Kalkulation WDVS (realistisch)",
        shortLabel: "WDVS (Gruppe)",
        notes:
          "Material 60 €/m² + Arbeit 100 €/m² = 160 €/m² — deckt sich mit Measures-mid.",
      }),
      bauproVariant("baupro-wdvs", {
        posIds: [14],
        label: "WDVS BauPro (Pos 14, Massivbau EG+DG)",
        shortLabel: "WDVS (BauPro)",
        notes: "BauPro rechnet hier 22.000 € 2022 = ~25.300 € 2026 eskaliert.",
      }),
    ],
  },
  {
    id: "dach",
    group: "huelle",
    groupLabel: "Hülle & Thermik",
    title: "Dachschrägen-Dämmung",
    description:
      "Zwischensparrendämmung mit Dampfbremse + Innenbekleidung — gesamtes DG oder nur der Blockbau-Ostteil.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine", ["DG bleibt unbewohnbar im Winter"]),
      measureVariant("measures-zwsparrend", {
        measureId: "m-dach-zwsparrend",
        label: "Zwischensparren Mineralwolle 22 cm + Dampfbremse + OSB + GKP (gesamt ~240 m²)",
        shortLabel: "Mineralwolle gesamt",
        recommended: true,
      }),
      measureVariant("measures-zwsparrend-block-nur", {
        measureId: "m-dach-zwsparrend-block-nur",
        label: "Nur Blockbau — Dachschräge ca. 130 m² (Ost-Satteldach)",
        shortLabel: "nur Block-Schräge",
        badges: ["Teilpaket"],
        pros: ["Günstiger und fokussiert, wenn West-Pultdach unverändert bleibt"],
        cons: ["West-DG bleibt thermisch schwächer, falls dort genutzt"],
        notes: "Fläche Richtwert — mit Dachvermessung verfeinern.",
      }),
      bauproVariant("baupro-dach", {
        posIds: [9],
        label: "BauPro Dachdämmung (nur Schrägdach-Anteil)",
        shortLabel: "BauPro Schrägdach",
        warning:
          "BauPro-Pos 9 deckt nur 116 m² (Schrägdach-Anteil) ab, nicht die komplette Dachfläche. Für volle Sanierung muss noch Pos 15 (Sichtholzschalung WDF) kombiniert werden.",
        notes:
          "BauPro rechnet 116 m² × 120 € = 13.920 € 2022 = 16.000 € 2026 eskaliert.",
      }),
    ],
  },
  {
    id: "kellerdecke",
    group: "huelle",
    groupLabel: "Hülle & Thermik",
    title: "Kellerdecke unterseitig dämmen",
    description:
      "Dämmplatten an die Unterseite der Kellerdecke montieren — günstig, kein Wohnflächen-Verlust.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine"),
      measureVariant("measures-kellerdecke", {
        measureId: "m-kellerdecke",
        label: "Kellerdecke 16 cm EPS unterseitig",
        recommended: true,
        pros: ["Günstig pro m² (~30–45 €/m²)", "Hervorragend für Eigenleistung"],
      }),
    ],
  },
  {
    id: "fenster",
    group: "huelle",
    groupLabel: "Hülle & Thermik",
    title: "Fenstertausch",
    subtitle: "20 Fenster/Türen, ca. 32 m² Öffnungsfläche",
    description:
      "Bestand: 2-fach-Verglasung Bj. 1992–2015, gemischt. Ziel: Uw 0,85 oder besser. Holz-Alu (innen Lärche, außen Alu) ist die Gruppen-Entscheidung.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine", ["HWB bleibt hoch, Luftundichtigkeiten bleiben"]),
      measureVariant("measures-3fach", {
        measureId: "m-fenstertausch-3fach",
        label: "1:1 Tausch auf Holz-Alu 3-fach Uw 0,85",
        shortLabel: "Holz-Alu 3-fach (empfohlen)",
        recommended: true,
        pros: [
          "Innen Lärche passt zur Alm-Ästhetik",
          "Außen Alu wartungsfrei (wichtig auf 950 m)",
        ],
      }),
      gruppeVariant("gruppe-bodentief", {
        sectionKey: "fenster",
        itemIds: [
          "fn-block-bodentief",
          "fn-block-300",
          "tr-block",
          "fn-egw-bodentief",
          "fn-egw-100",
          "fn-egw-140",
          "fn-egw-wc",
          "tr-egw-160",
          "fn-einbau-arbeit",
        ],
        label: "Gruppen-Variante: 7 Fenster bodentief verlängern (Oberkante bleibt)",
        shortLabel: "Bodentief (Gruppe)",
        badges: ["bessere Wohnqualität"],
        pros: [
          "Lichteinfall & Raumgefühl deutlich besser",
          "Keine Statik-Änderung nötig (Oberkante bleibt)",
        ],
        cons: ["~3× teurer als Basis-Kunststoff", "50 k mehr als 1:1-Holz-Alu-Tausch"],
        notes:
          "Aufschlag ~1.800 € pro bodentieflem Fenster. Statik unverändert, nur Brüstung entfernen.",
      }),
      gruppeVariant("gruppe-block-bodentief-komplett", {
        sectionKey: "fenster",
        itemIds: [
          "fn-block-bodentief",
          "fn-block-300",
          "tr-block",
          "fn-block-einbau",
          "fn-dg-block-wind",
        ],
        label: "Nur Blockhaus: alle Fenster bodentief + 2 Außentüren + 1 Fenster DG Block",
        shortLabel: "Block bodentief",
        badges: ["ohne EG-West"],
        pros: [
          "Alle Block-Öffnungen bis zum Fußboden (Oberkante unverändert)",
          "DG-Block-Fenster separat ausgewiesen",
        ],
        cons: ["EG-West und WC-Kleinfenster nicht enthalten"],
        notes: "Gruppen-Materialzeilen; Einbau als Anteil für 7 Block-Öffnungen. Bei anderer Öffnungszahl anpassen.",
      }),
      bauproVariant("baupro-kunststoff-eg", {
        posIds: [2, 7],
        label: "BauPro Aufpreis Holz statt Kunststoff (EG+DG)",
        shortLabel: "BauPro Holz-Aufpreis",
        notes:
          "BauPro rechnet Basisausbau mit Kunststoff-Fenstern (in Pos 1/6 enthalten), Holz nur als Aufpreis 550 €/m². Diese Variante ist nur der Aufpreis — wenn du den Vollausbau BauPro wählst, sind die Kunststoff-Fenster dort schon drin.",
      }),
    ],
  },

  // ========== HEIZUNG ==========
  {
    id: "heizung",
    group: "heiz",
    groupLabel: "Heizung & Warmwasser",
    title: "Wärmeerzeuger (Öl → alternativ)",
    subtitle: "Öl-Kessel Bj. 1978–94, 34,9 kW — muss raus",
    description:
      "Auf 950 m Seehöhe liegt die korrigierte Heizlast bei ~45 kW. Kessel-Wahl & Brennstoff-Logistik sind der größte Hebel für laufende Kosten.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine", [
        "Öl-Kessel > 30 Jahre alt, Ausfall-Risiko",
        "Kesseltausch-Förderung 8.500 € entfällt",
        "CO2-Bilanz bleibt schlecht",
      ]),
      measureVariant("measures-hackschnitzel", {
        measureId: "m-heiz-hackschnitzel",
        label: "Hackschnitzel-Zentralheizung 30–40 kW",
        shortLabel: "Hackschnitzel (empfohlen)",
        recommended: true,
        badges: ["regionale Brennstoff", "8.500 € Pauschale"],
        pros: [
          "Automatische Beschickung",
          "Holz-Versorgung aus Wald vor Ort möglich",
          "Kesseltausch-Pauschale 8.500 €",
        ],
        cons: ["30–50 m³ Lagerraum nötig (bei Garage TOP 2 integrierbar)"],
      }),
      measureVariant("measures-stueckholz", {
        measureId: "m-heiz-stueckholz",
        label: "Stückholz-Kessel 40 kW + Pufferspeicher 3.000 l",
        shortLabel: "Stückholz (günstig)",
        pros: ["Günstigste Variante", "Robust, wenig Wartung"],
        cons: ["Händisch nachlegen 1–2× pro Tag im Winter"],
      }),
      measureVariant("measures-wp", {
        measureId: "m-heiz-waermepumpe",
        label: "Sole-Wasser-Wärmepumpe (Tiefenbohrung)",
        shortLabel: "Sole-WP",
        warning:
          "Luft-WP auf 950 m ungeeignet (JAZ ≤ 2,5). Nur Sole-WP mit Tiefenbohrung tragfähig. Voraussetzung: thermische Sanierung ist abgeschlossen.",
        pros: [
          "Höchste Effizienz nach Sanierung (JAZ 3,5+)",
          "Kesseltausch-Pauschale 12.500 €",
          "Kombinierbar mit PV",
        ],
        cons: [
          "Hohe Investition (Tiefenbohrung 15–20 k)",
          "Nur nach thermischer Sanierung sinnvoll",
        ],
      }),
      bauproVariant("baupro-luftwp", {
        posIds: [21],
        label: "Luftwärmepumpe (BauPro-Plan)",
        shortLabel: "Luft-WP (BauPro)",
        warning:
          "Auf 950 m Seehöhe ist JAZ einer Luft-WP realistisch ≤ 2,5 — Wirtschaftlichkeit stark eingeschränkt, Strom-Heizung mit Extra-Schritten. Wurde von der Gruppe abgelehnt.",
        cons: [
          "Schlechte JAZ auf Almhöhe",
          "Hoher Stromverbrauch bei Frost",
          "Außengerät-Lärm, Vereisung",
        ],
      }),
    ],
  },
  {
    id: "oeltank",
    group: "heiz",
    groupLabel: "Heizung & Warmwasser",
    title: "Öltank-Entsorgung",
    description:
      "Voraussetzung für Kesseltausch-Förderung. Bei measures-hackschnitzel & measures-stueckholz bereits in den Komponenten enthalten.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine", [
        "Keine Kesseltausch-Förderung ohne Öltank-Entsorgung nach ÖNORM",
      ]),
      measureVariant("measures-oeltank", {
        measureId: "m-oeltank-entsorgung",
        label: "Öltank leeren, reinigen, entsorgen (6.000 l)",
        shortLabel: "Öltank-Entsorgung",
        recommended: true,
        notes:
          "Achtung: wenn du oben Hackschnitzel oder Stückholz wählst, sind die ~3.000 € für die Entsorgung dort bereits in den Komponenten eingerechnet → nicht doppelt wählen.",
      }),
    ],
  },
  {
    id: "heiz-optimierung",
    group: "heiz",
    groupLabel: "Heizung & Warmwasser",
    title: "Heizungs-Optimierung (hydraulischer Abgleich & Co)",
    subtitle: "Quick-Wins auch ohne Kesseltausch",
    description:
      "Thermostat-Ventile, Leitungsdämmung, hydraulischer Abgleich. Amortisieren sich in 2–3 Jahren.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine"),
      combinedMeasureVariant("measures-optimierung", {
        measureIds: [
          "m-heizkoerper-thermostate",
          "m-heizleitungen-daemmen",
          "m-hydraulischer-abgleich",
        ],
        label: "Thermostate + Leitungsdämmung + Hydraulik-Abgleich",
        shortLabel: "Optimierung (empfohlen)",
        recommended: true,
        pros: ["Günstig (<4 k)", "Heizkosten-Ersparnis ~10–15 %"],
      }),
    ],
  },

  // ========== AUSBAU ==========
  {
    id: "eg-ausbau",
    group: "ausbau",
    groupLabel: "Wohnungs-Ausbau",
    title: "EG-Ausbau (Blockbohlenteil)",
    subtitle: "Was soll mit dem Gasthaus-Bestand passieren?",
    description:
      "Drei Grundrichtungen: Bestand erhalten (Gasthaus/Gemeinschaftsraum), zu 2 Wohneinheiten umbauen, oder BauPro-Vollumbau (Top-1 geteilt in mehrere WE im Rahmen der 10-WE-Lösung).",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine", [
        "Bestand bleibt Gasthaus/Gemeinschaftsraum — keine neuen Vermietungs-Einheiten",
      ]),
      measureVariant("measures-eg-2we", {
        measureId: "m-eg-2wohnungen-50m2",
        label: "2 Wohneinheiten à 50 m² (Gruppen-Szenario)",
        shortLabel: "2 WE à 50 m²",
        recommended: true,
        badges: ["sofort nutzbar"],
        pros: [
          "Schnelle Verfügbarkeit (~1 Jahr Bauzeit)",
          "Kleinster Einstieg in Vermietung",
          "Hohes EL-Potenzial (~45 %)",
        ],
        cons: [
          "WEG-Aufteilungsvertrag muss geändert werden (+3–6 k Notar/Vermesser)",
          "Nur bei Hauptwohnsitz-Nutzung greift NÖ-Eigenheim-Förderung",
        ],
      }),
      measureVariant("measures-eg-2we-schlaf", {
        measureId: "m-eg-2we-schlaf-fbh",
        label: "2 WE im Block — FBH, ohne Küche/Bad im WE (Gemeinschafts-WCs)",
        shortLabel: "2 WE schlank",
        badges: ["weniger Umbau", "Gastro-WCs nutzbar"],
        pros: [
          "Deutlich günstiger als 2× komplette Ferienwohnung",
          "Weniger Leitungen und Feuchteschutz in den WE",
        ],
        cons: [
          "Privatsphäre: Gäste nutzen gleiche WC-Bereiche wie Bewohner — Planung nötig",
          "WEG-Teilung wie bei der Vollvariante",
        ],
        notes:
          "Kostenmodell m-eg-2we-schlaf-fbh in measures.json. Duschen/WCs separat über Baustein „EG-WCs + Hausleitungen“.",
      }),
      bauproVariant("baupro-eg", {
        posIds: [1, 4, 5],
        label: "BauPro EG-Vollausbau (287 m² + Terrassen)",
        shortLabel: "BauPro EG komplett",
        badges: ["schlüsselfertig"],
        notes:
          "BauPro rechnet 287 m² × 1.200 €/m² = 344.724 € 2022 + Terrassen 65.350 € = 410.074 € 2022 → 471.585 € 2026 eskaliert. Ersetzt den Gasthaus-Grundriss durch mehrere Wohneinheiten.",
        cons: [
          "Schlüsselfertig → kaum EL-Potenzial",
          "Höhere Kosten pro m² (1.380 €/m² 2026)",
        ],
      }),
    ],
  },
  {
    id: "dg-ausbau",
    group: "ausbau",
    groupLabel: "Wohnungs-Ausbau",
    title: "DG-Ausbau (Rohdachboden → Wohnraum)",
    subtitle: "Ca. 200 m² Grundfläche, aktuell roh",
    description:
      "Das DG ist grundbücherlich schon in 3 Wohnungs-Anteile geteilt (Top 3, 4, 5). Drei Ausbau-Niveaus möglich.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine", ["DG bleibt Rohdachboden"]),
      measureVariant("measures-dg-3apartments", {
        measureId: "m-dg-ausbau-basic",
        label: "3 Apartments (Standard-Ausbau, Handwerker-Mittelklasse)",
        shortLabel: "3 Apartments",
        recommended: true,
        pros: ["Entspricht existierender grundbücherlicher Aufteilung"],
      }),
      measureVariant("measures-dg-1wohnung", {
        measureId: "m-dg-1wohnung-schraege",
        label: "1 Wohnung im Block-DG unter Dachschräge (kompakt)",
        shortLabel: "1 WE DG",
        badges: ["nur Block-Ost"],
        pros: [
          "Bruchteil der Kosten gegenüber 3 kompletten Apartments",
          "Passt zu schrittweisem Ausbau",
        ],
        cons: [
          "Grundbuch Top 3/4/5 bleibt formal geteilt — Umnutzung/Teilung mit Notar klären",
        ],
        notes:
          "Ein Nasszelle im Modell enthalten — bei reiner Schlafnutzung ohne Bad Kosten mid ca. −12 k ansetzen.",
      }),
      bauproVariant("baupro-dg", {
        posIds: [6],
        label: "BauPro DG-Vollausbau (289 m² premium-Standard)",
        shortLabel: "BauPro DG premium",
        notes:
          "BauPro rechnet 289 m² × 1.650 €/m² = 478.220 € 2022 → 549.953 € 2026 eskaliert. Deutlich hochwertiger als measures-mid (360 k).",
      }),
    ],
  },
  {
    id: "gauben",
    group: "ausbau",
    groupLabel: "Wohnungs-Ausbau",
    title: "DG-Belichtung: Gauben oder Dachflächenfenster?",
    description:
      "Stehhöhe & Lichteinfall im DG. Ortsbildschutz Schildbachrotte muss vorab geklärt werden — große Gauben sind u.U. nicht bewilligungsfähig.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine", ["DG schwach belichtet, keine Stehhöhe am Fenster"]),
      gruppeVariant("gruppe-velux", {
        sectionKey: "gauben",
        itemIds: ["gauben-alternative-velux"],
        label: "Variante C: 6 Velux-Dachflächenfenster",
        shortLabel: "6 Velux (~8,7 k)",
        recommended: true,
        badges: ["günstig", "meist anzeigefrei"],
        pros: [
          "1/10 der Kosten der 5-Gauben-Variante",
          "Oft keine Bauanzeige nötig",
          "Lichteinfall sehr gut (von oben)",
        ],
        cons: ["Keine Stehhöhe am Fenster", "Keine französische Balkon-Tür"],
      }),
      gruppeVariant("gruppe-velux-4-block", {
        sectionKey: "gauben",
        itemIds: ["gauben-velux-4-block"],
        label: "4 Velux-Dachflächenfenster (nur Block-DG)",
        shortLabel: "4 Velux (~5,8 k)",
        badges: ["kompakt", "meist anzeigefrei"],
        pros: ["Weniger Dachöffnungen als 6er-Variante", "Günstiger bei fokussiertem Block-Ausbau"],
        cons: ["Weniger Tageslicht als 6 Stück"],
        notes: "Skaliert aus der 6-Velux-Gruppenzeile (gruppe-2026).",
      }),
      gruppeVariant("gruppe-3gauben", {
        sectionKey: "gauben",
        itemIds: [
          "gauben-3-rohbau",
          "gauben-3-fenster",
          "gauben-5-dachadaption",
          "gauben-5-einreichung",
        ],
        label: "Variante B: 3 Gauben (Kompromiss)",
        shortLabel: "3 Gauben (~49 k)",
        notes:
          "1 Gaube pro Apartment-Schlafzimmer. Stehhöhe teilweise. Ortsbild-Risiko mittel.",
      }),
      gruppeVariant("gruppe-5gauben", {
        sectionKey: "gauben",
        itemIds: [
          "gauben-5-rohbau",
          "gauben-5-fenster",
          "gauben-5-dachadaption",
          "gauben-5-einreichung",
        ],
        label: "Variante A: 5 Gauben (BauPro-Plan)",
        shortLabel: "5 Gauben (~89 k)",
        warning:
          "Ortsbild-Risiko HOCH. Vor Beauftragung unbedingt Baubehörde Türnitz + Ortsbildkommission konsultieren — sonst können bezahlte Pläne wertlos werden.",
        cons: [
          "~80 k teurer als Velux-Variante",
          "Bewilligungsrisiko in Schildbachrotte",
        ],
        pros: ["Maximale Stehhöhe & Wohnqualität im DG"],
      }),
    ],
  },
  {
    id: "balkone",
    group: "ausbau",
    groupLabel: "Wohnungs-Ausbau",
    title: "Balkone im DG",
    description:
      "Für die 3 DG-Apartments sind Balkone vorgesehen (Bestand: anhängende Terrasse).",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine"),
      measureVariant("measures-balkon", {
        measureId: "m-balkon",
        label: "Balkon-Sanierung DG (measures)",
      }),
      bauproVariant("baupro-balkone", {
        posIds: [11],
        label: "BauPro Balkon-Geländer + Bodenbelag",
      }),
    ],
  },
  {
    id: "terrasse",
    group: "ausbau",
    groupLabel: "Wohnungs-Ausbau",
    title: "EG-Terrasse sanieren",
    description:
      "Bestand: 116 m² Terrasse. Abdichtung, Belag, Geländer.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine"),
      measureVariant("measures-terrasse", {
        measureId: "m-terrasse-sanierung",
        label: "EG-Terrasse sanieren (measures)",
      }),
      bauproVariant("baupro-terrasse", {
        posIds: [4, 5],
        label: "BauPro EG-Terrassen komplett (Aufbau + Geländer)",
      }),
    ],
  },

  // ========== STROM & PV ==========
  {
    id: "pv",
    group: "strom",
    groupLabel: "Strom & PV",
    title: "Photovoltaik-Anlage",
    subtitle: "Dachfläche ausnutzen — hoher Ertrag über Nebeldecke",
    description:
      "Auf 950 m oft klare Luft, ~10–15 % Mehrertrag gegenüber Tallage.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine"),
      measureVariant("measures-pv", {
        measureId: "m-pv-dach",
        label: "PV 10 kWp + Wechselrichter + Speicher 10 kWh",
        recommended: true,
        badges: ["EAG + NÖ-Förderung"],
      }),
    ],
  },

  // ========== WASSER ==========
  {
    id: "wasser-quelle",
    group: "wasser",
    groupLabel: "Wasser & Abwasser",
    title: "Trinkwasser-Quelle / Brunnen",
    description: "Eigene Quelle oder Brunnen-Bohrung (Trinkwasser).",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine"),
      measureVariant("measures-wasser-quelle", {
        measureId: "m-wasser-quelle-bohrung",
        label: "Brunnen-Bohrung + Anschluss",
      }),
      gruppeVariant("gruppe-wasser-basic", {
        sectionKey: "wasser",
        itemIds: ["wa-tank", "wa-uv", "wa-hww"],
        label: "Gruppen-Variante: Tank 50.000 l + UV + Hauswasserwerk",
        shortLabel: "Tank + UV (Gruppe)",
        notes:
          "Geht davon aus dass die Quelle existiert, nur Speicher/Aufbereitung nötig.",
      }),
    ],
  },
  {
    id: "wasseraufbereitung",
    group: "wasser",
    groupLabel: "Wasser & Abwasser",
    title: "Wasseraufbereitung (UV + Filter)",
    description:
      "Bei Quellwasser meist verpflichtend (Trinkwasserverordnung).",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine"),
      measureVariant("measures-wasseraufb", {
        measureId: "m-wasseraufbereitung",
        label: "Wasseraufbereitung (measures)",
      }),
      bauproVariant("baupro-wasser", {
        posIds: [20],
        label: "BauPro Wasseraufbereitung Benckiser",
        warning:
          "BauPro-Pos 20 rechnet 100.000 € 2022 = 115.000 € 2026 — realistisch stark überhöht. Gruppen-Annahme 4.500 € (UV + Mehrstufenfilter + Hauswasserwerk) ist plausibler.",
        cons: ["Sehr hoch gerechnet — Details in BauPro-Angebot prüfen"],
      }),
    ],
  },
  {
    id: "klaeranlage",
    group: "wasser",
    groupLabel: "Wasser & Abwasser",
    title: "Kläranlage / Abwasser",
    description:
      "Bestand: vollbiologische Kläranlage. Revision + ggf. Ersatz prüfen.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine"),
      measureVariant("measures-klaer", {
        measureId: "m-klaer-revision",
        label: "Kläranlage revidieren",
        recommended: true,
      }),
    ],
  },
  {
    id: "sanitaer-leitungen-eg",
    group: "wasser",
    groupLabel: "Wasser & Abwasser",
    title: "EG-WCs + Hausleitungen (Wasser/Kanal)",
    description:
      "Sanierung der bestehenden WC-Anlagen inkl. Duschen sowie Kernsanierung der hausinternen Trinkwasser- und Abwasserleitungen (nicht die komplette Zisterne — siehe Quelle/Brunnen-Baustein).",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine"),
      combinedMeasureVariant("measures-sanitaer-leitungen-paket", {
        measureIds: ["m-sanitaer-wc-eg-duschen", "m-wasser-kanal-sanierung"],
        label: "WC+Duschen sanieren + Wasser/Kanal-Leitungen (Paket)",
        shortLabel: "WC + Leitungen",
        recommended: true,
        pros: [
          "Passt zum Szenario „kein Bad in den WE“ — Hygiene über Gastro-WCs",
        ],
        notes:
          "Zwei separate measures.json-Einträge, eine Gesamtvariante. Kläranlage separat (Kläranlage-Baustein).",
      }),
    ],
  },

  // ========== KAMINE ==========
  {
    id: "kamin",
    group: "heiz",
    groupLabel: "Heizung & Warmwasser",
    title: "Kamine",
    description:
      "Bestand-Kamine sind teils erneuerungsbedürftig. BauPro rechnet mit kompletten Fertigkamin-System Schidel.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine"),
      measureVariant("measures-kamin", {
        measureId: "m-kamin",
        label: "Kamin sanieren (measures)",
      }),
      bauproVariant("baupro-kamin", {
        posIds: [16, 17],
        label: "BauPro Fertigkamin Schidel + Kaminköpfe",
      }),
    ],
  },

  // ========== KAUF & ZUSATZ ==========
  {
    id: "garage-top2",
    group: "kauf",
    groupLabel: "Kauf & Zusatz-Erwerb",
    title: "Garage TOP 2 mit-kaufen",
    subtitle: "Separater Kaufvertrag mit EIBL Lifte",
    description:
      "TOP 2 (Garage 129,80 m² mit 12 m Montagegrube) gehört EIBL Lifte. Wird ab 2026-04-23 mitgekauft — 20.000 € kalkulatorisch, verhandelbar.",
    defaultVariantId: "kaufen",
    variants: [
      {
        id: "kaufen",
        label: "Ja, mitkaufen (20.000 € kalkuliert)",
        shortLabel: "mitkaufen",
        sourceTag: "gruppe",
        sourceLabel: "Gruppen-Entscheidung 2026-04-23",
        recommended: true,
        badges: ["100 % Anteile", "Hackgut-Lager integrierbar"],
        pros: [
          "100 % Eigentum an der Liegenschaft",
          "Keine Miteigentümer-Situation mit EIBL Lifte",
          "Hackgut-Lager integrierbar → spart ~3.500 €",
        ],
        cons: [
          "Verkaufspreis noch nicht ausgehandelt (realistisch 15–40 k)",
          "Altlasten-Check (Montagegrube, Öl/Hydraulikflüssigkeit) empfohlen",
        ],
        formula: "Kaufpreis 20.000 € + GrESt 3,5 % + Eintragung 1,1 % ≈ 20.920 €",
        formulaDetails: [
          "Annahme Verkaufspreis: 20.000 € — Mittelwert des Realistischbereichs",
          "GrESt 3,5 % = 700 €",
          "Grundbuch-Eintragungsgebühr 1,1 % = 220 €",
          "Summe Kaufnebenkosten ca. 920 €",
        ],
        reference: "property.json#purchase.secondaryPurchase",
        compute: () => ({
          gross: 20920,
          foerderung: 0,
          energySaved_kWh_a: 0,
          annualSaving_eur: 0,
          co2Saved_kg_a: 0,
          breakdown: {
            material_share: 1,
            labor_share: 0,
            eigenleistung_potential_share: 0,
            note: "Kaufnebenkosten, kein EL-Potenzial.",
          },
        }),
      },
      noneVariant("nicht-kaufen", [
        "EIBL Lifte bleibt Miteigentümer (~8,2 % Stimmrecht)",
        "Einspruchsrecht bei größeren Sanierungen",
      ]),
    ],
  },
  {
    id: "weggemeinschaft",
    group: "kauf",
    groupLabel: "Kauf & Zusatz-Erwerb",
    title: "Einkauf in Weggemeinschaft",
    description:
      "Der Güterweg ist genossenschaftlich organisiert. Beim Kauf muss sich die Gruppe einkaufen.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine", ["Klärung offen — vor Kaufvertrag-Unterschrift prüfen"]),
      {
        id: "einkaufen",
        label: "Einkauf in Güterweg-Genossenschaft (Annahme 10.000 €)",
        shortLabel: "Einkauf 10 k",
        sourceTag: "gruppe",
        sourceLabel: "gruppe-2026.json#sections.kauf",
        formula: "Pauschal 10.000 € (Annahme, Satzung & Einkaufspreis noch zu prüfen)",
        reference: "gruppe-2026.json#kauf-weggem",
        compute: () => ({
          gross: 10000,
          foerderung: 0,
          energySaved_kWh_a: 0,
          annualSaving_eur: 0,
          co2Saved_kg_a: 0,
          breakdown: {
            material_share: 1,
            labor_share: 0,
            eigenleistung_potential_share: 0,
          },
        }),
      },
    ],
  },
  {
    id: "reserve",
    group: "kauf",
    groupLabel: "Kauf & Zusatz-Erwerb",
    title: "Reserve / Puffer",
    description:
      "Bei Altbau mit Feuchte-Verdacht Dachstuhl: 10–20 % Reserve dringend empfohlen.",
    defaultVariantId: "keine",
    variants: [
      noneVariant("keine", [
        "Kein Puffer für Überraschungen (Dachstuhl-Feuchte, Keller-Feuchte, Altlasten)",
      ]),
      {
        id: "res-30k",
        label: "Reserve 30.000 € (Gruppen-Annahme)",
        shortLabel: "30 k Reserve",
        sourceTag: "gruppe",
        sourceLabel: "gruppe-2026.json#sections.reserve",
        recommended: true,
        formula: "Pauschal 30.000 € (~10 % von 300 k Sanierungs-Budget)",
        reference: "gruppe-2026.json#res-puffer",
        compute: () => ({
          gross: 30000,
          foerderung: 0,
          energySaved_kWh_a: 0,
          annualSaving_eur: 0,
          co2Saved_kg_a: 0,
          breakdown: {
            material_share: 1,
            labor_share: 0,
            eigenleistung_potential_share: 0,
          },
        }),
      },
    ],
  },
];

// ---------- Gruppierung ----------

export const BAUSTEIN_GROUPS: Array<{
  id: Baustein["group"];
  label: string;
  description: string;
}> = [
  {
    id: "huelle",
    label: "Hülle & Thermik",
    description:
      "Außenwände, Dach, Fenster — alles was die Wärme drin behält.",
  },
  {
    id: "heiz",
    label: "Heizung & Warmwasser",
    description: "Wärmeerzeuger, Öltank-Entsorgung, Optimierung.",
  },
  {
    id: "ausbau",
    label: "Wohnungs-Ausbau",
    description: "EG, DG, Gauben, Balkone, Terrasse.",
  },
  {
    id: "strom",
    label: "Strom & PV",
    description: "Photovoltaik und Elektrik-Ausbau.",
  },
  {
    id: "wasser",
    label: "Wasser & Abwasser",
    description: "Trinkwasser, Aufbereitung, Kläranlage.",
  },
  {
    id: "kauf",
    label: "Kauf & Zusatz-Erwerb",
    description:
      "Zweit-Kaufverträge (Garage), Weggemeinschaft, Reserve.",
  },
];

// ---------- Default-Selections & Package-Presets ----------

export function getDefaultSelection(): Record<string, string> {
  const sel: Record<string, string> = {};
  for (const b of BAUSTEINE) sel[b.id] = b.defaultVariantId;
  return sel;
}

export interface PresetMap {
  id: string;
  name: string;
  description: string;
  selection: Record<string, string>;
  /** Checkboxen „Gruppen-/BauPro-Positionen“ im Szenario-Rechner (leer = keine). */
  offerIds?: string[];
}

export const PRESETS: PresetMap[] = [
  {
    id: "preset-keine",
    name: "Alles auf 'keine'",
    description:
      "Starte mit einer leeren Auswahl und konfiguriere jedes Element einzeln.",
    selection: getDefaultSelection(),
    offerIds: [],
  },
  {
    id: "preset-minimal",
    name: "Minimal — nur Instandhaltung",
    description:
      "Öl-Kessel raus (Hackschnitzel), Kläranlage revidieren, Heizungs-Optimierung. Sonst Bestand.",
    offerIds: [],
    selection: {
      ...getDefaultSelection(),
      heizung: "measures-hackschnitzel",
      oeltank: "measures-oeltank",
      "heiz-optimierung": "measures-optimierung",
      klaeranlage: "measures-klaer",
      "garage-top2": "kaufen",
    },
  },
  {
    id: "preset-thermisch",
    name: "Thermisch — Vollthermik ohne Ausbau",
    description:
      "Alle Hülle + Heizung saniert. Kein EG-Ausbau, kein DG-Ausbau.",
    offerIds: [],
    selection: {
      ...getDefaultSelection(),
      blockwand: "measures-aussen-vhf",
      massivwand: "measures-wdvs",
      dach: "measures-zwsparrend",
      kellerdecke: "measures-kellerdecke",
      fenster: "measures-3fach",
      heizung: "measures-hackschnitzel",
      oeltank: "measures-oeltank",
      "heiz-optimierung": "measures-optimierung",
      klaeranlage: "measures-klaer",
      "garage-top2": "kaufen",
    },
  },
  {
    id: "preset-eg-block",
    name: "EG-Block — 2 Wohnungen, nur Block thermisch",
    description:
      "Dein aktuelles Szenario: 2 WE à 50 m² + thermische Sanierung nur Blockbohlen. Massivbau bleibt unberührt.",
    offerIds: [],
    selection: {
      ...getDefaultSelection(),
      blockwand: "measures-aussen-vhf",
      massivwand: "keine",
      dach: "measures-zwsparrend",
      kellerdecke: "keine",
      fenster: "measures-3fach",
      heizung: "measures-hackschnitzel",
      oeltank: "measures-oeltank",
      "heiz-optimierung": "measures-optimierung",
      klaeranlage: "measures-klaer",
      "eg-ausbau": "measures-eg-2we",
      "garage-top2": "kaufen",
      reserve: "res-30k",
    },
  },
  {
    id: "preset-wohnen-basic",
    name: "Wohnen Basic — Voll-Thermik + DG 3 Apartments",
    description:
      "Komplette Thermik + DG-Ausbau 3 Apartments + PV. EG bleibt Gastraum.",
    offerIds: [],
    selection: {
      ...getDefaultSelection(),
      blockwand: "measures-aussen-vhf",
      massivwand: "measures-wdvs",
      dach: "measures-zwsparrend",
      kellerdecke: "measures-kellerdecke",
      fenster: "measures-3fach",
      heizung: "measures-hackschnitzel",
      oeltank: "measures-oeltank",
      "heiz-optimierung": "measures-optimierung",
      "dg-ausbau": "measures-dg-3apartments",
      gauben: "gruppe-velux",
      balkone: "measures-balkon",
      pv: "measures-pv",
      klaeranlage: "measures-klaer",
      "garage-top2": "kaufen",
      reserve: "res-30k",
    },
  },
  {
    id: "preset-wohnen-premium",
    name: "Wohnen Premium — EG 2 WE + DG 3 Apartments + PV",
    description:
      "Beide Stockwerke ausgebaut (2 WE EG + 3 Apartments DG = 5 Einheiten). Voll-Thermik + 3 Gauben + PV + Terrasse.",
    offerIds: [],
    selection: {
      ...getDefaultSelection(),
      blockwand: "measures-aussen-vhf",
      massivwand: "measures-wdvs",
      dach: "measures-zwsparrend",
      kellerdecke: "measures-kellerdecke",
      fenster: "measures-3fach",
      heizung: "measures-hackschnitzel",
      oeltank: "measures-oeltank",
      "heiz-optimierung": "measures-optimierung",
      "eg-ausbau": "measures-eg-2we",
      "dg-ausbau": "measures-dg-3apartments",
      gauben: "gruppe-3gauben",
      balkone: "measures-balkon",
      terrasse: "measures-terrasse",
      pv: "measures-pv",
      klaeranlage: "measures-klaer",
      "garage-top2": "kaufen",
      reserve: "res-30k",
    },
  },
  {
    id: "preset-baupro-adapted",
    name: "BauPro 2026 — angepasst (Außendämmung statt innen)",
    description:
      "BauPro-Vollumbau mit allen 22 Positionen, aber Innendämmung Block wird durch unsere Außendämmung ersetzt. Konservative Basis-Zahl für den Vergleich.",
    offerIds: [],
    selection: {
      ...getDefaultSelection(),
      blockwand: "measures-aussen-vhf",
      massivwand: "baupro-wdvs",
      dach: "baupro-dach",
      fenster: "baupro-kunststoff-eg",
      heizung: "baupro-luftwp",
      oeltank: "measures-oeltank",
      "eg-ausbau": "baupro-eg",
      "dg-ausbau": "baupro-dg",
      gauben: "gruppe-5gauben",
      balkone: "baupro-balkone",
      terrasse: "baupro-terrasse",
      kamin: "baupro-kamin",
      wasseraufbereitung: "baupro-wasser",
      klaeranlage: "measures-klaer",
      "garage-top2": "kaufen",
      reserve: "res-30k",
    },
  },
  {
    id: "preset-block-schlaf-dg1",
    name: "Block kompakt — 2×EG (FBH, ohne Küche/Bad im WE) + 1×DG + Stückholz",
    description:
      "Block thermisch (Außen measures). Fenster: nur Block — alle bis zum Fußboden + 1 Fenster DG Block (Gruppen-Zeilen). Dach: nur Dachschräge Block-Ost (measures, ~130 m²). Belichtung: 4 Velux (Gruppe). Zwischendecke Ost/West + FBH-Boden als Checkboxen. EG: 2 schlanke WE; WC+Duschen+Leitungen; DG: 1 WE; Stückholz measures; Quelle, Kläranlage, Reserve.",
    offerIds: [
      "offer-gruppe-therm-therm-zwdecke-ost",
      "offer-gruppe-therm-therm-zwdecke-west",
      "offer-gruppe-therm-therm-blockfussboden",
    ],
    selection: {
      ...getDefaultSelection(),
      blockwand: "measures-aussen-vhf",
      massivwand: "keine",
      dach: "measures-zwsparrend-block-nur",
      kellerdecke: "keine",
      fenster: "gruppe-block-bodentief-komplett",
      heizung: "measures-stueckholz",
      oeltank: "keine",
      "heiz-optimierung": "measures-optimierung",
      "eg-ausbau": "measures-eg-2we-schlaf",
      "dg-ausbau": "measures-dg-1wohnung",
      gauben: "gruppe-velux-4-block",
      balkone: "keine",
      terrasse: "keine",
      pv: "keine",
      "wasser-quelle": "measures-wasser-quelle",
      wasseraufbereitung: "keine",
      "sanitaer-leitungen-eg": "measures-sanitaer-leitungen-paket",
      klaeranlage: "measures-klaer",
      kamin: "keine",
      "garage-top2": "kaufen",
      weggemeinschaft: "keine",
      reserve: "res-30k",
    },
  },
];

// ---------- Lookups ----------

export const BAUSTEIN_BY_ID: Record<string, Baustein> = Object.fromEntries(
  BAUSTEINE.map((b) => [b.id, b])
);

export function getVariant(bausteinId: string, variantId: string): Variant | undefined {
  const b = BAUSTEIN_BY_ID[bausteinId];
  if (!b) return undefined;
  return b.variants.find((v) => v.id === variantId);
}

// Für später: Alle Measures-IDs, die in Bausteinen verwendet werden —
// damit wir die Maßnahmen-Checkboxen (Legacy) dedupliziert anzeigen können.
export function getMeasureIdsUsedInBausteine(): Set<string> {
  const out = new Set<string>();
  for (const b of BAUSTEINE) {
    for (const v of b.variants) {
      for (const id of v.measureIds ?? []) out.add(id);
    }
  }
  return out;
}

// Hilfsfunktion: Alle Measure-IDs aus measures.json, die NICHT in Bausteinen
// stecken → sollten als "weitere Maßnahmen" angezeigt werden.
export function getOrphanMeasures(): Measure[] {
  const usedIds = getMeasureIdsUsedInBausteine();
  return measures.measures.filter(
    (m) =>
      !usedIds.has(m.id) &&
      (m as unknown as { status?: string }).status !== "rejected"
  );
}
