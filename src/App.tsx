// Solara - Intelligent Solar Planning Platform Main Application
import React, { useState, useEffect } from 'react';
import {
  Download,
  FolderOpen,
  HelpCircle,
  ShieldCheck,
  Mail,
  FileText,
  Sliders,
  AlertCircle,
  Plus
} from 'lucide-react';
import canvasConfetti from 'canvas-confetti';

// Import planning mode inputs
import { AppliancePlanning } from './components/AppliancePlanning';
import { DirectPowerPlanning } from './components/DirectPowerPlanning';
import { RoofAreaPlanning } from './components/RoofAreaPlanning';
import { ExistingSolarPlanning } from './components/ExistingSolarPlanning';

// Import visualization components
import { EnergyFlow } from './components/Visualizations/EnergyFlow';
import { RoofLayout } from './components/Visualizations/RoofLayout';
import { SeasonalComparison } from './components/Visualizations/SeasonalComparison';
import { ApplianceBreakdown } from './components/Visualizations/ApplianceBreakdown';

// Import utilities
import {
  calculateSolarPlan,
  calculateFromRoofArea,
  calculateFromExistingSystem,
  PANEL_SPECS,
  SOLAR_ASSUMPTIONS
} from './utils/calculations';
import type { Appliance, CalculationResults } from './utils/calculations';
import { generatePdfReport } from './utils/pdfReport';

// Interfaces for project saving
interface SolarProject {
  id: string;
  name: string;
  category: 'Home' | 'Office' | 'Farm' | 'Shop' | 'Warehouse' | 'Custom';
  activeTab: 'appliances' | 'direct' | 'roof' | 'existing';
  selectedPanel: number;
  // State specific fields
  appliances: Appliance[];
  requiredLoadKw: number;
  hoursOfOperation: number;
  roofArea: number;
  roofUnit: 'sqft' | 'sqm';
  existingPanelsCount: number;
  existingPanelWattage: number;
}

// Initial Preset Projects for premium UX experience out-of-the-box
const INITIAL_PROJECTS: SolarProject[] = [
  {
    id: 'proj_home',
    name: 'My Eco House',
    category: 'Home',
    activeTab: 'appliances',
    selectedPanel: 450,
    appliances: [
      { id: 'fan_1', name: 'Ceiling Fans', quantity: 4, wattage: 75, hoursPerDay: 10, category: 'cooling' },
      { id: 'led_1', name: 'LED Lighting', quantity: 12, wattage: 12, hoursPerDay: 6, category: 'lighting' },
      { id: 'fridge_1', name: 'Refrigerator', quantity: 1, wattage: 200, hoursPerDay: 24, category: 'appliances' },
      { id: 'tv_1', name: 'Smart TV', quantity: 1, wattage: 120, hoursPerDay: 5, category: 'appliances' },
      { id: 'laptop_1', name: 'MacBook Pro', quantity: 2, wattage: 65, hoursPerDay: 8, category: 'computing' }
    ],
    requiredLoadKw: 3.5,
    hoursOfOperation: 6,
    roofArea: 1200,
    roofUnit: 'sqft',
    existingPanelsCount: 8,
    existingPanelWattage: 450
  },
  {
    id: 'proj_office',
    name: 'TechLab Office HQ',
    category: 'Office',
    activeTab: 'direct',
    selectedPanel: 550,
    appliances: [],
    requiredLoadKw: 12.0,
    hoursOfOperation: 8,
    roofArea: 2500,
    roofUnit: 'sqft',
    existingPanelsCount: 24,
    existingPanelWattage: 550
  },
  {
    id: 'proj_farm',
    name: 'Ananta Hydro Farm',
    category: 'Farm',
    activeTab: 'roof',
    selectedPanel: 600,
    appliances: [],
    requiredLoadKw: 6.0,
    hoursOfOperation: 12,
    roofArea: 150,
    roofUnit: 'sqm',
    existingPanelsCount: 16,
    existingPanelWattage: 600
  }
];

