import { jsPDF } from 'jspdf';
import { SOLAR_ASSUMPTIONS, PANEL_SPECS } from './calculations';
import type { Appliance, CalculationResults } from './calculations';

interface ReportData {
  projectName: string;
  modeName: string;
  inputDetails: Record<string, string | number>;
  selectedPanel: number;
  results: CalculationResults;
  appliances?: Appliance[];
}

const PAGE_WIDTH = 210;
const MARGIN = 15;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
type PdfColor = readonly [number, number, number];
const COLORS = {
  ink: [28, 25, 23] as const,
  muted: [120, 113, 108] as const,
  line: [231, 229, 228] as const,
  panel: [254, 252, 245] as const,
  amber: [217, 119, 6] as const,
  yellow: [253, 224, 71] as const,
  green: [5, 150, 105] as const,
  red: [225, 29, 72] as const
};

export function generatePdfReport(data: ReportData): void {
  const { projectName, modeName, inputDetails, selectedPanel, results, appliances = [] } = data;
  const panelSpec = PANEL_SPECS[selectedPanel] || PANEL_SPECS[450];
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let y = 0;

  const text = (value: string, x: number, baseline: number, size = 10, bold = false, color: PdfColor = COLORS.ink) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.text(value, x, baseline);
  };

  const line = (baseline: number) => {
    doc.setDrawColor(...COLORS.line);
    doc.setLineWidth(0.35);
    doc.line(MARGIN, baseline, PAGE_WIDTH - MARGIN, baseline);
  };

  const header = (section: string) => {
    doc.setFillColor(...COLORS.ink);
    doc.rect(0, 0, PAGE_WIDTH, 24, 'F');
    text('SOLARA', MARGIN, 11, 17, true, [255, 255, 255]);
    text('INTELLIGENT SOLAR PLANNING', MARGIN, 18, 7.5, true, COLORS.yellow);
    text(section.toUpperCase(), PAGE_WIDTH - MARGIN, 13, 8, true, [255, 255, 255]);
    y = 36;
  };

  const title = (value: string) => {
    text(value, MARGIN, y, 14, true, COLORS.amber);
    y += 8;
  };

  const card = (x: number, top: number, width: number, height: number, label: string, value: string) => {
    doc.setFillColor(...COLORS.panel);
    doc.setDrawColor(...COLORS.line);
    doc.roundedRect(x, top, width, height, 2.5, 2.5, 'FD');
    text(label.toUpperCase(), x + 5, top + 7, 7, true, COLORS.muted);
    text(value, x + 5, top + 16, 12, true, COLORS.ink);
  };

  const footer = () => {
    const page = doc.getCurrentPageInfo().pageNumber;
    line(286);
    text('Powered by Ananta Labs  |  somyabhalani@gmail.com  |  hello@anantalabs.app', MARGIN, 292, 7.5, false, COLORS.muted);
    text(`Solara report  |  Page ${page}`, PAGE_WIDTH - MARGIN, 292, 7.5, false, COLORS.muted);
  };

  header('Project blueprint');
  text(projectName.toUpperCase(), MARGIN, y, 20, true, COLORS.ink);
  y += 7;
  text(`Planning mode: ${modeName}`, MARGIN, y, 9, false, COLORS.muted);
  text(`Generated: ${new Date().toLocaleDateString()}`, PAGE_WIDTH - MARGIN, y, 9, false, COLORS.muted);
  y += 10;
  line(y);
  y += 12;
  title('System overview');
  card(MARGIN, y, 86, 25, 'Solar capacity', `${results.requiredSolarCapacityKw} kW`);
  card(MARGIN + 94, y, 86, 25, 'Panel array', `${results.panelsCount} x ${selectedPanel}W`);
  y += 31;
  card(MARGIN, y, 86, 25, 'Daily generation', `${results.expectedDailyGenKwh} kWh`);
  card(MARGIN + 94, y, 86, 25, 'Roof footprint', `${results.roofAreaRequiredSqFt} ft2`);
  y += 38;
  title('Planning inputs');
  Object.entries(inputDetails).forEach(([key, value]) => {
    text(key, MARGIN + 4, y, 8.5, true, COLORS.muted);
    const lines = doc.splitTextToSize(String(value), 95) as string[];
    lines.forEach((entry, index) => text(entry, 90, y + index * 4.5, 8.5, false, COLORS.ink));
    y += Math.max(6, lines.length * 4.5);
  });
  y += 4;
  title('Engineering assumptions');
  const assumptions = [
    `Peak sun hours: ${SOLAR_ASSUMPTIONS.peakSunHours} hours per day`,
    `System efficiency: ${(SOLAR_ASSUMPTIONS.systemEfficiency * 100).toFixed(0)}% performance ratio`,
    'Seasonal factors: Summer 110%, Winter 85%, Monsoon 60%',
    `Panel specification: ${panelSpec.wattage}W, ${panelSpec.widthM}m x ${panelSpec.heightM}m, ${panelSpec.areaSqM} m2`
  ];
  assumptions.forEach((value) => { text(value, MARGIN + 4, y, 8.5, false, COLORS.ink); y += 6; });
  text('Estimates are planning projections. Actual yield depends on shade, orientation, temperature, dust, wiring, inverter and site conditions.', MARGIN, 270, 7.5, false, COLORS.muted);
  footer();

  doc.addPage();
  header('Demand and yield');
  title('Energy balance');
  card(MARGIN, y, 86, 25, 'Daily demand', `${results.dailyDemandKwh} kWh`);
  card(MARGIN + 94, y, 86, 25, 'Monthly demand', `${results.monthlyDemandKwh} kWh`);
  y += 31;
  card(MARGIN, y, 86, 25, 'Annual demand', `${results.annualDemandKwh} kWh`);
  card(MARGIN + 94, y, 86, 25, 'Connected load', `${results.connectedLoadKw} kW`);
  y += 38;
  title('Seasonal yield comparison');
  const seasons = [
    ['Summer (110%)', results.summer],
    ['Winter (85%)', results.winter],
    ['Monsoon (60%)', results.monsoon]
  ] as const;
  doc.setFillColor(...COLORS.ink);
  doc.rect(MARGIN, y, CONTENT_WIDTH, 9, 'F');
  text('SEASON', MARGIN + 4, y + 6, 7.5, true, [255, 255, 255]);
  text('DAILY GENERATION', MARGIN + 57, y + 6, 7.5, true, [255, 255, 255]);
  text('MONTHLY GENERATION', MARGIN + 105, y + 6, 7.5, true, [255, 255, 255]);
  text('BALANCE', MARGIN + 158, y + 6, 7.5, true, [255, 255, 255]);
  y += 9;
  seasons.forEach(([name, season], index) => {
    if (index % 2 === 1) { doc.setFillColor(247, 245, 240); doc.rect(MARGIN, y, CONTENT_WIDTH, 11, 'F'); }
    text(name, MARGIN + 4, y + 7, 8, false, COLORS.ink);
    text(`${season.dailyGenKwh} kWh`, MARGIN + 57, y + 7, 8, false, COLORS.ink);
    text(`${season.monthlyGenKwh} kWh`, MARGIN + 105, y + 7, 8, false, COLORS.ink);
    const balanceColor = season.surplusDeficitKwh >= 0 ? COLORS.green : COLORS.red;
    text(`${season.surplusDeficitKwh >= 0 ? '+' : ''}${season.surplusDeficitKwh} kWh`, MARGIN + 158, y + 7, 8, true, balanceColor);
    y += 11;
  });
  y += 15;
  if (appliances.length > 0) {
    title('Appliance load profile');
    doc.setFillColor(...COLORS.ink);
    doc.rect(MARGIN, y, CONTENT_WIDTH, 9, 'F');
    text('APPLIANCE', MARGIN + 4, y + 6, 7.5, true, [255, 255, 255]);
    text('QTY', MARGIN + 100, y + 6, 7.5, true, [255, 255, 255]);
    text('POWER', MARGIN + 120, y + 6, 7.5, true, [255, 255, 255]);
    text('HOURS', MARGIN + 143, y + 6, 7.5, true, [255, 255, 255]);
    text('DAILY kWh', MARGIN + 165, y + 6, 7.5, true, [255, 255, 255]);
    y += 9;
    appliances.forEach((appliance, index) => {
      if (index % 2 === 1) { doc.setFillColor(247, 245, 240); doc.rect(MARGIN, y, CONTENT_WIDTH, 9, 'F'); }
      text(appliance.name.slice(0, 30), MARGIN + 4, y + 6, 8, false, COLORS.ink);
      text(String(appliance.quantity), MARGIN + 100, y + 6, 8, false, COLORS.ink);
      text(`${appliance.wattage} W`, MARGIN + 120, y + 6, 8, false, COLORS.ink);
      text(`${appliance.hoursPerDay} h`, MARGIN + 143, y + 6, 8, false, COLORS.ink);
      text(`${((appliance.quantity * appliance.wattage * appliance.hoursPerDay) / 1000).toFixed(2)}`, MARGIN + 165, y + 6, 8, false, COLORS.ink);
      y += 9;
    });
  } else {
    text('No appliance demand was entered for this planning mode.', MARGIN, y, 9, false, COLORS.muted);
  }
  footer();

  doc.addPage();
  header('Technical notes');
  title('How this blueprint was calculated');
  const notes = [
    'Solar capacity is sized from daily energy demand divided by peak sun hours and system efficiency.',
    'Panel count is rounded up to a whole panel, and required roof footprint uses the selected panel specification.',
    'Roof Area mode reports the maximum physically usable array and intentionally reports demand as zero because no load profile was supplied.',
    'Existing Solar mode estimates generation from the installed panel count and rating. Appliance support is indicative, not a load certification.',
    'A qualified solar professional should verify structural loading, electrical protection, inverter sizing, battery requirements, grid rules and local permitting.'
  ];
  notes.forEach((note, index) => {
    text(`${index + 1}.`, MARGIN + 3, y, 9, true, COLORS.amber);
    const wrapped = doc.splitTextToSize(note, 165) as string[];
    wrapped.forEach((entry, lineIndex) => text(entry, MARGIN + 11, y + lineIndex * 5, 9, false, COLORS.ink));
    y += wrapped.length * 5 + 5;
  });
  y += 5;
  title('Contact and ownership');
  text('Solara Intelligent Solar Blueprint', MARGIN + 3, y, 10, true, COLORS.ink);
  y += 7;
  text('Powered by Ananta Labs', MARGIN + 3, y, 9, false, COLORS.ink);
  y += 6;
  text('somyabhalani@gmail.com  |  hello@anantalabs.app', MARGIN + 3, y, 9, false, COLORS.amber);
  y += 16;
  doc.setFillColor(...COLORS.panel);
  doc.roundedRect(MARGIN, y, CONTENT_WIDTH, 30, 3, 3, 'F');
  text('DISCLAIMER', MARGIN + 6, y + 9, 8, true, COLORS.amber);
  const disclaimer = doc.splitTextToSize('This report contains estimates based on the assumptions shown above. It is not a final electrical, structural, financial or installation design.', 165) as string[];
  disclaimer.forEach((entry, index) => text(entry, MARGIN + 6, y + 17 + index * 5, 8.5, false, COLORS.ink));
  footer();
  doc.save(`Solara_Report_${projectName.replace(/\s+/g, '_')}.pdf`);
}
