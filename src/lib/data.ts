import propertyJson from "../../data/property.json";
import roomsJson from "../../data/rooms.json";
import componentsJson from "../../data/components.json";
import measuresJson from "../../data/measures.json";
import energetikJson from "../../data/energetik.json";
import bauproJson from "../../data/offers/baupro-2022.json";
import gruppeJson from "../../data/offers/gruppe-2026.json";

export const property = propertyJson as unknown as Property;
export const rooms = roomsJson as unknown as RoomsData;
export const components = componentsJson as unknown as ComponentsData;
export const measures = measuresJson as unknown as MeasuresData;
export const energetik = energetikJson as unknown as EnergetikData;
export const baupro = bauproJson as unknown as BauProOffer;
export const gruppe = gruppeJson as unknown as GruppeOffer;

export type Property = typeof propertyJson;

export interface Room {
  id: string;
  floor: "EG" | "KG" | "DG" | string;
  name: string;
  area_m2: number | null;
  floorMaterial: string;
  condition: string | null;
  notes: string;
}

export interface RoomsData {
  $schema?: string;
  buildingGeometry: Record<string, unknown>;
  rooms: Room[];
  summary: Record<string, unknown> & {
    egNettoSum_m2?: number;
    egBGF_m2?: number;
    dgPlannedRoomsLivingSum_m2?: number;
    dgTotalPlannedFloor_m2?: number;
    kgAccessible_m2_forBuyer?: number;
    terrace_m2?: number;
    note?: string;
  };
}

export interface ComponentItem {
  id: string;
  name: string;
  condition?: number;
  material?: string;
  shape?: string;
  year?: number;
  totalArea_m2?: number;
  area_m2?: number;
  uValue_bestand_WperM2K?: number;
  refComponent?: string;
  refComponents?: string[];
  notes?: string;
}

export interface ComponentsData {
  $schema?: string;
  components: ComponentItem[];
}

export interface UnitCostRange {
  low: number;
  mid: number;
  high: number;
}

export interface MeasureVariant {
  name: string;
  uValue_target?: number;
  cost_factor: number;
  note?: string;
}

export interface MeasureComponent {
  item: string;
  cost_eur?: number;
  cost_per_m2?: number;
  cost_per_unit?: number;
  units?: number;
  pauschal_eur?: number;
}

export interface CostBreakdown {
  material_share: number;
  labor_share: number;
  eigenleistung_potential_share: number;
  note?: string;
}

export interface Measure {
  id: string;
  category: string;
  name: string;
  description?: string;
  costBreakdown?: CostBreakdown;
  scope?: {
    base?: string;
    area_m2_estimate?: number;
    units?: number;
    power_kWp_estimate?: number;
    length_m?: number;
    area_basis?: string;
  };
  unitCost_eur_per_m2?: UnitCostRange;
  unitCost_eur_per_m2_note?: string;
  unitCost_eur_per_unit?: UnitCostRange;
  unitCost_eur_per_kWp?: UnitCostRange;
  unitCost_eur_per_m?: UnitCostRange;
  unit?: string;
  variants?: MeasureVariant[];
  components?: MeasureComponent[];
  totalCost_eur_estimate?: UnitCostRange;
  energyReduction_kWh_a?: number;
  energyReduction_basis?: string;
  co2_reduction_kg_a?: number;
  annualRunningCostReduction_eur?: number;
  annualRunningCostReduction_basis?: string;
  priority?: number;
  foerdergrad_estimate?: number;
  foerderung_max_eur?: number;
  foerderung_sources?: Array<{
    id: string;
    share_of_grade: number;
    note?: string;
  }>;
  foerdergrad_note?: string;
  dependencies?: string[];
  exclusiveWith?: string[];
  comment?: string;
}

export interface MeasureCategory {
  id: string;
  name: string;
  priority: number;
  description: string;
}

export interface PackagePreset {
  id: string;
  name: string;
  description: string;
  includes: string[];
  totalCost_eur_estimate?: UnitCostRange;
  totalCost_brutto_eur_estimate?: UnitCostRange;
  foerderung_max_eur?: number;
  netInvest_eur_estimate?: UnitCostRange;
  costBreakdown?: CostBreakdown;
  source?: string;
  comment?: string;
}

