'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { calculateProperty, formatEuro, PropertyInput } from '../../utils/calculations';
import { PropertyInputs } from '../../components/PropertyInputs';
import { DashboardCharts } from '../../components/DashboardCharts';
import { RentBreakdownTable, RentPotentialAndSimulation } from '../../components/RentBreakdown';
import { PriceSensitivityTable } from '../../components/PriceSensitivity';
import { LocationMap } from '../../components/LocationMap';
import { DueDiligenceAnalysis } from '../../components/DueDiligenceAnalysis';
import { CentralUpload } from '../../components/CentralUpload';
import { Building2, ArrowLeft, Printer, ShieldAlert, ArrowRightLeft, Landmark, TrendingUp, TrendingDown, HelpCircle, ChevronDown, ChevronUp, FileSpreadsheet, Sun, Moon, Info, ShieldCheck, HelpCircle as HelpIcon, Flame, DollarSign, Percent, Compass, Sparkles } from 'lucide-react';
import { MetricExplainerModal } from '../../components/MetricExplainer';
import { ResponsiveContainer, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Area } from 'recharts';

const DEFAULT_INPUT: PropertyInput = {
  adresse: 'Karl-Friedrich-Straße 76a, 44809 Bochum',
  kaufpreis: 250000,
  sanierung: 30000,
  notar: 2.0,
  grunderwerb: 6.5,
  makler: 3.57,
  eigenkapital: 50000,
  zins: 3.85,
  tilgung: 2.0,
  flaeche: 170,
  nutzflaeche: 25,
  baujahr: 1978,
  bodenrichtwert: 220,
  grundstuecksflaeche: 400,
  mieteM2: 9.50,
  steuersatz: 42,
  bewirtschaftung: 2500,
  mietspiegel: 11.50,
  kappungsgrenze: '15',
  objektTyp: 'ETW',
  zustand: 'Gepflegt',
  energietraeger: 'Gas',
  einrichtung: 'Standard',
  heizungsart: 'Etagenheizung',
  energiebedarf: 142,
  wohneinheiten: 4,
  bauweise: 'Massivbauweise',
  inventar: 'Einbauküche (EBK)',
  schmutzwasser: 10.29,
  niederschlagswasser: 4.77,
  grundsteuer: 105.08,
  abfallentsorgung: 23.00,
  heizung: 104.88,
  wasser: 41.22,
  strom: 75.00,
  versicherung: 50.09,

  // New features defaults
  vermietungsstatus: 'vermietet',
  denkmalschutz: 'kein',
  sanierungsstand: 'modernisiert',
  modernisierungshistorie: '',
  sondertilgung: 0,
  zinsbindung: 10,
  anschlusszins: 4.0,
  afaTyp: 'linear',
  holdingPeriod: 10,
  inflationRate: 2.0,
  valueAppreciationRate: 2.5,

  // Running costs
  hausgeld: 595,
  verwaltung: 120,
  nichtUmlagefaehig: 136,
  mietausfallwagnis: 2.0,
  sonstigeBetriebskosten: 85,
};

