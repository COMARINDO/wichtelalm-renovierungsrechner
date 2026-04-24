"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, FolderOpen, Save, Trash2 } from "lucide-react";
import {
  listSavedScenarios,
  saveScenario,
  deleteScenario,
  type SavedScenario,
  type ScenarioState,
} from "@/lib/scenario-storage";
import { downloadScenarioPdf, type ScenarioPdfInput } from "@/lib/scenario-pdf";
import { cn } from "@/lib/utils";

interface ScenarioSaveExportPanelProps {
  getState: () => ScenarioState;
  onLoadState: (s: ScenarioState) => void;
  buildPdfInput: () => ScenarioPdfInput;
}

export function ScenarioSaveExportPanel({
  getState,
  onLoadState,
  buildPdfInput,
}: ScenarioSaveExportPanelProps) {
  const [title, setTitle] = useState("");
  const [saved, setSaved] = useState<SavedScenario[]>([]);
  const [pickId, setPickId] = useState("");

  const refresh = useCallback(() => {
    setSaved(listSavedScenarios());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleSave = () => {
    saveScenario(title, getState());
    setTitle("");
    refresh();
  };

  const handleLoad = () => {
    const row = saved.find((s) => s.id === pickId);
    if (!row) return;
    onLoadState({
      selection: row.selection,
      band: row.band,
      bergAktiv: row.bergAktiv,
      elShare: row.elShare,
      elMode: row.elMode,
      onlyActive: row.onlyActive,
      selectedOfferIds: row.selectedOfferIds,
      activePresetId: row.activePresetId,
    });
  };

  const handleDelete = () => {
    if (!pickId) return;
    deleteScenario(pickId);
    setPickId("");
    refresh();
  };

  const handlePdf = () => {
    try {
      downloadScenarioPdf(buildPdfInput());
    } catch (e) {
      console.error(e);
      alert(
        "PDF konnte nicht erzeugt werden. Bitte Browser-Konsole prüfen oder Popup-Blocker deaktivieren."
      );
    }
  };

  return (
    <section className="card border-wichtel-300 bg-wichtel-50/40">
      <div className="card-header">
        <div className="flex items-center gap-2">
          <FolderOpen className="h-5 w-5 text-wichtel-700" />
          <span className="font-semibold text-wichtel-900">
            Szenario speichern &amp; PDF
          </span>
        </div>
        <span className="text-xs text-wichtel-600">
          Speicherort: dieser Browser (localStorage)
        </span>
      </div>
      <div className="card-body space-y-4 text-sm">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1">
            <label className="mb-1 block text-xs font-medium text-wichtel-700">
              Titel für neues Szenario
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="z. B. Block kompakt Variante A"
              className="w-full rounded-lg border border-wichtel-200 bg-white px-3 py-2 text-wichtel-900 outline-none focus:border-wichtel-500"
            />
          </div>
          <button
            type="button"
            onClick={handleSave}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 font-medium",
              "bg-wichtel-800 text-white hover:bg-wichtel-900"
            )}
          >
            <Save className="h-4 w-4" />
            Speichern
          </button>
          <button
            type="button"
            onClick={handlePdf}
            className="inline-flex items-center gap-2 rounded-lg border border-wichtel-300 bg-white px-4 py-2 font-medium text-wichtel-900 hover:bg-wichtel-50"
          >
            <Download className="h-4 w-4" />
            PDF exportieren
          </button>
        </div>

        <div className="flex flex-wrap items-end gap-3 border-t border-wichtel-200 pt-4">
          <div className="min-w-[220px] flex-1">
            <label className="mb-1 block text-xs font-medium text-wichtel-700">
              Gespeichertes Szenario laden
            </label>
            <select
              value={pickId}
              onChange={(e) => setPickId(e.target.value)}
              className="w-full rounded-lg border border-wichtel-200 bg-white px-3 py-2 text-wichtel-900"
            >
              <option value="">— wählen —</option>
              {saved.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ·{" "}
                  {new Date(s.savedAt).toLocaleString("de-AT", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            disabled={!pickId}
            onClick={handleLoad}
            className="rounded-lg border border-wichtel-300 bg-white px-4 py-2 font-medium text-wichtel-900 hover:bg-wichtel-50 disabled:opacity-40"
          >
            Laden
          </button>
          <button
            type="button"
            disabled={!pickId}
            onClick={handleDelete}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 font-medium text-red-800 hover:bg-red-50 disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" />
            Löschen
          </button>
        </div>
      </div>
    </section>
  );
}
