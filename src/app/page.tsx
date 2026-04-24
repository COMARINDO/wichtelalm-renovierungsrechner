import Link from "next/link";
import type { Route } from "next";
import { property, measures } from "@/lib/data";
import { Kpi, KpiGrid } from "@/components/kpi";
import {
  formatArea,
  formatEuro,
  formatInt,
  formatNumber,
  formatPercent,
} from "@/lib/utils";
import {
  AlertTriangle,
  ArrowRight,
  Flame,
  Home,
  Landmark,
  SquareStack,
  Thermometer,
  Wrench,
} from "lucide-react";

export default function DashboardPage() {
  const purchasePrice = property.purchase.price_eur;
  const incidentalCosts =
    purchasePrice *
      (property.purchase.incidentalCosts.realEstateTransferTaxRate +
        property.purchase.incidentalCosts.landRegistryFeeRate) +
    (property.purchase.incidentalCosts.brokerCommission_eur ?? 0);

  const hwb = property.energy.hwb_kWh_m2a;
  const bgf = property.building.grossFloorArea_m2;
  const absoluteHWB = hwb * bgf;
  const heatingOil_l = Math.round(absoluteHWB / 9.8);
  const heatingOilCost = heatingOil_l * 1.2;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold text-wichtel-900">
          Wichtelalm — Übersicht
        </h1>
        <p className="mt-1 text-sm text-wichtel-700">
          Gasthaus &amp; Schutzhütte am Eibl · Am Berg 12, 3184 Türnitz ·{" "}
          {formatInt(property.location.altitude_m, "m")} Seehöhe · Baujahr{" "}
          {property.buildYear}
        </p>
      </header>

      <section>
        <h2 className="section-title mb-3">Kauf</h2>
        <KpiGrid>
          <Kpi label="Kaufpreis" value={formatEuro(purchasePrice)} />
          <Kpi
            label="Kaufnebenkosten"
            value={formatEuro(incidentalCosts)}
            hint="3,5% GrESt + 1,1% GB + 3% Makler (brutto)"
          />
          <Kpi
            label="Gesamt Kauf inkl. NK"
            value={formatEuro(purchasePrice + incidentalCosts)}
          />
          <Kpi
            label="Kaufgegenstand"
            value={`${property.units.forSale.length} von ${property.units.total} Tops`}
            hint={`${formatPercent(
              property.units.shareRatio
            )} Anteile · inkl. Garage TOP 2 (EIBL, Zusatz-KV 20.000 €)`}
          />
        </KpiGrid>
      </section>

      <section>
        <h2 className="section-title mb-3">Gebäude</h2>
        <KpiGrid>
          <Kpi
            label="Bruttogrundfläche"
            value={formatArea(bgf)}
            hint={`3 Geschoße · Höhe ${formatNumber(
              property.building.totalHeight_m,
              "m"
            )}`}
          />
          <Kpi
            label="Nutzfläche EG"
            value="~313 m²"
            hint="Gastraum, Extrazimmer, Küche, WCs, Heizraum"
          />
          <Kpi
            label="DG Rohdachboden"
            value="~340 m²"
            hint="Ausbau zu 3 Apartments geplant"
            tone="warn"
          />
          <Kpi
            label="Grundstück"
            value={formatArea(property.address.totalPlotArea_m2)}
            hint={`${property.address.parcels.length} Parzellen · Terrasse ~100 m²`}
          />
        </KpiGrid>
      </section>

      <section>
        <h2 className="section-title mb-3">Energie (EA 2017)</h2>
        <KpiGrid>
          <Kpi
            label="HWB Standortklima"
            value={`${formatNumber(hwb, "kWh/m²a")}`}
            hint={`Klasse ${property.energy.hwbClass}`}
            tone="warn"
          />
          <Kpi
            label="Gebäude-Heizlast"
            value={`${formatNumber(property.energy.totalHeatLoad_kW, "kW")}`}
            hint={`Ist-Kessel nur ~34,9 kW — unterdimensioniert?`}
            tone="danger"
          />
          <Kpi
            label="Heizölverbrauch (rechn.)"
            value={`~${formatInt(heatingOil_l, "L/a")}`}
            hint={`≈ ${formatEuro(heatingOilCost)} bei 1,20 €/L`}
          />
          <Kpi
            label="CO₂-Emissionen"
            value={`${formatNumber(property.energy.CO2_kg_m2a, "kg/m²a")}`}
            hint="Klasse G — Dekarbonisierung nötig"
            tone="danger"
          />
        </KpiGrid>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-wichtel-600" />
              <span className="font-semibold">Sanierungs-Pakete (Übersicht)</span>
            </div>
            <Link
              href="/szenario"
              className="flex items-center gap-1 text-sm text-wichtel-700 hover:underline"
            >
              Szenario öffnen <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="divide-y divide-wichtel-100">
            {measures.packagePresets.map((pkg) => (
              <div key={pkg.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-medium text-wichtel-900">{pkg.name}</div>
                    <div className="mt-0.5 text-sm text-wichtel-700">
                      {pkg.description}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-lg font-semibold text-wichtel-900">
                      {formatEuro(pkg.totalCost_eur_estimate?.mid)}
                    </div>
                    <div className="text-xs text-wichtel-600">
                      {formatEuro(pkg.totalCost_eur_estimate?.low)} –{" "}
                      {formatEuro(pkg.totalCost_eur_estimate?.high)}
                    </div>
                    {pkg.netInvest_eur_estimate && (
                      <div className="mt-1 text-xs text-emerald-700">
                        nach Förderung:{" "}
                        {formatEuro(pkg.netInvest_eur_estimate.mid)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <span className="font-semibold">Rote Flaggen</span>
            </div>
            <Link
              href="/flaggen"
              className="flex items-center gap-1 text-sm text-wichtel-700 hover:underline"
            >
              Alle <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="divide-y divide-wichtel-100 text-sm">
            <li className="px-5 py-3">
              <span className="pill-danger mr-2">kritisch</span>
              Feuchte Dachstuhl (EA-Warnung 2017)
            </li>
            <li className="px-5 py-3">
              <span className="pill-danger mr-2">kritisch</span>
              Vorkaufsrechte 12 Personen
            </li>
            <li className="px-5 py-3">
              <span className="pill-warn mr-2">wichtig</span>
              Quelle/Regenwasser Trinkwasserprüfung
            </li>
            <li className="px-5 py-3">
              <span className="pill-warn mr-2">wichtig</span>
              Heizkessel Bj. 1978–94 am Lebensende
            </li>
            <li className="px-5 py-3">
              <span className="pill-ok mr-2">entschärft</span>
              Garage Top 2 wird mitgekauft (20k)
            </li>
          </ul>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <InfoCard
          title="Rechtliche Eckdaten"
          icon={<Landmark className="h-5 w-5 text-wichtel-600" />}
          href="/recht"
        >
          <Bullet label="Eigentumsform">Wohnungseigentum, 5 Tops</Bullet>
          <Bullet label="Zum Kauf">
            Alle 5 Tops — Haupt-KV (Top 1/3/4/5, Schacherl) + Zusatz-KV (Top 2
            Garage, EIBL, 20.000 € kalkuliert)
          </Bullet>
          <Bullet label="Anteile">
            1562/1562 = {formatPercent(property.units.shareRatio)} (100 %)
          </Bullet>
          <Bullet label="Vorkaufsrechte">
            12 Personen (Fam. Westermayr, Fam. Tröstl)
          </Bullet>
          <Bullet label="Superädifikat">
            Bergstation ehem. Sessellift auf Gst .94
          </Bullet>
        </InfoCard>

        <InfoCard
          title="Technik"
          icon={<Flame className="h-5 w-5 text-wichtel-600" />}
          href="/immobilie"
        >
          <Bullet label="Heizung">
            Öl-Zentralheizung, {property.utilities.heating.tank_l} L Tank, Bj.
            1978–1994
          </Bullet>
          <Bullet label="Warmwasser">527 L indirekt beheizt</Bullet>
          <Bullet label="Wasser">
            Regenwasser ~40.000 L, UV-Anlage, evtl. Quelle
          </Bullet>
          <Bullet label="Abwasser">2× Purator-Kleinkläranlage</Bullet>
          <Bullet label="Strom">
            EVN-Trafo; Verteiler nicht am Stand der Technik
          </Bullet>
        </InfoCard>
      </section>
    </div>
  );
}

function InfoCard({
  title,
  icon,
  href,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  href?: Route;
  children: React.ReactNode;
}) {
  return (
    <div className="card">
      <div className="card-header">
        <div className="flex items-center gap-2">
          {icon}
          <span className="font-semibold">{title}</span>
        </div>
        {href && (
          <Link
            href={href}
            className="flex items-center gap-1 text-sm text-wichtel-700 hover:underline"
          >
            Details <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
      <div className="card-body space-y-1.5 text-sm">{children}</div>
    </div>
  );
}

function Bullet({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <div className="w-36 shrink-0 text-xs font-medium uppercase tracking-wide text-wichtel-600">
        {label}
      </div>
      <div className="flex-1 text-wichtel-900">{children}</div>
    </div>
  );
}
