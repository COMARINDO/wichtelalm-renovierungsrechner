import { baupro, gruppe } from "@/lib/data";
import { Kpi, KpiGrid } from "@/components/kpi";
import { formatArea, formatEuro, formatNumber } from "@/lib/utils";
import {
  Building2,
  FileText,
  AlertCircle,
  GitBranch,
  Ban,
  User,
  CheckCircle2,
  Circle,
} from "lucide-react";

export default function AngebotePage() {
  const t2022 = baupro.totals_2022;
  const t2026 = baupro.escalation_to_2026;
  const egUnits = baupro.units.eg;
  const dgUnits = baupro.units.dg;

  const sumEG = egUnits.reduce((a, u) => a + u.wohnflaeche_m2, 0);
  const sumDG = dgUnits.reduce((a, u) => a + u.wohnflaeche_m2, 0);

  const sections = Array.from(
    new Set(baupro.positions.map((p) => p.section))
  );

  const rejectedPositions = new Set(
    (baupro.ourAdaptations ?? [])
      .filter((a) => a.changeType === "replaced")
      .flatMap((a) => a.affectedPositions ?? [])
  );
  const upgradedPositions = new Set(
    (baupro.ourAdaptations ?? [])
      .filter((a) => a.changeType === "upgraded")
      .flatMap((a) => a.affectedPositions ?? [])
  );
  const adapted = baupro.adaptedTotals_2026;

  const gruppeTotals = gruppe.totals_active_2026;
  const gruppeCompare = gruppe.vergleich_baupro_2026;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold text-wichtel-900">
          Angebote und Kalkulationen
        </h1>
        <p className="mt-1 text-sm text-wichtel-700">
          BauPro-Angebot vom {baupro.document.dateCreated} ·{" "}
          Eigen-Kalkulation der Gruppe vom {gruppe.document.dateCreated} ·{" "}
          alle Beträge netto
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card border-wichtel-400 bg-white">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-wichtel-700" />
              <span className="font-semibold">
                BauPro GmbH (schlüsselfertiger Vollumbau)
              </span>
            </div>
            <span className="text-xs text-wichtel-600">
              {baupro.document.dateCreated}
            </span>
          </div>
          <div className="card-body space-y-1 text-sm">
            <div className="text-wichtel-700">
              10 Wohneinheiten + Seminarraum, schlüsselfertig. Inkl.
              Architekt/Fachplaner und Berg-Zuschlag.
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded bg-wichtel-50 p-2">
                <div className="text-wichtel-600">2022 Netto</div>
                <div className="text-base font-semibold tabular-nums">
                  {formatEuro(t2022.grandTotal_netto_eur)}
                </div>
              </div>
              <div className="rounded bg-wichtel-100 p-2">
                <div className="text-wichtel-600">2026 Netto angepasst</div>
                <div className="text-base font-semibold tabular-nums">
                  {formatEuro(
                    baupro.adaptedTotals_2026?.grandTotal_netto_2026_eur ??
                      t2026.grandTotal_netto_2026_eur
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card border-wichtel-400 bg-white">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-wichtel-700" />
              <span className="font-semibold">
                Gruppen-Eigenkalkulation (Bestand + Optimierung)
              </span>
            </div>
            <span className="text-xs text-wichtel-600">
              {gruppe.document.dateCreated}
            </span>
          </div>
          <div className="card-body space-y-1 text-sm">
            <div className="text-wichtel-700">
              Bestand erhalten, Stückholz statt Luft-WP, viel Eigenleistung.
              Nur aktivierte Positionen.
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded bg-wichtel-50 p-2">
                <div className="text-wichtel-600">
                  Sanierung (Material + Arbeit)
                </div>
                <div className="text-base font-semibold tabular-nums">
                  {formatEuro(gruppeTotals.sanierung_eur)}
                </div>
              </div>
              <div className="rounded bg-wichtel-100 p-2">
                <div className="text-wichtel-600">Kauf + NK</div>
                <div className="text-base font-semibold tabular-nums">
                  {formatEuro(gruppeTotals.kauf_eur)}
                </div>
              </div>
              <div className="col-span-2 rounded bg-emerald-50 p-2">
                <div className="text-emerald-700">Gesamt (Kauf + Bau)</div>
                <div className="text-lg font-semibold tabular-nums text-emerald-900">
                  {formatEuro(gruppeTotals.grand_total_eur)}
                </div>
              </div>
            </div>
            <div className="mt-1 text-xs text-wichtel-600">
              davon Material {formatEuro(gruppeTotals.sanierung_material_eur)}{" "}
              / ausgewiesene Arbeit{" "}
              {formatEuro(gruppeTotals.sanierung_labor_eur)}
            </div>
          </div>
        </div>
      </section>

      <section className="card border-wichtel-200 bg-emerald-50">
        <div className="card-header border-emerald-200">
          <span className="font-semibold text-emerald-900">
            Differenz BauPro ↔ Gruppe
          </span>
        </div>
        <div className="card-body space-y-2 text-sm">
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-emerald-900">
            <span>
              BauPro 2026 adaptiert:{" "}
              <b>{formatEuro(gruppeCompare.baupro_adapted_netto_eur)}</b>
            </span>
            <span>
              Gruppe (aktiv + Kauf):{" "}
              <b>{formatEuro(gruppeCompare.gruppe_total_all_active_eur)}</b>
            </span>
            <span className="text-lg font-semibold">
              Differenz: {formatEuro(gruppeCompare.differenz_eur)}
            </span>
          </div>
          <ul className="ml-4 list-disc space-y-1 text-xs text-emerald-900">
            {gruppeCompare.differenz_begruendung.map((b: string, i: number) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>
      </section>

      <hr className="border-wichtel-200" />

      <header>
        <h2 className="text-2xl font-semibold text-wichtel-900">
          BauPro-Angebot im Detail
        </h2>
        <p className="mt-1 text-sm text-wichtel-700">
          {baupro.provider.company} · erstellt am{" "}
          <b>{baupro.document.dateCreated}</b> · Preise netto ·
          Eskalation auf 2026: <b>+15 %</b>
        </p>
      </header>

      <section className="card">
        <div className="card-header">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-wichtel-600" />
            <span className="font-semibold">Konzept</span>
          </div>
        </div>
        <div className="card-body space-y-2 text-sm text-wichtel-900">
          <p>{baupro.concept.summary}</p>
          <div className="mt-2 grid gap-2 md:grid-cols-4">
            <Mini label="Wohneinheiten">{baupro.concept.totalUnits}</Mini>
            <Mini label="Wohnfläche gesamt">
              {formatArea(baupro.concept.totalGrossLivingArea_m2)}
            </Mini>
            <Mini label="Seminarraum Spitzboden">
              {formatArea(baupro.concept.additionalSeminarRoom_m2)}
            </Mini>
            <Mini label="Terrassen / Balkone">
              {formatArea(baupro.concept.terraceArea_m2)} /{" "}
              {formatArea(baupro.concept.balconyArea_m2)}
            </Mini>
          </div>
        </div>
      </section>

      <section className="card border-wichtel-300 bg-wichtel-50">
        <div className="card-header border-wichtel-200">
          <div className="flex items-center gap-2">
            <GitBranch className="h-5 w-5 text-wichtel-700" />
            <span className="font-semibold text-wichtel-900">
              Unsere Anpassungen am BauPro-Konzept
            </span>
          </div>
        </div>
        <div className="card-body space-y-3 text-sm text-wichtel-900">
          {(baupro.ourAdaptations ?? []).map((a, i) => (
            <div
              key={i}
              className="rounded-lg border border-wichtel-200 bg-white p-3"
            >
              <div className="flex items-baseline justify-between gap-3">
                <div className="font-semibold">{a.topic}</div>
                <span className="pill pill-ok text-xs">
                  {a.status}
                  {a.decisionDate ? ` · ${a.decisionDate}` : ""}
                </span>
              </div>
              <p className="mt-2 text-wichtel-800">{a.rationale}</p>
              <div className="mt-2 grid gap-2 md:grid-cols-3">
                <Mini
                  label={
                    a.changeType === "upgraded"
                      ? "BauPro 2026 (Grundvariante)"
                      : "BauPro 2026 (ersetzt)"
                  }
                >
                  {formatEuro(a.baupro_original_2026_eur)}
                </Mini>
                <Mini label="Unsere Variante 2026">
                  {formatEuro(a.our_variant_2026_eur)}
                </Mini>
                <Mini label="Delta netto">
                  + {formatEuro(a.delta_2026_netto_eur)}
                </Mini>
              </div>
              {a.costComponents && (
                <div className="mt-2 rounded-md border border-wichtel-200 bg-wichtel-50 p-2 text-xs text-wichtel-800">
                  <div className="font-semibold mb-1">Zusammensetzung unserer Variante</div>
                  <ul className="space-y-0.5">
                    {Object.entries(a.costComponents as Record<string, number>).map(
                      ([k, v]) => (
                        <li key={k} className="flex justify-between gap-4">
                          <span className="text-wichtel-600">
                            {k
                              .replace(/_eur$/, "")
                              .replace(/_/g, " ")
                              .replace(/\b\w/g, (c) => c.toUpperCase())}
                          </span>
                          <span className="tabular-nums">{formatEuro(v)}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}
              {a.affectedPositions && (
                <p className="mt-2 text-xs text-wichtel-600">
                  Betrifft BauPro-Positionen:{" "}
                  {a.affectedPositions.join(", ")}
                  {a.changeType === "upgraded" && " (bleiben, anderes Material)"}
                  {a.changeType === "replaced" && " (entfallen komplett)"}
                </p>
              )}
            </div>
          ))}
          {adapted && (
            <div className="rounded-lg border border-wichtel-300 bg-wichtel-100 p-3">
              <div className="text-xs uppercase tracking-wide text-wichtel-700">
                Angepasste Gesamtsumme 2026
              </div>
              <div className="mt-1 text-2xl font-semibold text-wichtel-900 tabular-nums">
                {formatEuro(adapted.grandTotal_netto_2026_eur)} netto ·{" "}
                {formatEuro(adapted.grandTotal_brutto_2026_eur)} brutto
              </div>
              <div className="text-xs text-wichtel-700">{adapted.basis}</div>
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="section-title mb-3">Summen (BauPro-Original)</h2>
        <KpiGrid>
          <Kpi
            label="Summe Positionen 2022"
            value={formatEuro(t2022.sumPositions_eur)}
          />
          <Kpi
            label="+ 5 % Zuschlag Berg"
            value={`+ ${formatEuro(t2022.zuschlagGeographisch_eur)}`}
          />
          <Kpi
            label="+ 15 % Baunebenkosten"
            value={`+ ${formatEuro(t2022.nebenkosten_eur)}`}
            hint="Architekt + Fachplaner"
          />
          <Kpi
            label="Gesamt NETTO 2022"
            value={formatEuro(t2022.grandTotal_netto_eur)}
            hint={`brutto ${formatEuro(t2022.grandTotal_brutto_eur)}`}
          />
          <Kpi
            label="Gesamt NETTO 2026"
            value={formatEuro(t2026.grandTotal_netto_2026_eur)}
            hint="+15 % Baupreis-Eskalation"
            tone="warn"
          />
          <Kpi
            label="Gesamt BRUTTO 2026"
            value={formatEuro(t2026.grandTotal_brutto_2026_eur)}
            hint="inkl. 20 % USt"
            tone="warn"
          />
          <Kpi
            label="€/m² netto 2026"
            value={formatEuro(
              t2026.grandTotal_netto_2026_eur /
                (baupro.concept.totalGrossLivingArea_m2 +
                  baupro.concept.additionalSeminarRoom_m2)
            )}
            hint="auf Wohn- + Seminarfläche"
          />
          <Kpi
            label="Total inkl. Kauf"
            value={formatEuro(t2026.grandTotal_brutto_2026_eur + 268400)}
            hint="+ Kaufpreis 240k + NK ~28k"
            tone="danger"
          />
        </KpiGrid>
      </section>

      <section>
        <h2 className="section-title mb-3">Geplante Wohneinheiten</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card">
            <div className="card-header">
              <span className="font-semibold">Erdgeschoss (5 Tops)</span>
              <span className="text-sm text-wichtel-700">
                Σ {formatArea(sumEG)}
              </span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-wichtel-600">
                  <th className="px-5 py-2 text-left font-medium">Top</th>
                  <th className="px-2 py-2 text-right font-medium">WNFL</th>
                  <th className="px-2 py-2 text-right font-medium">Terr.</th>
                  <th className="px-5 py-2 text-left font-medium">Bemerkung</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wichtel-100">
                {egUnits.map((u) => (
                  <tr key={u.top}>
                    <td className="px-5 py-2 font-semibold">Top {u.top}</td>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {formatArea(u.wohnflaeche_m2)}
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {u.terrasse_m2
                        ? formatArea(u.terrasse_m2)
                        : "—"}
                    </td>
                    <td className="px-5 py-2 text-wichtel-700">{u.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <div className="card-header">
              <span className="font-semibold">Dachgeschoss (5 Tops)</span>
              <span className="text-sm text-wichtel-700">
                Σ {formatArea(sumDG)}
              </span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-wichtel-600">
                  <th className="px-5 py-2 text-left font-medium">Top</th>
                  <th className="px-2 py-2 text-right font-medium">WNFL</th>
                  <th className="px-2 py-2 text-right font-medium">Balk.</th>
                  <th className="px-5 py-2 text-left font-medium">Bemerkung</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wichtel-100">
                {dgUnits.map((u) => (
                  <tr key={u.top}>
                    <td className="px-5 py-2 font-semibold">Top {u.top}</td>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {formatArea(u.wohnflaeche_m2)}
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {u.balkon_m2 ? formatArea(u.balkon_m2) : "—"}
                    </td>
                    <td className="px-5 py-2 text-wichtel-700">{u.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card mt-4 bg-wichtel-50">
          <div className="card-body text-sm text-wichtel-800">
            <b>Spitzboden (2. Dachgeschoss):</b>{" "}
            Seminarraum {formatArea(baupro.units.spitzboden.seminarraum_m2)} (ab
            1,50 m Raumhöhe) + Tee-Küche + WCs + Garderobe.
            Höhe firstseitig 290 cm, traufseitig 150 cm.
          </div>
        </div>
      </section>

      <section>
        <h2 className="section-title mb-3">Positionen (22)</h2>
        <div className="space-y-4">
          {sections.map((sec) => {
            const secPos = baupro.positions.filter((p) => p.section === sec);
            const secSum = secPos.reduce((a, p) => a + p.total_eur, 0);
            return (
              <div key={sec} className="card">
                <div className="card-header">
                  <span className="font-semibold">{sec}</span>
                  <span className="tabular-nums text-sm text-wichtel-700">
                    Σ {formatEuro(secSum)} &nbsp;·&nbsp;{" "}
                    <span className="text-wichtel-900">
                      {formatEuro(secSum * 1.15)} (2026)
                    </span>
                  </span>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs uppercase tracking-wide text-wichtel-600">
                      <th className="w-12 px-5 py-2 text-left font-medium">
                        #
                      </th>
                      <th className="px-2 py-2 text-left font-medium">Position</th>
                      <th className="px-2 py-2 text-right font-medium">Menge</th>
                      <th className="px-2 py-2 text-right font-medium">EP</th>
                      <th className="px-2 py-2 text-right font-medium">
                        2022
                      </th>
                      <th className="px-5 py-2 text-right font-medium">
                        2026 +15 %
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-wichtel-100">
                    {secPos.map((p) => {
                      const rejected = rejectedPositions.has(p.pos);
                      const upgraded = upgradedPositions.has(p.pos);
                      return (
                        <tr
                          key={p.pos}
                          className={`align-top ${
                            rejected
                              ? "bg-red-50 text-wichtel-500"
                              : upgraded
                              ? "bg-amber-50"
                              : ""
                          }`}
                        >
                          <td className="px-5 py-3 text-wichtel-600">
                            {rejected ? (
                              <span className="inline-flex items-center gap-1 text-red-600">
                                <Ban className="h-3.5 w-3.5" />
                                {p.pos}
                              </span>
                            ) : upgraded ? (
                              <span className="inline-flex items-center gap-1 text-amber-700">
                                <GitBranch className="h-3.5 w-3.5" />
                                {p.pos}
                              </span>
                            ) : (
                              p.pos
                            )}
                          </td>
                          <td className="px-2 py-3">
                            <div
                              className={`font-medium ${
                                rejected
                                  ? "line-through text-red-700"
                                  : upgraded
                                  ? "text-amber-900"
                                  : "text-wichtel-900"
                              }`}
                            >
                              {p.name}
                            </div>
                            {p.description && (
                              <div className="mt-0.5 text-xs text-wichtel-600">
                                {p.description}
                              </div>
                            )}
                            {rejected && (
                              <div className="mt-1 text-xs font-medium text-red-700">
                                Von uns verworfen — ersetzt durch Außendämmung
                                (siehe Kasten oben).
                              </div>
                            )}
                            {upgraded && (
                              <div className="mt-1 text-xs font-medium text-amber-800">
                                Wir upgraden diese Position — andere Ausführung
                                (siehe Kasten oben).
                              </div>
                            )}
                          </td>
                          <td
                            className={`px-2 py-3 text-right tabular-nums ${
                              rejected ? "line-through" : ""
                            }`}
                          >
                            {formatNumber(p.quantity)} {p.unit}
                          </td>
                          <td
                            className={`px-2 py-3 text-right tabular-nums ${
                              rejected ? "line-through" : ""
                            }`}
                          >
                            {formatEuro(p.unitPrice_eur)}
                          </td>
                          <td
                            className={`px-2 py-3 text-right font-medium tabular-nums ${
                              rejected ? "line-through" : ""
                            }`}
                          >
                            {formatEuro(p.total_eur)}
                          </td>
                          <td
                            className={`px-5 py-3 text-right font-semibold tabular-nums ${
                              rejected
                                ? "line-through text-red-700"
                                : "text-wichtel-900"
                            }`}
                          >
                            {formatEuro(p.total_eur * 1.15)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card bg-amber-50">
        <div className="card-header border-amber-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-700" />
            <span className="font-semibold text-amber-900">
              Nicht im Angebot enthalten
            </span>
          </div>
        </div>
        <div className="card-body">
          <ul className="list-inside list-disc space-y-1 text-sm text-amber-900">
            {baupro.notOnBid.map((item: string) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="card border-red-200 bg-red-50">
        <div className="card-header border-red-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-700" />
            <span className="font-semibold text-red-900">
              Offene Fragen an BauPro / zu klären
            </span>
          </div>
        </div>
        <div className="card-body">
          <ul className="list-inside list-disc space-y-2 text-sm text-red-900">
            {baupro.openQuestions.map((q: string, i: number) => (
              <li key={i}>{q}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-wichtel-600" />
            <span className="font-semibold">Anbieter</span>
          </div>
        </div>
        <div className="card-body space-y-1 text-sm">
          <div className="font-medium">{baupro.provider.company}</div>
          <div className="text-wichtel-700">{baupro.provider.address}</div>
          <div className="text-wichtel-700">
            {baupro.provider.phone} · {baupro.provider.email}
          </div>
          <div className="text-xs text-wichtel-600">UID {baupro.provider.uid}</div>
          <div className="text-xs text-wichtel-600">
            Quelle: {baupro.document.source}
          </div>
        </div>
      </section>

      <hr className="border-wichtel-200" />

      <header>
        <h2 className="text-2xl font-semibold text-wichtel-900">
          Gruppen-Kalkulation im Detail
        </h2>
        <p className="mt-1 text-sm text-wichtel-700">
          Eigene Recherche vom {gruppe.document.dateCreated} ·{" "}
          <b>Material</b> und <b>Arbeit</b> getrennt · aktive = bereits
          eingeplant, inaktive = optional/Alternativen. Quelle:{" "}
          <code className="text-xs">{gruppe.document.source}</code>
        </p>
      </header>

      {Object.entries(gruppe.sections).map(([secId, sec]) => {
        const items = sec.items;
        const secMat = items
          .filter((i) => i.active)
          .reduce((a, i) => a + (i.material_eur ?? 0), 0);
        const secLab = items
          .filter((i) => i.active)
          .reduce((a, i) => a + (i.labor_eur ?? 0), 0);
        const secSum = secMat + secLab;
        return (
          <section key={secId} className="card">
            <div className="card-header">
              <span className="font-semibold">{sec.label}</span>
              <span className="tabular-nums text-sm text-wichtel-700">
                aktiv: Σ {formatEuro(secSum)}{" "}
                <span className="text-wichtel-500">
                  (M {formatEuro(secMat)} / A {formatEuro(secLab)})
                </span>
              </span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-wichtel-600">
                  <th className="w-8 px-5 py-2 text-left font-medium">·</th>
                  <th className="px-2 py-2 text-left font-medium">Posten</th>
                  <th className="px-2 py-2 text-right font-medium">Material</th>
                  <th className="px-2 py-2 text-right font-medium">Arbeit</th>
                  <th className="px-5 py-2 text-right font-medium">Σ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wichtel-100">
                {items.map((it) => {
                  const sum =
                    (it.material_eur ?? 0) + (it.labor_eur ?? 0);
                  const inactive = !it.active;
                  return (
                    <tr
                      key={it.id}
                      className={`align-top ${
                        inactive ? "bg-wichtel-50/40 text-wichtel-500" : ""
                      }`}
                    >
                      <td className="px-5 py-2">
                        {it.active ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Circle className="h-4 w-4 text-wichtel-300" />
                        )}
                      </td>
                      <td className="px-2 py-2">
                        <div
                          className={`font-medium ${
                            inactive ? "" : "text-wichtel-900"
                          }`}
                        >
                          {it.posten}
                        </div>
                        {it.beschreibung && (
                          <div className="mt-0.5 text-xs text-wichtel-600">
                            {it.beschreibung}
                          </div>
                        )}
                        {"note" in it && it.note ? (
                          <div className="mt-0.5 text-xs italic text-wichtel-500">
                            {it.note}
                          </div>
                        ) : null}
                      </td>
                      <td className="px-2 py-2 text-right tabular-nums">
                        {it.material_eur
                          ? formatEuro(it.material_eur)
                          : "—"}
                      </td>
                      <td className="px-2 py-2 text-right tabular-nums text-amber-700">
                        {it.labor_eur ? formatEuro(it.labor_eur) : "—"}
                      </td>
                      <td className="px-5 py-2 text-right font-semibold tabular-nums">
                        {sum ? formatEuro(sum) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        );
      })}

      <section className="card bg-amber-50">
        <div className="card-header border-amber-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-700" />
            <span className="font-semibold text-amber-900">
              Annahmen und Risiken der Gruppen-Kalkulation
            </span>
          </div>
        </div>
        <div className="card-body">
          <ul className="list-inside list-disc space-y-1 text-sm text-amber-900">
            {gruppe.annahmen_und_risiken.map((r: string, i: number) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

function Mini({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-wichtel-200 bg-white p-3">
      <div className="section-title">{label}</div>
      <div className="mt-1 text-lg font-semibold text-wichtel-900">
        {children}
      </div>
    </div>
  );
}
