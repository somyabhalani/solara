// Solara PDF Report Generator Utility
import { jsPDF } from 'jspdf';
import { SOLAR_ASSUMPTIONS, PANEL_SPECS } from './calculations';
import type { CalculationResults } from './calculations';

interface ReportData {
  projectName: string;
  modeName: string;
  inputDetails: Record<string, string | number>;
  selectedPanel: number;
  results: CalculationResults;
}

export function generatePdfReport(data: ReportData): void {
  const { projectName, modeName, inputDetails, selectedPanel, results } = data;
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const panelSpec = PANEL_SPECS[selectedPanel] || PANEL_SPECS[450];
  const primaryColor = [217, 119, 6]; // amber-600 solar gold
  const secondaryColor = [30, 41, 59]; // slate-800
  const lightBg = [254, 253, 247]; // warm sand cream

  // Helper to draw horizontal line
  const drawLine = (y: number) => {
    doc.setDrawColor(231, 229, 228); // stone-200
    doc.setLineWidth(0.5);
    doc.line(15, y, 195, y);
  };

  // --- PAGE 1: TITLE & COVER DETAILS ---
  // Background Accents
  doc.setFillColor(28, 25, 23); // stone-900 warm top bar
  doc.rect(0, 0, 210, 45, 'F');

  // App Brand Logo/Title (Clean premium style)
  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(28);
  doc.text('SOLARA', 15, 22);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(253, 224, 71); // yellow-300 solar gold
  doc.text('INTELLIGENT SOLAR PLANNING REPORT', 15, 30);

  // Date and Powered By (Right Aligned Header)
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 195, 20, { align: 'right' });
  doc.text('Powered by Ananta Labs', 195, 27, { align: 'right' });

  // Project Header
  let y = 60;
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(projectName.toUpperCase(), 15, y);
  
  y += 6;
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text(`Planning Mode: ${modeName}`, 15, y);

  y += 12;
  drawLine(y);

  // --- SECTION 1: SYSTEM SPECIFICATION SUMMARY ---
  y += 10;
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('System Specifications & Sizing', 15, y);

  y += 8;
  // Grid layout for specs
  const specData = [
    { label: 'Required Solar Capacity', value: `${results.requiredSolarCapacityKw} kW` },
    { label: 'Total Solar Panels', value: `${results.panelsCount} x ${selectedPanel}W` },
    { label: 'Expected Daily Generation', value: `${results.expectedDailyGenKwh} kW/h/day` },
    { label: 'Estimated Roof Space Needed', value: `${results.roofAreaRequiredSqFt} sq ft (${results.roofAreaRequiredSqM} sq m)` }
  ];

  // Draw 2x2 grid card
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.roundedRect(15, y, 180, 45, 3, 3, 'F');
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.setLineWidth(0.3);
  doc.roundedRect(15, y, 180, 45, 3, 3, 'S');

  // Text inside specs card
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  
  let gridY = y + 10;
  doc.text(specData[0].label, 20, gridY);
  doc.text(specData[1].label, 110, gridY);

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text(specData[0].value, 20, gridY + 6);
  doc.text(specData[1].value, 110, gridY + 6);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(specData[2].label, 20, gridY + 20);
  doc.text(specData[3].label, 110, gridY + 20);

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text(specData[2].value, 20, gridY + 26);
  doc.text(specData[3].value, 110, gridY + 26);

  // --- SECTION 2: INPUT PLANNING PARAMETERS ---
  y += 44; // Compact spacing below specs card
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Input Configuration Parameters', 15, y);

  y += 5;
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);

  // Print input fields key/value
  const inputs = Object.entries(inputDetails);
  let inputY = y + 4;
  inputs.forEach(([key, val]) => {
    doc.setFont('Helvetica', 'bold');
    doc.text(key, 20, inputY);
    doc.setFont('Helvetica', 'normal');
    doc.text(String(val), 95, inputY);
    inputY += 5.0; // 5.0mm spacing per input for perfect balance
  });

  y = inputY + 2.5; 
  drawLine(y);

  // --- SECTION 3: SEASONAL PRODUCTION SIMULATION ---
  y += 6; 
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Seasonal Solar Yield Simulation', 15, y);

  y += 4.5;
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Solar generation varies across seasons. Calculations show surplus/deficit relative to daily load:', 15, y);

  y += 4.5;
  // Render clean table
  const colWidths = [45, 45, 45, 45];
  const tableHeaders = ['Season', 'Daily Generation', 'Monthly Gen.', 'Balance vs Demand'];
  
  // Header Row
  doc.setFillColor(30, 41, 59); // dark slate
  doc.rect(15, y, 180, 8, 'F');
  
  doc.setFont('Helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9.5);
  
  let headerX = 20;
  tableHeaders.forEach((header, idx) => {
    doc.text(header, headerX, y + 5.5);
    headerX += colWidths[idx];
  });

  // Table Data Rows
  y += 8;
  const rows = [
    { season: 'Summer (110%)', daily: `${results.summer.dailyGenKwh} kW/h`, monthly: `${results.summer.monthlyGenKwh} kW/h`, balance: results.summer.surplusDeficitKwh >= 0 ? `+${results.summer.surplusDeficitKwh} kW/h (Surplus)` : `${results.summer.surplusDeficitKwh} kW/h (Deficit)` },
    { season: 'Winter (85%)', daily: `${results.winter.dailyGenKwh} kW/h`, monthly: `${results.winter.monthlyGenKwh} kW/h`, balance: results.winter.surplusDeficitKwh >= 0 ? `+${results.winter.surplusDeficitKwh} kW/h (Surplus)` : `${results.winter.surplusDeficitKwh} kW/h (Deficit)` },
    { season: 'Monsoon (60%)', daily: `${results.monsoon.dailyGenKwh} kW/h`, monthly: `${results.monsoon.monthlyGenKwh} kW/h`, balance: results.monsoon.surplusDeficitKwh >= 0 ? `+${results.monsoon.surplusDeficitKwh} kW/h (Surplus)` : `${results.monsoon.surplusDeficitKwh} kW/h (Deficit)` }
  ];

  doc.setFont('Helvetica', 'normal');
  doc.setTextColor(15, 23, 42);

  rows.forEach((row, rowIdx) => {
    // Alternating rows
    if (rowIdx % 2 === 1) {
      doc.setFillColor(241, 245, 249);
    } else {
      doc.setFillColor(255, 255, 255);
    }
    doc.rect(15, y, 180, 7.5, 'F');

    // Balance text color (green for surplus, red for deficit)
    const isSurplus = !row.balance.includes('Deficit');
    
    let colX = 20;
    
    doc.setTextColor(15, 23, 42);
    doc.text(row.season, colX, y + 5.0);
    
    colX += colWidths[0];
    doc.text(row.daily, colX, y + 5.0);
    
    colX += colWidths[1];
    doc.text(row.monthly, colX, y + 5.0);
    
    colX += colWidths[2];
    doc.setTextColor(isSurplus ? 16 : 185, isSurplus ? 124 : 28, isSurplus ? 16 : 28); // emerald or red
    doc.setFont('Helvetica', 'bold');
    doc.text(row.balance, colX, y + 5.0);
    
    doc.setFont('Helvetica', 'normal');
    y += 7.5;
  });

  y += 4.5;
  drawLine(y);

  // --- SECTION 4: ENGINEERING ASSUMPTIONS ---
  y += 5.5;
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Standard Engineering Assumptions (India Region)', 15, y);

  y += 4.5;
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);

  const assumptionsText = [
    `• Average Peak Sun Hours: ${SOLAR_ASSUMPTIONS.peakSunHours} hours per day (annual average).`,
    `• Overall System Performance Ratio (Efficiency): ${(SOLAR_ASSUMPTIONS.systemEfficiency * 100).toFixed(0)}% (covers inverter losses, wiring, dust, temperature coefficient).`,
    `• Seasonal generation adjustments applied: Summer +10% (1.10), Winter -15% (0.85), Monsoon -40% (0.60).`,
    `• Solar panels specifications used: ${panelSpec.wattage}W peak rating. Panel dimension = ${panelSpec.widthM}m x ${panelSpec.heightM}m (~${panelSpec.areaSqM} sq m).`
  ];

  assumptionsText.forEach((line) => {
    doc.text(line, 15, y);
    y += 3.8; // Compact clean line spacing
  });

  // Separate, Small, Elegant Disclaimer above the footer to prevent any overlaps
  doc.setFont('Helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(120, 113, 108); // stone-500
  doc.text('• Disclaimer: Estimates are engineering calculations based on regional averages. Actual yield depends on shading, dust, and roof azimuth.', 15, 280);

  // Footer Branding - pushed down to 290mm (perfect clean spacing)
  doc.setTextColor(148, 163, 184); // slate-400
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Confidential Engineering Document. Created using Solara Planner. Support: hello@anantalabs.app', 15, 290);
  doc.text('Page 1 of 1', 195, 290, { align: 'right' });

  // Save the PDF
  doc.save(`Solara_Report_${projectName.replace(/\s+/g, '_')}.pdf`);
}