export interface MeasuresData {
  $schema?: string;
  priceLevel?: string;
  bergZuschlagFactor?: number;
  bergZuschlagRationale?: string;
  eigenleistungHourlyRate_eur?: number;
  eigenleistungHourlyRateNote?: string;
  costCategoryDefaults?: Record<string, CostBreakdown>;
  costCategoryDefaultsNote?: string;
  foerderungen?: {
    note?: string;
    annahmen?: Record<string, string | number>;
    formel?: string;
    quellen?: Array<{
      id?: string;
      name: string;
      ebene?: string;
      url?: string;
      foerderung_eur_bis?: number;
      foerderung_eur_pro_kwp?: number;
      foerderung_speicher_pro_kwh?: number;
      einheit?: string;
      typische_quote?: number;
      topics?: string[];
      voraussetzungen?: string[];
      kombinierbar_mit?: string[];
      exclusive_mit?: string[];
      relevant_ab?: string;
      status?: string;
    }>;
    caveats?: string[];
    kombinierbar?: boolean;
    eaVoraussetzung?: string;
  };
  categories: MeasureCategory[];
  measures: Measure[];
  packagePresets: PackagePreset[];
  calculation_rules?: Record<string, string>;
}

export type EnergetikData = typeof energetikJson;

export type BauProOffer = typeof bauproJson;

export type GruppeOffer = typeof gruppeJson;

const DEFAULT_COST_BREAKDOWN: CostBreakdown = {
  material_share: 0.5,
  labor_share: 0.5,
  eigenleistung_potential_share: 0.25,
};

export function getMeasureCostBreakdown(m: Measure): CostBreakdown {
  if (m.costBreakdown) return m.costBreakdown;
  const defaults = measures.costCategoryDefaults;
  if (defaults && m.category in defaults) return defaults[m.category];
  return DEFAULT_COST_BREAKDOWN;
}

export function getPackageCostBreakdown(pkg: PackagePreset): CostBreakdown {
  if (pkg.costBreakdown) return pkg.costBreakdown;
  return DEFAULT_COST_BREAKDOWN;
}

export interface EigenleistungResult {
  original: number;
  material: number;
  labor: number;
  savings: number;
  adjusted: number;
  hours: number;
  paid: number;
  paidRate: number;
  profiRate: number;
}

/**
 * Berechnet den Eigenleistungs-Effekt.
 *
 * @param cost               Brutto-Kosten der Maßnahme
 * @param breakdown          Material/Arbeit/EL-Potenzial-Anteile
 * @param eigenleistungShare Slider 0..1 — wie viel vom EL-Potenzial wird genutzt
 * @param paidHourlyRate     €/h, die wir tatsächlich an den Helfer zahlen.
 *                           0   = reine Eigenleistung (nichts zahlen)
 *                           40  = Nachbarschaftshilfe
 *                           85  = Profi (= keine Ersparnis — dasselbe wie slider=0)
 */
