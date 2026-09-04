// Solara Solar Planning Calculation Engine

export interface Appliance {
  id: string;
  name: string;
  quantity: number;
  wattage: number;
  hoursPerDay: number;
  category: string; // 'cooling', 'lighting', 'appliances', 'computing', 'other'
}

export const APPLIANCE_DEFAULTS: Record<string, { name: string; wattage: number; hoursPerDay: number; category: string }> = {
  fan: { name: 'Ceiling Fan', wattage: 75, hoursPerDay: 12, category: 'cooling' },
  led: { name: 'LED Bulb', wattage: 12, hoursPerDay: 6, category: 'lighting' },
  fridge: { name: 'Refrigerator', wattage: 200, hoursPerDay: 24, category: 'appliances' },
  tv: { name: 'Television', wattage: 100, hoursPerDay: 5, category: 'appliances' },
  ac: { name: 'Air Conditioner', wattage: 1500, hoursPerDay: 8, category: 'cooling' },
  laptop: { name: 'Laptop Computer', wattage: 65, hoursPerDay: 6, category: 'computing' },
  desktop: { name: 'Desktop Computer', wattage: 250, hoursPerDay: 5, category: 'computing' },
  pump: { name: 'Water Pump (1 HP)', wattage: 750, hoursPerDay: 2, category: 'other' },
  washing: { name: 'Washing Machine', wattage: 500, hoursPerDay: 1, category: 'appliances' },
  custom: { name: 'Custom Appliance', wattage: 100, hoursPerDay: 4, category: 'other' }
};

export interface PanelSpec {
  wattage: number; // in Watts
  areaSqM: number; // in sq meters
  areaSqFt: number; // in sq ft
  widthM: number;
  heightM: number;
}

export const PANEL_SPECS: Record<number, PanelSpec> = {
  400: { wattage: 400, areaSqM: 2.0, areaSqFt: 21.5, widthM: 1.0, heightM: 2.0 },
  450: { wattage: 450, areaSqM: 2.2, areaSqFt: 23.7, widthM: 1.1, heightM: 2.0 },
  550: { wattage: 550, areaSqM: 2.6, areaSqFt: 28.0, widthM: 1.13, heightM: 2.3 },
  600: { wattage: 600, areaSqM: 3.0, areaSqFt: 32.3, widthM: 1.3, heightM: 2.3 }
};

// Constant Solar Assumptions
export const SOLAR_ASSUMPTIONS = {
  peakSunHours: 5.5, // hours/day
  systemEfficiency: 0.80, // 80% performance ratio
  seasonalAdjustments: {
    summer: 1.10, // 110%
    winter: 0.85, // 85%
    monsoon: 0.60 // 60%
  }
};

export interface CalculationResults {
  // Demand
  dailyDemandKwh: number;
  monthlyDemandKwh: number;
  annualDemandKwh: number;
  connectedLoadKw: number;

  // Solar Sizing
  requiredSolarCapacityKw: number;
  panelsCount: number;
  roofAreaRequiredSqM: number;
  roofAreaRequiredSqFt: number;

  // Expected Yield (Standard)
  expectedDailyGenKwh: number;
  expectedMonthlyGenKwh: number;
  expectedAnnualGenKwh: number;

  // Seasonal Yields
  summer: {
    dailyGenKwh: number;
    monthlyGenKwh: number;
    surplusDeficitKwh: number; // surplus if positive, deficit if negative
  };
  winter: {
    dailyGenKwh: number;
    monthlyGenKwh: number;
    surplusDeficitKwh: number;
  };
  monsoon: {
    dailyGenKwh: number;
    monthlyGenKwh: number;
    surplusDeficitKwh: number;
  };
}

/**
 * Calculates all solar planning outputs based on daily energy demand (kWh) and connected load (kW).
 */
