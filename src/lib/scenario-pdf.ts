import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export interface ScenarioPdfBausteinRow {
  gruppe: string;
  baustein: string;
  variante: string;
  quelle: string;
  brutto: string;
  foerderung: string;
}

export interface ScenarioPdfOfferRow {
  kalkulation: string;
  bereich: string;
  posten: string;
  betrag: string;
}

export interface ScenarioPdfInput {
  titel: string;
  untertitel: string;
  presetZeile: string;
  parameterBlock: string[];
  bausteinZeilen: ScenarioPdfBausteinRow[];
  positionsZeilen: ScenarioPdfOfferRow[];
  summenZeilen: [string, string][];
  hinweise: string[];
  /** Baustein-ID → Varianten-ID für Reproduktion */
  auswahlTechnisch: [string, string][];
}

function lastTableY(doc: jsPDF): number {
  const lt = (doc as unknown as { lastAutoTable?: { finalY: number } })
    .lastAutoTable;
  return typeof lt?.finalY === "number" ? lt.finalY : 40;
}

export function downloadScenarioPdf(data: ScenarioPdfInput): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 14;
  let y = 16;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(data.titel, margin, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(data.untertitel, margin, y);
  y += 6;
  doc.setFontSize(9);
  doc.text(data.presetZeile, margin, y);
  y += 8;

  doc.setFont("helvetica", "bold");
  doc.text("Einstellungen", margin, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  for (const line of data.parameterBlock) {
    doc.text(line, margin, y);
    y += 4.2;
  }
  y += 3;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Bausteine — gewählte Varianten", margin, y);
  y += 2;

  autoTable(doc, {
    startY: y,
    head: [
      [
        "Gruppe",
        "Baustein",
        "Variante",
        "Quelle",
        "Brutto",
        "Förderung",
      ],
    ],
    body: data.bausteinZeilen.map((r) => [
      r.gruppe,
      r.baustein,
      r.variante,
      r.quelle,
      r.brutto,
      r.foerderung,
    ]),
    styles: {
      fontSize: 7.5,
      cellPadding: 1.2,
      overflow: "linebreak",
      valign: "top",
    },
    headStyles: { fillColor: [55, 65, 81], textColor: 255, fontStyle: "bold" },
    columnStyles: {
      0: { cellWidth: 24 },
      1: { cellWidth: 42 },
      2: { cellWidth: 52 },
      3: { cellWidth: 28 },
      4: { cellWidth: 22, halign: "right" },
      5: { cellWidth: 22, halign: "right" },
    },
    margin: { left: margin, right: margin },
  });

  y = lastTableY(doc) + 10;
  if (y > 250) {
    doc.addPage();
    y = 16;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Zusätzlich aktivierte Angebotspositionen", margin, y);
  y += 2;

  if (data.positionsZeilen.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.text("Keine Zusatzpositionen angehakt.", margin, y + 5);
    y += 12;
  } else {
    autoTable(doc, {
      startY: y,
      head: [["Kalkulation", "Bereich", "Posten", "Betrag"]],
      body: data.positionsZeilen.map((r) => [
        r.kalkulation,
        r.bereich,
        r.posten,
        r.betrag,
      ]),
      styles: {
        fontSize: 7.5,
        cellPadding: 1.2,
        overflow: "linebreak",
        valign: "top",
      },
      headStyles: { fillColor: [55, 65, 81], textColor: 255, fontStyle: "bold" },
      columnStyles: {
        0: { cellWidth: 32 },
        1: { cellWidth: 32 },
        2: { cellWidth: 88 },
        3: { cellWidth: 28, halign: "right" },
      },
      margin: { left: margin, right: margin },
    });
    y = lastTableY(doc) + 8;
  }

  if (y > 230) {
    doc.addPage();
    y = 16;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Summen (nach aktuellem Rechnerstand)", margin, y);
  y += 2;
  autoTable(doc, {
    startY: y,
    body: data.summenZeilen,
    styles: { fontSize: 9, cellPadding: 1.5 },
    columnStyles: {
      0: { cellWidth: 95, fontStyle: "bold" },
      1: { cellWidth: 85, halign: "right" },
    },
    margin: { left: margin, right: margin },
  });

  y = lastTableY(doc) + 10;
  doc.setFont("helvetica", "bold");
  doc.text("Hinweise", margin, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  for (const h of data.hinweise) {
    const lines = doc.splitTextToSize(h, pageW - 2 * margin);
    doc.text(lines, margin, y);
    y += lines.length * 3.8 + 2;
  }

  doc.addPage();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Technische Auswahl (Baustein → Varianten-ID)", margin, 16);
  autoTable(doc, {
    startY: 20,
    head: [["Baustein-ID", "Varianten-ID"]],
    body: data.auswahlTechnisch,
    styles: { fontSize: 8, cellPadding: 1 },
    headStyles: { fillColor: [71, 85, 105], textColor: 255, fontStyle: "bold" },
    margin: { left: margin, right: margin },
  });

  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  doc.save(`Wichtelalm-Szenario-${stamp}.pdf`);
}
