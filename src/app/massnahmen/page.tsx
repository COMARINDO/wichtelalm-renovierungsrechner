import { measures, measureFundingBreakdown, getFundingSources } from "@/lib/data";
import { formatEuro, formatPercent } from "@/lib/utils";

const priorityLabel: Record<number, { label: string; cls: string }> = {
  1: { label: "P1 · Pflicht / Quick-Win", cls: "pill-danger" },
  2: { label: "P2 · Wichtig", cls: "pill-warn" },
  3: { label: "P3 · Mittel", cls: "pill" },
  4: { label: "P4 · Nice-to-have", cls: "pill-ok" },
};

export default function MeasuresPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold text-wichtel-900">
          Sanierungs-Maßnahmen
        </h1>
        <p className="mt-1 text-sm text-wichtel-700">
          Katalog mit Kosten-Bandbreiten (Low / Mid / High), Einsparpotenzialen
          und Förderschätzungen. Preisbasis {measures.priceLevel ?? "2025/2026"}.
        </p>
      </header>

      <div className="card bg-wichtel-50">
        <div className="card-body text-sm text-wichtel-800">
          <b>Berg-Zuschlag:</b> {measures.bergZuschlagRationale}
        </div>
      </div>

      <details className="card border-wichtel-300 bg-wichtel-50">
        <summary className="card-header cursor-pointer">
          <span className="font-semibold text-wichtel-900">
            Wie werden die Förderungen berechnet?
          </span>
          <span className="text-xs text-wichtel-600">
            Formel + hinterlegte Programme
          </span>
        </summary>
        <div className="card-body space-y-3 text-sm text-wichtel-800">
          <div className="rounded-lg bg-white p-3 text-xs">
            <code>
              förderung_je_maßnahme = min(kosten × förderquote, förder_deckel)
            </code>
            <div className="mt-2 text-wichtel-700">
              {measures.foerderungen?.note ??
                "Annahme: privat, NÖ, 1 Wohneinheit. Quoten sind Pauschalen aus Bund + Land."}
            </div>
          </div>
          <div>
            <div className="mb-2 font-semibold">Hinterlegte Programme</div>
            <div className="grid gap-2 md:grid-cols-2">
              {getFundingSources().map((q) => (
                <div
                  key={q.id ?? q.name}
                  className="rounded-lg border border-wichtel-200 bg-white p-3 text-xs"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-medium text-wichtel-900">
                      {q.name}
                    </span>
                    <span className="text-wichtel-500">{q.ebene}</span>
                  </div>
                  {q.foerderung_eur_bis && (
                    <div className="mt-1 tabular-nums">
                      Max {formatEuro(q.foerderung_eur_bis)}{" "}
                      <span className="text-wichtel-600">
                        ({q.einheit ?? "pauschal"})
                      </span>
                    </div>
                  )}
                  {q.foerderung_eur_pro_kwp && (
                    <div className="mt-1 tabular-nums">
                      {q.foerderung_eur_pro_kwp} €/kWp
                    </div>
                  )}
                  {q.typische_quote !== undefined && (
                    <div className="mt-1 text-wichtel-700">
                      Typische Quote ~
                      {Math.round((q.typische_quote ?? 0) * 100)}%
                    </div>
                  )}
                  {q.topics && q.topics.length > 0 && (
                    <div className="mt-1 text-wichtel-600">
                      {q.topics.join(" · ")}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          {measures.foerderungen?.caveats && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
              <div className="font-semibold mb-1">Grenzen des Modells</div>
              <ul className="list-disc space-y-0.5 pl-5">
                {measures.foerderungen.caveats.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </details>

      {measures.categories.map((cat) => {
        const catMeasures = measures.measures.filter(
          (m) => m.category === cat.id
        );
        if (catMeasures.length === 0) return null;
        return (
          <section key={cat.id}>
            <h2 className="mb-3 text-xl font-semibold text-wichtel-900">
              {cat.name}
            </h2>
            <p className="mb-3 text-sm text-wichtel-700">{cat.description}</p>

            <div className="grid gap-3 lg:grid-cols-2">
              {catMeasures
                .sort((a, b) => (a.priority ?? 9) - (b.priority ?? 9))
                .map((m) => {
                  const fb = measureFundingBreakdown(m, "mid");
                  return (
                  <div key={m.id} className="card">
                    <div className="card-header">
                      <div>
                        <div className="font-semibold text-wichtel-900">
                          {m.name}
                        </div>
                        {m.priority && (
                          <span
                            className={`mt-1 ${
                              priorityLabel[m.priority]?.cls ?? "pill"
                            }`}
                          >
                            {priorityLabel[m.priority]?.label ?? `P${m.priority}`}
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-base font-semibold text-wichtel-900">
                          {formatEuro(m.totalCost_eur_estimate?.mid)}
                        </div>
                        <div className="text-xs text-wichtel-600">
                          {formatEuro(m.totalCost_eur_estimate?.low)} –{" "}
                          {formatEuro(m.totalCost_eur_estimate?.high)}
                        </div>
                      </div>
                    </div>
                    <div className="card-body space-y-2 text-sm text-wichtel-800">
                      {m.description && <p>{m.description}</p>}
                      <div className="flex flex-wrap gap-2 pt-1 text-xs">
                        {m.scope?.area_m2_estimate && (
                          <span className="pill">
                            ~{m.scope.area_m2_estimate} m²
                          </span>
                        )}
                        {m.energyReduction_kWh_a && (
                          <span className="pill-ok">
                            −{m.energyReduction_kWh_a.toLocaleString("de-AT")}{" "}
                            kWh/a
                          </span>
                        )}
                        {m.annualRunningCostReduction_eur && (
                          <span className="pill-ok">
                            Ersparnis {formatEuro(m.annualRunningCostReduction_eur)}/a
                          </span>
                        )}
                        {m.foerdergrad_estimate && (
                          <span className="pill-warn">
                            Förderung ~{formatPercent(m.foerdergrad_estimate)}
                          </span>
                        )}
                        {m.foerderung_max_eur && (
                          <span className="pill-warn">
                            max {formatEuro(m.foerderung_max_eur)}
                          </span>
                        )}
                      </div>
                      {(m.foerdergrad_estimate ?? 0) > 0 && (
                        <div className="rounded-md border border-wichtel-200 bg-wichtel-50 p-2 text-xs text-wichtel-800">
                          <div className="mb-1 font-medium">
                            Förderung mid-Band:{" "}
                            <span className="tabular-nums text-emerald-700">
                              {formatEuro(fb.final)}
                            </span>
                          </div>
                          <code className="block text-[10px] text-wichtel-600">
                            {fb.formula}
                          </code>
                          {fb.sources.length > 0 ? (
                            <ul className="mt-1 space-y-0.5 text-[11px]">
                              {fb.sources.map((s) => (
                                <li key={s.id} className="flex justify-between">
                                  <span>
                                    {s.name}
                                    {s.ebene ? ` (${s.ebene})` : ""}
                                  </span>
                                  <span className="tabular-nums text-emerald-700">
                                    {formatEuro(s.amount_eur)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="mt-1 text-[11px] text-wichtel-600">
                              Einzelne Programme nicht hinterlegt — Quote ist
                              Pauschale.
                            </div>
                          )}
                          {m.foerdergrad_note && (
                            <div className="mt-1 text-[11px] italic text-wichtel-600">
                              {m.foerdergrad_note}
                            </div>
                          )}
                        </div>
                      )}
                      {m.comment && (
                        <p className="text-xs text-wichtel-600">{m.comment}</p>
                      )}
                    </div>
                  </div>
                  );
                })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