export function calculateSolarPlan(
  dailyDemandKwh: number,
  connectedLoadKw: number,
  selectedPanelWattage: number = 450
): CalculationResults {
  const { peakSunHours, systemEfficiency, seasonalAdjustments } = SOLAR_ASSUMPTIONS;
  const panelSpec = PANEL_SPECS[selectedPanelWattage] || PANEL_SPECS[450];

  // 1. Calculate Required Capacity
  // Daily Generation = Capacity (kW) * Peak Sun Hours * Efficiency
  // Therefore, Capacity (kW) = Daily Demand / (Peak Sun Hours * Efficiency)
  const baseYieldMultiplier = peakSunHours * systemEfficiency; // 5.5 * 0.8 = 4.4
  const requiredSolarCapacityKw = dailyDemandKwh / baseYieldMultiplier;

  // 2. Panel Counts (rounded up)
  const panelCapacityKw = panelSpec.wattage / 1000;
  const panelsCount = Math.max(0, Math.ceil(requiredSolarCapacityKw / panelCapacityKw));
  const finalSolarCapacityKw = panelsCount * panelCapacityKw;

  // 3. Roof Area Required
  const roofAreaRequiredSqM = panelsCount * panelSpec.areaSqM;
  const roofAreaRequiredSqFt = panelsCount * panelSpec.areaSqFt;

  // 4. Expected Standard Generation (using final actual capacity)
  const expectedDailyGenKwh = finalSolarCapacityKw * baseYieldMultiplier;
  const expectedMonthlyGenKwh = expectedDailyGenKwh * 30;
  const expectedAnnualGenKwh = expectedDailyGenKwh * 365;

  // 5. Seasonal Generations & Balance
  const summerDaily = expectedDailyGenKwh * seasonalAdjustments.summer;
  const summerMonthly = summerDaily * 30;
  const summerSurplus = summerDaily - dailyDemandKwh;

  const winterDaily = expectedDailyGenKwh * seasonalAdjustments.winter;
  const winterMonthly = winterDaily * 30;
  const winterSurplus = winterDaily - dailyDemandKwh;

  const monsoonDaily = expectedDailyGenKwh * seasonalAdjustments.monsoon;
  const monsoonMonthly = monsoonDaily * 30;
  const monsoonSurplus = monsoonDaily - dailyDemandKwh;

  return {
    dailyDemandKwh,
    monthlyDemandKwh: dailyDemandKwh * 30,
    annualDemandKwh: dailyDemandKwh * 365,
    connectedLoadKw,
    requiredSolarCapacityKw: parseFloat(finalSolarCapacityKw.toFixed(2)),
    panelsCount,
    roofAreaRequiredSqM: parseFloat(roofAreaRequiredSqM.toFixed(1)),
    roofAreaRequiredSqFt: parseFloat(roofAreaRequiredSqFt.toFixed(1)),
    expectedDailyGenKwh: parseFloat(expectedDailyGenKwh.toFixed(2)),
    expectedMonthlyGenKwh: parseFloat(expectedMonthlyGenKwh.toFixed(1)),
    expectedAnnualGenKwh: parseFloat(expectedAnnualGenKwh.toFixed(1)),
    summer: {
      dailyGenKwh: parseFloat(summerDaily.toFixed(2)),
      monthlyGenKwh: parseFloat(summerMonthly.toFixed(1)),
      surplusDeficitKwh: parseFloat((summerSurplus * 30).toFixed(1))
    },
    winter: {
      dailyGenKwh: parseFloat(winterDaily.toFixed(2)),
      monthlyGenKwh: parseFloat(winterMonthly.toFixed(1)),
      surplusDeficitKwh: parseFloat((winterSurplus * 30).toFixed(1))
    },
    monsoon: {
      dailyGenKwh: parseFloat(monsoonDaily.toFixed(2)),
      monthlyGenKwh: parseFloat(monsoonMonthly.toFixed(1)),
      surplusDeficitKwh: parseFloat((monsoonSurplus * 30).toFixed(1))
    }
  };
}

/**
 * Calculates results when user inputs available Roof Area directly.
 */
