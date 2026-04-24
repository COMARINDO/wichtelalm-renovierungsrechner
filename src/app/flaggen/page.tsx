import { AlertTriangle, AlertCircle, Info } from "lucide-react";

type Flag = {
  id: number;
  title: string;
  severity: "kritisch" | "wichtig" | "hinweis";
  source: string;
  finding: string;
  risk: string;
  action: string;
  cost: string;
};

const flags: Flag[] = [
  {
    id: 1,
    title: "Feuchteschaden Dachstuhl",
    severity: "kritisch",
    source: "Energieausweis 2017 (Schlussbemerkung Gutachter)",
    finding:
      "Warmluft aus der beheizten Gaststube steigt durch die ungenügend gedämmte Betondecke auf, kondensiert an der Holzschalung des Dachstuhls. Wörtliche Warnung 2017: „VORSICHT! Die Feuchtigkeit legt sich auf der Schalung ab.“",
    risk:
      "9 Jahre lang möglicherweise unadressiert → Schimmel, Fäulnis, im schlimmsten Fall Hausschwamm.",
    action:
      "Dachbodenbegehung mit Holz-Feuchtemessgerät; Schalung und Sparren nahe First und Traufe prüfen; Pilzbefall und Geruch dokumentieren.",
    cost: "Nur Schalung 11.000 – 18.000 € · Kompletter Dachstuhl 50.000 – 80.000 €",
  },
  {
    id: 2,
    title: "Vorkaufsrechte (12 Personen)",
    severity: "kritisch",
    source: "Grundbuch C-Blatt, Eintragungen 29 + 30 (1992)",
    finding:
      "Zwei Zusatzvereinbarungen vom 30.09. und 07.10.1992 geben insg. 12 Personen (5× Westermayr, 7× Tröstl) ein Vorkaufsrecht an den verkauften Tops 1, 3, 4, 5.",
    risk:
      "Jede einzelne berechtigte Person kann den Kauf durch Ausübung ihres Rechts verhindern. Kaufvertrag kann platzen nach bereits erfolgtem Aufwand.",
    action:
      "Vor Unterschrift: Verzichtserklärungen aller 12 Berechtigten einholen, oder aufschiebende Bedingung im Kaufvertrag verankern.",
    cost: "Bei Platzen: 2.000 – 5.000 € frustrierte Aufwendungen (Gutachter, Notar, Finanzierung)",
  },
  {
    id: 4,
    title: "Wasserversorgung: Quelle / Regenwasser",
    severity: "kritisch",
    source: "Lageplan + Exposé + Schnitt (WASSERZISTERNE)",
    finding:
      "Keine öffentliche Wasserleitung. Eigenversorgung aus Regenwasser-Zisterne (~40.000 L, UV-Anlage) und möglicherweise Quelle („Q“ auf Lageplan).",
    risk:
      "Ohne gültigen Wasserrechtsbescheid und aktuelle Trinkwasseranalyse ist Gastronomie-Betrieb unzulässig. Ergiebigkeit im Sommer ungewiss.",
    action:
      "Wasserrechtsbescheid beschaffen; Trinkwasseranalyse (< 12 Monate) anfordern; UV-Anlage & Filter auf Wartungsstand prüfen.",
    cost: "Neubewilligung + Gutachten 2.000 – 5.000 € · Aufbereitung neu 3.000 – 7.000 € · evtl. Bohrbrunnen 8.000 – 15.000 €",
  },
  {
    id: 5,
    title: "Kläranlagen (2× Purator) — Bewilligung?",
    severity: "wichtig",
    source: "Exposé „2 Purator Kläranlagen“",
    finding:
      "Zwei biologische Kleinkläranlagen; ersetzen die alten Senkgruben im Plan.",
    risk:
      "Ohne Wasserrechtsbewilligung, Wartungsvertrag und Eigenüberwachung droht Betriebsuntersagung.",
    action:
      "Bescheide, Wartungshistorie und Einleitbedingungen beschaffen.",
    cost: "Wartungsvertrag ~600 €/a · Instandsetzung 1.500 – 4.000 € · Neubau falls defekt 15.000 – 25.000 €",
  },
  {
    id: 6,
    title: "Garage Top 2 wird mitgekauft (entschärft 2026-04-23)",
    severity: "hinweis",
    source: "Gruppen-Entscheidung 2026-04-23 · Grundbuch B-LNR 5",
    finding:
      "Top 2 (Garage 129,80 m² mit 12 m Montagegrube) gehört EIBL Lifte. Die Gruppe hat entschieden, die Garage über einen zweiten, separaten Kaufvertrag mit EIBL Lifte mit-zuerwerben — kalkulatorisch 20.000 €, verhandelbar (realistisch 15.000 – 40.000 €). Damit 100 % der Anteile in einer Hand.",
    risk:
      "Noch offen: konkreter Verkaufspreis verhandeln, EVN-Trafostation-Standort & Mietverhältnis klären, Altlasten-Check (Öl/Hydraulikflüssigkeit aus Lift-Werkstattzeit) empfohlen.",
    action:
      "Parallel zum Haupt-KV mit EIBL Lifte verhandeln (nicht erst nach Unterschrift). Bodenprobe in der Montagegrube. WEG-Aufteilungsvertrag TZ 684/1996 trotzdem beschaffen (Wasserspeicher, Gemeinschaftseinrichtungen).",
    cost: "Ankauf 20.000 € (Annahme) + Nebenkosten ~1.000 – 1.500 € (GrESt, Eintragung) + ev. Altlasten-Sanierung 2.000 – 10.000 € je nach Befund.",
  },
  {
    id: 7,
    title: "Massiv-Außenwand ohne Dämmung (U=1,089)",
    severity: "wichtig",
    source: "EA 2017, Bauteil AW01",
    finding:
      "80 m² Betonhohlstein-Fassade West-Block ohne jede Außendämmung.",
    risk:
      "Hoher Heizwärmeverlust; Kondensat/Schimmel an Innenoberfläche bei zu wenig Heizen.",
    action:
      "WDVS 16–20 cm Mineralwolle; bei Blockbau-Optik mit Holzschalung ergänzen.",
    cost: "~10.000 – 17.600 € für 80 m² WDVS",
  },
  {
    id: 8,
    title: "Öl-Kessel am Lebensende + evtl. unterdimensioniert",
    severity: "wichtig",
    source: "EA 2017, Heizungsdaten",
    finding:
      "Baujahr 1978–1994; 34,9 kW Nennleistung bei 41,2 kW Heizlast; η_100 = 85 %; kein Modulbetrieb; kein Pufferspeicher.",
    risk:
      "Totalausfall im Winter → Frostschäden; jedenfalls nicht mehr förderkonform zu ersetzen durch Öl.",
    action:
      "Austausch auf Hackschnitzel (empfohlen auf 950 m — autark, kein Zuliefer-Risiko im Winter) oder Stückholz (bei eigenem Holz). Sole-WP nur nach thermischer Sanierung sinnvoll; Luft-WP auf 950 m wegen JAZ ≤ 2,5 nicht zu empfehlen. Pellets entfällt (Gruppen-Entscheidung 2026-04-23, Lieferlogistik bergauf kritisch).",
    cost: "Hackschnitzel brutto 38.000 – 48.000 €, nach Kesseltausch-Förderung 8.500 € netto ~30.000 – 40.000 €. Stückholz 20.000 – 30.000 €. Sole-WP 42.000 – 55.000 € (netto ~30.000 – 42.000 €).",
  },
  {
    id: 9,
    title: "WW-Speicher 527 L laut EA im unkonditionierten Bereich",
    severity: "wichtig",
    source: "EA 2017",
    finding:
      "Gutachter verortet den Warmwasser-Speicher im „nicht konditionierten Bereich“ — das wäre energetisch ungünstig (1.088 kWh/a Standby-Verluste).",
    risk:
      "Eingabefehler möglich ODER tatsächlich so → dann zu verlegen.",
    action:
      "Bei Besichtigung physisch verorten; ggf. Übergabe in den Heizraum EG.",
    cost: "Verlegung 1.500 – 3.500 €",
  },
  {
    id: 10,
    title: "Balkon Südost (Holz, auskragend)",
    severity: "wichtig",
    source: "Südostansicht p12",
    finding:
      "Holzbalkon/Laubengang im DG — klassische Schwachstelle bei 1990er Holzhäusern (Feuchteeintrag, Fäulnis an Einbindestelle).",
    risk: "Statik, Sicherheit, Feuchteeintritt in Konstruktion.",
    action:
      "Holzfeuchte messen, Befestigung prüfen, Geländer-Stabilität.",
    cost: "Sanierung 5.000 – 15.000 € · Abriss + Neubau 10.000 – 18.000 €",
  },
  {
    id: 11,
    title: "Offener Kamin (vmtl. Gaststube)",
    severity: "hinweis",
    source: "EA 2017 Anmerkung",
    finding: "Offener Kamin vorhanden (Ort unklar).",
    risk:
      "Niedriger Wirkungsgrad (10–30%); Luftreinhaltungs-Bestimmungen.",
    action: "Ort klären; Rauchfangkehrer-Befund; bei Nutzungsänderung prüfen.",
    cost: "Umbau auf geschlossenen Kaminofen 3.000 – 8.000 €",
  },
  {
    id: 12,
    title: "Luftdichtheit sehr schlecht (n = 2,0 1/h)",
    severity: "hinweis",
    source: "EA 2017",
    finding:
      "Deutlich zu hoher Luftwechsel, typisch für undichte Fenster + Dach-Anschlüsse.",
    risk:
      "Hohe Lüftungswärmeverluste; bei Sanierungsplanung wichtig.",
    action: "Blower-Door-Test; Leckstellen kartieren vor Sanierung.",
    cost: "Blower-Door 600 – 1.000 € · Dichtungsarbeiten 3.000 – 8.000 €",
  },
  {
    id: 13,
    title: "210 m ungedämmte Heizungs-Anbindeleitungen",
    severity: "hinweis",
    source: "EA 2017",
    finding: "Anbindeleitungen laut EA komplett ungedämmt.",
    risk: "Unnötiger Wärmeverlust, einfach zu beheben.",
    action: "Post-Isolierung mit Armaflex.",
    cost: "2.100 – 5.250 € → Amortisation ca. 3 Jahre",
  },
];

