import { property, components } from "@/lib/data";
import { formatArea, formatEuro, formatNumber, formatPercent } from "@/lib/utils";

export default function ImmobiliePage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold text-wichtel-900">Immobilie</h1>
        <p className="mt-1 text-sm text-wichtel-700">
          Stammdaten, Geometrie und Ausstattung der Wichtelalm.
        </p>
      </header>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="card-header">
            <span className="font-semibold">Stammdaten</span>
          </div>
          <div className="card-body space-y-2 text-sm">
            <Row label="Objekt">{property.name}</Row>
            <Row label="Adresse">
              {property.address.street}, {property.address.zip}{" "}
              {property.address.city}
            </Row>
            <Row label="Region">
              {property.address.region}, Bezirk {property.address.district}
            </Row>
            <Row label="Grundbuch">
              KG {property.address.cadastralCommunityNumber}{" "}
              {property.address.cadastralCommunity},{" "}
              {property.address.landRegisterNumber}, {property.address.court}
            </Row>
            <Row label="Seehöhe">
              {formatNumber(property.location.altitude_m, "m")}
            </Row>
            <Row label="Baujahr">
              {property.buildYear} /{" "}
              {property.buildYearFromEnergyCertificate} (EA)
            </Row>
            <Row label="Konstruktion">{property.building.construction}</Row>
            <Row label="Dach">
              {property.building.roof.shape} ·{" "}
              {property.building.roof.material}, First{" "}
              {formatNumber(property.building.roof.ridgeHeight_m, "m")}
            </Row>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="font-semibold">Kauf</span>
          </div>
          <div className="card-body space-y-2 text-sm">
            <Row label="Kaufpreis">{formatEuro(property.purchase.price_eur)}</Row>
            <Row label="€ / m² BGF">
              {formatEuro(
                property.purchase.price_eur /
                  property.building.grossFloorArea_m2
              )}
            </Row>
            <Row label="Verkäufer">{property.purchase.seller}</Row>
            <Row label="Makler">
              {property.purchase.broker.agency} (Obj-Nr{" "}
              {property.purchase.broker.objectNumber})
            </Row>
            <Row label="Maklerprovision">
              {formatEuro(
                property.purchase.incidentalCosts.brokerCommission_eur
              )}{" "}
              brutto
            </Row>
            <Row label="GrESt">
              {formatPercent(
                property.purchase.incidentalCosts.realEstateTransferTaxRate
              )}
            </Row>
            <Row label="GB-Eintragung">
              {formatPercent(
                property.purchase.incidentalCosts.landRegistryFeeRate
              )}
            </Row>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <div className="card-header">
            <span className="font-semibold">Gebäude-Geometrie</span>
          </div>
          <div className="card-body space-y-2 text-sm">
            <Row label="BGF gesamt">
              {formatArea(property.building.grossFloorArea_m2)}
            </Row>
            <Row label="Brutto-Volumen">
              {formatNumber(property.building.grossVolume_m3, "m³")}
            </Row>
            <Row label="Gebäudehülle">
              {formatArea(property.building.envelopeArea_m2)}
            </Row>
            <Row label="Kompaktheit A/V">
              {formatNumber(property.building.compactness_AV_1perM, "1/m")}
            </Row>
            <Row label="Gesamthöhe">
              {formatNumber(property.building.totalHeight_m, "m")}
            </Row>
            <Row label="Schnittlänge">
              {formatNumber(property.building.totalSectionLength_m, "m")}
            </Row>
            <Row label="Raumhöhe EG-Ost">
              {formatNumber(property.building.clearHeightEG_east_m, "m")} (Block)
            </Row>
            <Row label="Raumhöhe EG-West">
              {formatNumber(property.building.clearHeightEG_west_m, "m")} (Massiv)
            </Row>
            <Row label="Terrasse">{formatArea(property.building.terraceArea_m2)}</Row>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="font-semibold">Bauteile &amp; U-Werte (EA)</span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-wichtel-600">
                <th className="px-5 py-2 text-left font-medium">Bauteil</th>
                <th className="px-2 py-2 text-right font-medium">Fläche</th>
                <th className="px-5 py-2 text-right font-medium">U-Wert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wichtel-100">
              {components.components
                .filter(
                  (c) => c.uValue_bestand_WperM2K != null && c.area_m2 != null
                )
                .sort(
                  (a, b) =>
                    (b.uValue_bestand_WperM2K ?? 0) -
                    (a.uValue_bestand_WperM2K ?? 0)
                )
                .map((c) => (
                  <tr key={c.id}>
                    <td className="px-5 py-2">
                      <div className="font-medium text-wichtel-900">{c.name}</div>
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {formatArea(c.area_m2)}
                    </td>
                    <td className="px-5 py-2 text-right tabular-nums">
                      <UValueBadge value={c.uValue_bestand_WperM2K!} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <span className="font-semibold">Wohnungseigentum (WEG)</span>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wide text-wichtel-600">
              <th className="px-5 py-2 text-left font-medium">Top</th>
              <th className="px-2 py-2 text-left font-medium">Art</th>
              <th className="px-2 py-2 text-right font-medium">Anteil</th>
              <th className="px-2 py-2 text-left font-medium">Eigentümer</th>
              <th className="px-5 py-2 text-left font-medium">Kauf</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-wichtel-100">
            {property.units.list.map((u) => (
              <tr key={u.top}>
                <td className="px-5 py-2 font-semibold">Top {u.top}</td>
                <td className="px-2 py-2">{u.type}</td>
                <td className="px-2 py-2 text-right tabular-nums">
                  {u.shares}
                </td>
                <td className="px-2 py-2">{u.owner}</td>
                <td className="px-5 py-2">
                  {u.forSale ? (
                    u.purchaseContract === "secondary" ? (
                      <span className="pill-warn" title={u.purchaseNote}>
                        Zusatz-KV{" "}
                        {u.purchasePrice_eur
                          ? `(${(u.purchasePrice_eur / 1000).toFixed(0)} k)`
                          : ""}
                      </span>
                    ) : (
                      <span className="pill-ok">im Kauf</span>
                    )
                  ) : (
                    <span className="pill-danger">NICHT im Kauf</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
              <th className="px-5 py-2 text-left font-medium">Besonderheit</th>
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
            <tr className="bg-wichtel-50">
              <td className="px-5 py-2 font-semibold">Summe</td>
              <td />
              <td className="px-2 py-2 text-right font-semibold tabular-nums">
                {formatArea(property.address.totalPlotArea_m2)}
              </td>
              <td />
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 border-b border-wichtel-50 py-1.5 last:border-0">
      <div className="w-40 shrink-0 text-xs font-medium uppercase tracking-wide text-wichtel-600">
        {label}
      </div>
      <div className="flex-1 text-wichtel-900">{children}</div>
    </div>
  );
}

function UValueBadge({ value }: { value: number }) {
  // Targetting: modern ≤0.20; ok ≤0.35; bad >0.8
  let tone = "pill-ok";
  if (value > 0.8) tone = "pill-danger";
  else if (value > 0.35) tone = "pill-warn";
  return <span className={tone}>{value.toFixed(3)}</span>;
}
