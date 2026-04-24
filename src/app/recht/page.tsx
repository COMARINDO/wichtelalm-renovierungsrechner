import { property } from "@/lib/data";
import { formatArea, formatPercent } from "@/lib/utils";

export default function LegalPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold text-wichtel-900">
          Rechtliche Lage
        </h1>
        <p className="mt-1 text-sm text-wichtel-700">
          Übersicht aus Grundbuch KG 19325 EZ 43 (Stand 19.01.2026) und Exposé.
        </p>
      </header>

      <section className="card">
        <div className="card-header">
          <span className="font-semibold">Eigentum &amp; Kaufumfang</span>
        </div>
        <div className="card-body space-y-3 text-sm text-wichtel-900">
          <p>
            Die Liegenschaft ist <b>Wohnungseigentum nach WEG</b> mit insgesamt{" "}
            <b>{property.units.total} Tops</b>. Zum Kauf stehen{" "}
            <b>{property.units.forSale.length} Tops</b> mit zusammen{" "}
            <b>{property.units.shareForSale}/{property.units.totalShares}</b>{" "}
            Anteilen ({formatPercent(property.units.shareRatio)}).
          </p>
          <p>
            <b>Zwei Kaufverträge (Entscheidung Gruppe 2026-04-23):</b>{" "}
            Haupt-KV mit <b>Martin Schacherl</b> über TOP 1/3/4/5
            (1434/1562 Anteile, 240.000 €) und Zusatz-KV mit{" "}
            <b>EIBL Lifte Türnitz GmbH</b> über TOP 2 (Garage 129,80 m² mit
            12 m Montagegrube, 128/1562 Anteile, kalkulatorisch 20.000 €).
            Damit hält die Gruppe <b>100 % der Anteile</b>. Konkreter
            Verkaufspreis der Garage noch mit EIBL zu verhandeln
            (15.000 – 40.000 € realistisch).
          </p>
          <p className="text-wichtel-700">
            WEG-Aufteilungsvereinbarung zur Aufteilung der Aufwendungen: Eintragung
            31, TZ 684/1996 — Text beschaffen.
          </p>
        </div>
      </section>

      <section className="card border-red-200 bg-red-50">
        <div className="card-header border-red-200">
          <span className="font-semibold text-red-900">
            Vorkaufsrechte (Kritisch!)
          </span>
        </div>
        <div className="card-body space-y-3 text-sm text-red-900">
          <p>
            Auf den verkauften Tops 1, 3, 4 und 5 sind zwei unabhängige
            Vorkaufsrechte eingetragen:
          </p>
          {property.encumbrances.preemptionRights.map((pr, i) => (
            <div key={i} className="rounded-lg border border-red-200 bg-white p-3">
              <div className="font-medium">{pr.basis}</div>
              <div className="mt-0.5 text-xs text-red-800">
                auf {pr.onUnits}
              </div>
              <ul className="mt-2 list-inside list-disc text-red-900">
                {pr.beneficiaries.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
          <p className="font-medium">
            → Vor Unterschrift unbedingt Verzichtserklärungen aller 12
            Berechtigten einholen oder als aufschiebende Bedingung verankern.
          </p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <div className="card-header">
            <span className="font-semibold">Dienstbarkeiten (Lasten)</span>
          </div>
          <div className="card-body space-y-2 text-sm">
            {property.encumbrances.easements.map((e, i) => (
              <div key={i} className="rounded-md bg-wichtel-50 p-3">
                <div className="font-medium">{e.type}</div>
                <div className="text-xs text-wichtel-700">
                  auf Parzelle {e.onParcel} für {e.forParcel}
                </div>
                <div className="mt-1 text-xs text-wichtel-600">{e.basis}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="font-semibold">Rechte zugunsten uns</span>
          </div>
          <div className="card-body space-y-2 text-sm">
            {property.encumbrances.benefits.map((b, i) => (
              <div key={i} className="rounded-md bg-emerald-50 p-3">
                <div className="font-medium">{b.type}</div>
                <div className="text-xs text-wichtel-700">
                  auf {b.onParcel} für {b.forParcel}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <span className="font-semibold">
            Superädifikat auf Gst {property.encumbrances.superaedificat.onParcel}
          </span>
        </div>
        <div className="card-body text-sm text-wichtel-900">
          {property.encumbrances.superaedificat.description}
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <span className="font-semibold">Grundstücke</span>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wide text-wichtel-600">
              <th className="px-5 py-2 text-left font-medium">GST</th>
              <th className="px-2 py-2 text-left font-medium">Nutzung</th>
              <th className="px-2 py-2 text-right font-medium">Fläche</th>
              <th className="px-5 py-2 text-left font-medium">Anmerkung</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-wichtel-100">
            {property.address.parcels.map((p, i) => (
              <tr key={i}>
                <td className="px-5 py-2 font-semibold">{p.nr}</td>
                <td className="px-2 py-2">{p.useType}</td>
                <td className="px-2 py-2 text-right tabular-nums">
                  {formatArea(p.area_m2)}
                </td>
                <td className="px-5 py-2 text-wichtel-700">{p.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