export default function FlagsPage() {
  const bySeverity = (s: Flag["severity"]) => flags.filter((f) => f.severity === s);
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold text-wichtel-900">Rote Flaggen</h1>
        <p className="mt-1 text-sm text-wichtel-700">
          Priorisierte Prüfpunkte mit Kostenrisiko — Due-Diligence-Checkliste
          für Besichtigung und Kaufvertrag.
        </p>
      </header>

      <Section
        title="Kritisch — vor Kaufvertrag klären"
        icon={<AlertTriangle className="h-5 w-5 text-red-600" />}
        flags={bySeverity("kritisch")}
        severity="kritisch"
      />
      <Section
        title="Wichtig — in den ersten Wochen"
        icon={<AlertCircle className="h-5 w-5 text-amber-600" />}
        flags={bySeverity("wichtig")}
        severity="wichtig"
      />
      <Section
        title="Hinweis — bei Besichtigung erfassen"
        icon={<Info className="h-5 w-5 text-blue-600" />}
        flags={bySeverity("hinweis")}
        severity="hinweis"
      />
    </div>
  );
}

function Section({
  title,
  icon,
  flags,
  severity,
}: {
  title: string;
  icon: React.ReactNode;
  flags: Flag[];
  severity: Flag["severity"];
}) {
  if (flags.length === 0) return null;
  const pillCls =
    severity === "kritisch"
      ? "pill-danger"
      : severity === "wichtig"
      ? "pill-warn"
      : "pill";
  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold text-wichtel-900">
        {icon} {title}
      </h2>
      <div className="space-y-3">
        {flags.map((f) => (
          <div key={f.id} className="card">
            <div className="card-header">
              <div className="flex items-center gap-3">
                <span className={pillCls}>#{f.id}</span>
                <span className="font-semibold">{f.title}</span>
              </div>
              <span className="text-xs text-wichtel-600">{f.source}</span>
            </div>
            <div className="card-body grid gap-3 text-sm md:grid-cols-2">
              <div>
                <div className="section-title">Befund</div>
                <p className="mt-1 text-wichtel-800">{f.finding}</p>
              </div>
              <div>
                <div className="section-title">Risiko</div>
                <p className="mt-1 text-wichtel-800">{f.risk}</p>
              </div>
              <div>
                <div className="section-title">Maßnahme</div>
                <p className="mt-1 text-wichtel-800">{f.action}</p>
              </div>
              <div>
                <div className="section-title">Kostenrahmen</div>
                <p className="mt-1 font-medium text-wichtel-900">{f.cost}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
