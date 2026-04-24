"use client";

import { useState } from "react";
import { rooms } from "@/lib/data";
import { formatArea, cn } from "@/lib/utils";

const floors = ["EG", "DG", "KG"] as const;

const floorLabels: Record<string, string> = {
  EG: "Erdgeschoss",
  DG: "Dachgeschoss (Rohbau, Ausbau geplant)",
  KG: "Kellergeschoss",
};

export default function RoomsPage() {
  const [floor, setFloor] = useState<(typeof floors)[number]>("EG");

  const filtered = rooms.rooms.filter((r) => r.floor === floor);
  const areaSum = filtered
    .filter((r) => r.area_m2)
    .reduce((a, r) => a + (r.area_m2 ?? 0), 0);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold text-wichtel-900">Räume</h1>
        <p className="mt-1 text-sm text-wichtel-700">
          Alle Räume mit Flächen aus den handgezeichneten Plänen (Maße in Metern,
          Flächen in m²).
        </p>
      </header>

      <div className="flex gap-2">
        {floors.map((f) => {
          const active = f === floor;
          const count = rooms.rooms.filter((r) => r.floor === f).length;
          return (
            <button
              key={f}
              onClick={() => setFloor(f)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "bg-wichtel-700 text-white"
                  : "bg-wichtel-100 text-wichtel-800 hover:bg-wichtel-200"
              )}
            >
              {floorLabels[f] ?? f}{" "}
              <span className="opacity-60">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="card">
        <div className="card-header">
          <span className="font-semibold">{floorLabels[floor]}</span>
          <span className="text-sm text-wichtel-700">
            Summe Räume mit Fläche: <b>{formatArea(areaSum)}</b>
          </span>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wide text-wichtel-600">
              <th className="px-5 py-2 text-left font-medium">Raum</th>
              <th className="px-2 py-2 text-right font-medium">Fläche</th>
              <th className="px-2 py-2 text-left font-medium">Boden</th>
              <th className="px-5 py-2 text-left font-medium">Anmerkung</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-wichtel-100">
            {filtered.map((r) => (
              <tr key={r.id} className="align-top">
                <td className="px-5 py-3">
                  <div className="font-medium text-wichtel-900">{r.name}</div>
                  {r.condition && (
                    <div className="mt-0.5 text-xs text-wichtel-600">
                      Zustand: {r.condition}
                    </div>
                  )}
                </td>
                <td className="px-2 py-3 text-right tabular-nums">
                  {r.area_m2 ? formatArea(r.area_m2) : "—"}
                </td>
                <td className="px-2 py-3 text-wichtel-700">
                  {r.floorMaterial || "—"}
                </td>
                <td className="px-5 py-3 text-wichtel-700">{r.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {floor === "DG" && rooms.summary.note && (
        <div className="card bg-amber-50">
          <div className="card-body text-sm text-amber-900">
            <b>Hinweis DG:</b> {rooms.summary.note}
          </div>
        </div>
      )}
    </div>
  );
}
