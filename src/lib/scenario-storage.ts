import type { Band } from "@/lib/comparisons";

export type ElModePersist = "selbst" | "nachbarschaft" | "profi";

/** Reiner Rechner-Zustand (ohne Metadaten). */
export interface ScenarioState {
  selection: Record<string, string>;
  band: Band;
  bergAktiv: boolean;
  elShare: number;
  elMode: ElModePersist;
  onlyActive: boolean;
  selectedOfferIds: string[];
  activePresetId: string | null;
}

export interface SavedScenario extends ScenarioState {
  v: 1;
  id: string;
  name: string;
  savedAt: string;
}

const STORAGE_KEY = "wichtelalm-szenarien-v1";
const MAX_SAVED = 40;

function parseList(raw: string | null): SavedScenario[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    return data.filter(isSavedScenario);
  } catch {
    return [];
  }
}

function isSavedScenario(x: unknown): x is SavedScenario {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  if (o.v !== 1) return false;
  if (typeof o.id !== "string") return false;
  if (typeof o.name !== "string") return false;
  if (typeof o.savedAt !== "string") return false;
  if (!o.selection || typeof o.selection !== "object") return false;
  if (o.band !== "low" && o.band !== "mid" && o.band !== "high") return false;
  if (typeof o.bergAktiv !== "boolean") return false;
  if (typeof o.elShare !== "number") return false;
  if (
    o.elMode !== "selbst" &&
    o.elMode !== "nachbarschaft" &&
    o.elMode !== "profi"
  ) {
    return false;
  }
  if (typeof o.onlyActive !== "boolean") return false;
  if (!Array.isArray(o.selectedOfferIds)) return false;
  if (!o.selectedOfferIds.every((id) => typeof id === "string")) return false;
  if (o.activePresetId !== null && typeof o.activePresetId !== "string") {
    return false;
  }
  return true;
}

export function listSavedScenarios(): SavedScenario[] {
  if (typeof window === "undefined") return [];
  return parseList(localStorage.getItem(STORAGE_KEY));
}

export function saveScenario(name: string, state: ScenarioState): SavedScenario {
  const entry: SavedScenario = {
    v: 1,
    id:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `id-${Date.now()}`,
    name: name.trim() || "Ohne Titel",
    savedAt: new Date().toISOString(),
    ...state,
  };
  const list = [entry, ...listSavedScenarios().filter((s) => s.id !== entry.id)];
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(list.slice(0, MAX_SAVED))
  );
  return entry;
}

export function deleteScenario(id: string): void {
  if (typeof window === "undefined") return;
  const next = listSavedScenarios().filter((s) => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}