export function calculateFromRoofArea(
  roofArea: number,
  unit: 'sqft' | 'sqm',
  selectedPanelWattage: number = 450
): {
  maxPanels: number;
  maxCapacityKw: number;
  expectedDailyGenKwh: number;
  roofUtilizationPct: number;
  roofAreaRequiredSqM: number;
  roofAreaRequiredSqFt: number;
  results: CalculationResults;
} {
  const panelSpec = PANEL_SPECS[selectedPanelWattage] || PANEL_SPECS[450];
  const areaInSqM = unit === 'sqm' ? roofArea : roofArea * 0.092903; // convert sqft to sqm
  const panelAreaSqM = panelSpec.areaSqM;

  // We should leave ~15% space for walkways and roof edge buffers (important for engineering safety!)
  const usableAreaSqM = areaInSqM * 0.85; 
  const maxPanels = Math.max(0, Math.floor(usableAreaSqM / panelAreaSqM));
  
  const maxCapacityKw = (maxPanels * panelSpec.wattage) / 1000;
  const baseYieldMultiplier = SOLAR_ASSUMPTIONS.peakSunHours * SOLAR_ASSUMPTIONS.systemEfficiency; // 4.4
  const expectedDailyGenKwh = maxCapacityKw * baseYieldMultiplier;

  const actualUsedAreaSqM = maxPanels * panelAreaSqM;
  const roofUtilizationPct = areaInSqM > 0 ? (actualUsedAreaSqM / areaInSqM) * 100 : 0;

  // Roof mode describes available generation; it does not know the property's demand.
  const results = calculateSolarPlan(0, 0, selectedPanelWattage);
  
  // Override sizing details with roof planning calculations
  results.panelsCount = maxPanels;
  results.requiredSolarCapacityKw = parseFloat(maxCapacityKw.toFixed(2));
  results.roofAreaRequiredSqM = parseFloat(actualUsedAreaSqM.toFixed(1));
  results.roofAreaRequiredSqFt = parseFloat((actualUsedAreaSqM * 10.7639).toFixed(1));
  results.expectedDailyGenKwh = parseFloat(expectedDailyGenKwh.toFixed(2));
  results.expectedMonthlyGenKwh = parseFloat((expectedDailyGenKwh * 30).toFixed(1));
  results.expectedAnnualGenKwh = parseFloat((expectedDailyGenKwh * 365).toFixed(1));

  const seasonal = SOLAR_ASSUMPTIONS.seasonalAdjustments;
  results.summer.dailyGenKwh = parseFloat((expectedDailyGenKwh * seasonal.summer).toFixed(2));
  results.summer.monthlyGenKwh = parseFloat((expectedDailyGenKwh * seasonal.summer * 30).toFixed(1));
  results.summer.surplusDeficitKwh = parseFloat((expectedDailyGenKwh * seasonal.summer * 30).toFixed(1));
  results.winter.dailyGenKwh = parseFloat((expectedDailyGenKwh * seasonal.winter).toFixed(2));
  results.winter.monthlyGenKwh = parseFloat((expectedDailyGenKwh * seasonal.winter * 30).toFixed(1));
  results.winter.surplusDeficitKwh = parseFloat((expectedDailyGenKwh * seasonal.winter * 30).toFixed(1));
  results.monsoon.dailyGenKwh = parseFloat((expectedDailyGenKwh * seasonal.monsoon).toFixed(2));
  results.monsoon.monthlyGenKwh = parseFloat((expectedDailyGenKwh * seasonal.monsoon * 30).toFixed(1));
  results.monsoon.surplusDeficitKwh = parseFloat((expectedDailyGenKwh * seasonal.monsoon * 30).toFixed(1));

  return {
    maxPanels,
    maxCapacityKw: parseFloat(maxCapacityKw.toFixed(2)),
    expectedDailyGenKwh: parseFloat(expectedDailyGenKwh.toFixed(2)),
    roofUtilizationPct: parseFloat(roofUtilizationPct.toFixed(1)),
    roofAreaRequiredSqM: parseFloat(actualUsedAreaSqM.toFixed(1)),
    roofAreaRequiredSqFt: parseFloat((actualUsedAreaSqM * 10.7639).toFixed(1)),
    results
  };
}

/**
 * Calculates results based on existing system.
 */
export function calculateFromExistingSystem(
  panelsCount: number,
  panelWattage: number
): {
  totalCapacityKw: number;
  expectedDailyGenKwh: number;
  expectedMonthlyGenKwh: number;
  supportedAppliances: string[];
  results: CalculationResults;
} {
  const totalCapacityKw = (panelsCount * panelWattage) / 1000;
  const baseYieldMultiplier = SOLAR_ASSUMPTIONS.peakSunHours * SOLAR_ASSUMPTIONS.systemEfficiency; // 4.4
  const expectedDailyGenKwh = totalCapacityKw * baseYieldMultiplier;

  // Let's deduce what typical load this could sustain
  const dailySustainedKwh = expectedDailyGenKwh;

  // List of standard appliances supported by this existing system size
  const supported: string[] = [];
  if (totalCapacityKw >= 0.5) {
    supported.push('LED Bulbs (10+)', 'Ceiling Fans (4+)', 'Smart TV & WiFi', 'Laptops & Chargers');
  }
  if (totalCapacityKw >= 1.5) {
    supported.push('Single-door Refrigerator', 'Washing Machine');
  }
  if (totalCapacityKw >= 3.0) {
    supported.push('1.5 Ton Inverter AC (Summer operation)', 'Microwave Oven / Induction Cooker');
  }
  if (totalCapacityKw >= 5.0) {
    supported.push('Multiple ACs', 'Electric Water Pump (1 HP+)', 'Full Home Power Backup');
  }

  // Create full solar calculations matching this production capacity
  const results = calculateSolarPlan(dailySustainedKwh, totalCapacityKw * 0.8, panelWattage);

  return {
    totalCapacityKw: parseFloat(totalCapacityKw.toFixed(2)),
    expectedDailyGenKwh: parseFloat(expectedDailyGenKwh.toFixed(2)),
    expectedMonthlyGenKwh: parseFloat((expectedDailyGenKwh * 30).toFixed(1)),
    supportedAppliances: supported.length > 0 ? supported : ['Basic LED bulbs', 'Mobile chargers'],
    results
  };
}