export function applyEigenleistung(
  cost: number,
  breakdown: CostBreakdown,
  eigenleistungShare: number,
  paidHourlyRate: number = 0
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

export const measuresById: Record<string, Measure> = Object.fromEntries(
  measures.measures.map((m) => [m.id, m])
);

export interface OfferItem {
  id: string;
  offerId: "baupro-2022" | "gruppe-2026";
  offerLabel: string;
  section: string;
  name: string;
  description?: string;
  quantity?: number;
  unit?: string;
  unitPrice_eur?: number;
  total_eur: number;
  note?: string;
  active?: boolean;
  escalated?: boolean;
  escalationFactor?: number;
}

const BAUPRO_ESCALATION =
  (baupro as unknown as { escalation_to_2026?: { rate?: number } })
    .escalation_to_2026?.rate ?? 0.15;

export function getBauproOfferItems(): OfferItem[] {
  type Pos = {
    pos: number;
    section: string;
    name: string;
    description?: string;
    quantity?: number;
    unit?: string;
    unitPrice_eur?: number;
    total_eur: number;
  };
  const raw = (baupro as unknown as { positions: Pos[] }).positions ?? [];
  const factor = 1 + BAUPRO_ESCALATION;
  return raw.map((p) => ({
    id: `offer-baupro-${p.pos}`,
    offerId: "baupro-2022" as const,
    offerLabel: "BauPro 2022 (eskaliert +15 % auf 2026)",
    section: p.section,
    name: p.name,
    description: p.description,
    quantity: p.quantity,
    unit: p.unit,
    unitPrice_eur: p.unitPrice_eur
      ? Math.round(p.unitPrice_eur * factor)
      : undefined,
    total_eur: Math.round(p.total_eur * factor),
    escalated: true,
    escalationFactor: factor,
  }));
}

export function getGruppeOfferItems(): OfferItem[] {
  type Sec = {
    label: string;
    items: Array<{
      id: string;
      active?: boolean;
      posten: string;
      beschreibung?: string;
      material_eur?: number;
      labor_eur?: number;
      qty?: number;
      note?: string;
    }>;
  };
  const sections =
    (gruppe as unknown as { sections?: Record<string, Sec> }).sections ?? {};
  const out: OfferItem[] = [];
  for (const [secKey, sec] of Object.entries(sections)) {
    for (const it of sec.items ?? []) {
      const total = (it.material_eur ?? 0) + (it.labor_eur ?? 0);
      if (total <= 0 && !it.active) continue;
      out.push({
        id: `offer-gruppe-${secKey}-${it.id}`,
        offerId: "gruppe-2026",
        offerLabel: "Gruppe Kalkulation 2026",
        section: sec.label,
        name: it.posten,
        description: it.beschreibung,
        quantity: it.qty,
        total_eur: total,
        note: it.note,
        active: it.active,
      });
    }
  }
  return out;
}

export function getAllOfferItems(): OfferItem[] {
  return [...getGruppeOfferItems(), ...getBauproOfferItems()];
}

export const offerItemsById: Record<string, OfferItem> = Object.fromEntries(
  getAllOfferItems().map((o) => [o.id, o])
);

export function resolvePackageMeasures(pkg: PackagePreset): string[] {
  const visited = new Set<string>();
  const order: string[] = [];
  const walk = (id: string) => {
    if (visited.has(id)) return;
    visited.add(id);
    const preset = measures.packagePresets.find((p) => p.id === id);
    if (preset) {
      preset.includes.forEach(walk);
    } else if (measuresById[id]) {
      order.push(id);
    }
  };
  pkg.includes.forEach(walk);
  return order;
}

export function measureCost(m: Measure, band: "low" | "mid" | "high" = "mid"): number {
  return m.totalCost_eur_estimate?.[band] ?? 0;
}

export function measureFunding(m: Measure, band: "low" | "mid" | "high" = "mid"): number {
  const cost = measureCost(m, band);
  const grade = m.foerdergrad_estimate ?? 0;
  const maxFunding = m.foerderung_max_eur ?? Infinity;
  return Math.min(cost * grade, maxFunding);
}

export interface FundingSourceDetail {
  id: string;
  name: string;
  ebene?: string;
  url?: string;
  share_of_grade: number;
  amount_eur: number;
  note?: string;
}

export interface FundingBreakdown {
  cost: number;
  rate: number;
  rawCalculated: number;
  cap: number | null;
  capApplied: boolean;
  final: number;
  formula: string;
  sources: FundingSourceDetail[];
  caveats: string[];
}

export function getFundingSources(): NonNullable<
  NonNullable<MeasuresData["foerderungen"]>["quellen"]
> {
  return measures.foerderungen?.quellen ?? [];
}

export function measureFundingBreakdown(
  m: Measure,
  band: "low" | "mid" | "high" = "mid"
): FundingBreakdown {
  const cost = measureCost(m, band);
  const rate = m.foerdergrad_estimate ?? 0;
  const rawCalculated = cost * rate;
  const cap = m.foerderung_max_eur ?? null;
  const capApplied = cap !== null && rawCalculated > cap;
  const final = cap !== null ? Math.min(rawCalculated, cap) : rawCalculated;

  const allSources = getFundingSources();
  const sources: FundingSourceDetail[] = (m.foerderung_sources ?? []).map(
    (ref) => {
      const src = allSources.find((s) => s.id === ref.id);
      const share = ref.share_of_grade;
      const rawShareAmount = cost * share;
      const amount =
        rate > 0 ? (final * share) / rate : Math.min(rawShareAmount, cap ?? Infinity);
      return {
        id: ref.id,
        name: src?.name ?? ref.id,
        ebene: src?.ebene,
        url: src?.url,
        share_of_grade: share,
        amount_eur: amount,
        note: ref.note ?? src?.voraussetzungen?.join("; "),
      };
    }
  );

  const parts = [
    `Kosten ${formatEurSimple(cost)} × Quote ${Math.round(rate * 1000) / 10}%`,
    `= ${formatEurSimple(rawCalculated)}`,
  ];
  if (capApplied) parts.push(`gedeckelt auf ${formatEurSimple(cap!)}`);
  const formula = parts.join(" ");

  const caveats: string[] = [];
  if (capApplied) caveats.push(`Deckel ${formatEurSimple(cap!)} greift`);
  if (m.foerdergrad_note) caveats.push(m.foerdergrad_note);
  if (sources.length === 0 && rate > 0)
    caveats.push(
      "Quellen nicht einzeln hinterlegt — Quote ist Pauschale aus Bund + Land"
    );

  return {
    cost,
    rate,
    rawCalculated,
    cap,
    capApplied,
    final,
    formula,
    sources,
    caveats,
  };
}

function formatEurSimple(n: number): string {
  return new Intl.NumberFormat("de-AT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}

export const rooms_all: Room[] = rooms.rooms;