const DEMO_INPUT: PropertyInput = {
  adresse: 'Mühlental 1+3, 44809 Bochum',
  kaufpreis: 250000,
  sanierung: 180000,
  notar: 2.0,
  grunderwerb: 6.5,
  makler: 3.57,
  eigenkapital: 50000,
  zins: 3.5,
  tilgung: 2.0,
  flaeche: 180,
  nutzflaeche: 40,
  baujahr: 1904,
  bodenrichtwert: 168,
  grundstuecksflaeche: 350,
  mieteM2: 10.50,
  steuersatz: 42,
  bewirtschaftung: 2500,
  mietspiegel: 11.50,
  kappungsgrenze: '15',
  objektTyp: 'MFH',
  zustand: 'Modernisierungsbedürftig',
  energietraeger: 'Fernwärme',
  einrichtung: 'Standard',
  heizungsart: 'Zentralheizung',
  energiebedarf: 185,
  wohneinheiten: 4,
  bauweise: 'Massivbauweise',
  inventar: 'Keines',
  schmutzwasser: 10.29,
  niederschlagswasser: 4.77,
  grundsteuer: 105.08,
  abfallentsorgung: 23.00,
  heizung: 104.88,
  wasser: 41.22,
  strom: 75.00,
  versicherung: 50.09,

  // New features defaults
  vermietungsstatus: 'teilvermietet',
  denkmalschutz: 'Ensembleschutz',
  sanierungsstand: 'teilsaniert',
  modernisierungshistorie: '2012: Dach neu eingedeckt',
  sondertilgung: 0,
  zinsbindung: 10,
  anschlusszins: 4.0,
  afaTyp: 'linear',
  holdingPeriod: 10,
  inflationRate: 2.0,
  valueAppreciationRate: 2.5,

  // Running costs
  hausgeld: 630,
  verwaltung: 120,
  nichtUmlagefaehig: 144,
  mietausfallwagnis: 2.0,
  sonstigeBetriebskosten: 90,
};

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoggedIn, userEmail, credits, logout } = useAuth();
  
  const [properties, setProperties] = useState<PropertyInput[]>([DEFAULT_INPUT]);
  const [uploadedDocs, setUploadedDocs] = useState<any[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const [isComparing, setIsComparing] = useState<boolean>(false);
  const [mode, setMode] = useState<'capital' | 'owner'>('capital');
  const [activeDetailTab, setActiveDetailTab] = useState<'rent' | 'tax'>('rent');
  const [isScrolled, setIsScrolled] = useState(false);
  const [explainerMetric, setExplainerMetric] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'details' | 'finance' | 'location' | 'scenarios' | 'diligence'>('details');
  
  // Theme state
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const [sectionsOpen, setSectionsOpen] = useState({
    details: true,
    financing: false, // Standardmäßig eingeklappt für mehr Übersicht
    yield: false,     // Standardmäßig eingeklappt
    location: true,
    tax: false,       // Standardmäßig eingeklappt
    scenario: false,  // Standardmäßig eingeklappt
    swot: false,      // Standardmäßig eingeklappt
    dueDiligence: true,
    decision: true
  });

  const [isPrinting, setIsPrinting] = useState(false);

  // Print handler to sync isPrinting state
  useEffect(() => {
    const handleBeforePrint = () => {
      setIsPrinting(true);
    };
    const handleAfterPrint = () => {
      setIsPrinting(false);
    };
    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

  const toggleSection = (key: keyof typeof sectionsOpen) => {
    setSectionsOpen(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const input = properties[activeIndex] || DEFAULT_INPUT;

  const setInput = (newValOrCb: PropertyInput | ((prev: PropertyInput) => PropertyInput)) => {
    setProperties(prevProps => {
      const updated = [...prevProps];
      const current = updated[activeIndex] || DEFAULT_INPUT;
      const newValue = typeof newValOrCb === 'function' ? newValOrCb(current) : newValOrCb;
      updated[activeIndex] = newValue;
      return updated;
    });
  };

  // Sync theme class on html element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
  }, [theme]);

  // Trigger demo load if URL search parameters contain ?demo=true
  useEffect(() => {
    if (searchParams.get('demo') === 'true') {
      setProperties([DEMO_INPUT]);
      setActiveIndex(0);
    }
  }, [searchParams]);

  const [marketRates, setMarketRates] = useState<{ best: number; representative: number } | null>(null);

  // Scroll listener for sticky bar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 150);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch current interest rates from Interhyp API route on mount
  useEffect(() => {
    async function fetchRates() {
      try {
        const res = await fetch('/api/interest-rate');
        const data = await res.json();
        if (data.success) {
          setMarketRates({
            best: data.bestzins10y,
            representative: data.richtzins10y
          });
          // Update zins parameter for default properties if they are still at standard 3.85%
          setProperties(prev => prev.map(p => {
            if (p.zins === 3.85) {
              return { ...p, zins: data.bestzins10y };
            }
            return p;
          }));
        }
      } catch (err) {
        console.warn('Failed to load live interest rates:', err);
      }
    }
    fetchRates();
  }, []);

  const handleSetDemo = () => {
    setInput(DEMO_INPUT);
  };

  const handlePrint = () => {
    setIsPrinting(true);
    // Give browser time to render all hidden sections, mount iframes and load charts
    setTimeout(() => {
      window.print();
      // Safety fallback to reset isPrinting if afterprint fails to fire on some mobile browsers
      setTimeout(() => {
        setIsPrinting(false);
      }, 3000);
    }, 500);
  };

  const handleAddProperties = (newItems: PropertyInput[]) => {
    setProperties(prev => {
      const updated = [...prev, ...newItems];
      setActiveIndex(updated.length - 1);
      return updated;
    });
    setIsComparing(false);
  };

  const result = calculateProperty(input, mode);

  // Smart city-specific statistics lookup for macro analysis
  const getRegionalData = (address: string) => {
    const addr = address.toLowerCase();
    
    // Default fallback (Bochum/Ruhrgebiet)
    let city = 'Bochum';
    let einwohner = '364.920';
    let popDev = '+0,4% (Stabil)';
    let kaufkraft = '96,2 (Moderat)';
    let unemployment = '8,4%';
    let vacancy = '1,8% (Kritisch niedrig)';
    let priceTrend = '+3,2% p.a.';
    let rentTrend = '+2,8% p.a.';
    let employers = ['Ruhr-Universität Bochum', 'Evonik Industries', 'Klinikum der Ruhr-Uni', 'Gelsenwasser AG'];
    let infrastructure = ['A40 sechsspuriger Ausbau', 'Smart-City Campus Mark 51°7', 'Erweiterung der U35 Linie'];

    if (addr.includes('köln') || addr.includes('cologne') || addr.includes('kln')) {
      city = 'Köln';
      einwohner = '1.084.800';
      popDev = '+3,2% (Wachstum)';
      kaufkraft = '108,4 (Hoch)';
      unemployment = '7,2%';
      vacancy = '0,9% (Extremer Mangel)';
      priceTrend = '+4,8% p.a.';
      rentTrend = '+4,1% p.a.';
      employers = ['REWE Group', 'Ford-Werke Köln', 'Universität zu Köln', 'RTL Mediengruppe'];
      infrastructure = ['Ausbau Ost-West-Achse KVB', 'Rhein-Spange Brücke/Tunnel', 'Neubau Deutzer Hafen Quartier'];
    } else if (addr.includes('berlin') || addr.includes('bln')) {
      city = 'Berlin';
      einwohner = '3.755.200';
      popDev = '+4,5% (Starkes Wachstum)';
      kaufkraft = '99,8 (Mittel)';
      unemployment = '8,9%';
      vacancy = '0,8% (Vollvermietung)';
      priceTrend = '+5,2% p.a.';
      rentTrend = '+4,9% p.a.';
      employers = ['Charité Universitätsmedizin', 'Deutsche Bahn AG', 'Siemens AG', 'Zalando SE'];
      infrastructure = ['Ausbau S-Bahnring & U-Bahnlinien', 'Entwicklung Siemensstadt 2.0', 'Tegel TXL Urban Tech Republic'];
    } else if (addr.includes('münchen') || addr.includes('munich') || addr.includes('mch')) {
      city = 'München';
      einwohner = '1.488.200';
      popDev = '+5,1% (Spitzen-Wachstum)';
      kaufkraft = '134,8 (Sehr hoch)';
      unemployment = '3,8%';
      vacancy = '0,2% (Absoluter Notstand)';
      priceTrend = '+6,1% p.a.';
      rentTrend = '+5,4% p.a.';
      employers = ['BMW Group', 'Siemens AG HQ', 'Allianz SE', 'Münchner Rück (Munich Re)'];
      infrastructure = ['2. Stammstrecke S-Bahn', 'Erweiterung U5 Pasing', 'Entwicklung Kreativquartier Dachauer Str.'];
    } else if (addr.includes('hamburg') || addr.includes('hh')) {
      city = 'Hamburg';
      einwohner = '1.853.900';
      popDev = '+2,8% (Wachstum)';
      kaufkraft = '112,5 (Hoch)';
      unemployment = '6,4%';
      vacancy = '1,1% (Extrem gering)';
      priceTrend = '+4,2% p.a.';
      rentTrend = '+3,6% p.a.';
      employers = ['Airbus Operations', 'Hamburger Hafen (HHLA)', 'Asklepios Kliniken', 'Otto Group'];
      infrastructure = ['Neubau U-Bahnlinie U5', 'Entwicklung HafenCity & Grasbrook', 'Deckel Altona A7 Lärmschutz'];
    } else if (addr.includes('frankfurt') || addr.includes('ffm')) {
      city = 'Frankfurt a.M.';
      einwohner = '763.400';
      popDev = '+3,9% (Starkes Wachstum)';
      kaufkraft = '115,2 (Hoch)';
      unemployment = '5,7%';
      vacancy = '1,3% (Sehr gering)';
      priceTrend = '+4,9% p.a.';
      rentTrend = '+4,3% p.a.';
      employers = ['Lufthansa Group', 'Deutsche Bank AG', 'Fraport AG (Flughafen)', 'Commerzbank AG'];
      infrastructure = ['Neubau Terminal 3 Flughafen', 'S-Bahnlinie S6 eigene Gleise', 'Quartier Four Hochhausensemble'];
    } else if (addr.includes('stuttgart')) {
      city = 'Stuttgart';
      einwohner = '630.300';
      popDev = '+1,9% (Stabil)';
      kaufkraft = '119,4 (Sehr hoch)';
      unemployment = '4,6%';
      vacancy = '0,9% (Kritisch niedrig)';
      priceTrend = '+3,9% p.a.';
      rentTrend = '+3,5% p.a.';
      employers = ['Mercedes-Benz Group', 'Robert Bosch GmbH', 'Porsche AG', 'EnBW AG'];
      infrastructure = ['Bahnprojekt Stuttgart 21', 'Rosensteintunnel B10', 'Entwicklung Rosenstein-Quartier'];
    }

    return { city, einwohner, popDev, kaufkraft, unemployment, vacancy, priceTrend, rentTrend, employers, infrastructure };
  };

  const regional = getRegionalData(input.adresse);

  // Client-side Excel/CSV Export
  const handleExcelExport = () => {
    // Standard CSV headers and rows representing the property analysis
    let csvContent = '\uFEFF'; // UTF-8 BOM
    csvContent += 'IMMO-CHECK REAL ESTATE INVESTMENT EXPORT\n';
    csvContent += `Objekt:;${input.adresse}\n`;
    csvContent += `Datum:;${new Date().toLocaleDateString('de-DE')}\n`;
    csvContent += `Analyse-Modus:;${mode === 'capital' ? 'Kapitalanlage' : 'Eigennutzung'}\n\n`;
    
    csvContent += 'STAMMDATEN DER IMMOBILIE\n';
    csvContent += `Kaufpreis:;${input.kaufpreis} €\n`;
    csvContent += `Wohnfläche:;${input.flaeche} m²\n`;
    csvContent += `Nutzfläche:;${input.nutzflaeche || 0} m²\n`;
    csvContent += `Baujahr:;${input.baujahr}\n`;
    csvContent += `Energieklasse:;${result.energyClass}\n`;
    csvContent += `Denkmalschutz:;${input.denkmalschutz || 'kein'}\n`;
    csvContent += `Vermietungsstatus:;${input.vermietungsstatus || 'vermietet'}\n\n`;

    csvContent += 'WIRTSCHAFTLICHKEIT & RENDITE\n';
    csvContent += `Bruttorendite:;${result.bruttorendite.toFixed(2).replace('.', ',')} %\n`;
    csvContent += `Nettorendite:;${result.nettorendite.toFixed(2).replace('.', ',')} %\n`;
    csvContent += `Gesamtkapitalrendite (ROI):;${result.roi.toFixed(2).replace('.', ',')} %\n`;
    csvContent += `Eigenkapitalrendite (ROE):;${result.roe.toFixed(2).replace('.', ',')} %\n`;
    csvContent += `Cash-on-Cash Return:;${result.cashOnCash.toFixed(2).replace('.', ',')} %\n`;
    csvContent += `Netto-Cashflow (mtl.):;${result.cashflowNachSteuern.toFixed(2).replace('.', ',')} €\n`;
    csvContent += `Kapitalwert (NPV):;${result.npv.toFixed(2).replace('.', ',')} €\n`;
    csvContent += `Effektiver Zinsfuss (IRR):;${result.irr.toFixed(2).replace('.', ',')} %\n`;
    csvContent += `Amortisationsdauer:;${result.amortisationsdauer} Jahre\n`;
    csvContent += `Mietmultiplikator:;${result.kaufpreisfaktor.toFixed(1).replace('.', ',')}x\n`;
    csvContent += `DSCR (Schuldendienstdeckung):;${result.dscr.toFixed(2).replace('.', ',')}x\n\n`;

    csvContent += 'FINANZIERUNG & DARLEHEN\n';
    csvContent += `Eigenkapital:;${input.eigenkapital} €\n`;
    csvContent += `Kaufnebenkosten (gesamt):;${result.kaufnebenkosten} €\n`;
    csvContent += `Darlehenshöhe:;${result.darlehensSumme} €\n`;
    csvContent += `Monatliche Bankrate:;${result.rateMonatlich} €\n`;
    csvContent += `Zinsbindung:;${input.zinsbindung || 10} Jahre\n`;
    csvContent += `Sollzins:;${input.zins} %\n`;
    csvContent += `Tilgung:;${input.tilgung} %\n`;
    csvContent += `Sondertilgung:;${input.sondertilgung || 0} %\n\n`;

    csvContent += 'LAUFENDE MONATLICHE KOSTEN (VERMIETER)\n';
    csvContent += `Hausgeld:;${result.hausgeldMonatlich} €\n`;
    csvContent += `Verwaltung:;${result.verwaltungMonatlich} €\n`;
    csvContent += `Nicht umlagefähig:;${result.nichtUmlagefaehigMonatlich} €\n`;
    csvContent += `Mietausfallwagnis:;${result.mietausfallwagnisMonatlich.toFixed(2).replace('.', ',')} €\n`;
    csvContent += `Sonstige Betriebskosten:;${result.sonstigeBetriebskostenMonatlich} €\n`;
    csvContent += `Instandhaltungs-Rücklage:;${result.ruecklageMonatlich} €\n`;
    csvContent += `Gesamtsumme Vermieterkosten mtl.:;${result.gesamtBetriebskostenMonatlich.toFixed(2).replace('.', ',')} €\n\n`;

    csvContent += 'KI-INVESTMENT-SCORES\n';
    csvContent += `Gesamt Investment-Score (0-100):;${result.investmentScore}\n`;
    csvContent += `Lage-Score:;${Math.round(result.scoreCategories.standort * 20)}\n`;
    csvContent += `Risiko-Score (je niedriger desto besser):;${Math.round(100 - result.scoreCategories.risiko * 20)}\n`;
    csvContent += `Finanzierung-Score:;${Math.round(result.scoreCategories.finanzierung * 20)}\n`;
    csvContent += `Kaufempfehlung:;${result.recommendation}\n`;
    csvContent += `Tatsächlicher Gebäudewert:;${result.tatsaechlicherWert} €\n`;
    csvContent += `Maximaler Kaufpreis (Verhandlungslimit):;${mode === 'capital' ? Math.round(result.tatsaechlicherWert * 0.95) : Math.round(result.tatsaechlicherWert * 1.02)} €\n`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Immobilienanalyse_${input.adresse.split(',')[0].replace(/\s/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-100 min-h-screen">
      
      {/* Sticky Top KPI Bar on scroll */}
      <div className={`fixed top-0 left-0 right-0 z-50 bg-slate-950/85 backdrop-blur-md border-b border-slate-900 px-6 py-2.5 transition-all duration-300 transform no-print ${
        isScrolled ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="truncate pr-4">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Objekt</span>
            <span className="text-xs font-bold text-white truncate block">{input.adresse || 'Karl-Friedrich-Straße 76a'}</span>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-right">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Kaufpreis</span>
              <span className="text-xs font-black text-white block">{formatEuro(input.kaufpreis)}</span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Netto-CF</span>
              <span className={`text-xs font-black block ${result.cashflowNachSteuern >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {result.cashflowNachSteuern >= 0 ? '+' : ''} {formatEuro(result.cashflowNachSteuern)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">ROI</span>
              <span className="text-xs font-black text-indigo-400 block">{result.roi.toFixed(2).replace('.', ',')}%</span>
            </div>
            <div className="text-right hidden sm:block">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Score</span>
              <span className="text-xs font-black text-white block">{result.investmentScore} / 100</span>
            </div>
            <div className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg ${
              result.recommendationClass === 'kaufen' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
              result.recommendationClass === 'pruefen' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
              'bg-rose-500/10 text-rose-400 border border-rose-500/20'
            }`}>
              {result.recommendationClass === 'kaufen' ? 'Kaufen' : result.recommendationClass === 'pruefen' ? 'Prüfen' : 'Nicht Kaufen'}
            </div>
          </div>
        </div>
      </div>

      {/* Header - Hidden in Print */}
      <header className="no-print border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => router.push('/')}>
            <div className="bg-slate-800 p-2 rounded-xl text-slate-400 hover:text-white transition">
              <ArrowLeft className="w-4 h-4" />
            </div>
            <div>
              <span className="text-base font-black tracking-tight text-white">Immo<span className="text-indigo-500">-Check</span></span>
              <span className="text-[9px] block text-slate-500 font-bold uppercase tracking-wider">Dashboard</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            
            {/* Theme Toggle Button */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white transition rounded-xl border border-slate-800"
              title={theme === 'dark' ? 'Hellen Modus einschalten' : 'Dunklen Modus einschalten'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-450" /> : <Moon className="w-4 h-4 text-indigo-400" />}
            </button>

            {/* Excel Export Button */}
            <button
              onClick={handleExcelExport}
              className="bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white font-semibold text-xs py-2 px-3.5 rounded-xl transition border border-slate-800 flex items-center space-x-2 shadow-sm"
              title="Excel/CSV Export starten"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              <span className="hidden sm:inline">Excel Export</span>
            </button>
            
            <button
              onClick={handlePrint}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 px-4.5 rounded-xl transition duration-150 flex items-center space-x-2 shadow-lg shadow-indigo-600/10"
            >
              <Printer className="w-4 h-4" />
              <span>Bericht drucken</span>
            </button>

            {isLoggedIn ? (
              <button
                onClick={logout}
                className="text-xs text-rose-400 hover:text-rose-300 font-semibold transition bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/10 px-3 py-1.5 rounded-xl"
              >
                Abmelden
              </button>
            ) : (
              <button
                onClick={() => router.push('/')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition border border-indigo-500/10 px-3 py-1.5 rounded-xl hover:bg-indigo-500/5"
              >
                Konto erstellen
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-8 print-area">
        
        {/* Zentraler Dokumenten-Upload */}
        <CentralUpload 
          uploadedDocs={uploadedDocs}
          setUploadedDocs={setUploadedDocs}
          input={input}
          onChangeInput={setInput}
        />

        {/* Properties Selector & Compare Bar */}
        <div className="no-print bg-slate-900/35 border border-slate-900 p-4 rounded-3xl space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">Objekt-Vergleich &amp; Auswahl ({properties.length})</h3>
              <p className="text-[10px] text-slate-500">Lade mehrere PDF-Exposés gleichzeitig hoch und vergleiche sie side-by-side.</p>
            </div>
            
            <div className="flex items-center space-x-2.5">
              {properties.length > 1 && (
                <button
                  onClick={() => setIsComparing(!isComparing)}
                  className={`text-xs font-bold py-1.5 px-3.5 rounded-xl border transition-all duration-150 flex items-center space-x-1.5 ${
                    isComparing
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>{isComparing ? 'Vergleich schließen' : 'Side-by-Side Vergleich'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto pt-1 no-print">
            <table className="w-full text-xs text-left text-slate-300 border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 text-[10px] uppercase text-slate-500 font-bold">
                  <th className="py-2 px-3 w-16">Status</th>
                  <th className="py-2 px-3">Adresse</th>
                  <th className="py-2 px-3">Kaufpreis</th>
                  <th className="py-2 px-3">Bruttorendite</th>
                  <th className="py-2 px-3 text-right">Aktionen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/40">
                {properties.map((prop, idx) => {
                  const isActive = idx === activeIndex && !isComparing;
                  const propResult = calculateProperty(prop, mode);
                  
                  return (
                    <tr 
                      key={idx}
                      onClick={() => {
                        setActiveIndex(idx);
                        setIsComparing(false);
                      }}
                      className={`cursor-pointer transition-colors hover:bg-slate-900/25 ${
                        isActive ? 'bg-indigo-600/10 text-white font-semibold' : 'text-slate-400'
                      }`}
                    >
                      <td className="py-2 px-3">
                        <span className={`inline-block w-2 h-2 rounded-full ${isActive ? 'bg-indigo-500 animate-pulse' : 'bg-slate-800'}`}></span>
                      </td>
                      <td className="py-2 px-3 truncate max-w-[280px]" title={prop.adresse}>
                        {prop.adresse}
                      </td>
                      <td className="py-2 px-3">{formatEuro(prop.kaufpreis)}</td>
                      <td className="py-2 px-3 text-indigo-400 font-bold">{propResult.bruttorendite.toFixed(2)} %</td>
                      <td className="py-2 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => {
                            setActiveIndex(idx);
                            setIsComparing(false);
                          }}
                          className={`text-[9.5px] font-bold py-1 px-2.5 rounded-lg border mr-2 transition-all duration-150 ${
                            isActive ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300' : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          Auswählen
                        </button>
                        {properties.length > 1 && (
                          <button
                            onClick={() => {
                              setProperties(prev => {
                                const updated = prev.filter((_, i) => i !== idx);
                                if (activeIndex >= updated.length) {
                                  setActiveIndex(Math.max(0, updated.length - 1));
                                }
                                return updated;
                              });
                              setIsComparing(false);
                            }}
                            className="text-slate-500 hover:text-rose-400 px-2 py-1 font-bold text-sm"
                            title="Löschen"
                          >
                            ×
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {isComparing ? (
          <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-6 animate-in fade-in duration-200 no-print">
            <div>
              <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">Side-by-Side Vergleich</h2>
              <p className="text-[10px] text-slate-500">Alle hochgeladenen Immobilien im direkten Kennzahlen-Vergleich.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider w-1/4">Kennzahl</th>
                    {properties.map((prop, idx) => (
                      <th key={idx} className="py-3 px-4 text-center w-1/4">
                        <span className="font-extrabold text-white block text-xs truncate max-w-[200px] mx-auto font-sans">
                          {prop.adresse.split(',')[0]}
                        </span>
                        <span className="text-[9px] text-slate-500 block font-medium mt-0.5 font-mono">
                          {prop.objektTyp} • {prop.flaeche} m²
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60">
                  {/* Category: Allgemein */}
                  <tr className="bg-slate-900/25">
                    <td colSpan={properties.length + 1} className="py-2 px-4 font-bold text-[9px] text-slate-500 uppercase tracking-wider">Allgemeine Daten</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Objekttyp</td>
                    {properties.map((prop, idx) => (
                      <td key={idx} className="py-3 px-4 text-center text-slate-200 font-medium">{prop.objektTyp}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Wohnfläche</td>
                    {properties.map((prop, idx) => (
                      <td key={idx} className="py-3 px-4 text-center text-slate-200 font-medium">{prop.flaeche} m²</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Nutzfläche</td>
                    {properties.map((prop, idx) => (
                      <td key={idx} className="py-3 px-4 text-center text-slate-200 font-medium">{prop.nutzflaeche || 0} m²</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Baujahr</td>
                    {properties.map((prop, idx) => (
                      <td key={idx} className="py-3 px-4 text-center text-slate-200 font-medium">{prop.baujahr}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Effizienzklasse</td>
                    {properties.map((prop, idx) => {
                      const propResult = calculateProperty(prop, mode);
                      return (
                        <td key={idx} className="py-3 px-4 text-center text-slate-200 font-bold">Klasse {propResult.energyClass}</td>
                      );
                    })}
                  </tr>

                  {/* Category: Finanzen */}
                  <tr className="bg-slate-900/25">
                    <td colSpan={properties.length + 1} className="py-2 px-4 font-bold text-[9px] text-slate-500 uppercase tracking-wider">Finanzierungs-Kennzahlen</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Kaufpreis</td>
                    {properties.map((prop, idx) => (
                      <td key={idx} className="py-3 px-4 text-center text-white font-extrabold">{formatEuro(prop.kaufpreis)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Sanierung</td>
                    {properties.map((prop, idx) => (
                      <td key={idx} className="py-3 px-4 text-center text-slate-300 font-medium">{formatEuro(prop.sanierung)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Gesamtinvestition</td>
                    {properties.map((prop, idx) => {
                      const propResult = calculateProperty(prop, mode);
                      return (
                        <td key={idx} className="py-3 px-4 text-center text-indigo-400 font-black">{formatEuro(propResult.gesamtinvest)}</td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Eigenkapital</td>
                    {properties.map((prop, idx) => (
                      <td key={idx} className="py-3 px-4 text-center text-slate-200 font-medium">{formatEuro(prop.eigenkapital)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Darlehenssumme</td>
                    {properties.map((prop, idx) => {
                      const propResult = calculateProperty(prop, mode);
                      return (
                        <td key={idx} className="py-3 px-4 text-center text-slate-300 font-medium">{formatEuro(propResult.darlehensSumme)}</td>
                      );
                    })}
                  </tr>

                  {/* Category: Renditen & Kennzahlen */}
                  <tr className="bg-slate-900/25">
                    <td colSpan={properties.length + 1} className="py-2 px-4 font-bold text-[9px] text-slate-500 uppercase tracking-wider">Renditen &amp; Wirtschaftlichkeit</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Bruttorendite</td>
                    {properties.map((prop, idx) => {
                      const propResult = calculateProperty(prop, mode);
                      return (
                        <td key={idx} className="py-3 px-4 text-center text-slate-200 font-bold">{propResult.bruttorendite.toFixed(2).replace('.', ',')}%</td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Nettorendite</td>
                    {properties.map((prop, idx) => {
                      const propResult = calculateProperty(prop, mode);
                      return (
                        <td key={idx} className="py-3 px-4 text-center text-indigo-400 font-black">{propResult.nettorendite.toFixed(2).replace('.', ',')}%</td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Gesamtkapitalrendite (ROI)</td>
                    {properties.map((prop, idx) => {
                      const propResult = calculateProperty(prop, mode);
                      return (
                        <td key={idx} className="py-3 px-4 text-center text-slate-200 font-bold">{propResult.roi.toFixed(2).replace('.', ',')}%</td>
                      );
                    })}
                  </tr>
                  {mode === 'capital' ? (
                    <>
                      <tr>
                        <td className="py-3 px-4 text-slate-400 font-semibold">Netto-Cashflow (mtl.)</td>
                        {properties.map((prop, idx) => {
                          const propResult = calculateProperty(prop, mode);
                          return (
                            <td key={idx} className={`py-3 px-4 text-center font-extrabold ${propResult.cashflowNachSteuern >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {propResult.cashflowNachSteuern >= 0 ? '+' : ''} {formatEuro(propResult.cashflowNachSteuern)}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <td className="py-3 px-4 text-slate-400 font-semibold">Eigenkapitalrendite (ROE)</td>
                        {properties.map((prop, idx) => {
                          const propResult = calculateProperty(prop, mode);
                          return (
                            <td key={idx} className="py-3 px-4 text-center text-indigo-300 font-bold">{propResult.roe.toFixed(2).replace('.', ',')}% p.a.</td>
                          );
                        })}
                      </tr>
                      <tr>
                        <td className="py-3 px-4 text-slate-400 font-semibold">Cash-on-Cash Return</td>
                        {properties.map((prop, idx) => {
                          const propResult = calculateProperty(prop, mode);
                          return (
                            <td key={idx} className="py-3 px-4 text-center text-indigo-300 font-medium">{propResult.cashOnCash.toFixed(2).replace('.', ',')}% p.a.</td>
                          );
                        })}
                      </tr>
                      <tr>
                        <td className="py-3 px-4 text-slate-400 font-semibold">Kapitalwert (NPV @ 4%)</td>
                        {properties.map((prop, idx) => {
                          const propResult = calculateProperty(prop, mode);
                          return (
                            <td key={idx} className={`py-3 px-4 text-center font-bold ${propResult.npv >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {formatEuro(propResult.npv)}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <td className="py-3 px-4 text-slate-400 font-semibold">Interner Zinsfuß (IRR)</td>
                        {properties.map((prop, idx) => {
                          const propResult = calculateProperty(prop, mode);
                          return (
                            <td key={idx} className="py-3 px-4 text-center text-indigo-400 font-black">{propResult.irr.toFixed(2).replace('.', ',')}% p.a.</td>
                          );
                        })}
                      </tr>
                      <tr>
                        <td className="py-3 px-4 text-slate-400 font-semibold">Amortisationsdauer</td>
                        {properties.map((prop, idx) => {
                          const propResult = calculateProperty(prop, mode);
                          return (
                            <td key={idx} className="py-3 px-4 text-center text-slate-300 font-medium">{propResult.amortisationsdauer} Jahre</td>
                          );
                        })}
                      </tr>
                    </>
                  ) : (
                    <tr>
                      <td className="py-3 px-4 text-slate-400 font-semibold">Fiktive Warmmiete (mtl.)</td>
                      {properties.map((prop, idx) => {
                        const propResult = calculateProperty(prop, mode);
                        return (
                          <td key={idx} className="py-3 px-4 text-center text-indigo-400 font-extrabold">{formatEuro(propResult.fiktiveWarmmiete)}</td>
                        );
                      })}
                    </tr>
                  )}
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Beleihungsquote (LTV)</td>
                    {properties.map((prop, idx) => {
                      const propResult = calculateProperty(prop, mode);
                      return (
                        <td key={idx} className="py-3 px-4 text-center text-slate-300 font-semibold">{propResult.ltv.toFixed(1).replace('.', ',')}%</td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Schuldendienstdeckung (DSCR)</td>
                    {properties.map((prop, idx) => {
                      const propResult = calculateProperty(prop, mode);
                      return (
                        <td key={idx} className="py-3 px-4 text-center text-slate-200 font-semibold">{propResult.dscr.toFixed(2).replace('.', ',')}x</td>
                      );
                    })}
                  </tr>

                  {/* Category: Bewertung */}
                  <tr className="bg-slate-900/25">
                    <td colSpan={properties.length + 1} className="py-2 px-4 font-bold text-[9px] text-slate-500 uppercase tracking-wider">KI-Bewertung &amp; Fazit</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Investment Score</td>
                    {properties.map((prop, idx) => {
                      const propResult = calculateProperty(prop, mode);
                      return (
                        <td key={idx} className="py-3 px-4 text-center">
                          <span className="bg-slate-950/80 border border-slate-800 text-slate-100 font-black text-xs px-2.5 py-1 rounded-xl block w-fit mx-auto shadow-md">
                            {propResult.investmentScore} / 100
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold">Empfehlung</td>
                    {properties.map((prop, idx) => {
                      const propResult = calculateProperty(prop, mode);
                      return (
                        <td key={idx} className="py-3 px-4 text-center">
                          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg block w-fit mx-auto border ${
                            propResult.recommendationClass === 'kaufen' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            propResult.recommendationClass === 'pruefen' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          }`}>
                            {propResult.recommendationText}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400 font-semibold font-serif">Fazit</td>
                    {properties.map((prop, idx) => {
                      const propResult = calculateProperty(prop, mode);
                      return (
                        <td key={idx} className="py-3 px-4 text-center text-slate-400 leading-normal text-[11px] max-w-[220px] mx-auto block italic">{propResult.fazit}</td>
                      );
                    })}
                  </tr>
                  <tr className="no-print">
                    <td className="py-4 px-4"></td>
                    {properties.map((_, idx) => (
                      <td key={idx} className="py-4 px-4 text-center">
                        <button
                          onClick={() => {
                            setActiveIndex(idx);
                            setIsComparing(false);
                          }}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] py-1.5 px-3 rounded-lg transition"
                        >
                          Details anzeigen
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <>
            {/* PRINT ONLY: Page Header & Footer on every page */}
            <div className="hidden print:flex fixed-print-header border-b border-slate-300 pb-1 text-[8px] text-slate-400 justify-between items-center z-[9999] w-full">
              <span className="font-bold text-slate-600">ImmoCheck Analysebericht: {input.adresse}</span>
              <span className="font-mono text-slate-600">ID: {result.analysisId || 'IC-2026-9938'}</span>
            </div>

            <div className="hidden print:flex fixed-print-footer border-t border-slate-300 pt-1 text-[8px] text-slate-400 justify-between items-center z-[9999] w-full">
              <span>Erstellt am: {new Date().toLocaleDateString('de-DE')} • ImmoCheck Platform 2026</span>
              <span className="font-semibold text-slate-600">Vertrauliches Investment-Memorandum</span>
            </div>

            {/* PRINT ONLY: Page 1 - Executive Summary / Deckblatt */}
            <div className="hidden print:block space-y-6 mb-12">
              <div className="border-b-4 border-indigo-650 pb-5 text-left">
                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Immobilien-Analysebericht (ImmoCheck)</span>
                <h1 className="text-2xl font-black text-white mt-1.5">{input.adresse || 'Karl-Friedrich-Straße 76a, Bochum'}</h1>
                <p className="text-xs text-slate-400 mt-1">Erstellt am {new Date().toLocaleDateString('de-DE')} • Eigentumsstruktur: {result.propertyStructureLabel}</p>
              </div>

              <div className="grid grid-cols-12 gap-6 items-start">
                {/* Left Side */}
                <div className="col-span-7 space-y-5">
                  <div className="bg-slate-950/75 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Investitions-Votum</span>
                    <div className="flex items-center space-x-3.5">
                      {result.recommendationClass === 'kaufen' ? (
                        <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-black uppercase bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
                          <span>KAUFEN</span>
                        </span>
                      ) : result.recommendationClass === 'nicht_kaufen' ? (
                        <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-black uppercase bg-rose-500/10 border border-rose-500/20 text-rose-400">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-400 shrink-0" />
                          <span>NICHT KAUFEN</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-black uppercase bg-amber-500/10 border border-amber-500/20 text-amber-400">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                          <span>NACHVERHANDELN</span>
                        </span>
                      )}
                      {result.recommendationText === 'Risiko (Zuzahlungsgeschäft)' && (
                        <span className="inline-flex items-center px-2 py-1 rounded text-[10px] font-black uppercase bg-rose-500/20 border border-rose-500/30 text-rose-350">
                          Risiko (Zuzahlungsgeschäft)
                        </span>
                      )}
                      <span className="text-slate-400 text-xs font-bold font-mono">Score: {result.investmentScore} / 100</span>
                    </div>
                    <p className="text-[11px] text-slate-350 leading-relaxed font-semibold">{result.fazit}</p>
                  </div>

                  <div className="bg-slate-950/75 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Finanzielle Kennwerte (auf 1.000 € gerundet)</span>
                    <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                      <div className="border-b border-slate-900 pb-2">
                        <span className="text-slate-400 block">Angebotspreis</span>
                        <span className="text-sm font-black text-white">{formatEuro(Math.round(input.kaufpreis / 1000) * 1000)}</span>
                      </div>
                      <div className="border-b border-slate-900 pb-2">
                        <span className="text-slate-400 block">Tatsächlicher Marktwert (Modell)</span>
                        <span className="text-sm font-black text-indigo-400">{formatEuro(Math.round(result.tatsaechlicherWert / 1000) * 1000)}</span>
                      </div>
                      <div className="border-b border-slate-900 pb-2">
                        <span className="text-slate-400 block">Marktwertspanne (±5%)</span>
                        <span className="text-sm font-bold text-slate-300">
                          {formatEuro(Math.round(result.tatsaechlicherWert * 0.95 / 1000) * 1000)} – {formatEuro(Math.round(result.tatsaechlicherWert * 1.05 / 1000) * 1000)}
                        </span>
                      </div>
                      <div className="border-b border-slate-900 pb-2">
                        <span className="text-slate-400 block">Gesamtinvestition (inkl. NK/San.)</span>
                        <span className="text-sm font-black text-white">{formatEuro(Math.round(result.gesamtinvest / 1000) * 1000)}</span>
                      </div>
                      <div className="border-b border-slate-900 pb-2">
                        <span className="text-slate-400 block">Wirtschaftlicher Grenzpreis (Ziel-Yield)</span>
                        <span className="text-sm font-black text-emerald-450">{formatEuro(Math.round(result.maxKaufpreisYield / 1000) * 1000)}</span>
                      </div>
                      <div className="border-b border-slate-900 pb-2">
                        <span className="text-slate-400 block">Empfohlener Zielpreis</span>
                        <span className="text-sm font-black text-emerald-400">{formatEuro(Math.round(result.empfohlenerZielpreis / 1000) * 1000)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-950/75 p-4 rounded-2xl border border-slate-800 shadow-xl flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-400 uppercase tracking-wider text-[9px] font-black">Dokumenten-Datenqualität:</span>
                    <span className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black uppercase ${
                      uploadedDocs.length >= 3 ? 'bg-emerald-500/10 text-emerald-400' :
                      uploadedDocs.length >= 1 ? 'bg-amber-500/10 text-amber-400' :
                      'bg-rose-500/10 text-rose-400'
                    }`}>
                      {uploadedDocs.length >= 3 ? '🟢 HOCH' : uploadedDocs.length >= 1 ? '🟡 MITTEL' : '🔴 UNZUREICHEND'}
                      <span className="text-[9px] text-slate-500 font-normal lowercase ml-1">({uploadedDocs.length} Dokumente)</span>
                    </span>
                  </div>
                </div>

                {/* Right Side */}
                <div className="col-span-5 space-y-4">
                  <div className="bg-slate-950/60 p-4.5 rounded-2xl border border-slate-900 space-y-2 text-xs font-semibold leading-relaxed">
                    <span className="text-[9px] font-black uppercase text-emerald-400 tracking-wider block">Top 3 Chancen</span>
                    <ul className="space-y-1.5 text-slate-350 list-disc pl-4">
                      {result.chancen.slice(0, 3).map((ch: string, i: number) => (
                        <li key={i}>{ch.replace(/\*\*[^*]+\*\*/g, '')}</li>
                      ))}
                      {result.chancen.length === 0 && (
                        <>
                          <li>Kaufpreis liegt im marktüblichen Korridor</li>
                          <li>Solide Flächenaufteilung und Vermietbarkeit</li>
                          <li>Potenzial zur Aktivierung des Steuer-AfA-Turbos</li>
                        </>
                      )}
                    </ul>
                  </div>

                  <div className="bg-slate-950/60 p-4.5 rounded-2xl border border-slate-900 space-y-2 text-xs font-semibold leading-relaxed">
                    <span className="text-[9px] font-black uppercase text-rose-455 tracking-wider block">Top 3 Risiken</span>
                    <ul className="space-y-1.5 text-slate-350 list-disc pl-4">
                      {result.risiken.slice(0, 3).map((ri: string, i: number) => (
                        <li key={i}>{ri.replace(/\*\*[^*]+\*\*/g, '')}</li>
                      ))}
                      {result.risiken.length === 0 && (
                        <>
                          <li>Energetische Modernisierungspflichten gem. GEG</li>
                          <li>Zinsänderungsrisiko nach Zinsbindungsende</li>
                          <li>15%-Modernisierunggrenze bei Sofortinvestition</li>
                        </>
                      )}
                    </ul>
                  </div>

                  <div className="bg-indigo-650/5 p-4.5 rounded-2xl border border-indigo-500/10 space-y-2 text-xs font-semibold leading-relaxed">
                    <span className="text-[9px] font-black uppercase text-indigo-400 tracking-wider block">Nächste 3 Schritte</span>
                    <ol className="space-y-1.5 text-slate-350 list-decimal pl-4">
                      <li>Einholen fehlender Unterlagen (insb. Grundbuchauszug Abt. II/III und Teilungserklärung).</li>
                      <li>Individuelle Klauselprüfung aller Mietverträge bezüglich Mieterhöhungsfristen.</li>
                      <li>Technische Begehung zur Finalisierung der Sanierungsaufwendungen.</li>
                    </ol>
                  </div>
                </div>
              </div>

              <div className="print-page-break-before" />
            </div>

            {/* Title and Purpose Switch - Mode-Toggle */}
            <div className="no-print flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-900 pb-5 print-border">
              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {input.adresse || 'Unbenanntes Objekt'}
                </h1>
                <p className="text-xs text-slate-400 flex items-center space-x-2">
                  <span>{input.flaeche} m² Wohnfläche</span>
                  {input.nutzflaeche && <span>• {input.nutzflaeche} m² Nutzfläche</span>}
                  <span>•</span>
                  <span>Baujahr {input.baujahr}</span>
                  <span>•</span>
                  <span>Kaufpreis: {formatEuro(input.kaufpreis)} ({formatEuro(input.flaeche > 0 ? input.kaufpreis / input.flaeche : 0)}/m²)</span>
                </p>
              </div>

              {/* Selector Switch: Investment vs Owner Occupied */}
              <div className="no-print bg-slate-900/60 p-1 rounded-2xl border border-slate-850 flex items-center space-x-1 shrink-0">
                <button
                  onClick={() => setMode('capital')}
                  className={`text-xs font-bold py-2 px-4 rounded-xl transition-all duration-150 flex items-center space-x-1.5 ${
                    mode === 'capital'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>Kapitalanlage</span>
                </button>
                <button
                  onClick={() => setMode('owner')}
                  className={`text-xs font-bold py-2 px-4 rounded-xl transition-all duration-150 flex items-center space-x-1.5 ${
                    mode === 'owner'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Landmark className="w-3.5 h-3.5" />
                  <span>Eigennutzung</span>
                </button>
              </div>
            </div>

            {/* ---------------- SECTION 1: ÜBERBLICK (Summary Hero) ---------------- */}
            <section className="space-y-4">
              {/* Kompakter, moderner 4-Card KPI Strip */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                
                {/* Card 1: Gesamtinvestition */}
                <div className="glass-card print-card rounded-2xl p-4.5 flex flex-col justify-between border-l-4 border-indigo-500 shadow-lg relative overflow-hidden">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gesamtinvestition</span>
                  <div className="my-2">
                    <span className="text-lg sm:text-2xl font-black text-white tracking-tight">
                      {formatEuro(result.gesamtinvest)}
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-500">
                    Kaufpreis: {formatEuro(input.kaufpreis)}
                  </span>
                </div>

                {/* Card 2: Netto-Rendite / Mtl. Bankrate */}
                {mode === 'capital' ? (
                  <div 
                    onClick={() => setExplainerMetric('rendite')}
                    className="glass-card print-card rounded-2xl p-4.5 flex flex-col justify-between border-l-4 border-indigo-400 cursor-pointer hover:bg-slate-900/40 transition duration-150 group shadow-lg"
                  >
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                      <span>Rendite (Netto)</span>
                      <HelpCircle className="w-3.5 h-3.5 text-slate-605 group-hover:text-indigo-400 transition-colors" />
                    </span>
                    <div className="my-2">
                      <span className="text-lg sm:text-2xl font-black text-indigo-400 tracking-tight">
                        {result.nettorendite.toFixed(2).replace('.', ',')}%
                      </span>
                    </div>
                    <span className="text-[9px] text-slate-500">
                      Bruttorendite: {result.bruttorendite.toFixed(2).replace('.', ',')}%
                    </span>
                  </div>
                ) : (
                  <div className="glass-card print-card rounded-2xl p-4.5 flex flex-col justify-between border-l-4 border-indigo-400 shadow-lg">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mtl. Bankrate</span>
                    <div className="my-2">
                      <span className="text-lg sm:text-2xl font-black text-white tracking-tight">
                        {formatEuro(result.rateMonatlich)}
                      </span>
                    </div>
                    <span className="text-[9px] text-slate-500">
                      Zins: {input.zins}% | Tilgung: {input.tilgung}%
                    </span>
                  </div>
                )}

                {/* Card 3: Netto-Cashflow */}
                <div 
                  onClick={() => setExplainerMetric('cashflow')}
                  className="glass-card print-card rounded-2xl p-4.5 flex flex-col justify-between border-l-4 border-emerald-500 cursor-pointer hover:bg-slate-900/40 transition duration-150 group shadow-lg"
                >
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                    <span>Netto-Cashflow</span>
                    <HelpCircle className="w-3.5 h-3.5 text-slate-605 group-hover:text-indigo-400 transition-colors" />
                  </span>
                  <div className="my-2">
                    <span className={`text-lg sm:text-2xl font-black tracking-tight ${result.cashflowNachSteuern >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {result.cashflowNachSteuern >= 0 ? '+' : ''} {formatEuro(result.cashflowNachSteuern)} / mtl.
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-500">
                    Vor Steuer: {formatEuro(result.cashflowMonatlich)}
                  </span>
                </div>

                {/* Card 4: KI-Bewertung & Score */}
                <div 
                  onClick={() => setActiveTab('diligence')}
                  className="glass-card print-card rounded-2xl p-4.5 flex flex-col justify-between border-l-4 border-indigo-500 cursor-pointer hover:bg-slate-900/40 transition duration-150 group shadow-lg"
                >
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                    <span>KI-Bewertung</span>
                    <HelpCircle className="w-3.5 h-3.5 text-slate-605 group-hover:text-indigo-400 transition-colors" />
                  </span>
                  <div className="my-1.5 flex items-center">
                    <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider ${
                      result.recommendationClass === 'kaufen' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      result.recommendationClass === 'pruefen' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        result.recommendationClass === 'kaufen' ? 'bg-emerald-400 animate-pulse' :
                        result.recommendationClass === 'pruefen' ? 'bg-amber-400' :
                        'bg-rose-400'
                      }`} />
                      <span>{result.recommendationText}</span>
                    </span>
                  </div>
                  <span className="text-[9px] text-indigo-455 font-bold uppercase tracking-wider">
                    Score: {result.investmentScore} / 100
                  </span>
                </div>

              </div>
            </section>

            {/* Beautiful Tab Navigation */}
            <div className="flex flex-wrap border-b border-slate-850 gap-1 mb-6 mt-2 no-print">
              {[
                { id: 'details', label: 'Stammdaten & Steckbrief', icon: Building2 },
                { id: 'finance', label: 'Finanzen & Rendite', icon: Landmark },
                { id: 'location', label: 'Lage & Nachbarschaft', icon: Compass },
                { id: 'scenarios', label: 'Steuern & Szenarien', icon: TrendingUp },
                { id: 'diligence', label: 'Due Diligence & Fazit', icon: Sparkles }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center space-x-2 py-3 px-4 text-xs font-bold transition-all border-b-2 -mb-[2px] ${
                      isActive 
                        ? 'border-indigo-500 text-white bg-indigo-500/5' 
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-800'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-455' : 'text-slate-500'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* ---------------- SECTION 2: IMMOBILIE (Formulare & Steckbrief) ---------------- */}
            <section className={`space-y-4 print-page-break-before ${isPrinting || activeTab === 'details' ? 'block' : 'print-tab-hidden'}`}>
              <div 
                onClick={() => toggleSection('details')}
                className="flex items-center justify-between cursor-pointer hover:text-indigo-400 transition group select-none py-1 no-print"
              >
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">2. Immobilie &amp; Stammdaten</span>
                  <span className="text-[9px] text-slate-500 group-hover:text-indigo-400/80 transition-colors flex items-center space-x-1 font-bold">
                    {sectionsOpen.details ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
                    <span>{sectionsOpen.details ? 'Einklappen' : 'Ausklappen'}</span>
                  </span>
                </div>
              </div>

              <div className="hidden print:flex items-center space-x-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">2. Immobilie &amp; Stammdaten</span>
              </div>

              <div className={`grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-in fade-in duration-200 ${isPrinting || sectionsOpen.details ? 'grid' : 'hidden print:grid'}`}>
                  {/* Collapsible Inputs Form */}
                  <div className="lg:col-span-6 no-print">
                    <PropertyInputs
                      input={input}
                      onChange={setInput}
                      onSetDemo={handleSetDemo}
                      onAddProperties={handleAddProperties}
                      uploadedDocs={uploadedDocs}
                      setUploadedDocs={setUploadedDocs}
                      marketRates={marketRates}
                    />
                  </div>

                  {/* Fact sheet Steckbrief */}
                  <div className="lg:col-span-6 print:col-span-12">
                    <div className="glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-4">
                      <div className="flex items-center space-x-2 text-indigo-400">
                        <Building2 className="w-4.5 h-4.5" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200">Objekt-Steckbrief</h3>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        
                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Objekttyp</span>
                          <span className="font-bold text-white text-xs">
                            {input.objektTyp === 'MFH' && 'Mehrfamilienhaus'}
                            {input.objektTyp === 'ETW' && 'Eigentumswohnung'}
                            {input.objektTyp === 'EFH' && 'Einfamilienhaus'}
                            {input.objektTyp === 'DHH' && 'Doppelhaushälfte'}
                            {!['MFH', 'ETW', 'EFH', 'DHH'].includes(input.objektTyp) && input.objektTyp}
                          </span>
                        </div>
                        
                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Wohnfläche</span>
                          <span className="font-bold text-white text-xs">{input.flaeche.toLocaleString('de-DE')} m²</span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Nutzfläche</span>
                          <span className="font-bold text-white text-xs">{(input.nutzflaeche || 0).toLocaleString('de-DE')} m²</span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Baujahr</span>
                          <span className="font-bold text-white text-xs">{input.baujahr}</span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Status</span>
                          <span className="font-bold text-white text-xs capitalize">{input.vermietungsstatus || 'Vermietet'}</span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Sanierungsstand</span>
                          <span className="font-bold text-white text-xs capitalize truncate" title={input.sanierungsstand}>{input.sanierungsstand || 'Modernisiert'}</span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Denkmalschutz</span>
                          <span className="font-bold text-white text-xs capitalize truncate" title={input.denkmalschutz}>{input.denkmalschutz || 'Kein'}</span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Effizienz</span>
                          <span className="font-bold text-white text-xs">Klasse {result.energyClass}</span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Energieträger</span>
                          <span className="font-bold text-white text-xs truncate" title={input.energietraeger}>{input.energietraeger}</span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Heizungsart</span>
                          <span className="font-bold text-white text-xs truncate" title={input.heizungsart}>{input.heizungsart}</span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Energiebedarf</span>
                          <span className="font-bold text-white text-xs truncate" title={`${input.energiebedarf} kWh/(m²a)`}>
                            {input.energiebedarf.toLocaleString('de-DE')} kWh/(m²a)
                          </span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Wohneinheiten</span>
                          <span className="font-bold text-white text-xs">{input.wohneinheiten} WE</span>
                        </div>
                      </div>

                      {/* Display Modernisierungshistorie */}
                      {input.modernisierungshistorie && (
                        <div className="pt-3 border-t border-slate-900">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider block mb-1">Modernisierungshistorie</span>
                          <p className="text-xs text-slate-300 leading-relaxed italic">{input.modernisierungshistorie}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
            </section>

            {/* ---------------- SECTION 3: FINANZIERUNG (Charts & Details) ---------------- */}
            <section className={`space-y-4 print-page-break-before ${isPrinting || activeTab === 'finance' ? 'block' : 'print-tab-hidden'}`}>
              <div 
                onClick={() => toggleSection('financing')}
                className="flex items-center justify-between cursor-pointer hover:text-indigo-400 transition group select-none py-1 no-print"
              >
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">3. Finanzierungsrechner &amp; Tilgungsplan</span>
                  <span className="text-[9px] text-slate-500 group-hover:text-indigo-400/80 transition-colors flex items-center space-x-1 font-bold">
                    {sectionsOpen.financing ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
                    <span>{sectionsOpen.financing ? 'Einklappen' : 'Ausklappen'}</span>
                  </span>
                </div>
              </div>

              <div className="hidden print:flex items-center space-x-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">3. Finanzierungsrechner &amp; Tilgungsplan</span>
              </div>
              
              <div className={`space-y-6 animate-in fade-in duration-200 ${isPrinting || sectionsOpen.financing ? 'block' : 'hidden print:block'}`}>
                  {/* Advanced Financial Metrics Row (Capital investments) */}
                  {mode === 'capital' && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      
                      <div 
                        onClick={() => setExplainerMetric('roe')}
                        className="glass-card rounded-2xl p-4 flex flex-col justify-between border-l-4 border-indigo-500 shadow-lg cursor-pointer hover:bg-slate-900/40 transition duration-150 group"
                      >
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                          <span>EK-Rendite (ROE)</span>
                          <HelpCircle className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                        </span>
                        <div className="my-1.5">
                          <span className="text-base font-black text-indigo-400 tracking-tight">
                            {result.roe.toFixed(2).replace('.', ',')}% p.a.
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-500">
                          Eigenkapital-Verzinsung
                        </span>
                      </div>

                      <div 
                        onClick={() => setExplainerMetric('roi')}
                        className="glass-card rounded-2xl p-4 flex flex-col justify-between border-l-4 border-indigo-500 shadow-lg cursor-pointer hover:bg-slate-900/40 transition duration-150 group"
                      >
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                          <span>Gesamtkapital (ROI)</span>
                          <HelpCircle className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                        </span>
                        <div className="my-1.5">
                          <span className="text-base font-black text-slate-200 tracking-tight">
                            {result.roi.toFixed(2).replace('.', ',')}% p.a.
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-500">
                          Bruttoertrag zu Investition
                        </span>
                      </div>

                      <div 
                        onClick={() => setExplainerMetric('dscr')}
                        className="glass-card rounded-2xl p-4 flex flex-col justify-between border-l-4 border-indigo-500 shadow-lg cursor-pointer hover:bg-slate-900/40 transition duration-150 group"
                      >
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                          <span>DSCR (Bank)</span>
                          <HelpCircle className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                        </span>
                        <div className="my-1.5">
                          <span className="text-base font-black text-slate-200 tracking-tight">
                            {result.dscr.toFixed(2).replace('.', ',')}x
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-500">
                          {result.dscr >= 1.2 ? '🟢 Bankkonform (>1.2)' : '🔴 Unterdeckung (<1.2)'}
                        </span>
                      </div>

                      <div 
                        onClick={() => setExplainerMetric('npv')}
                        className="glass-card rounded-2xl p-4 flex flex-col justify-between border-l-4 border-indigo-500 shadow-lg cursor-pointer hover:bg-slate-900/40 transition duration-150 group"
                      >
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                          <span>Kapitalwert (NPV)</span>
                          <HelpCircle className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                        </span>
                        <div className="my-1.5">
                          <span className={`text-base font-black tracking-tight ${result.npv >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {formatEuro(result.npv)}
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-500">
                          Abgezinst mit 4,0%
                        </span>
                      </div>
                      
                    </div>
                  )}

                  {/* Leverage-Effekt Card */}
                  {mode === 'capital' && (
                    <div className="glass-card rounded-2xl p-4.5 border border-slate-800 space-y-3 bg-slate-950/45 my-2">
                      <div className="flex items-center space-x-2 text-indigo-400">
                        <ArrowRightLeft className="w-4.5 h-4.5" />
                        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Finanzierungshebel &amp; Leverage-Effekt</h4>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold leading-relaxed">
                        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-900/60">
                          <span className="text-[9px] text-slate-500 block uppercase font-bold">Gesamtkapitalrendite (ROI)</span>
                          <span className="text-sm font-black text-white block mt-1">{result.roi.toFixed(2).replace('.', ',')}% p.a.</span>
                          <span className="text-[9.5px] text-slate-400 block mt-0.5">Vor Fremdkapital-Kosten</span>
                        </div>
                        
                        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-900/60 font-serif">
                          <span className="text-[9px] text-slate-500 block uppercase font-bold">Eigenkapitalrendite (ROE)</span>
                          <span className="text-sm font-black text-indigo-400 block mt-1">{result.roe.toFixed(2).replace('.', ',')}% p.a.</span>
                          <span className="text-[9.5px] text-slate-400 block mt-0.5">Verzinsung deines Eigenkapitals</span>
                        </div>

                        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-900/60 flex flex-col justify-between">
                          <div>
                            <span className="text-[9px] text-slate-500 block uppercase font-bold">Hebeleffekt-Status</span>
                            <span className={`text-[10px] font-black uppercase inline-block px-2 py-0.5 rounded border mt-1.5 ${
                              result.leverageEffect === 'positiv' ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-450' :
                              result.leverageEffect === 'negativ' ? 'bg-rose-500/10 border-rose-500/25 text-rose-400' :
                              'bg-slate-500/10 border-slate-500/25 text-slate-400'
                            }`}>
                              {result.leverageEffect === 'positiv' ? '🟢 Positiv' : result.leverageEffect === 'negativ' ? '🔴 Negativ (Zinsfalle)' : '⚪ Neutral'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-[11.5px] text-slate-400 font-semibold leading-relaxed pt-1.5">
                        {result.leverageText} 
                        {result.leverageEffect === 'positiv' && (
                          <span className="text-emerald-400"> Durch die Erhöhung des Fremdkapitals (bzw. Senkung des Eigenkapital-Anteils) kannst du die Verzinsung deines eingesetzten Kapitals weiter steigern.</span>
                        )}
                        {result.leverageEffect === 'negativ' && (
                          <span className="text-rose-400"> Die Fremdkapital-Zinsen fressen die Objektrendite auf. Erhöhe das Eigenkapital oder verhandle den Kaufpreis, um diesen Nachteil auszugleichen.</span>
                        )}
                      </p>
                    </div>
                  )}

                  <DashboardCharts
                    result={result}
                    kaufpreis={input.kaufpreis}
                    sanierung={input.sanierung}
                    zinsPercent={input.zins}
                    tilgungPercent={input.tilgung}
                    mieteM2={input.mieteM2}
                    mode={mode}
                    onSelectMetric={setExplainerMetric}
                    isPrinting={isPrinting}
                  />

                  {/* Add detailed interactive yearly amortization schedule table */}
                  <div className="glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-3 no-print">
                    <div>
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Detaillierter Tilgungsplan (Auszug)</h4>
                      <p className="text-[9px] text-slate-500 mt-0.5">Projektion der Restschuldentwicklung inklusive Sondertilgungen</p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-slate-850 text-slate-500 text-[10px] font-bold">
                            <th className="py-2 px-3">Jahr</th>
                            <th className="py-2 px-3 text-right">Anfangsschuld</th>
                            <th className="py-2 px-3 text-right text-rose-455">Zinsanteil p.a.</th>
                            <th className="py-2 px-3 text-right text-emerald-400">Tilgungsanteil p.a.</th>
                            <th className="py-2 px-3 text-right text-indigo-400">Restschuld</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-850 font-medium">
                          {(() => {
                            const rows = [];
                            let debt = result.darlehensSumme;
                            const ratePa = result.rateMonatlich * 12;
                            const zinsbindung = input.zinsbindung || 10;
                            const currentZins = input.zins;
                            const anschlusszins = input.anschlusszins || 4.0;
                            const sondertilgungRate = input.sondertilgung || 0;

                            // Show Years 1, 5, 10, 15, 20, 25, 30
                            const targetYears = [1, 2, 5, 10, 15, 20, 30];

                            for (let y = 1; y <= 30; y++) {
                              const yearZinsRate = y <= zinsbindung ? currentZins : anschlusszins;
                              const zinsExpense = debt * (yearZinsRate / 100);
                              let principal = ratePa - zinsExpense;
                              
                              if (principal > debt) principal = debt;
                              const startingDebt = debt;
                              
                              debt -= principal;
                              const sondertilgungAmount = Math.min(result.darlehensSumme * (sondertilgungRate / 100), debt);
                              debt -= sondertilgungAmount;

                              if (targetYears.includes(y) || debt === 0) {
                                rows.push(
                                  <tr key={y} className="text-slate-300 hover:bg-slate-900/15">
                                    <td className="py-2 px-3 text-slate-200">Jahr {y} {y > zinsbindung && <span className="text-[8px] text-amber-500 font-bold bg-amber-500/10 px-1 rounded">Anschluss</span>}</td>
                                    <td className="py-2 px-3 text-right">{formatEuro(startingDebt)}</td>
                                    <td className="py-2 px-3 text-right text-rose-450">{formatEuro(zinsExpense)}</td>
                                    <td className="py-2 px-3 text-right text-emerald-450">{formatEuro(principal + sondertilgungAmount)}</td>
                                    <td className="py-2 px-3 text-right text-white font-extrabold">{formatEuro(debt)}</td>
                                  </tr>
                                );
                              }
                              if (debt <= 0) break;
                            }
                            return rows;
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
            </section>

            {/* ---------------- SECTION 4: WOHNUNGS- & MIETSTRUKTUR ---------------- */}
            {mode === 'capital' && (
              <section className={`space-y-4 print-page-break-before ${isPrinting || activeTab === 'finance' ? 'block' : 'print-tab-hidden'}`}>
                <div 
                  onClick={() => toggleSection('yield')}
                  className="flex items-center justify-between cursor-pointer hover:text-indigo-400 transition group select-none py-1 no-print"
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">4. Wohnungs- &amp; Mietstruktur</span>
                    <span className="text-[9px] text-slate-500 group-hover:text-indigo-400/80 transition-colors flex items-center space-x-1 font-bold">
                      {sectionsOpen.yield ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
                      <span>{sectionsOpen.yield ? 'Einklappen' : 'Ausklappen'}</span>
                    </span>
                  </div>
                </div>

                <div className="hidden print:flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">4. Wohnungs- &amp; Mietstruktur</span>
                </div>

                <div className={`space-y-6 animate-in fade-in duration-200 ${isPrinting || sectionsOpen.yield ? 'block' : 'hidden print:block'}`}>
                    {/* Wide Rental Table */}
                    <RentBreakdownTable
                      result={result}
                      flaeche={input.flaeche}
                      mieteM2={input.mieteM2}
                      onSelectMetric={setExplainerMetric}
                    />

                    {/* Side-by-side Projections and Regulation */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <RentPotentialAndSimulation
                        result={result}
                        mieteM2={input.mieteM2}
                        kappungsgrenze={input.kappungsgrenze}
                        onSelectMetric={setExplainerMetric}
                      />
                      
                      <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center space-x-2 text-indigo-400 mb-2">
                            <TrendingDown className="w-5 h-5" />
                            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200">Gesetzliche Regulierung</h3>
                          </div>
                          <p className="text-[10px] text-slate-500">Mietpreisbremse und Kappungsgrenze für diesen Standort</p>
                        </div>

                        <div className="space-y-4 my-2">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                              Kappungsgrenzen-Gebiet auswählen
                            </label>
                            <select
                              value={input.kappungsgrenze}
                              onChange={(e) => setInput({ ...input, kappungsgrenze: e.target.value })}
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
                            >
                              <option value="15">15% Kappungsgrenze (z.B. Bochum, Köln, Düsseldorf)</option>
                              <option value="20">20% Kappungsgrenze (Regulärer Mietmarkt)</option>
                            </select>
                          </div>

                          <div className="flex items-start space-x-2.5 text-xs text-slate-400 bg-slate-950/40 p-3 rounded-xl border border-slate-900 leading-relaxed">
                            <span className="text-indigo-400 mt-0.5 font-bold">ℹ</span>
                            <span>
                              Die Kappungsgrenze nach § 558 BGB beschränkt Mieterhöhungen auf Bestandsmieten innerhalb von 3 Jahren. In Gebieten mit angespanntem Wohnungsmarkt (z.B. Bochum) is die Erhöhung gesetzlich auf maximal 15% gedeckelt.
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
              </section>
            )}

            {/* ---------------- SECTION 5: KAUFPREIS-SENSITIVITÄT ---------------- */}
            {mode === 'capital' && (
              <section className={`space-y-4 print-page-break-before ${isPrinting || activeTab === 'finance' ? 'block' : 'print-tab-hidden'}`}>
                <div className="flex items-center space-x-2 no-print">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">5. Kaufpreis-Sensitivitätsanalyse &amp; Renditen</span>
                </div>

                <div className="hidden print:flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">5. Kaufpreis-Sensitivitätsanalyse &amp; Renditen</span>
                </div>

                <div className="animate-in fade-in duration-200">
                  <PriceSensitivityTable
                    kaufpreis={input.kaufpreis}
                    flaeche={input.flaeche}
                    mieteM2={input.mieteM2}
                    result={result}
                    onSelectKaufpreis={(newPrice) => setInput({ ...input, kaufpreis: newPrice })}
                  />
                </div>
              </section>
            )}

            {/* ---------------- SECTION 5: LAGEANALYSE (Map & Landmarks) ---------------- */}
            <section className={`space-y-4 print-page-break-before ${isPrinting || activeTab === 'location' ? 'block' : 'print-tab-hidden'}`}>
              <div 
                onClick={() => toggleSection('location')}
                className="flex items-center justify-between cursor-pointer hover:text-indigo-400 transition group select-none py-1 no-print"
              >
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">6. Makro- &amp; Mikrolagenanalyse</span>
                  <span className="text-[9px] text-slate-500 group-hover:text-indigo-400/80 transition-colors flex items-center space-x-1 font-bold">
                    {sectionsOpen.location ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
                    <span>{sectionsOpen.location ? 'Einklappen' : 'Ausklappen'}</span>
                  </span>
                </div>
              </div>

              <div className="hidden print:flex items-center space-x-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">6. Makro- &amp; Mikrolagenanalyse</span>
              </div>
              
              <div className={`space-y-6 animate-in fade-in duration-200 ${isPrinting || sectionsOpen.location ? 'block' : 'hidden print:block'}`}>
                  
                  {/* Regional City Macro Indicators Panel */}
                  <div className="glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                      <div className="flex items-center space-x-2 text-indigo-400">
                        <Landmark className="w-4.5 h-4.5" />
                        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Makrolage: Stadtporträt {regional.city}</h4>
                      </div>
                      <span className="text-[9.5px] text-slate-500 font-bold">Quelle: Destatis, Pestel-Institut (2026)</span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                      <div>
                        <span className="text-slate-500 block uppercase font-bold text-[8.5px]">Einwohnerzahl</span>
                        <span className="text-sm font-black text-white block mt-1">{regional.einwohner}</span>
                        <span className="text-[8px] text-slate-400 block mt-0.5">{regional.popDev}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block uppercase font-bold text-[8.5px]">Kaufkraft-Index</span>
                        <span className="text-sm font-black text-white block mt-1">{regional.kaufkraft}</span>
                        <span className="text-[8px] text-slate-400 block mt-0.5">Deutschland-Ø = 100</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block uppercase font-bold text-[8.5px]">Mietentwicklung</span>
                        <span className="text-sm font-black text-emerald-400 block mt-1">{regional.rentTrend}</span>
                        <span className="text-[8px] text-slate-400 block mt-0.5">Kaufpreistrend: {regional.priceTrend}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block uppercase font-bold text-[8.5px]">Leerstandsquote</span>
                        <span className="text-sm font-black text-white block mt-1">{regional.vacancy}</span>
                        <span className="text-[8px] text-slate-400 block mt-0.5">Arbeitslosigkeit: {regional.unemployment}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-900 pt-4 text-xs">
                      <div>
                        <span className="font-bold text-slate-300 block mb-2">Große Arbeitgeber vor Ort:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {regional.employers.map((emp, i) => (
                            <span key={i} className="bg-slate-950/60 border border-slate-900 px-2.5 py-1 rounded-xl text-[10.5px] font-semibold text-slate-300">
                              🏢 {emp}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="font-bold text-slate-300 block mb-2">Infrastruktur- &amp; Neubauprojekte:</span>
                        <ul className="space-y-1 pl-3.5 list-disc text-slate-400 text-[11px]">
                          {regional.infrastructure.map((inf, i) => (
                            <li key={i}>{inf}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Micro location map */}
                  <LocationMap
                    adresse={input.adresse}
                    onSelectMetric={setExplainerMetric}
                    isPrinting={isPrinting}
                  />
                </div>
            </section>

            {/* ---------------- SECTION 7: STEUER (AfA & Limits) ---------------- */}
            {mode === 'capital' && (
              <section className={`space-y-4 print-page-break-before ${isPrinting || activeTab === 'scenarios' ? 'block' : 'print-tab-hidden'}`}>
                <div 
                  onClick={() => toggleSection('tax')}
                  className="flex items-center justify-between cursor-pointer hover:text-indigo-400 transition group select-none py-1 no-print"
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">7. Steuerliche Analyse (Deutschland)</span>
                    <span className="text-[9px] text-slate-500 group-hover:text-indigo-400/80 transition-colors flex items-center space-x-1 font-bold">
                      {sectionsOpen.tax ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
                      <span>{sectionsOpen.tax ? 'Einklappen' : 'Ausklappen'}</span>
                    </span>
                  </div>
                </div>

                <div className="hidden print:flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">7. Steuerliche Analyse (Deutschland)</span>
                </div>

                <div className={`glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-5 animate-in fade-in duration-200 ${isPrinting || sectionsOpen.tax ? 'block' : 'hidden print:block'}`}>
                    <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                      <div className="flex items-center space-x-2 text-indigo-400">
                        <Landmark className="w-4.5 h-4.5" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200">Steuerliche Abschreibungsdaten &amp; Werbungskosten</h3>
                      </div>
                      <span className="text-[9.5px] text-slate-500 font-bold">Modellierung nach EStG / BGB</span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      
                      {/* Section A: AfA Calculation */}
                      <div 
                        onClick={() => setExplainerMetric('afa')}
                        className="space-y-2.5 text-xs cursor-pointer hover:bg-slate-950/40 p-3 rounded-xl border border-transparent hover:border-slate-850/50 transition duration-150 group"
                      >
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between group-hover:text-indigo-400 transition-colors">
                          <span>Abschreibung (AfA)</span>
                          <HelpCircle className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                        </h4>
                        <div className="space-y-2">
                          <div className="flex justify-between border-b border-slate-900 pb-1.5">
                            <span className="text-slate-400">Bodenrichtwert (€/m²):</span>
                            <span className="font-semibold text-white">{input.bodenrichtwert} €</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-900 pb-1.5">
                            <span className="text-slate-400">Bodenwert (Anteil):</span>
                            <span className="font-semibold text-white">{formatEuro(result.bodenwert)} ({(Math.max(0, 100 - (result.gebaeudewert/input.kaufpreis)*100)).toFixed(0)}%)</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-900 pb-1.5">
                            <span className="text-slate-400">Gebäudewert (Anteil):</span>
                            <span className="font-semibold text-white">{formatEuro(result.gebaeudewert)} ({( (result.gebaeudewert/input.kaufpreis)*100 ).toFixed(0)}%)</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-900 pb-1.5">
                            <span className="text-slate-400">AfA-Bemessungsgrundlage:</span>
                            <span className="font-semibold text-white">{formatEuro(result.afaBemessungsgrundlage)}</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-900 pb-1.5">
                            <span className="text-slate-400">AfA p.a. ({result.afaQuote}%):</span>
                            <span className="font-semibold text-indigo-400">{formatEuro(result.afaPa)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">AfA monatlich:</span>
                            <span className="font-semibold text-indigo-400">{formatEuro(result.afaMonatlich)} / mtl.</span>
                          </div>
                        </div>
                      </div>

                      {/* Section B: Werbungskosten */}
                      <div className="space-y-2.5 text-xs p-3">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Werbungskosten (monatlich)</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between border-b border-slate-900 pb-1.5">
                            <span className="text-slate-400">Schuldzinsen:</span>
                            <span className="font-semibold text-rose-400">-{formatEuro(result.zinsMonatlich)}</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-900 pb-1.5">
                            <span className="text-slate-400">AfA-Gebäudeabnutzung:</span>
                            <span className="font-semibold text-indigo-400">-{formatEuro(result.afaMonatlich)}</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-900 pb-1.5">
                            <span className="text-slate-400">Vermieter-Betriebskosten:</span>
                            <span className="font-semibold text-slate-300">-{formatEuro(result.verwaltungMonatlich + result.nichtUmlagefaehigMonatlich + result.mietausfallwagnisMonatlich)}</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-900 pb-1.5">
                            <span className="text-slate-400">Instandhaltungspauschale:</span>
                            <span className="font-semibold text-slate-300">-{formatEuro(result.ruecklageMonatlich)}</span>
                          </div>
                          <div className="flex justify-between font-bold text-white border-t border-slate-800 pt-2">
                            <span>Gesamtsumme Abzüge:</span>
                            <span className="text-indigo-400">-{formatEuro(result.werbungskostenMonatlich)} / mtl.</span>
                          </div>
                        </div>
                      </div>

                      {/* Section C: Tax limits and traps */}
                      <div 
                        onClick={() => setExplainerMetric('anschaKosten')}
                        className="space-y-2.5 text-xs cursor-pointer hover:bg-slate-950/40 p-3 rounded-xl border border-transparent hover:border-slate-850/50 transition duration-150 group"
                      >
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between group-hover:text-indigo-400 transition-colors">
                          <span>Modernisierung &amp; 15%-Regel</span>
                          <HelpCircle className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                        </h4>
                        
                        <div className="space-y-2.5 bg-slate-950/45 p-3 rounded-xl border border-slate-900">
                          <div className="flex justify-between text-[10.5px]">
                            <span className="text-slate-400">15% Netto-Limit:</span>
                            <span className="font-semibold text-slate-200">{formatEuro(result.tax15PercentLimit)}</span>
                          </div>
                          <div className="flex justify-between text-[10.5px]">
                            <span className="text-slate-400">Geplante Sanierung:</span>
                            <span className="font-semibold text-slate-200">{formatEuro(result.sanierung / 1.19)} (Netto)</span>
                          </div>
                          <div className="flex justify-between border-t border-slate-900 pt-2 font-bold text-[10.5px]">
                            <span className="text-slate-400">{result.hasTaxTrap ? 'Überhang:' : 'Puffer:'}</span>
                            <span className={result.hasTaxTrap ? 'text-rose-500' : 'text-emerald-500'}>
                              {formatEuro(Math.abs(result.tax15PercentLimit - (result.sanierung / 1.19)))}
                            </span>
                          </div>
                        </div>

                        <div className={`p-2.5 rounded-lg border text-[9.5px] leading-relaxed flex items-start space-x-2 ${
                          result.hasTaxTrap ? 'bg-rose-500/10 border-rose-500/20 text-rose-350' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-350'
                        }`}>
                          <span>{result.hasTaxTrap ? '🛑' : '✅'}</span>
                          <span>
                            {result.hasTaxTrap 
                              ? 'Kosten überschreiten 15% des Gebäudewerts! Sanierung muss über 50 Jahre linear abgeschrieben werden.' 
                              : 'Kosten liegen unter dem Limit. Du kannst die Sanierungskosten sofort voll steuerlich als Werbungskosten abziehen!'
                            }
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Speculation Tax and Commercial Trade Warning Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-900 pt-4 text-xs">
                      <div className="bg-slate-950/45 p-3.5 rounded-xl border border-slate-900 space-y-1.5">
                        <span className="font-bold text-slate-300 block">Spekulationssteuer (§ 23 EStG)</span>
                        <p className="text-[11px] text-slate-400 leading-normal">
                          Bei Haltezeit von **{input.holdingPeriod || 10} Jahren**: {input.holdingPeriod && input.holdingPeriod < 10 ? (
                            <span className="text-rose-400 font-semibold">Steuerpflichtig! Voraussichtliche Spekulationssteuer beträgt {formatEuro(result.spekulationssteuer)} (Gewinn wird mit {input.steuersatz}% versteuert).</span>
                          ) : (
                            <span className="text-emerald-400 font-bold">🟢 Komplett steuerfrei! Nach Ablauf der 10-jährigen Haltefrist fällt keine Spekulationssteuer an.</span>
                          )}
                        </p>
                      </div>

                      <div className="bg-slate-950/45 p-3.5 rounded-xl border border-slate-900 space-y-1.5">
                        <span className="font-bold text-slate-300 block">Gewerblicher Grundstückshandel</span>
                        <p className="text-[11px] text-slate-400 leading-normal">
                          {input.holdingPeriod && input.holdingPeriod < 5 && input.wohneinheiten >= 3 ? (
                            <span className="text-amber-400 font-semibold">⚠️ Achtung: 3-Objekt-Grenze beachten! Der Verkauf mehrerer Wohnungen innerhalb von 5 Jahren kann zur Einstufung als Gewerbe führen.</span>
                          ) : (
                            <span className="text-slate-400">Unbedenklich. Haltefrist schützt vor der Einstufung als gewerblicher Händler.</span>
                          )}
                        </p>
                      </div>

                      <div className="bg-slate-950/45 p-3.5 rounded-xl border border-slate-900 space-y-1.5">
                        <span className="font-bold text-slate-300 block">Umsatzsteueroption (§ 9 UStG)</span>
                        <p className="text-[11px] text-slate-400 leading-normal">
                          {input.objektTyp === 'ETW' ? (
                            <span>Da es sich um Wohnraum handelt, ist die Vermietung umsatzsteuerfrei. Die Option zur Umsatzsteuer ist nur bei gewerblichen Mietern möglich.</span>
                          ) : (
                            <span>Umsatzsteuer-Option ist möglich, falls Gewerbeflächen im Objekt an vorsteuerabzugsberechtigte Unternehmen vermietet werden.</span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Steuerhebel: Bewegliches Zubehör & AfA-Turbo */}
                    <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4 border-t border-slate-900 pt-5">
                      <div className="flex items-center space-x-2 text-indigo-400">
                        <Sparkles className="w-4.5 h-4.5 animate-pulse" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200">Steuerhebel &amp; Bewegliches Zubehör (AfA-Turbo)</h3>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                        {/* Left: Rechner */}
                        <div className="space-y-3 bg-slate-950/45 p-4 rounded-xl border border-slate-900 text-xs">
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AfA-Turbo-Vergleich</h4>
                          <div className="space-y-2 font-semibold">
                            <div className="flex justify-between border-b border-slate-900 pb-1.5">
                              <span className="text-slate-400">Wert des Zubehörs (Küche/Möbel):</span>
                              <span className="text-white">{formatEuro(result.wertZubehoer || 0)}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-900 pb-1.5">
                              <span className="text-slate-400">Abschreibung Zubehör (10 Jahre linear):</span>
                              <span className="text-indigo-400 font-bold">{formatEuro(result.zubehoerAfaPa || 0)} / Jahr</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-900 pb-1.5">
                              <span className="text-slate-400">Gebäude-AfA-Anteil des Zubehörs (bei {result.afaQuote}%):</span>
                              <span className="text-slate-400">-{formatEuro((result.wertZubehoer || 0) * 0.65 * (result.afaQuote / 100))} / Jahr</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-900 pb-1.5 text-emerald-450 bg-emerald-950/5 p-1 rounded">
                              <span>Einmalige Grunderwerbsteuer-Ersparnis:</span>
                              <span className="font-extrabold text-emerald-400">{formatEuro(result.greStSavings || 0)}</span>
                            </div>
                            <div className="flex justify-between text-emerald-400 font-extrabold bg-emerald-950/10 p-1.5 rounded">
                              <span>Zusätzliche Steuerersparnis im 1. Jahr (AfA-Turbo):</span>
                              <span>{formatEuro(result.afaZubehoerTurboYear1 || 0)}</span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Right: Info-Card */}
                        <div className="space-y-3">
                          <div className="p-4 rounded-xl border border-yellow-600/30 bg-yellow-500/5 text-slate-300 text-xs leading-relaxed space-y-2 relative">
                            <span className="font-extrabold text-[11px] text-yellow-400 block uppercase tracking-wider flex items-center space-x-1.5">
                              <span>💡 Legal Grunderwerbsteuer sparen</span>
                            </span>
                            <p className="font-semibold text-slate-300">
                              Der Ausweis von beweglichem Zubehör (wie Küche oder Möbel) im Kaufvertrag ist komplett grunderwerbsteuerfrei und lässt sich steuerlich deutlich schneller abschreiben (oft in nur 10 Jahren statt über 40-50 Jahre). Achte darauf, dass die Werte realistisch sind (Zeitwert), um Prüfungen des Finanzamts zu vermeiden.
                            </p>
                            
                            {/* Tooltip warnung */}
                            <div className="pt-2 border-t border-slate-800/60 flex items-start space-x-1.5 text-[10px] text-rose-400 font-bold leading-normal">
                              <span className="shrink-0 mt-0.5">⚠️</span>
                              <span>Wichtiger Hinweis zur Instandhaltungsrücklage: Seit dem BFH-Urteil vom 16.09.2020 darf die Instandhaltungsrücklage beim Kauf nicht mehr mindernd von der Grunderwerbsteuer abgezogen werden.</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
              </section>
            )}

            {/* ---------------- SECTION 8: SZENARIO-SIMULATOR (Szenariorechner) ---------------- */}
            {mode === 'capital' && (
              <section className={`space-y-4 print-page-break-before ${isPrinting || activeTab === 'scenarios' ? 'block' : 'print-tab-hidden'}`}>
                <div 
                  onClick={() => toggleSection('scenario')}
                  className="flex items-center justify-between cursor-pointer hover:text-indigo-400 transition group select-none py-1 no-print"
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">8. Szenarioanalyse &amp; Haltezeit-Prognose</span>
                    <span className="text-[9px] text-slate-500 group-hover:text-indigo-400/80 transition-colors flex items-center space-x-1 font-bold">
                      {sectionsOpen.scenario ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
                      <span>{sectionsOpen.scenario ? 'Einklappen' : 'Ausklappen'}</span>
                    </span>
                  </div>
                </div>

                <div className="hidden print:flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">8. Szenarioanalyse &amp; Haltezeit-Prognose</span>
                </div>

                <div className={`glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-6 animate-in fade-in duration-200 ${isPrinting || sectionsOpen.scenario ? 'block' : 'hidden print:block'}`}>
                    
                    {/* Scenario Sliders Form */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs no-print">
                      
                      {/* 1. Holding Period */}
                      <div className="bg-slate-950/45 p-3 rounded-xl border border-slate-900 space-y-2">
                        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Geplante Haltedauer</label>
                        <select
                          value={input.holdingPeriod || 10}
                          onChange={(e) => setInput({ ...input, holdingPeriod: Number(e.target.value) })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none"
                        >
                          <option value="5">5 Jahre (Exit unter 10J)</option>
                          <option value="10">10 Jahre (Steuerfreier Exit)</option>
                          <option value="15">15 Jahre</option>
                          <option value="20">20 Jahre</option>
                          <option value="30">30 Jahre</option>
                        </select>
                        <span className="text-[9px] text-slate-500 block leading-tight">Steuerfreie Frist in Deutschland liegt bei 10 Jahren.</span>
                      </div>

                      {/* 2. Inflation Rate */}
                      <div className="bg-slate-950/45 p-3 rounded-xl border border-slate-900 space-y-2">
                        <div className="flex justify-between">
                          <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Mietinflation p.a.</label>
                          <span className="font-extrabold text-indigo-400">{(input.inflationRate !== undefined ? input.inflationRate : 2.0).toFixed(1)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="8"
                          step="0.5"
                          value={input.inflationRate !== undefined ? input.inflationRate : 2.0}
                          onChange={(e) => setInput({ ...input, inflationRate: parseFloat(e.target.value) })}
                          className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
                        />
                        <span className="text-[9px] text-slate-500 block leading-tight">Jährlicher Anstieg der Miete &amp; Bewirtschaftung.</span>
                      </div>

                      {/* 3. Value Appreciation Rate */}
                      <div className="bg-slate-950/45 p-3 rounded-xl border border-slate-900 space-y-2">
                        <div className="flex justify-between">
                          <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Wertsteigerung p.a.</label>
                          <span className="font-extrabold text-indigo-400">{(input.valueAppreciationRate !== undefined ? input.valueAppreciationRate : 2.5).toFixed(1)}%</span>
                        </div>
                        <input
                          type="range"
                          min="-2"
                          max="8"
                          step="0.5"
                          value={input.valueAppreciationRate !== undefined ? input.valueAppreciationRate : 2.5}
                          onChange={(e) => setInput({ ...input, valueAppreciationRate: parseFloat(e.target.value) })}
                          className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
                        />
                        <span className="text-[9px] text-slate-500 block leading-tight">Prognostizierte Wertänderung des Gebäudes.</span>
                      </div>

                      {/* 4. Sondertilgung */}
                      <div className="bg-slate-950/45 p-3 rounded-xl border border-slate-900 space-y-2">
                        <div className="flex justify-between">
                          <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Sondertilgung p.a.</label>
                          <span className="font-extrabold text-indigo-400">{(input.sondertilgung || 0).toFixed(1)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="10"
                          step="0.5"
                          value={input.sondertilgung || 0}
                          onChange={(e) => setInput({ ...input, sondertilgung: parseFloat(e.target.value) })}
                          className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
                        />
                        <span className="text-[9px] text-slate-500 block leading-tight">Optionale freiwillige Tilgung zur Restschuldsenkung.</span>
                      </div>
                    </div>

                    {/* Exit Summary Panel */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
                      <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-900">
                        <span className="text-[9px] text-slate-500 uppercase tracking-wider font-bold block">Verkaufspreis nach {input.holdingPeriod || 10}J</span>
                        <span className="text-lg font-black text-white block mt-1">{formatEuro(result.verkaufspreis)}</span>
                        <span className="text-[8px] text-slate-400 block mt-0.5">Anfangswert: {formatEuro(input.kaufpreis)}</span>
                      </div>

                      <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-900">
                        <span className="text-[9px] text-slate-500 uppercase tracking-wider font-bold block">Restschuld nach {input.holdingPeriod || 10}J</span>
                        <span className="text-lg font-black text-white block mt-1">{formatEuro(result.restschuldExit)}</span>
                        <span className="text-[8px] text-slate-400 block mt-0.5">Getilgt: {formatEuro(result.darlehensSumme - result.restschuldExit)}</span>
                      </div>

                      <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-900">
                        <span className="text-[9px] text-slate-500 uppercase tracking-wider font-bold block">Steuerlast bei Verkauf</span>
                        <span className={`text-lg font-black block mt-1 ${result.spekulationssteuer > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {result.spekulationssteuer > 0 ? formatEuro(result.spekulationssteuer) : 'Steuerfrei'}
                        </span>
                        <span className="text-[8px] text-slate-400 block mt-0.5">Gemäß 10-Jahres Frist</span>
                      </div>

                      <div className="bg-indigo-600/10 p-4 rounded-xl border border-indigo-500/20">
                        <span className="text-[9px] text-indigo-400 uppercase tracking-wider font-bold block">Reiner Verkaufs-Cashgewinn</span>
                        <span className={`text-lg font-black block mt-1 ${result.nettoExitProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {result.nettoExitProfit >= 0 ? '+' : ''} {formatEuro(result.nettoExitProfit)}
                        </span>
                        <span className="text-[8px] text-indigo-300 block mt-0.5">Nach Abzug des Anfangs-EKs</span>
                      </div>
                    </div>

                    {/* Projections line chart over holding period */}
                    <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-900 space-y-4">
                      <div>
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Prognostizierte Vermögensentwicklung &amp; Cash-Rückfluss</h4>
                        <p className="text-[9px] text-slate-500 mt-0.5">Gesamtüberschuss = kumulierter laufender Cashflow + Objektsaldo bei Verkauf</p>
                      </div>

                      <div className="h-56 w-full text-xs font-semibold text-slate-500">
                        {(() => {
                          const chartData = (() => {
                            const chartRows = [];
                            let cumulativeCF = 0;
                            let debt = result.darlehensSumme;
                            const ratePa = result.rateMonatlich * 12;
                            const zinsbindung = input.zinsbindung || 10;
                            const currentZins = input.zins;
                            const anschlusszins = input.anschlusszins || 4.0;
                            const sondertilgungRate = input.sondertilgung || 0;
                            const inflationRate = input.inflationRate !== undefined ? input.inflationRate : 2.0;
                            const appreciationRate = input.valueAppreciationRate !== undefined ? input.valueAppreciationRate : 2.5;

                            const initialEquityProvided = result.gesamtinvest - result.darlehensSumme;

                            for (let y = 1; y <= (input.holdingPeriod || 10); y++) {
                              // Calculate loan year
                              const yearZinsRate = y <= zinsbindung ? currentZins : anschlusszins;
                              const zinsExpense = debt * (yearZinsRate / 100);
                              let principal = ratePa - zinsExpense;
                              if (principal > debt) principal = debt;
                              debt -= principal;
                              const sondertilgungAmount = Math.min(result.darlehensSumme * (sondertilgungRate / 100), debt);
                              debt -= sondertilgungAmount;

                              // Inflate flows
                              const rentT = result.jahreskaltmiete * Math.pow(1 + inflationRate / 100, y - 1);
                              const costsT = (result.verwaltungMonatlich + result.nichtUmlagefaehigMonatlich + result.mietausfallwagnisMonatlich + result.ruecklageMonatlich)*12 * Math.pow(1 + inflationRate / 100, y - 1);
                              
                              const afaT = result.afaPa;
                              const renovationDeduction = (y === 1 && !result.hasTaxTrap) ? result.sanierung : 0;
                              const taxableIncomeT = rentT - costsT - zinsExpense - afaT - renovationDeduction;
                              const taxT = taxableIncomeT * (input.steuersatz / 100);
                              const cashflowT = rentT - costsT - (zinsExpense + principal + sondertilgungAmount) - taxT;

                              cumulativeCF += cashflowT;
                              const currentPropertyVal = input.kaufpreis * Math.pow(1 + appreciationRate / 100, y);

                              // Speculation tax simulation
                              let specTax = 0;
                              if (y < 10) {
                                const costBasis = input.kaufpreis + result.kaufnebenkosten + result.sanierung;
                                const taxableGain = currentPropertyVal - costBasis + (result.afaPa * y);
                                specTax = Math.max(0, taxableGain * (input.steuersatz / 100));
                              }

                              const propertyEquity = currentPropertyVal - debt - specTax;
                              const totalWealth = cumulativeCF + propertyEquity - initialEquityProvided;

                              chartRows.push({
                                name: `Jahr ${y}`,
                                "Laufender Cashflow (kumuliert)": Math.round(cumulativeCF),
                                "Immobilien-Netto-Wert (Equity)": Math.round(propertyEquity),
                                "Reiner Vermögenszuwachs": Math.round(totalWealth)
                              });
                            }
                            return chartRows;
                          })();

                          const screenChart = (
                            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                              <XAxis dataKey="name" stroke="#64748b" fontSize={9} />
                              <YAxis tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} stroke="#64748b" fontSize={9} />
                              <Tooltip content={({ active, payload }: any) => {
                                if (active && payload && payload.length) {
                                  return (
                                    <div className="bg-slate-950/95 border border-slate-800 rounded-xl p-3 shadow-xl space-y-1 text-xs">
                                      <p className="font-bold text-white mb-1">{payload[0].payload.name}</p>
                                      <p className="text-emerald-400 font-semibold">Laufender CF (kum.): {formatEuro(payload[0].value)}</p>
                                      <p className="text-indigo-400 font-semibold">Netto-Wert (Equity): {formatEuro(payload[1].value)}</p>
                                      <p className="text-white font-extrabold border-t border-slate-800 pt-1 mt-1">Vermögenszuwachs: {formatEuro(payload[2].value)}</p>
                                    </div>
                                  );
                                }
                                return null;
                              }} />
                              <Legend wrapperStyle={{ fontSize: 9 }} verticalAlign="top" height={36} />
                              <Area type="monotone" dataKey="Laufender Cashflow (kumuliert)" stroke="#10b981" fillOpacity={0.1} fill="#10b981" />
                              <Area type="monotone" dataKey="Immobilien-Netto-Wert (Equity)" stroke="#6366f1" fillOpacity={0.1} fill="#6366f1" />
                              <Area type="monotone" dataKey="Reiner Vermögenszuwachs" stroke="#ffffff" fillOpacity={0.05} fill="#ffffff" strokeWidth={2} />
                            </AreaChart>
                          );

                          const printChart = (
                            <AreaChart width={680} height={220} data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
                              <XAxis dataKey="name" stroke="#0f172a" fontSize={9} />
                              <YAxis tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} stroke="#0f172a" fontSize={9} />
                              <Legend wrapperStyle={{ fontSize: 9 }} verticalAlign="top" height={36} />
                              <Area type="monotone" dataKey="Laufender Cashflow (kumuliert)" stroke="#059669" fillOpacity={0.1} fill="#059669" />
                              <Area type="monotone" dataKey="Immobilien-Netto-Wert (Equity)" stroke="#4f46e5" fillOpacity={0.1} fill="#4f46e5" />
                              <Area type="monotone" dataKey="Reiner Vermögenszuwachs" stroke="#0f172a" fillOpacity={0.05} fill="#0f172a" strokeWidth={2} />
                            </AreaChart>
                          );

                          return (
                            <>
                              <div className="w-full h-full no-print">
                                <ResponsiveContainer width="100%" height="100%">
                                  {screenChart}
                                </ResponsiveContainer>
                              </div>
                              <div className="hidden print:flex justify-center w-full">
                                {printChart}
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
              </section>
            )}

            {/* ---------------- SECTION 9: DUE DILIGENCE & KAUF-FAZIT ---------------- */}
            <section className={`mt-6 space-y-4 print-page-break-before ${isPrinting || activeTab === 'diligence' ? 'block' : 'print-tab-hidden'}`}>
              <div 
                onClick={() => toggleSection('dueDiligence')}
                className="flex items-center justify-between cursor-pointer hover:text-indigo-400 transition group select-none py-1 no-print"
              >
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-slate-200 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">9. Due Diligence &amp; Kauf-Fazit</span>
                  <span className="text-[9px] text-slate-500 group-hover:text-indigo-400/80 transition-colors flex items-center space-x-1 font-bold">
                    {sectionsOpen.dueDiligence ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
                    <span>{sectionsOpen.dueDiligence ? 'Einklappen' : 'Ausklappen'}</span>
                  </span>
                </div>
              </div>

              <div className="hidden print:flex items-center space-x-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">9. Due Diligence &amp; Kauf-Fazit</span>
              </div>

              <div className={`animate-in fade-in duration-200 ${isPrinting || sectionsOpen.dueDiligence ? 'block' : 'hidden print:block'}`}>
                  <DueDiligenceAnalysis 
                    result={result}
                    mode={mode}
                    input={input}
                    uploadedDocs={uploadedDocs}
                    setUploadedDocs={setUploadedDocs}
                    isPrinting={isPrinting}
                  />
                </div>
            </section>

            {/* ---------------- SECTION 10: ANHANG (Tilgungsplan vollständig) ---------------- */}
            {mode === 'capital' && (
              <section className="hidden print:block space-y-4 print-page-break-before">
                <div className="flex items-center space-x-2 border-b border-slate-350 pb-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">10. Anhang: Detaillierter Tilgungsplan über 30 Jahre</span>
                </div>

                <div className="glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-3">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-850 text-slate-500 text-[10px] font-bold">
                          <th className="py-2 px-3">Jahr</th>
                          <th className="py-2 px-3 text-right">Anfangsschuld</th>
                          <th className="py-2 px-3 text-right text-rose-455">Zinsanteil p.a.</th>
                          <th className="py-2 px-3 text-right text-emerald-400">Tilgungsanteil p.a.</th>
                          <th className="py-2 px-3 text-right text-indigo-400">Restschuld</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850 font-medium">
                        {(() => {
                          const rows = [];
                          let debt = result.darlehensSumme;
                          const ratePa = result.rateMonatlich * 12;
                          const zinsbindung = input.zinsbindung || 10;
                          const currentZins = input.zins;
                          const anschlusszins = input.anschlusszins || 4.0;
                          const sondertilgungRate = input.sondertilgung || 0;

                          for (let y = 1; y <= 30; y++) {
                            const yearZinsRate = y <= zinsbindung ? currentZins : anschlusszins;
                            const zinsExpense = debt * (yearZinsRate / 100);
                            let principal = ratePa - zinsExpense;
                            
                            if (principal > debt) principal = debt;
                            const startingDebt = debt;
                            
                            debt -= principal;
                            const sondertilgungAmount = Math.min(result.darlehensSumme * (sondertilgungRate / 100), debt);
                            debt -= sondertilgungAmount;

                            rows.push(
                              <tr key={y} className="text-slate-350">
                                <td className="py-2 px-3 text-slate-200">Jahr {y} {y > zinsbindung && <span className="text-[8px] text-amber-500 font-bold bg-amber-500/10 px-1 rounded">Anschluss</span>}</td>
                                <td className="py-2 px-3 text-right">{formatEuro(startingDebt)}</td>
                                <td className="py-2 px-3 text-right text-rose-450">{formatEuro(zinsExpense)}</td>
                                <td className="py-2 px-3 text-right text-emerald-450">{formatEuro(principal + sondertilgungAmount)}</td>
                                <td className="py-2 px-3 text-right text-white font-extrabold">{formatEuro(debt)}</td>
                              </tr>
                            );
                            if (debt <= 0) break;
                          }
                          return rows;
                        })()}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {/* Print Export Footer */}
        <div className="hidden print:block text-center text-[10px] text-slate-500 border-t border-slate-300 pt-6 mt-6">
          Erstellt mit der Immo-Check Immobilienbewertungs-Plattform. Alle Berechnungen sind unverbindliche Richtwerte.
        </div>

      </main>

      <MetricExplainerModal metricId={explainerMetric} onClose={() => setExplainerMetric(null)} />

      {isPrinting && (
        <div className="fixed inset-0 bg-slate-950/90 z-[9999] flex flex-col items-center justify-center space-y-4 no-print">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-bold text-white uppercase tracking-wider">Erstelle Bericht...</p>
          <p className="text-xs text-slate-500">Der PDF-Druckdialog öffnet sich in Kürze.</p>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center bg-slate-950 text-white min-h-screen">
        Lade Dashboard...
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