export default function App() {

  // Interactive Planning States
  const [projects, setProjects] = useState<SolarProject[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('proj_home');
  const [projectName, setProjectName] = useState<string>('My Eco House');
  const [projectCategory, setProjectCategory] = useState<SolarProject['category']>('Home');

  const [activeTab, setActiveTab] = useState<'appliances' | 'direct' | 'roof' | 'existing'>('appliances');
  const [activeVizTab, setActiveVizTab] = useState<'flow' | 'roof' | 'seasonal' | 'appliances'>('flow');
  const [selectedPanel, setSelectedPanel] = useState<number>(450);

  // Mode 1: Appliance States
  const [appliances, setAppliances] = useState<Appliance[]>([]);

  // Mode 2: Direct Power States
  const [requiredLoadKw, setRequiredLoadKw] = useState<number>(3.5);
  const [hoursOfOperation, setHoursOfOperation] = useState<number>(6);

  // Mode 3: Roof Area States
  const [roofArea, setRoofArea] = useState<number>(1200);
  const [roofUnit, setRoofUnit] = useState<'sqft' | 'sqm'>('sqft');

  // Mode 4: Existing Solar States
  const [existingPanelsCount, setExistingPanelsCount] = useState<number>(8);
  const [existingPanelWattage, setExistingPanelWattage] = useState<number>(450);

  // Overlay Modals
  const [showHowToUse, setShowHowToUse] = useState<boolean>(false);
  const [showPrivacy, setShowPrivacy] = useState<boolean>(false);
  const [showTerms, setShowTerms] = useState<boolean>(false);
  const [showSaveModal, setShowSaveModal] = useState<boolean>(false);
  const [newProjectNameInput, setNewProjectNameInput] = useState<string>('');
  const [newProjectCategoryInput, setNewProjectCategoryInput] = useState<SolarProject['category']>('Home');

  // --- INITIALIZE & SYNC WITH LOCAL STORAGE ---
  useEffect(() => {
    // Load from local storage
    const savedProjects = localStorage.getItem('solara_projects');
    if (savedProjects) {
      try {
        const parsed = JSON.parse(savedProjects) as SolarProject[];
        setProjects(parsed);
        if (parsed.length > 0) {
          loadProject(parsed[0]);
        }
      } catch (e) {
        setProjects(INITIAL_PROJECTS);
        localStorage.setItem('solara_projects', JSON.stringify(INITIAL_PROJECTS));
        loadProject(INITIAL_PROJECTS[0]);
      }
    } else {
      setProjects(INITIAL_PROJECTS);
      localStorage.setItem('solara_projects', JSON.stringify(INITIAL_PROJECTS));
      loadProject(INITIAL_PROJECTS[0]);
    }

    // Always enforce light theme by default
    document.documentElement.classList.remove('dark');
  }, []);

  // Reset visualization tab if active input mode leaves appliance lists planning
  useEffect(() => {
    if (activeTab !== 'appliances' && activeVizTab === 'appliances') {
      setActiveVizTab('flow');
    }
  }, [activeTab, activeVizTab]);

  // Helper to load a selected project into states
  const loadProject = (proj: SolarProject) => {
    setSelectedProjectId(proj.id);
    setProjectName(proj.name);
    setProjectCategory(proj.category);
    setActiveTab(proj.activeTab);
    setSelectedPanel(proj.selectedPanel);
    setAppliances(proj.appliances || []);
    setRequiredLoadKw(proj.requiredLoadKw ?? 3.5);
    setHoursOfOperation(proj.hoursOfOperation ?? 6);
    setRoofArea(proj.roofArea ?? 1200);
    setRoofUnit(proj.roofUnit ?? 'sqft');
    setExistingPanelsCount(proj.existingPanelsCount ?? 8);
    setExistingPanelWattage(proj.existingPanelWattage ?? 450);
  };

  // Switch project trigger
  const handleSelectProject = (id: string) => {
    const proj = projects.find(p => p.id === id);
    if (proj) {
      loadProject(proj);
      canvasConfetti({ particleCount: 30, spread: 40, origin: { y: 0.8 } });
    }
  };



  // Create new project
  const handleCreateNewProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectNameInput.trim()) return;

    const newProject: SolarProject = {
      id: `proj_${Date.now()}`,
      name: newProjectNameInput,
      category: newProjectCategoryInput,
      activeTab: 'appliances',
      selectedPanel: 450,
      appliances: [
        { id: `preset_fan_${Date.now()}`, name: 'Fans', quantity: 3, wattage: 75, hoursPerDay: 8, category: 'cooling' },
        { id: `preset_led_${Date.now()}`, name: 'LED Bulbs', quantity: 6, wattage: 12, hoursPerDay: 6, category: 'lighting' }
      ],
      requiredLoadKw: 3.0,
      hoursOfOperation: 6,
      roofArea: 1000,
      roofUnit: 'sqft',
      existingPanelsCount: 6,
      existingPanelWattage: 450
    };

    const updatedList = [...projects, newProject];
    setProjects(updatedList);
    localStorage.setItem('solara_projects', JSON.stringify(updatedList));

    loadProject(newProject);
    setNewProjectNameInput('');
    setShowSaveModal(false);
    canvasConfetti({ particleCount: 100, spread: 80, origin: { y: 0.7 } });
  };



  // --- DYNAMIC CALCULATIONS CONNECTOR ---
  const results: CalculationResults = React.useMemo(() => {
    let dailyDemandKwh = 0;
    let connectedLoadKw = 0;

    switch (activeTab) {
      case 'appliances': {
        let connectedWatts = 0;
        let dailyWh = 0;
        appliances.forEach(app => {
          connectedWatts += app.quantity * app.wattage;
          dailyWh += app.quantity * app.wattage * app.hoursPerDay;
        });
        connectedLoadKw = parseFloat((connectedWatts / 1000).toFixed(2));
        dailyDemandKwh = parseFloat((dailyWh / 1000).toFixed(2));
        break;
      }
      case 'direct':
        connectedLoadKw = requiredLoadKw;
        dailyDemandKwh = requiredLoadKw * hoursOfOperation;
        break;
      case 'roof': {
        const roofResults = calculateFromRoofArea(roofArea, roofUnit, selectedPanel);
        // Direct potential yield serves as baseline
        return roofResults.results;
      }
      case 'existing': {
        const existing = calculateFromExistingSystem(existingPanelsCount, existingPanelWattage);
        return existing.results;
      }
    }

    return calculateSolarPlan(dailyDemandKwh, connectedLoadKw, selectedPanel);
  }, [
    activeTab,
    appliances,
    requiredLoadKw,
    hoursOfOperation,
    roofArea,
    roofUnit,
    selectedPanel,
    existingPanelsCount,
    existingPanelWattage
  ]);

  // Live overrides calculated specifically for sliders
  const panelSpec = PANEL_SPECS[selectedPanel] || PANEL_SPECS[450];
  const maxCapacityFromRoof = activeTab === 'roof' 
    ? calculateFromRoofArea(roofArea, roofUnit, selectedPanel).maxCapacityKw 
    : results.requiredSolarCapacityKw;

  // --- TRIGGER REPORT DOWNLOAD ---
  const triggerPdfReport = () => {
    let inputDetails: Record<string, string | number> = {};
    switch (activeTab) {
      case 'appliances':
        inputDetails = {
          'Planning Mode': 'Appliance load lists',
          'Total Appliances Added': appliances.length,
          'Active Connected Peak Load': `${results.connectedLoadKw} kW`,
          'Daily Energy Demand': `${results.dailyDemandKwh} kWh/day`
        };
        break;
      case 'direct':
        inputDetails = {
          'Planning Mode': 'Direct Power Specification',
          'Input Load Capacity': `${requiredLoadKw} kW`,
          'Daily Operation duration': `${hoursOfOperation} Hours`,
          'Energy Demand': `${results.dailyDemandKwh} kWh/day`
        };
        break;
      case 'roof':
        inputDetails = {
          'Planning Mode': 'Roof Footprint allocation',
          'Available Area': `${roofArea} ${roofUnit}`,
          'Selected Panel Rating': `${selectedPanel} Watts`,
          'Usable Space utilization': `${calculateFromRoofArea(roofArea, roofUnit, selectedPanel).roofUtilizationPct}%`
        };
        break;
      case 'existing':
        inputDetails = {
          'Planning Mode': 'Existing Solar Appraisal',
          'Current Panels Installed': existingPanelsCount,
          'Panel rating used': `${existingPanelWattage} W`,
          'Total System capacity': `${(existingPanelsCount * existingPanelWattage) / 1000} kW`
        };
        break;
    }

    generatePdfReport({
      projectName,
      modeName: activeTab.toUpperCase(),
      inputDetails,
      selectedPanel,
      results,
      appliances: activeTab === 'appliances' ? appliances : []
    });

    canvasConfetti({ particleCount: 80, spread: 80, origin: { x: 0.1, y: 0.8 } });
  };

  return (
    <div className="min-h-screen font-sans bg-[#faf9f6] text-stone-850 relative overflow-x-hidden">
      
      {/* GLOWING RADIAL AMBIENCE */}
      <div className="absolute top-0 right-0 w-[550px] h-[550px] rounded-full bg-yellow-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[550px] h-[550px] rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />

      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 border-b border-stone-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 md:h-24 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Display ONLY the large custom brand logo image */}
            <img
              src="/logo.png"
              alt="Solara Logo"
              className="h-14 md:h-18 w-auto object-contain select-none transition-transform hover:scale-105 shrink-0"
            />
            
            {/* Tagline only, separated by a premium subtle divider line */}
            <div className="flex flex-col border-l border-stone-200 pl-4 py-2">
              <span className="text-[10px] md:text-xs font-black tracking-[0.25em] text-yellow-600 uppercase font-['Montserrat']">Intelligent Solar Planning</span>
            </div>
          </div>

          {/* Quick Global Navigation Items */}
          <div className="flex items-center space-x-3">
            {/* Help How to Use */}
            <button
              onClick={() => setShowHowToUse(true)}
              className="p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-all cursor-pointer"
              title="How to Use Guide"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
            
            {/* Saved Blueprints Trigger */}
            <div className="hidden md:flex items-center bg-stone-100/90 border border-stone-200 rounded-2xl p-1.5">
              <select
                value={selectedProjectId}
                onChange={(e) => handleSelectProject(e.target.value)}
                className="bg-transparent text-xs font-black text-stone-700 focus:outline-none px-3 cursor-pointer py-1.5"
              >
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id} className="bg-white text-stone-850 text-xs font-bold">
                    {proj.name} ({proj.category})
                  </option>
                ))}
              </select>
              <button
                onClick={() => setShowSaveModal(true)}
                className="p-2.5 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-slate-950 shrink-0 active:scale-95 transition-all cursor-pointer"
                title="Create New Project"
              >
                <Plus className="w-4 h-4 font-black" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* DASHBOARD SHELL CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
        
        {/* TOP METRICS GLASS STRIP */}
        <section className="bg-white border border-stone-200 shadow-glass-light rounded-3xl p-6 flex flex-col md:flex-row items-stretch gap-6 transition-all duration-300">
          
          {/* Project Renaming & Blueprint Settings */}
          <div className="flex-1 flex flex-col justify-between pr-0 md:pr-6 border-r border-stone-200/50">
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2">
                <FolderOpen className="w-4 h-4 text-yellow-600" />
                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Selected Blueprint</span>
              </div>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="bg-transparent border-b border-transparent hover:border-stone-200 focus:border-yellow-500 focus:outline-none text-xl font-extrabold tracking-tight text-stone-850 pb-0.5 w-full transition-all"
                placeholder="Blueprint Name"
              />
              <div className="flex items-center space-x-2.5 mt-2">
                {['Home', 'Office', 'Farm', 'Shop', 'Warehouse'].map((cat) => (
                  <button
                    key={`cat-${cat}`}
                    onClick={() => setProjectCategory(cat as any)}
                    className={`px-3 py-1 rounded-md text-[10px] font-black border transition-all cursor-pointer ${
                      projectCategory === cat
                        ? 'bg-yellow-500/10 text-yellow-650 border-yellow-500/30'
                        : 'bg-transparent text-stone-500 border-stone-200 hover:text-stone-800 hover:bg-stone-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Quick Actions Buttons - Made significantly larger & Solar Gold theme! */}
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-stone-100">
              <button
                onClick={triggerPdfReport}
                type="button"
                className="flex-1 md:flex-initial flex items-center justify-center space-x-2.5 px-8 py-4.5 rounded-2xl text-sm font-black bg-stone-850 hover:bg-stone-750 active:scale-95 text-stone-100 border border-stone-750 shadow-lg transition-all cursor-pointer"
              >
                <Download className="w-4.5 h-4.5" />
                <span>Export PDF</span>
              </button>
            </div>
          </div>

          {/* Quick Sizing Metric Card 1 */}
          <div className="w-full md:w-56 bg-stone-50 border border-stone-200 rounded-2xl p-4 flex flex-col justify-between shrink-0 shadow-sm">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Recommended Solar Capacity</span>
            <div className="flex flex-col mt-2">
              <span className="text-3xl font-extrabold text-yellow-600 tracking-tight">{results.requiredSolarCapacityKw} <span className="text-xs">kW</span></span>
              <span className="text-[10px] text-stone-500 mt-1">Requiring <strong className="text-stone-700">{results.panelsCount}</strong> x {selectedPanel}W Panels</span>
            </div>
          </div>

          {/* Quick Sizing Metric Card 2 */}
          <div className="w-full md:w-56 bg-stone-50 border border-stone-200 rounded-2xl p-4 flex flex-col justify-between shrink-0 shadow-sm">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Expected Yield (Standard)</span>
            <div className="flex flex-col mt-2">
              <span className="text-3xl font-extrabold text-stone-850 tracking-tight">{results.expectedDailyGenKwh} <span className="text-xs">kWh</span></span>
              <span className="text-[10px] text-stone-500 mt-1">Monthly average: <strong className="text-stone-700">{results.expectedMonthlyGenKwh} kWh</strong></span>
            </div>
          </div>

          {/* Quick Sizing Metric Card 3 */}
          <div className="w-full md:w-56 bg-stone-50 border border-stone-200 rounded-2xl p-4 flex flex-col justify-between shrink-0 shadow-sm">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Required Roof Space</span>
            <div className="flex flex-col mt-2">
              <span className="text-3xl font-extrabold text-amber-600 tracking-tight">{results.roofAreaRequiredSqFt} <span className="text-xs">ft²</span></span>
              <span className="text-[10px] text-stone-500 mt-1">Or <strong className="text-stone-700">{results.roofAreaRequiredSqM} sq meters</strong> total footprint</span>
            </div>
          </div>
        </section>

        {/* INTERACTIVE CONTROLS GRID */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* LEFT INTERACTIVE FORM BLUEPRINT - 6 COLS */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white border border-stone-200 shadow-glass-light rounded-3xl p-6 space-y-6">
              
              {/* Tab Selector */}
              <div className="flex flex-col space-y-3">
                <label className="text-xs font-black text-stone-500 tracking-wider uppercase">Select Sizing Input Mode</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 bg-stone-100 border border-stone-200/80 p-1.5 rounded-2xl">
                  {[
                    { id: 'appliances', label: 'Appliance lists' },
                    { id: 'direct', label: 'Direct load kW' },
                    { id: 'roof', label: 'Roof Area footprint' },
                    { id: 'existing', label: 'Existing solar' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      type="button"
                      className={`py-3.5 px-2 text-xs font-black rounded-xl transition-all active:scale-95 cursor-pointer border ${
                        activeTab === tab.id
                          ? 'bg-yellow-500 text-slate-950 shadow border-yellow-400/20'
                          : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50/50 border-transparent font-bold'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Sizing Panel Forms */}
              <div className="pt-2 border-t border-stone-100">
                {activeTab === 'appliances' && (
                  <AppliancePlanning appliances={appliances} onChange={setAppliances} />
                )}
                {activeTab === 'direct' && (
                  <DirectPowerPlanning
                    requiredLoadKw={requiredLoadKw}
                    hoursOfOperation={hoursOfOperation}
                    onChange={(kw, h) => {
                      setRequiredLoadKw(kw);
                      setHoursOfOperation(h);
                    }}
                  />
                )}
                {activeTab === 'roof' && (
                  <RoofAreaPlanning
                    roofArea={roofArea}
                    unit={roofUnit}
                    selectedPanel={selectedPanel}
                    onChange={(a, u) => {
                      setRoofArea(a);
                      setRoofUnit(u);
                    }}
                  />
                )}
                {activeTab === 'existing' && (
                  <ExistingSolarPlanning
                    panelsCount={existingPanelsCount}
                    panelWattage={existingPanelWattage}
                    onChange={(c, w) => {
                      setExistingPanelsCount(c);
                      setExistingPanelWattage(w);
                    }}
                  />
                )}
              </div>

              {/* Dynamic Adjusting Sliders Section */}
              <div className="pt-6 border-t border-stone-100 space-y-4">
                <div className="flex items-center space-x-1.5 text-xs font-black text-stone-500 tracking-wider uppercase">
                  <Sliders className="w-4.5 h-4.5 text-yellow-600" />
                  <span>Interactive System Sliders</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  {/* Slider 1: Solar Panel Sizing Selection */}
                  <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-4 space-y-3">
                    <div className="flex justify-between text-xs">
                      <span className="text-stone-600 font-semibold">Select Panel Wattage</span>
                      <span className="font-bold text-yellow-600">{selectedPanel} W</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[400, 450, 550, 600].map((watt) => (
                        <button
                          key={`panel-btn-${watt}`}
                          onClick={() => setSelectedPanel(watt)}
                          className={`py-2.5 text-xs font-black rounded-xl border transition-all cursor-pointer ${
                            selectedPanel === watt
                              ? 'bg-yellow-500 text-slate-950 border-yellow-400/25 shadow-md'
                              : 'bg-white text-stone-600 border border-stone-200 hover:text-stone-900 hover:border-stone-300 font-bold'
                          }`}
                        >
                          {watt}W
                        </button>
                      ))}
                    </div>
                    <span className="text-[9px] text-stone-500 block">
                      Requires ~{panelSpec.areaSqFt} sq ft ({panelSpec.areaSqM} m²) roof footprint per panel.
                    </span>
                  </div>

                  {/* Slider 2: System Capacity Fine-tuning */}
                  <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-4 space-y-3">
                    <div className="flex justify-between text-xs">
                      <span className="text-stone-600 font-semibold">Fine-tune Required Capacity</span>
                      <span className="font-bold text-yellow-600">{maxCapacityFromRoof.toFixed(2)} kW</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="30"
                      step="0.5"
                      value={maxCapacityFromRoof}
                      disabled={activeTab === 'roof'}
                      onChange={(e) => {
                        // Recalculate daily load required from capacity
                        const cap = parseFloat(e.target.value);
                        if (activeTab === 'direct') {
                          setRequiredLoadKw(cap);
                        } else if (activeTab === 'appliances' && appliances.length > 0) {
                          const currentDailyDemand = appliances.reduce(
                            (total, app) => total + (app.quantity * app.wattage * app.hoursPerDay) / 1000,
                            0
                          );
                          const hoursPerDay = currentDailyDemand > 0
                            ? currentDailyDemand / Math.max(0.01, results.connectedLoadKw)
                            : 4.4;
                          setAppliances([
                            { id: 'ov_1', name: 'Fine-tuned System Load', quantity: 1, wattage: Math.round(cap * 1000), hoursPerDay: Math.min(24, hoursPerDay), category: 'other' }
                          ]);
                        }
                      }}
                      className="w-full h-1.5 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-yellow-500 disabled:opacity-40"
                    />
                    <div className="flex justify-between text-[9px] text-stone-400 font-semibold">
                      <span>0.5 kW</span>
                      <span>15 kW</span>
                      <span>30 kW</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* TECHNICAL SOLAR ASSUMPTIONS BLOCK */}
            <div className="bg-white border border-stone-200 shadow-glass-light rounded-3xl p-6 space-y-4">
              <div className="flex items-center space-x-2 text-xs font-semibold text-stone-500 tracking-wider uppercase">
                <AlertCircle className="w-4.5 h-4.5 text-yellow-600" />
                <span>Transparent Engineering Assumptions (India Region)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-3.5 bg-stone-50 border border-stone-200/80 rounded-2xl">
                  <span className="text-stone-400 uppercase tracking-widest text-[9px] font-bold block mb-1">Peak Sun Hours</span>
                  <span className="text-base font-extrabold text-stone-750">{SOLAR_ASSUMPTIONS.peakSunHours} Hours / Day</span>
                  <p className="text-[10px] text-stone-500 mt-1">Average annual solar irradiance hours.</p>
                </div>
                <div className="p-3.5 bg-stone-50 border border-stone-200/80 rounded-2xl">
                  <span className="text-stone-400 uppercase tracking-widest text-[9px] font-bold block mb-1">System Efficiency</span>
                  <span className="text-base font-extrabold text-stone-750">{(SOLAR_ASSUMPTIONS.systemEfficiency * 100).toFixed(0)}% performance index</span>
                  <p className="text-[10px] text-stone-500 mt-1">Covers dust, heat, wire & inverter losses.</p>
                </div>
                <div className="p-3.5 bg-stone-50 border border-stone-200/80 rounded-2xl">
                  <span className="text-stone-400 uppercase tracking-widest text-[9px] font-bold block mb-1">Seasonal Adjustment</span>
                  <div className="flex flex-col text-[10px] text-stone-600 mt-1 space-y-0.5 font-medium">
                    <span>Summer: <strong className="text-stone-800">110%</strong> yield</span>
                    <span>Winter: <strong className="text-stone-800">85%</strong> yield</span>
                    <span>Monsoon: <strong className="text-stone-800">60%</strong> yield</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT VISUALIZATIONS DASHBOARD - 6 COLS */}
          <div className="lg:col-span-6 space-y-4">
            
            {/* Visualizer Tab Switcher - Spacious and beautiful */}
            <div className="bg-white border border-stone-200 shadow-glass-light rounded-3xl p-3">
              <div className={`grid gap-2 bg-stone-100 border border-stone-200/80 p-1.5 rounded-2xl ${
                activeTab === 'appliances' 
                  ? 'grid-cols-2 sm:grid-cols-4' 
                  : 'grid-cols-3 sm:grid-cols-3'
              }`}>
                {[
                  { id: 'flow', label: 'Energy Flow' },
                  { id: 'roof', label: 'Roof Packing' },
                  { id: 'seasonal', label: 'Seasonal Yield' },
                  ...(activeTab === 'appliances' ? [{ id: 'appliances', label: 'Load Share' }] : [])
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveVizTab(tab.id as any)}
                    type="button"
                    className={`py-3.5 px-3 text-xs font-black rounded-xl transition-all active:scale-95 cursor-pointer border ${
                      activeVizTab === tab.id
                        ? 'bg-yellow-500 text-slate-950 shadow-lg shadow-yellow-500/10 border-yellow-400/25'
                        : 'text-stone-600 hover:text-yellow-600 hover:bg-stone-50/50 border-transparent font-bold'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active High-Fidelity Visualizer */}
            <div className="h-[440px]">
              {activeVizTab === 'flow' && (
                <EnergyFlow
                  generationKw={results.requiredSolarCapacityKw}
                  demandKwh={results.dailyDemandKwh}
                  connectedLoadKw={results.connectedLoadKw}
                />
              )}
              {activeVizTab === 'roof' && (
                <RoofLayout
                  roofArea={roofArea}
                  unit={roofUnit}
                  panelsCount={results.panelsCount}
                  selectedPanel={selectedPanel}
                />
              )}
              {activeVizTab === 'seasonal' && (
                <SeasonalComparison results={results} />
              )}
              {activeVizTab === 'appliances' && (
                <ApplianceBreakdown appliances={activeTab === 'appliances' ? appliances : []} />
              )}
            </div>
          </div>
        </section>
      </main>      {/* FOOTER BRANDING AND LEGISLATIVE ASSISTANCE */}
      <footer className="border-t border-stone-200 bg-white py-10 mt-12 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-stone-550 font-medium">
          
          {/* Ownership and contact */}
          <div className="flex flex-col items-center md:items-start gap-1">
            <img
              src="/logo.png"
              alt="Solara Logo"
              className="h-10 w-auto object-contain select-none transition-transform hover:scale-105 shrink-0"
            />
            <span>Powered by <a href="https://anantalabs.app" target="_blank" rel="noopener noreferrer" className="text-yellow-600 font-bold hover:underline">Ananta Labs</a></span>
          </div>

          {/* Support and contact details */}
          <div className="flex flex-col items-center md:items-center gap-1.5">
            <span className="flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-stone-500" />
              Contact: <a href="mailto:somyabhalani@gmail.com" className="text-stone-500 hover:text-yellow-650 transition-colors">somyabhalani@gmail.com</a>
              <span className="text-stone-300">|</span>
              <a href="mailto:hello@anantalabs.app" className="text-stone-500 hover:text-yellow-650 transition-colors">hello@anantalabs.app</a>
            </span>
            <span className="text-[10px] text-stone-400">&copy; 2026 Solara Intelligent Solar Blueprint. All Rights Reserved.</span>
          </div>

          {/* Privacy Terms Links */}
          <div className="flex items-center space-x-6">
            <button onClick={() => setShowPrivacy(true)} className="hover:text-yellow-600 transition-colors cursor-pointer">Privacy Policy</button>
            <button onClick={() => setShowTerms(true)} className="hover:text-yellow-600 transition-colors cursor-pointer">Terms of Service</button>
          </div>
        </div>
      </footer>

      {/* --- HOW TO USE MODAL --- */}
      {showHowToUse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-stone-200 max-w-lg w-full rounded-3xl p-6 space-y-4 shadow-2xl animate-slide-up">
            <div className="flex justify-between items-start border-b border-stone-100 pb-3">
              <h3 className="text-base font-extrabold text-stone-850">How to Use Solara Planner</h3>
              <button onClick={() => setShowHowToUse(false)} className="text-stone-400 hover:text-stone-600 font-bold text-lg leading-none cursor-pointer">&times;</button>
            </div>
            <div className="text-xs text-stone-600 space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar">
              <p>Welcome to Solara, an intelligent visual simulator for property-level solar planning.</p>
              <div className="space-y-2">
                <p className="font-bold text-stone-800">1. Select Input Mode</p>
                <p className="pl-3">• <strong>Appliance planning:</strong> Map specific appliances to model connected kW peak load and daily energy use.</p>
                <p className="pl-3">• <strong>Direct Power:</strong> Best for commercial buildings. Enter peak target load and operational hours.</p>
                <p className="pl-3">• <strong>Roof Area:</strong> Calculate maximum capacity and solar yield directly from sq ft / sq m available space.</p>
                <p className="pl-3">• <strong>Existing Solar:</strong> Load your current solar capacity. Solara appraises which appliances your array can sustain.</p>
              </div>
              <div className="space-y-2">
                <p className="font-bold text-stone-800">2. Interactive Tuning</p>
                <p>Use interactive sliders to immediately tune panel ratings (400W to 600W) or adjust fine loads. Calculations adjust live in the visual charts.</p>
              </div>
              <div className="space-y-2">
                <p className="font-bold text-stone-800">3. Save and Export Blueprints</p>
                <p>Click "Save Blueprint" to record drafts in browser localStorage. Click "Export PDF" to generate a detailed engineering report instantly.</p>
              </div>
            </div>
            <div className="pt-3.5 border-t border-stone-100 flex justify-end">
              <button
                onClick={() => setShowHowToUse(false)}
                className="bg-yellow-500 hover:bg-yellow-600 text-slate-950 font-black text-sm px-6 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer shadow-md shadow-yellow-500/10"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- PRIVACY POLICY MODAL --- */}
      {showPrivacy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-stone-200 max-w-lg w-full rounded-3xl p-6 space-y-4 shadow-2xl animate-slide-up">
            <div className="flex justify-between items-start border-b border-stone-100 pb-3">
              <h3 className="text-base font-extrabold text-stone-850 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-yellow-600" />
                Privacy Policy
              </h3>
              <button onClick={() => setShowPrivacy(false)} className="text-stone-400 hover:text-stone-600 font-bold text-lg leading-none cursor-pointer">&times;</button>
            </div>
            <div className="text-xs text-stone-600 space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar">
              <p className="font-bold text-stone-800">Your Data Stays Yours.</p>
              <p>Solara does not collect, transmit, or monetize your planning data. Because this platform utilizes the local storage API within your own browser, all calculated numbers, appliance configurations, and blueprints reside securely on your own device.</p>
              <p>No cookies are tracked, no web logs are sent, and no registration forms are required. Solara is a standalone engineering planner built with respect for personal privacy. Powered by Ananta Labs.</p>
            </div>
            <div className="pt-3.5 border-t border-stone-100 flex justify-end">
              <button
                onClick={() => setShowPrivacy(false)}
                className="bg-yellow-500 hover:bg-yellow-600 text-slate-950 font-black text-sm px-6 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer shadow-md shadow-yellow-500/10"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- TERMS OF SERVICE MODAL --- */}
      {showTerms && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-stone-200 max-w-lg w-full rounded-3xl p-6 space-y-4 shadow-2xl animate-slide-up">
            <div className="flex justify-between items-start border-b border-stone-100 pb-3">
              <h3 className="text-base font-extrabold text-stone-850 flex items-center gap-2">
                <FileText className="w-5 h-5 text-yellow-650" />
                Terms of Service
              </h3>
              <button onClick={() => setShowTerms(false)} className="text-stone-400 hover:text-stone-600 font-bold text-lg leading-none cursor-pointer">&times;</button>
            </div>
            <div className="text-xs text-stone-600 space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar">
              <p className="font-bold text-stone-800">Engineering Estimation Blueprint Disclaimer</p>
              <p>1. <strong>Estimates Only:</strong> All calculations provided by Solara are mathematical projections built on India region annual weather statistics. Solar irradiation variance, shadow degradation, dirty panels, and cable losses vary by individual site orientations.</p>
              <p>2. <strong>No Liability:</strong> Solara and Ananta Labs do not assume any legal or commercial liability for purchases, design costs, structural issues, or mechanical failures occurring during actual property solar installations. Always consult a certified solar engineer before purchasing physical hardware.</p>
            </div>
            <div className="pt-3.5 border-t border-stone-100 flex justify-end">
              <button
                onClick={() => setShowTerms(false)}
                className="bg-yellow-500 hover:bg-yellow-600 text-slate-950 font-black text-sm px-6 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer shadow-md shadow-yellow-500/10"
              >
                Accept Terms
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- SAVE / CREATE NEW BLUEPRINT MODAL --- */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-fade-in">
          <form onSubmit={handleCreateNewProject} className="bg-white border border-stone-200 max-w-md w-full rounded-3xl p-6 space-y-4 shadow-2xl animate-slide-up">
            <div className="flex justify-between items-start border-b border-stone-100 pb-3">
              <h3 className="text-base font-extrabold text-stone-850">Create New Solar Blueprint</h3>
              <button type="button" onClick={() => setShowSaveModal(false)} className="text-stone-400 hover:text-stone-600 font-bold text-lg leading-none cursor-pointer">&times;</button>
            </div>
            
            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-stone-500 font-semibold uppercase tracking-wider text-[10px]">Blueprint Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. My Beach Warehouse"
                  value={newProjectNameInput}
                  onChange={(e) => setNewProjectNameInput(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 focus:border-yellow-500/50 focus:outline-none rounded-xl text-stone-850 text-xs px-3.5 py-2.5 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-stone-500 font-semibold uppercase tracking-wider text-[10px]">Site Category</label>
                <select
                  value={newProjectCategoryInput}
                  onChange={(e) => setNewProjectCategoryInput(e.target.value as any)}
                  className="w-full bg-stone-50 border border-stone-200 focus:border-yellow-500/50 focus:outline-none rounded-xl text-stone-750 text-xs px-3.5 py-2.5 font-bold cursor-pointer"
                >
                  {['Home', 'Office', 'Farm', 'Shop', 'Warehouse', 'Custom'].map((c) => (
                    <option key={`opt-${c}`} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-100 flex justify-between items-center">
              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                className="text-stone-400 hover:text-stone-600 font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-yellow-500 hover:bg-yellow-600 text-slate-950 font-black text-sm px-6 py-3 rounded-2xl transition-all shadow-lg shadow-yellow-500/20 active:scale-95 cursor-pointer"
              >
                Create Blueprint
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
