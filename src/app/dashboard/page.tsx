'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { calculateProperty, formatEuro, formatCurrencyDE, formatPercentDE, formatNumberDE, formatAreaDE, formatEnergyDE } from '../../utils/calculations';
import { PropertyInput } from '../../utils/types';
import { analyzeDocuments } from '../../utils/documentAnalysis';
import { normalizeProperty, getGrunderwerbsteuerRate } from '../../utils/propertyNormalization';
import { getMarketData } from '../../utils/marketData';
import { calculateDueDiligence } from '../../utils/dueDiligence';
import { runDecisionEngine } from '../../utils/decisionEngine';
import { validateAnalysisResult } from '../../utils/analysisValidation';
import { buildReportViewModel } from '../../utils/reportViewModel';
import { validateReportViewModel } from '../../utils/reportValidation';
import { HELENENSTRASSE_INPUT, HELENENSTRASSE_DOCS } from '../../fixtures/helenenstrasse23';
import { PropertyInputs } from '../../components/PropertyInputs';
import { DashboardCharts } from '../../components/DashboardCharts';
import { RentBreakdownTable, RentPotentialAndSimulation } from '../../components/RentBreakdown';
import { PriceSensitivityTable } from '../../components/PriceSensitivity';
import { LocationMap } from '../../components/LocationMap';
import { DueDiligenceAnalysis } from '../../components/DueDiligenceAnalysis';
import { CentralUpload } from '../../components/CentralUpload';
import { MetricExplainerModal } from '../../components/MetricExplainer';
import ThemeToggle from '../../components/ThemeToggle';
import { Building2, ArrowLeft, Printer, ShieldAlert, ArrowRightLeft, Landmark, TrendingUp, TrendingDown, HelpCircle, ChevronDown, ChevronUp, FileSpreadsheet, Info, ShieldCheck, HelpCircle as HelpIcon, Flame, DollarSign, Percent, Compass, Sparkles, BookOpen, Lock, X } from 'lucide-react';
import { ResponsiveContainer, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Area } from 'recharts';

const DEFAULT_INPUT: PropertyInput = {
  adresse: 'Karl-Friedrich-Straße 76a, 44809 Bochum',
  kaufpreis: 250000,
  sanierung: 0,
  notar: 2.0,
  grunderwerb: 6.5,
  makler: 3.57,
  eigenkapital: 50000,
  zins: 3.85,
  tilgung: 2.0,
  flaeche: 170,
  nutzflaeche: 0,
  baujahr: 1978,
  bodenrichtwert: 0,
  grundstuecksflaeche: 0,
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
  energiebedarf: 0,
  wohneinheiten: 1,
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
  hausgeld: 0,
  verwaltung: 0,
  nichtUmlagefaehig: 0,
  mietausfallwagnis: 2.0,
  sonstigeBetriebskosten: 0,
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
  const { isLoggedIn, userEmail, credits, logout, verifyAndFulfillSession, deductCredit, login, register } = useAuth();
  const themeContext = useTheme();
  const isLight = themeContext?.theme === 'light';
  
  // Dashboard Auth Modal state
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordConfirmInput, setPasswordConfirmInput] = useState('');

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || passwordInput.length < 6) {
      alert('Bitte fülle alle Felder korrekt aus (Passwort min. 6 Zeichen).');
      return;
    }

    if (authMode === 'register') {
      if (passwordInput !== passwordConfirmInput) {
        alert('Die angegebenen Passwörter stimmen nicht überein.');
        return;
      }
      await register(emailInput, 1);
      setShowAuthModal(false);
      setPasswordConfirmInput('');
      setPasswordInput('');
    } else {
      await login(emailInput);
      setShowAuthModal(false);
      setPasswordConfirmInput('');
      setPasswordInput('');
    }
  };
  
  const [properties, setProperties] = useState<PropertyInput[]>([DEFAULT_INPUT]);
  const [uploadedDocs, setUploadedDocs] = useState<any[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [hasAnalyzed, setHasAnalyzed] = useState<boolean>(false);
  const [verifyingPayment, setVerifyingPayment] = useState<boolean>(false);

  const [isComparing, setIsComparing] = useState<boolean>(false);
  const [mode, setMode] = useState<'capital' | 'owner'>('capital');
  const [activeDetailTab, setActiveDetailTab] = useState<'rent' | 'tax'>('rent');
  const [isScrolled, setIsScrolled] = useState(false);
  const [explainerMetric, setExplainerMetric] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'details' | 'finance' | 'location' | 'scenarios' | 'diligence' | 'glossary' | 'disclaimer'>('details');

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


  // Trigger demo load if URL search parameters contain ?demo=true
  useEffect(() => {
    const demoParam = searchParams.get('demo');
    if (demoParam === 'true' || demoParam === 'helenenstr') {
      setProperties([HELENENSTRASSE_INPUT]);
      setUploadedDocs(HELENENSTRASSE_DOCS);
      setActiveIndex(0);
      setHasAnalyzed(true);
    }
  }, [searchParams]);

  // Set hasAnalyzed to true if documents are uploaded and manage credit subtraction
  useEffect(() => {
    if (uploadedDocs.length > 0 && !hasAnalyzed) {
      const isDemo = uploadedDocs === HELENENSTRASSE_DOCS;
      if (!isDemo) {
        if (!isLoggedIn) {
          alert("Dokumenten-Upload erfordert ein Konto. Bitte melde dich an oder erstelle ein kostenloses Konto.");
          setUploadedDocs([]);
          return;
        }
        if (credits <= 0) {
          alert("Kein Guthaben verbleibend! Bitte kaufe neue Analysen.");
          setUploadedDocs([]);
          return;
        }
      }
      setHasAnalyzed(true);
    }
  }, [uploadedDocs, hasAnalyzed, isLoggedIn, credits]);

  // Handle Stripe payment success callback
  useEffect(() => {
    const paymentStatus = searchParams.get('payment_status');
    const sessionId = searchParams.get('session_id');

    if (paymentStatus === 'success' && sessionId) {
      // Clean URL params to prevent repeated validations on reload
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);

      setVerifyingPayment(true);
      verifyAndFulfillSession(sessionId).then((res) => {
        setVerifyingPayment(false);
        if (res.success) {
          alert(`Erfolgreich! Dein Paket "${res.packageName}" wurde bezahlt. +${res.creditsAdded} Analysen wurden deinem Guthaben gutgeschrieben.`);
        } else {
          // If already processed, show a subtle alert
          if (res.error?.includes('bereits')) {
            alert(res.error);
          } else {
            alert(`Zahlungsverifikation fehlgeschlagen: ${res.error}`);
          }
        }
      });
    }
  }, [searchParams, verifyAndFulfillSession]);

  // Update document title for Puppeteer and browser tabs
  useEffect(() => {
    if (typeof window !== 'undefined' && input.adresse) {
      document.title = `ImmoCheck Analysebericht - ${input.adresse}`;
    }
  }, [input.adresse]);

  // Auto-populate regional defaults (Bodenrichtwert & Grunderwerbsteuer) in inputs form when address changes
  useEffect(() => {
    if (!input.adresse) return;
    
    const addrLower = input.adresse.toLowerCase();
    
    // Determine default BORIS value
    let defaultBoris = 220;
    if (addrLower.includes('bochum')) {
      defaultBoris = 295;
      if (addrLower.includes('44787') || addrLower.includes('innenstadt')) defaultBoris = 340;
      if (addrLower.includes('44797') || addrLower.includes('stiepel')) defaultBoris = 420;
    } else if (addrLower.includes('essen')) {
      defaultBoris = 340;
      if (addrLower.includes('45133') || addrLower.includes('bredeney')) defaultBoris = 580;
      if (addrLower.includes('45130') || addrLower.includes('rüttenscheid')) defaultBoris = 480;
    } else if (addrLower.includes('dortmund')) {
      defaultBoris = 320;
      if (addrLower.includes('44263') || addrLower.includes('hörde')) defaultBoris = 450;
    } else if (addrLower.includes('duisburg')) {
      defaultBoris = 210;
    } else if (addrLower.includes('gelsenkirchen')) {
      defaultBoris = 180;
    } else if (addrLower.includes('herne')) {
      defaultBoris = 230;
    } else if (addrLower.includes('düsseldorf') || addrLower.includes('duesseldorf')) {
      defaultBoris = 780;
      if (addrLower.includes('40545') || addrLower.includes('oberkassel')) defaultBoris = 1450;
    } else if (addrLower.includes('köln') || addrLower.includes('cologne')) {
      defaultBoris = 680;
      if (addrLower.includes('50935') || addrLower.includes('lindenthal')) defaultBoris = 1100;
    } else if (addrLower.includes('berlin')) {
      defaultBoris = 580;
      if (addrLower.includes('10115') || addrLower.includes('mitte')) defaultBoris = 1450;
    } else if (addrLower.includes('münchen') || addrLower.includes('munich')) {
      defaultBoris = 1850;
    } else if (addrLower.includes('hamburg')) {
      defaultBoris = 620;
    } else if (addrLower.includes('frankfurt')) {
      defaultBoris = 850;
    } else if (addrLower.includes('stuttgart')) {
      defaultBoris = 820;
    } else if (addrLower.includes('hannover')) {
      defaultBoris = 420;
      if (addrLower.includes('30171') || addrLower.includes('südstadt')) defaultBoris = 770;
      if (addrLower.includes('30159') || addrLower.includes('mitte')) defaultBoris = 950;
      if (addrLower.includes('30163') || addrLower.includes('30177') || addrLower.includes('list') || addrLower.includes('oststadt')) defaultBoris = 680;
      if (addrLower.includes('30449') || addrLower.includes('30451') || addrLower.includes('linden')) defaultBoris = 520;
    }

    const defaultGrunderwerb = getGrunderwerbsteuerRate(input.adresse);

    // Call server API for exact street-level Bodenrichtwert in the background
    const fetchExactBodenrichtwert = async () => {
      try {
        const localKey = typeof window !== 'undefined' ? localStorage.getItem('gemini_api_key') : null;
        
        const res = await fetch('/api/get-bodenrichtwert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            address: input.adresse,
            userApiKey: localKey
          })
        });
        
        const data = await res.json();
        if (data.success && data.bodenrichtwert > 0) {
          setInput(prev => {
            if (prev.bodenrichtwert === 0 || prev.bodenrichtwert === 220 || prev.bodenrichtwert === defaultBoris) {
              return {
                ...prev,
                bodenrichtwert: data.bodenrichtwert,
                grunderwerb: defaultGrunderwerb
              };
            }
            return prev;
          });
          return;
        }
      } catch (e) {
        console.warn('Failed to retrieve exact street-level Bodenrichtwert, using fallback:', e);
      }

      // Fallback if API lookup fails or returns 0
      setInput(prev => {
        const updates: Partial<PropertyInput> = {};
        if (prev.bodenrichtwert === 0 || prev.bodenrichtwert === 220) {
          updates.bodenrichtwert = defaultBoris;
        }
        if (prev.grunderwerb === 0 || prev.grunderwerb === 6.5) {
          updates.grunderwerb = defaultGrunderwerb;
        }
        if (Object.keys(updates).length > 0) {
          return { ...prev, ...updates };
        }
        return prev;
      });
    };

    fetchExactBodenrichtwert();
  }, [input.adresse]);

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
    setProperties([HELENENSTRASSE_INPUT]);
    setUploadedDocs(HELENENSTRASSE_DOCS);
    setActiveIndex(0);
    setHasAnalyzed(true);
  };

  const handleNewProperty = () => {
    const freshInput: PropertyInput = {
      ...DEFAULT_INPUT,
      adresse: 'Neues Objekt',
      kaufpreis: 0,
      sanierung: 0,
      flaeche: 0,
      baujahr: 0,
      mieteM2: 0,
      energiebedarf: 0,
      wohneinheiten: 1,
      bodenrichtwert: 0,
      grundstuecksflaeche: 0,
      modernisierungshistorie: '',
      einheitenListe: undefined,
      istMieteMonatlich: undefined,
      sollMieteMonatlich: undefined,
      jahresmieteIst: undefined,
      jahresmieteSoll: undefined,
      hausgeld: 0,
      verwaltung: 0,
      nichtUmlagefaehig: 0,
      sonstigeBetriebskosten: 0
    };
    setProperties([freshInput]);
    setUploadedDocs([]);
    setActiveIndex(0);
    setIsComparing(false);
    setHasAnalyzed(false);
  };

  const handlePrint = () => {
    // 1. Build ReportViewModel
    const reportVM = buildReportViewModel(analysisResult);
    
    // 2. Validate ReportViewModel
    const validation = validateReportViewModel(reportVM, analysisResult);
    if (!validation.isValid) {
      if (process.env.NODE_ENV === 'development') {
        throw new Error(`REPORT_VALIDATION_FAILED: ${validation.errors.join(', ')}`);
      } else {
        alert(`Der Bericht konnte nicht erstellt werden, da widersprüchliche Berechnungsdaten erkannt wurden:\n${validation.errors.join('\n')}`);
        return;
      }
    }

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

  const parsedDocs = analyzeDocuments(uploadedDocs, input);
  const normalized = normalizeProperty(input, parsedDocs);
  const market = getMarketData(input);
  const result = calculateProperty(normalized, mode);
  
  const dd = calculateDueDiligence(normalized, parsedDocs);
  const dec = runDecisionEngine(normalized, result, dd, mode);

  // Extend result with decision properties for compatibility
  result.dueDiligence = dd;
  result.recommendationText = dec.recommendationText;
  result.recommendationClass = dec.recommendationClass;
  result.fazit = dec.fazit;
  result.finalVoteCode = dec.finalVoteCode;
  result.finalVotumLabel = dec.finalVotumLabel;
  result.finalVotum = dec.finalVotum;
  result.votumText = dec.votumText;
  result.votumSubText = dec.votumSubText;

  // Central AnalysisResult structure
  const analysisResult = {
    normalizedProperty: normalized,
    documentAnalysis: parsedDocs,
    marketData: market,
    calculations: result,
    dueDiligence: dd,
    decision: dec,
    provenance: market.provenance,
    validationStatus: validateAnalysisResult({
      normalizedProperty: normalized,
      documentAnalysis: parsedDocs,
      marketData: market,
      calculations: result,
      dueDiligence: dd,
      decision: dec
    })
  };

  // Smart city-specific statistics lookup for macro analysis
  const getRegionalData = (address: string) => {
    const addr = address.toLowerCase();
    
    // Attempt to extract city name from address for unverified fallback
    let parsedCity = 'Unbekannt';
    const zipCityRegex = /\b\d{5}\s+([a-zA-ZäöüÄÖÜß-]+)/;
    const zipMatch = address.match(zipCityRegex);
    if (zipMatch && zipMatch[1]) {
      parsedCity = zipMatch[1];
    } else {
      const parts = address.split(',');
      if (parts.length > 1) {
        const lastPart = parts[parts.length - 1].trim();
        parsedCity = lastPart.replace(/^\d+\s*/, '').trim();
      }
    }
    
    // Capitalize first letter of parsedCity
    if (parsedCity && parsedCity !== 'Unbekannt') {
      parsedCity = parsedCity.charAt(0).toUpperCase() + parsedCity.slice(1);
    }

    // Default fallback values if city is not in our database
    let city = parsedCity;
    let einwohner = 'Nicht erhoben';
    let popDev = 'Keine Angabe';
    let kaufkraft = 'Nicht verifiziert';
    let unemployment = 'Nicht verifiziert';
    let vacancy = 'Nicht verifiziert';
    let priceTrend = 'Nicht verifiziert';
    let rentTrend = 'Nicht verifiziert';
    let employers = ['Lokaler Mittelstand', 'Kommunale Verwaltung'];
    let infrastructure = ['Kommunale Sanierungsprojekte', 'Straßenausbau'];
    let source = 'Kommunale Datenbank';
    let date = '2026';
    let verification = 'UNVERIFIED';

    if (addr.includes('bochum') || parsedCity.toLowerCase() === 'bochum') {
      city = 'Bochum';
      einwohner = '364.920';
      popDev = '+0,4% (Stabil)';
      kaufkraft = '96,2 (Moderat)';
      unemployment = '8,4%';
      vacancy = '1,8% (Kritisch niedrig)';
      priceTrend = '+3,2% p.a.';
      rentTrend = '+2,8% p.a.';
      employers = ['Ruhr-Universität Bochum', 'Evonik Industries', 'Klinikum der Ruhr-Uni', 'Gelsenwasser AG'];
      infrastructure = ['A40 sechsspuriger Ausbau', 'Smart-City Campus Mark 51°7', 'Erweiterung der U35 Linie'];
      source = 'Landesbetrieb IT.NRW';
      date = '31.12.2023';
      verification = 'VERIFIED';
    } else if (addr.includes('dortmund') || parsedCity.toLowerCase() === 'dortmund') {
      city = 'Dortmund';
      einwohner = '603.500';
      popDev = '+0,8% (Leichtes Wachstum)';
      kaufkraft = '94,8 (Mäßig)';
      unemployment = '11,2%';
      vacancy = '2,1% (Sehr gering)';
      priceTrend = '+3,5% p.a.';
      rentTrend = '+2,9% p.a.';
      employers = ['Wilo SE', 'Signal Iduna', 'TU Dortmund', 'Klinikum Dortmund'];
      infrastructure = ['Digital Campus Phoenix-See', 'Ausbau Stadtbahn', 'Neubau Smart-Quartier'];
      source = 'Landesbetrieb IT.NRW / GfK / CBRE-empirica';
      date = '2023/2024';
      verification = 'VERIFIED';
    } else if (addr.includes('essen') || parsedCity.toLowerCase() === 'essen') {
      city = 'Essen';
      einwohner = '586.600';
      popDev = '+0,2% (Stabil)';
      kaufkraft = '97,1 (Mittel)';
      unemployment = '10,3%';
      vacancy = '2,0% (Sehr gering)';
      priceTrend = '+3,1% p.a.';
      rentTrend = '+2,7% p.a.';
      employers = ['Evonik Industries', 'E.ON SE', 'Thyssenkrupp', 'Universitätsklinikum Essen'];
      infrastructure = ['Freiheit E - Stadtquartier', 'Ausbau City-Bahntrasse', 'Radschnellweg RS1'];
      source = 'Landesbetrieb IT.NRW / GfK / CBRE-empirica';
      date = '2023/2024';
      verification = 'VERIFIED';
    } else if (addr.includes('düsseldorf') || addr.includes('duesseldorf') || parsedCity.toLowerCase() === 'düsseldorf') {
      city = 'Düsseldorf';
      einwohner = '629.000';
      popDev = '+2,1% (Wachstum)';
      kaufkraft = '118,5 (Sehr hoch)';
      unemployment = '6,4%';
      vacancy = '1,1% (Mangel)';
      priceTrend = '+4,5% p.a.';
      rentTrend = '+3,9% p.a.';
      employers = ['Henkel AG', 'Metro AG', 'Rheinmetall', 'Düsseldorf Airport'];
      infrastructure = ['Neubau U-Bahnlinie U81', 'Entwicklungsgebiet Kö-Bogen II', 'Modernisierung Rheinhafen'];
      source = 'Landesbetrieb IT.NRW / GfK / CBRE-empirica';
      date = '2023/2024';
      verification = 'VERIFIED';
    } else if (addr.includes('duisburg') || parsedCity.toLowerCase() === 'duisburg') {
      city = 'Duisburg';
      einwohner = '502.200';
      popDev = '+0,1% (Konstant)';
      kaufkraft = '87,9 (Niedrig)';
      unemployment = '12,8%';
      vacancy = '3,2% (Moderat)';
      priceTrend = '+2,2% p.a.';
      rentTrend = '+1,9% p.a.';
      employers = ['Thyssenkrupp Steel', 'Duisport (Hafen)', 'Universität Duisburg-Essen', 'Grillo-Werke'];
      infrastructure = ['Entwicklung 6-Seen-Wedau', 'Logport VI Ausbau', 'Revitalisierung Stadtmitte'];
      source = 'Landesbetrieb IT.NRW / GfK / CBRE-empirica';
      date = '2023/2024';
      verification = 'VERIFIED';
    } else if (addr.includes('gelsenkirchen') || parsedCity.toLowerCase() === 'gelsenkirchen') {
      city = 'Gelsenkirchen';
      einwohner = '263.000';
      popDev = '-0,2% (Leichte Schrumpfung)';
      kaufkraft = '83,4 (Sehr niedrig)';
      unemployment = '14,5%';
      vacancy = '3,9% (Moderat)';
      priceTrend = '+1,8% p.a.';
      rentTrend = '+1,5% p.a.';
      employers = ['BP Gelsenkirchen', 'Schalke 04', 'Bergmannsheil Buer', 'Vivawest'];
      infrastructure = ['Ausbau Logistikpark Scholven', 'Klimaviertel Bismarck', 'Digitales Rathaus'];
      source = 'Landesbetrieb IT.NRW / GfK / CBRE-empirica';
      date = '2023/2024';
      verification = 'VERIFIED';
    } else if (addr.includes('herne') || parsedCity.toLowerCase() === 'herne') {
      city = 'Herne';
      einwohner = '157.000';
      popDev = '+0,1% (Stabil)';
      kaufkraft = '88,2 (Niedrig)';
      unemployment = '11,7%';
      vacancy = '2,8% (Gering)';
      priceTrend = '+2,4% p.a.';
      rentTrend = '+2,0% p.a.';
      employers = ['St. Elisabeth Gruppe', 'UPS Herne', 'Vulkan Kupplungs- und Getriebebau'];
      infrastructure = ['Reaktivierung General Blumenthal Gelände', 'Modernisierung Wananas', 'RS1 Teilstück'];
      source = 'Landesbetrieb IT.NRW / GfK / CBRE-empirica';
      date = '2023/2024';
      verification = 'VERIFIED';
    } else if (addr.includes('köln') || addr.includes('cologne') || addr.includes('kln') || parsedCity.toLowerCase() === 'köln') {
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
      source = 'Landesbetrieb IT.NRW';
      date = '2023';
      verification = 'VERIFIED';
    } else if (addr.includes('berlin') || parsedCity.toLowerCase() === 'berlin') {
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
      source = 'Amt für Statistik Berlin-Brandenburg';
      date = '2023';
      verification = 'VERIFIED';
    } else if (addr.includes('münchen') || addr.includes('munich') || addr.includes('mch') || parsedCity.toLowerCase() === 'münchen') {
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
      source = 'Bayerisches Landesamt für Statistik';
      date = '2023';
      verification = 'VERIFIED';
    } else if (addr.includes('hamburg') || addr.includes('hh') || parsedCity.toLowerCase() === 'hamburg') {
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
      source = 'Statistikamt Nord';
      date = '2023';
      verification = 'VERIFIED';
    } else if (addr.includes('frankfurt') || addr.includes('ffm') || parsedCity.toLowerCase() === 'frankfurt') {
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
      source = 'Hessisches Statistisches Landesamt';
      date = '2023';
      verification = 'VERIFIED';
    } else if (addr.includes('stuttgart') || parsedCity.toLowerCase() === 'stuttgart') {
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
      source = 'Statistisches Landesamt BW';
      date = '2023';
      verification = 'VERIFIED';
    } else if (addr.includes('hannover') || parsedCity.toLowerCase() === 'hannover') {
      city = 'Hannover';
      einwohner = '548.300';
      popDev = '+0,3% (Leichtes Wachstum)';
      kaufkraft = '101,2 (Durchschnitt)';
      unemployment = '7,8%';
      vacancy = '2,2% (Gering)';
      priceTrend = '+3,4% p.a.';
      rentTrend = '+2,5% p.a.';
      employers = ['Volkswagen Nutzfahrzeuge', 'Continental AG HQ', 'Medizinische Hochschule Hannover (MHH)', 'Talanx AG / Hannover Rück HQ'];
      infrastructure = ['Sanierung Schnellwegbrücken', 'Ausbau Radschnellwege', 'Stadtbahn-Verlängerung'];
      source = 'Landesamt für Statistik Niedersachsen (LSN)';
      date = '2023/2024';
      verification = 'VERIFIED';
    }

    return { city, einwohner, popDev, kaufkraft, unemployment, vacancy, priceTrend, rentTrend, employers, infrastructure, source, date, verification };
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
    csvContent += `Nutzfläche:;${input.nutzflaeche && input.nutzflaeche > 0 ? `${input.nutzflaeche} m²` : 'nicht erfasst'}\n`;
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
    csvContent += `Cashflow vor Steuer (mtl.):;${result.cashflowBeforeTax.toFixed(2).replace('.', ',')} €\n`;
    csvContent += `Cashflow nach Steuer (laufend, mtl.):;${result.cashflowAfterTax.toFixed(2).replace('.', ',')} €\n`;
    csvContent += `Einmalige Steuerersparnis (Sanierung, 1. Jahr):;${result.steuerersparnisSanierungEinmalig.toFixed(2).replace('.', ',')} €\n`;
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
    csvContent += `${result.isWEG ? 'Instandhaltungs-Rücklage' : 'modellierte Instandhaltungsreserve'}:;${result.ruecklageMonatlich} €\n`;
    csvContent += `Gesamtsumme Vermieterkosten mtl.:;${result.gesamtBetriebskostenMonatlich.toFixed(2).replace('.', ',')} €\n\n`;

    csvContent += 'KI-INVESTMENT-SCORES\n';
    csvContent += `Gesamt Investment-Score (0-100):;${result.investmentScore}\n`;
    csvContent += `Lage-Score:;${Math.round(result.scoreCategories.standort * 20)}\n`;
    csvContent += `Risiko-Score (je niedriger desto besser):;${Math.round(100 - result.scoreCategories.risiko * 20)}\n`;
    csvContent += `Finanzierung-Score:;${Math.round(result.scoreCategories.finanzierung * 20)}\n`;
    csvContent += `Kaufempfehlung:;${result.recommendation}\n`;
    csvContent += `Tatsächlicher Gebäudewert:;${result.tatsaechlicherWert} €\n`;
    csvContent += `Wirtschaftlicher Grenzpreis:;${result.wirtschaftlicherGrenzpreis} €\n`;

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
      <div className={`fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-950/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-900 px-6 py-2.5 transition-all duration-300 transform shadow-md no-print ${
        isScrolled ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="truncate pr-4">
            <span className="text-[9px] text-slate-500 dark:text-slate-500 font-bold uppercase tracking-wider block">Objekt</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white truncate block">{input.adresse || 'Karl-Friedrich-Straße 76a'}</span>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-right">
              <span className="text-[9px] text-slate-500 dark:text-slate-500 font-bold uppercase tracking-wider block">Kaufpreis</span>
              <span className="text-xs font-black text-slate-900 dark:text-white block">{formatCurrencyDE(input.kaufpreis, false)}</span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-slate-500 dark:text-slate-500 font-bold uppercase tracking-wider block">CF vor Steuer</span>
              <span className={`text-xs font-black block ${result.cashflowBeforeTax >= 0 ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
                {result.cashflowBeforeTax >= 0 ? '+' : ''} {formatCurrencyDE(result.cashflowBeforeTax)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-slate-500 dark:text-slate-500 font-bold uppercase tracking-wider block">ROI</span>
              <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 block">{formatPercentDE(result.roi)}</span>
            </div>
            <div className="text-right hidden sm:block">
              <span className="text-[9px] text-slate-500 dark:text-slate-500 font-bold uppercase tracking-wider block">Score</span>
              <span className="text-xs font-black text-slate-900 dark:text-white block">
                {result.investmentScoreStatus === 'CALCULATED' ? `${result.investmentScore} / 100` : 'N/A'}
              </span>
            </div>
            <div className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border ${
              result.finalVoteCode === 'BUY' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' :
              result.finalVoteCode === 'DO_NOT_BUY' ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20' :
              'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
            }`}>
              {result.finalVotumLabel || result.recommendationText}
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

          <div className="flex items-center space-x-3 sm:space-x-4">
            <ThemeToggle />
            {isLoggedIn && (
              <div className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-black px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#635BFF] animate-pulse"></span>
                <span>Guthaben: <strong className="text-white font-extrabold">{credits} {credits === 1 ? 'Analyse' : 'Analysen'}</strong></span>
              </div>
            )}

            {/* Neues Objekt Button */}
            <button
              onClick={handleNewProperty}
              className="bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white font-semibold text-xs py-2 px-3.5 rounded-xl transition border border-slate-800 flex items-center space-x-1.5 shadow-sm"
              title="Neues Objekt anlegen und Analyse zurücksetzen"
            >
              <Building2 className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">Neues Objekt</span>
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
                className="text-xs text-rose-400 hover:text-rose-300 font-semibold transition bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/10 px-3 py-1.5 rounded-xl cursor-pointer"
              >
                Abmelden
              </button>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setAuthMode('login');
                    setShowAuthModal(true);
                  }}
                  className="text-xs text-slate-400 hover:text-white font-semibold transition px-2.5 py-1.5 cursor-pointer bg-transparent border-0"
                >
                  Anmelden
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setAuthMode('register');
                    setShowAuthModal(true);
                  }}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition border border-indigo-500/20 px-3 py-1.5 rounded-xl hover:bg-indigo-500/10 cursor-pointer bg-indigo-500/5"
                >
                  Konto erstellen
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-8 print-area">
        
        {!(hasAnalyzed || isPrinting) ? (
          <div className="max-w-4xl mx-auto py-12 space-y-8 animate-in fade-in duration-300">
            {/* Hero welcome header */}
            <div className="text-center space-y-3">
              <div className="inline-flex p-3 bg-indigo-500/10 rounded-2xl text-indigo-400 border border-indigo-500/20 mb-2">
                <Sparkles className="w-8 h-8 animate-pulse" />
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Immobilien-Analyse starten
              </h1>
              <p className="text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
                Analysieren Sie Immobilien-Exposés, Grundbuchauszüge und Mietverträge in Sekunden. Laden Sie Dokumente hoch oder testen Sie das Tool direkt mit unserem interaktiven Demo-Objekt.
              </p>
            </div>

            {/* Main Upload Box */}
            <div className="glass-card rounded-3xl p-6 border border-slate-800 shadow-xl space-y-6">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Schritt 1: Unterlagen hochladen</span>
                <p className="text-[11px] text-slate-500">Ziehen Sie PDF-Dokumente (Exposés, Grundbuchauszüge, Mietverträge) in das Feld unten.</p>
              </div>
              
              {!isLoggedIn ? (
                <div className="bg-indigo-500/5 border border-indigo-500/15 rounded-2xl p-6 text-center space-y-4">
                  <div className="inline-flex p-3.5 bg-indigo-500/10 rounded-2xl text-indigo-400 border border-indigo-500/20">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white">Dokumenten-Upload erfordert ein Konto</h4>
                    <p className="text-xs text-slate-400 font-medium">
                      Erstelle ein kostenloses Konto oder melde dich an, um automatische KI-Dokumentenanalysen durchzuführen.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      onClick={() => {
                        setAuthMode('register');
                        setShowAuthModal(true);
                      }}
                      className="bg-[#635BFF] hover:bg-[#5249f0] text-white font-bold text-xs py-2.5 px-5 rounded-xl transition cursor-pointer shadow-md"
                    >
                      Kostenlos registrieren
                    </button>
                    <button
                      onClick={() => {
                        setAuthMode('login');
                        setShowAuthModal(true);
                      }}
                      className="text-xs text-slate-300 hover:text-white font-semibold transition border border-slate-800 px-4 py-2.5 rounded-xl hover:bg-slate-900 cursor-pointer"
                    >
                      Anmelden
                    </button>
                  </div>
                </div>
              ) : credits <= 0 ? (
                <div className="bg-rose-500/5 border border-rose-500/10 rounded-2xl p-6 text-center space-y-4">
                  <div className="inline-flex p-3.5 bg-rose-500/10 rounded-2xl text-rose-450 border border-rose-500/20">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-300 font-semibold">Dokumenten-Upload gesperrt: Du hast kein verbleibendes Guthaben.</p>
                    <p className="text-[11px] text-indigo-400 font-medium">Tipp: Die manuelle Dateneingabe und das Demo-Objekt stehen dir weiterhin jederzeit 100% kostenlos zur Verfügung.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push('/#pricing')}
                    className="bg-[#635BFF] hover:bg-[#5249f0] text-white font-bold text-xs py-2.5 px-6 rounded-xl transition cursor-pointer"
                  >
                    Analysen aufladen
                  </button>
                </div>
              ) : (
                <CentralUpload 
                  uploadedDocs={uploadedDocs}
                  setUploadedDocs={setUploadedDocs}
                  input={input}
                  onChangeInput={setInput}
                />
              )}
            </div>

            {/* Quick Actions (Demo & Manual) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Load Demo Card */}
              <div 
                onClick={handleSetDemo}
                className="glass-card rounded-2xl p-5 border border-slate-850 hover:border-indigo-500/50 bg-slate-900/10 hover:bg-indigo-500/5 cursor-pointer transition-all duration-200 group flex flex-col justify-between space-y-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2 text-indigo-400">
                    <Building2 className="w-5 h-5" />
                    <h3 className="font-bold text-sm text-slate-200 group-hover:text-white transition-colors">Demo-Objekt laden</h3>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Laden Sie die fertig analysierte **Helenenstraße 23** (4 Wohneinheiten, Vollbrand-Sanierung) mit 18 Testdokumenten.
                  </p>
                </div>
                <div className="flex items-center space-x-1.5 text-xs text-indigo-400 font-bold group-hover:text-indigo-300">
                  <span>Demo laden &amp; ansehen</span>
                  <ArrowRightLeft className="w-3.5 h-3.5 rotate-90" />
                </div>
              </div>

              {/* Start Manual Card (Always free) */}
              <div 
                onClick={() => {
                  setHasAnalyzed(true);
                }}
                className="glass-card rounded-2xl p-5 border border-slate-850 hover:border-indigo-500/50 bg-slate-900/10 hover:bg-indigo-500/5 cursor-pointer transition-all duration-200 group flex flex-col justify-between space-y-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center space-x-2 text-indigo-400">
                    <FileSpreadsheet className="w-5 h-5 text-emerald-500" />
                    <h3 className="font-bold text-sm text-slate-200 group-hover:text-white transition-colors">Manuelle Eingabe</h3>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Starten Sie direkt mit der Eingabe der Eckdaten, ohne zuvor Dokumente hochzuladen. Alle Berechnungen werden live durchgeführt (kostenlos).
                  </p>
                </div>
                <div className="flex items-center space-x-1.5 text-xs text-indigo-400 font-bold group-hover:text-indigo-300">
                  <span>Berechnung manuell starten</span>
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Validation and conflicts alert banner */}
            {(!analysisResult.validationStatus.isValid || analysisResult.normalizedProperty.warnings.length > 0) && (
          <div className="no-print bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 space-y-2">
            <div className="flex items-center space-x-2 text-rose-400 font-bold text-xs">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>EINGESCHRÄNKTER ANALYSEZUSTAND: Inkonsistente Daten oder Dokumenten-Widersprüche erkannt</span>
            </div>
            <ul className="list-disc list-inside text-[11px] text-rose-300/80 space-y-1">
              {analysisResult.validationStatus.errors.map((err, idx) => (
                <li key={`err-${idx}`}>{err}</li>
              ))}
              {analysisResult.normalizedProperty.warnings.map((warn, idx) => (
                <li key={`warn-${idx}`}>{warn}</li>
              ))}
            </ul>
            <p className="text-[10px] text-rose-400/70 italic mt-1">
              Bitte überprüfen Sie die oben genannten Felder und gleichen Sie die manuellen Eingaben mit den hochgeladenen Dokumenten ab, um die Analyse wieder vollständig freizugeben.
            </p>
          </div>
        )}
        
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
              <button
                onClick={handleNewProperty}
                className="text-xs font-bold py-1.5 px-3 rounded-xl border border-slate-800 bg-slate-900/60 text-slate-300 hover:text-white hover:border-slate-700 transition flex items-center space-x-1.5"
                title="Neues Objekt anlegen"
              >
                <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Neues Objekt anlegen</span>
              </button>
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
                      <td key={idx} className="py-3 px-4 text-center text-slate-200 font-medium">
                        {prop.nutzflaeche && prop.nutzflaeche > 0 ? `${prop.nutzflaeche.toLocaleString('de-DE')} m²` : 'nicht erfasst'}
                      </td>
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
                        <td key={idx} className="py-3 px-4 text-center text-slate-200 font-bold">{formatPercentDE(propResult.roi)}</td>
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
                            <td key={idx} className={`py-3 px-4 text-center font-extrabold ${propResult.cashflowAfterTax >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {propResult.cashflowAfterTax >= 0 ? '+' : ''} {formatCurrencyDE(propResult.cashflowAfterTax)}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <td className="py-3 px-4 text-slate-400 font-semibold">Eigenkapitalrendite (ROE)</td>
                        {properties.map((prop, idx) => {
                          const propResult = calculateProperty(prop, mode);
                          return (
                            <td key={idx} className="py-3 px-4 text-center text-indigo-300 font-bold">{formatPercentDE(propResult.roe)} p.a.</td>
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
                      const propNormalized = normalizeProperty(prop, []);
                      const propDd = calculateDueDiligence(propNormalized, []);
                      const propDec = runDecisionEngine(propNormalized, propResult, propDd, mode);
                      return (
                        <td key={idx} className="py-3 px-4 text-center">
                          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg block w-fit mx-auto border ${
                            propDec.finalVoteCode === 'BUY' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            propDec.finalVoteCode === 'DO_NOT_BUY' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                            'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          }`}>
                            {propDec.finalVotumLabel || propDec.recommendationText}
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
            {/* Native print headers & footers are injected by Puppeteer template options in scratch_capture.js */}

            {/* PRINT ONLY: Page 1 - Executive Summary / Deckblatt */}
            <div className="hidden print:block print-page space-y-5 mb-12">
              {/* Header Info */}
              <div className="border-b-2 border-slate-200 pb-4 text-left">
                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">1. EXECUTIVE SUMMARY - IMMOCHECK ANALYSEBERICHT</span>
                <h1 className="text-2xl font-black text-slate-900 mt-1.5">{input.adresse || 'Karl-Friedrich-Straße 76a, Bochum'}</h1>
                <p className="text-xs text-slate-500 mt-1">Erstellt am {new Date().toLocaleDateString('de-DE')} • Eigentumsstruktur: {result.propertyStructureLabel}</p>
              </div>

              {/* Row 1: Votum & Quality */}
              <div className="grid grid-cols-12 gap-4 items-stretch">
                {/* Votum Card */}
                <div className="col-span-8 bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">INVESTITIONS-VOTUM</span>
                    <span className="text-slate-700 text-xs font-bold font-mono">
                      Score: {
                        result.investmentScoreStatus === 'CALCULATED' && result.investmentScore !== null
                          ? `${result.investmentScore} / 100`
                          : 'Noch nicht final bewertbar'
                      }
                    </span>
                  </div>
                  <div>
                    {/* Badge: Nur nach Preisanpassung kaufen */}
                    {(() => {
                      const vote = result.finalVoteCode || 'CHECK';
                      let bgColor = 'bg-amber-500/10 border-amber-500/20 text-amber-600 print-text-amber';
                      if (vote === 'BUY') {
                        bgColor = 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 print-text-emerald';
                      } else if (vote === 'DO_NOT_BUY') {
                        bgColor = 'bg-rose-500/10 border-rose-500/20 text-rose-600 print-text-rose';
                      }
                      return (
                        <span className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase border ${bgColor}`}>
                          <span className={`w-2 h-2 rounded-full shrink-0 bg-current`} />
                          <span>{result.finalVotumLabel || result.recommendationText}</span>
                        </span>
                      );
                    })()}
                  </div>
                  <p className="text-[11px] text-slate-700 leading-relaxed font-semibold">{result.fazit}</p>
                </div>

                {/* Quality Card */}
                <div className="col-span-4 bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-3">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">DOKUMENTEN-/DATENQUALITÄT</span>
                  <div>
                    {(() => {
                      const uniqueDocsCount = new Set(uploadedDocs.map(d => (d.type || d.detectedType || '').toLowerCase().trim()).filter(Boolean)).size;
                      let bgColor = 'bg-amber-500/10 text-amber-600 border border-amber-250 print-text-amber';
                      let label = 'MITTEL';
                      if (uniqueDocsCount >= 3) {
                        bgColor = 'bg-emerald-500/10 text-emerald-600 border border-emerald-250 print-text-emerald';
                        label = 'HOCH';
                      } else if (uniqueDocsCount === 0) {
                        bgColor = 'bg-rose-500/10 text-rose-600 border border-rose-250 print-text-rose';
                        label = 'UNZUREICHEND';
                      }
                      return (
                        <span className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-black uppercase ${bgColor}`}>
                          <span className={`w-2 h-2 rounded-full shrink-0 bg-current`} />
                          <span>{label}</span>
                        </span>
                      );
                    })()}
                  </div>
                  <span className="text-[8.5px] text-slate-500 font-bold leading-tight">
                    ({parsedDocs.length} hochgeladen • {parsedDocs.filter(d => d.analysisStatus === 'ANALYZED' || d.analysisStatus === 'PARTIALLY_ANALYZED').length} erfolgreich analysiert)
                  </span>
                </div>
              </div>

              {/* Row 2: 2x3 KPI Grid */}
              <div className="grid grid-cols-3 gap-4">
                {/* 1. Gesamtinvestition */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between h-[100px]">
                  <span className="text-[9px] text-[#64748b] font-bold uppercase tracking-wider">GESAMTINVESTITION</span>
                  <span className="text-base font-black text-[#0f172a] block mt-1">{formatCurrencyDE(result.gesamtinvest, false)}</span>
                  <span className="text-[9px] text-[#64748b] block mt-1">Kaufpreis: {formatCurrencyDE(input.kaufpreis, false)} ({input.flaeche > 0 ? Math.round(input.kaufpreis / input.flaeche).toLocaleString('de-DE') : 0} €/m²)</span>
                </div>
                
                {/* 2. Rendite (Netto / Brutto) */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between h-[100px]">
                  <span className="text-[9px] text-[#64748b] font-bold uppercase tracking-wider">RENDITE (NETTO / BRUTTO)</span>
                  <span className={`text-base font-black block mt-1 ${
                    result.nettorendite >= 4.0 ? 'text-emerald-600 font-extrabold' : 
                    result.nettorendite >= 2.5 ? 'text-amber-600 font-extrabold' : 
                    'text-rose-600'
                  }`}>{formatPercentDE(result.nettorendite)}</span>
                  <span className="text-[9px] text-[#64748b] block mt-1">Bruttorendite: {formatPercentDE(result.bruttorendite)}</span>
                </div>

                {/* 3. Kaufpreisfaktor (Brutto / Netto) */}
                 <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between h-[100px]">
                   <span className="text-[9px] text-[#64748b] font-bold uppercase tracking-wider">KAUFPREISFAKTOR</span>
                   <span className={`text-base font-black block mt-1 ${
                     result.nettofaktor <= 22 ? 'text-emerald-600 font-extrabold' : 
                     result.nettofaktor <= 30 ? 'text-amber-600 font-extrabold' : 
                     'text-rose-600'
                   }`}>
                     {result.nettofaktor.toFixed(1).replace('.', ',')}x
                   </span>
                   <span className="text-[9px] text-[#64748b] block mt-1">
                     Brutto-Faktor: {result.kaufpreisfaktor.toFixed(1).replace('.', ',')}x
                   </span>
                 </div>

                {/* 4. Cashflow vor Steuer */}
                {input.vermietungsstatus === 'leerstehend' || (result.currentCashflowBeforeTax < 0 && Math.abs(result.currentCashflowBeforeTax - result.cashflowBeforeTax) > 50) ? (
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between h-[100px]">
                    <span className="text-[9px] text-[#64748b] font-bold uppercase tracking-wider">CASHFLOW VOR STEUER</span>
                    <div>
                      <span className={`text-base font-black block leading-tight ${result.cashflowBeforeTax >= 0 ? 'text-emerald-600 font-extrabold' : 'text-rose-600'}`}>
                        {result.cashflowBeforeTax >= 0 ? `+ ${formatCurrencyDE(result.cashflowBeforeTax, false)}` : formatCurrencyDE(result.cashflowBeforeTax, false)} / mtl. <span className="text-[9px] font-normal text-slate-500">(bei Vollvermietung)</span>
                      </span>
                      <span className="text-[8.5px] font-bold text-rose-600 block mt-0.5">
                        Ist bei Leerstand: {formatCurrencyDE(result.currentCashflowBeforeTax, false)} / mtl.
                      </span>
                    </div>
                    <span className={`text-[8.5px] block font-medium ${result.cashflowAfterTax >= 0 ? 'text-emerald-600 font-extrabold' : 'text-rose-600'}`}>
                      Soll nach Steuer: {result.cashflowAfterTax >= 0 ? `+ ` : ''}{formatCurrencyDE(result.cashflowAfterTax, false)} / mtl.*
                    </span>
                  </div>
                ) : (
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between h-[100px]">
                    <span className="text-[9px] text-[#64748b] font-bold uppercase tracking-wider">CASHFLOW VOR STEUER</span>
                    <span className={`text-base font-black block mt-1 ${result.cashflowBeforeTax >= 0 ? 'text-emerald-600 font-extrabold' : 'text-rose-600'}`}>
                      {result.cashflowBeforeTax >= 0 ? `+ ${formatCurrencyDE(result.cashflowBeforeTax, false)}` : formatCurrencyDE(result.cashflowBeforeTax, false)} / mtl.
                    </span>
                    <span className={`text-[9px] block mt-1 font-extrabold ${result.cashflowAfterTax >= 0 ? 'text-emerald-600 font-extrabold' : 'text-rose-600'}`}>
                      Nach Steuer: {result.cashflowAfterTax >= 0 ? `+ ` : ''}{formatCurrencyDE(result.cashflowAfterTax, false)} / mtl.*
                    </span>
                  </div>
                )}

                {/* 5. DSCR (Bank-Deckungsgrad) */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between h-[100px]">
                  <span className="text-[9px] text-[#64748b] font-bold uppercase tracking-wider">DSCR (BANK-DECKUNGSGRAD)</span>
                  <span className={`text-base font-black block mt-1 ${result.dscr >= 1.2 ? 'text-emerald-600 font-extrabold' : 'text-rose-600'}`}>{formatNumberDE(result.dscr, 2)}x</span>
                  <span className={`text-[9px] font-bold block mt-1 ${result.dscr >= 1.2 ? 'text-emerald-600 font-extrabold' : 'text-rose-600'}`}>
                    {result.dscr >= 1.2 ? '🟢 Bankkonform (≥1.20)' : '🔴 Unterdeckung (<1.20)'}
                  </span>
                </div>

                {/* 6. Gesamtkapitalrendite (ROI) */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between h-[100px]">
                  <span className="text-[9px] text-[#64748b] font-bold uppercase tracking-wider">GESAMTKAPITALRENDITE (ROI)</span>
                  <span className={`text-base font-black block mt-1 ${
                    result.roi >= 5.0 ? 'text-emerald-600 font-extrabold' : 
                    result.roi >= 3.0 ? 'text-amber-600 font-extrabold' : 
                    'text-rose-600'
                  }`}>{result.roi.toFixed(2).replace('.', ',')}% p.a.</span>
                  <span className="text-[9px] text-[#64748b] block mt-1">Bruttobetrag zu Investition</span>
                </div>
              </div>

              {/* Row 4: Chancen, Risiken, 3 Schritte */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs font-semibold leading-relaxed">
                  <span className="text-[9px] font-black uppercase text-emerald-600 tracking-wider block font-bold">Top 3 Chancen</span>
                  <ul className="space-y-1 text-slate-700 list-disc pl-4 font-normal text-[10px]">
                    {result.chancen.slice(0, 3).map((ch: string, i: number) => (
                      <li key={i}>{ch.replace(/\*\*[^*]+\*\*/g, '')}</li>
                    ))}
                    {result.chancen.length === 0 && (
                      <>
                        <li>Angebotspreis liegt nahe am modellierten Marktwert.</li>
                        <li>Solide Flächenaufteilung und Vermietbarkeit</li>
                        <li>Steuerliches AfA-Potenzial nach finaler Kaufpreisaufteilung zu prüfen.</li>
                      </>
                    )}
                  </ul>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs font-semibold leading-relaxed">
                  <span className="text-[9px] font-black uppercase text-rose-600 tracking-wider block font-bold">Top 3 Risiken</span>
                  <ul className="space-y-1 text-slate-700 list-disc pl-4 font-normal text-[10px]">
                    {result.risiken.slice(0, 3).map((ri: string, i: number) => (
                      <li key={i}>{ri.replace(/\*\*[^*]+\*\*/g, '')}</li>
                    ))}
                    {result.risiken.length === 0 && (
                      <>
                        <li>GEG-relevante Anforderungen bei künftigen Maßnahmen prüfen.</li>
                        <li>Zinsänderungsrisiko nach Zinsbindungsende</li>
                        {result.hasTaxTrap ? (
                          <li>15%-Modernisierungsgrenze bei Sofortinvestition überschritten (Steuer-Sperre droht)</li>
                        ) : input.sanierung > 0 ? (
                          <li>Steuerliche Einordnung der Sanierungskosten noch zu verifizieren (15%-Grenze)</li>
                        ) : (
                          <li>Keine geplanten Erstinvestitionen / Sanierungen</li>
                        )}
                      </>
                    )}
                  </ul>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs font-semibold leading-relaxed">
                  <span className="text-[9px] font-black uppercase text-indigo-650 tracking-wider block font-bold">Nächste 3 Schritte</span>
                  <ol className="space-y-1 text-slate-700 list-decimal pl-4 font-normal text-[10px]">
                    <li>
                      {dd.missingDocs.length > 0 ? (
                        `Einholen fehlender Unterlagen (${dd.missingDocs.map(m => m.name.split(' (')[0]).join(', ')}).`
                      ) : (
                        'Alle geforderten Unterlagen liegen vollständig vor (Datenqualität HOCH).'
                      )}
                    </li>
                    <li>
                      {input.vermietungsstatus === 'leerstehend' ? (
                        'Handwerkerangebote / Energieberatung für Sanierungsfahrplan (GEG Klasse G) einholen.'
                      ) : (
                        'Individuelle Klauselprüfung aller Mietverträge bezüglich Mieterhöhungsfristen.'
                      )}
                    </li>
                    <li>Technische Begehung zur Finalisierung der Sanierungsaufwendungen.</li>
                  </ol>
                </div>
              </div>
            </div>

            {/* Title and Purpose Switch - Mode-Toggle */}
            <div className="no-print flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-900 pb-5 print-border">
              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {input.adresse || 'Unbenanntes Objekt'}
                </h1>
                <p className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2">
                  <span>{input.flaeche} m² Wohnfläche</span>
                  {Boolean(input.nutzflaeche && Number(input.nutzflaeche) > 0) && (
                    <>
                      <span>•</span>
                      <span>{input.nutzflaeche} m² Nutzfläche</span>
                    </>
                  )}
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
            <section className="space-y-4 no-print">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                
                {/* 1. Gesamtinvestition */}
                <div className="glass-card rounded-2xl p-5 flex flex-col justify-between border-l-4 border-indigo-500 shadow-lg h-[120px]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Gesamtinvestition</span>
                  <div className="my-1.5">
                    <span className="text-lg sm:text-2xl font-black text-white tracking-tight">
                      {formatEuro(result.gesamtinvest)}
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-500">
                    Kaufpreis: {formatEuro(input.kaufpreis)} ({input.flaeche > 0 ? Math.round(input.kaufpreis / input.flaeche).toLocaleString('de-DE') : 0} €/m²)
                  </span>
                </div>

                {/* 2. Rendite / Bankrate */}
                {mode === 'capital' ? (
                  <div 
                    onClick={() => setExplainerMetric('rendite')}
                    className={`glass-card rounded-2xl p-5 flex flex-col justify-between border-l-4 cursor-pointer hover:bg-slate-900/40 transition duration-150 group shadow-lg h-[120px] ${
                      result.nettorendite >= 4.0 ? 'border-emerald-500' :
                      result.nettorendite >= 2.5 ? 'border-amber-500' :
                      'border-rose-500'
                    }`}
                  >
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                      <span>Rendite (Netto / Brutto)</span>
                      <HelpCircle className="w-3.5 h-3.5 text-slate-605 group-hover:text-indigo-400 transition-colors" />
                    </span>
                    <div className="my-1.5">
                      <span className={`text-lg sm:text-2xl font-black tracking-tight ${
                        result.nettorendite >= 4.0 ? 'text-emerald-400 font-extrabold' : 
                        result.nettorendite >= 2.5 ? 'text-amber-500 font-extrabold' : 
                        'text-rose-500'
                      }`}>
                        {result.nettorendite.toFixed(2).replace('.', ',')}%
                      </span>
                    </div>
                    <span className="text-[9px] text-slate-500">
                      Bruttorendite: {result.bruttorendite.toFixed(2).replace('.', ',')}%
                    </span>
                  </div>
                ) : (
                  <div className="glass-card rounded-2xl p-5 flex flex-col justify-between border-l-4 border-indigo-400 shadow-lg h-[120px]">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mtl. Bankrate</span>
                    <div className="my-1.5">
                      <span className="text-lg sm:text-2xl font-black text-white tracking-tight">
                        {formatEuro(result.rateMonatlich)}
                      </span>
                    </div>
                    <span className="text-[9px] text-slate-500">
                      Zins: {input.zins}% | Tilgung: {input.tilgung}%
                    </span>
                  </div>
                )}

                {/* 3. Kaufpreisfaktor */}
                <div 
                  onClick={() => setExplainerMetric('factor')}
                  className={`glass-card rounded-2xl p-5 flex flex-col justify-between border-l-4 cursor-pointer hover:bg-slate-900/40 transition duration-150 group shadow-lg h-[120px] ${
                    result.nettofaktor <= 22 ? 'border-emerald-500' :
                    result.nettofaktor <= 30 ? 'border-amber-500' :
                    'border-rose-500'
                  }`}
                >
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                    <span>Kaufpreisfaktor</span>
                    <HelpCircle className="w-3.5 h-3.5 text-slate-605 group-hover:text-indigo-400 transition-colors" />
                  </span>
                  <div className="my-1.5">
                    <span className={`text-lg sm:text-2xl font-black tracking-tight ${
                      result.nettofaktor <= 22 ? 'text-emerald-400 font-extrabold' : 
                      result.nettofaktor <= 30 ? 'text-amber-500 font-extrabold' : 
                      'text-rose-500'
                    }`}>
                      {result.nettofaktor.toFixed(1).replace('.', ',')}x
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-500">
                    Brutto-Faktor: {result.kaufpreisfaktor.toFixed(1).replace('.', ',')}x
                  </span>
                </div>

                {/* 4. Cashflow / Eigenbelastung */}
                {mode === 'capital' ? (
                  <div 
                    onClick={() => setExplainerMetric('cashflow')}
                    className={`glass-card rounded-2xl p-5 flex flex-col justify-between border-l-4 cursor-pointer hover:bg-slate-900/40 transition duration-150 group shadow-lg h-[120px] ${
                      result.cashflowBeforeTax >= 0 ? 'border-emerald-500' : 'border-rose-500'
                    }`}
                  >
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                      <span>Cashflow vor Steuer</span>
                      <HelpCircle className="w-3.5 h-3.5 text-slate-605 group-hover:text-indigo-400 transition-colors" />
                    </span>
                    <div className="my-1.5">
                      <span className={`text-lg sm:text-2xl font-black tracking-tight ${result.cashflowBeforeTax >= 0 ? 'text-emerald-400 font-extrabold' : 'text-rose-500'}`}>
                        {result.cashflowBeforeTax >= 0 ? '+' : ''} {formatEuro(result.cashflowBeforeTax)} / mtl.
                      </span>
                    </div>
                    <span className="text-[9px] text-slate-500 leading-tight">
                      Nach Steuer: <span className={`font-extrabold ${result.cashflowAfterTax >= 0 ? 'text-emerald-400 font-extrabold' : 'text-rose-550'}`}>{result.cashflowAfterTax >= 0 ? '+' : ''}{formatEuro(result.cashflowAfterTax)}</span> / mtl.*
                    </span>
                  </div>
                ) : (
                  <div className="glass-card rounded-2xl p-5 flex flex-col justify-between border-l-4 border-emerald-500 shadow-lg h-[120px]">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mtl. Eigenbelastung</span>
                    <div className="my-1.5">
                      <span className="text-lg sm:text-2xl font-black text-white tracking-tight">
                        {formatEuro(result.eigenbelastungMonatlich)}
                      </span>
                    </div>
                    <span className="text-[9px] text-slate-500">
                      Warmbelastung inkl. Bewirtschaftung &amp; Tilgung
                    </span>
                  </div>
                )}

                {/* 5. DSCR (Bank) / Beleihungsquote */}
                {mode === 'capital' ? (
                  <div 
                    onClick={() => setExplainerMetric('dscr')}
                    className={`glass-card rounded-2xl p-5 flex flex-col justify-between border-l-4 cursor-pointer hover:bg-slate-900/40 transition duration-150 group shadow-lg h-[120px] ${
                      result.dscr >= 1.20 ? 'border-emerald-500' :
                      result.dscr >= 1.00 ? 'border-amber-500' :
                      'border-rose-500'
                    }`}
                  >
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                      <span>DSCR (Bank)</span>
                      <HelpCircle className="w-3.5 h-3.5 text-slate-605 group-hover:text-indigo-400 transition-colors" />
                    </span>
                    <div className="my-1.5">
                      <span className={`text-lg sm:text-2xl font-black tracking-tight ${
                        result.dscr >= 1.20 ? 'text-emerald-400 font-extrabold' :
                        result.dscr >= 1.00 ? 'text-amber-500 font-extrabold' :
                        'text-rose-500'
                      }`}>
                        {result.dscr.toFixed(2).replace('.', ',')}x
                      </span>
                    </div>
                    <span className={`text-[9px] font-extrabold ${
                      result.dscr >= 1.20 ? 'text-emerald-500 font-extrabold' :
                      result.dscr >= 1.00 ? 'text-amber-500 font-extrabold' :
                      'text-rose-500'
                    }`}>
                      {result.dscr >= 1.2 ? '🟢 Bankkonform (≥1.20)' : '🔴 Unterdeckung (<1.20)'}
                    </span>
                  </div>
                ) : (
                  <div 
                    onClick={() => setExplainerMetric('ltv')}
                    className="glass-card rounded-2xl p-5 flex flex-col justify-between border-l-4 border-indigo-500 cursor-pointer hover:bg-slate-900/40 transition duration-150 group shadow-lg h-[120px]"
                  >
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                      <span>Beleihungsquote (LTV)</span>
                      <HelpCircle className="w-3.5 h-3.5 text-slate-605 group-hover:text-indigo-400 transition-colors" />
                    </span>
                    <div className="my-1.5">
                      <span className="text-lg sm:text-2xl font-black text-white tracking-tight">
                        {result.ltv.toFixed(1).replace('.', ',')}%
                      </span>
                    </div>
                    <span className="text-[9px] text-slate-500">
                      Beleihungsauslauf (LTV)
                    </span>
                  </div>
                )}

                {/* 6. Gesamtkapitalrendite (ROI) */}
                <div 
                  onClick={() => setExplainerMetric('roi')}
                  className="glass-card rounded-2xl p-5 flex flex-col justify-between border-l-4 border-indigo-500 cursor-pointer hover:bg-slate-900/40 transition duration-150 group shadow-lg h-[120px]"
                >
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                    <span>Gesamtkapitalrendite (ROI)</span>
                    <HelpCircle className="w-3.5 h-3.5 text-slate-650 group-hover:text-indigo-400 transition-colors" />
                  </span>
                  <div className="my-1.5">
                    <span className="text-lg sm:text-2xl font-black text-white tracking-tight">
                      {result.roi.toFixed(2).replace('.', ',')}% p.a.
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-500">
                    Bruttobetrag zu Investition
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
                { id: 'diligence', label: 'Due Diligence & Fazit', icon: Sparkles },
                { id: 'glossary', label: 'Fachglossar', icon: BookOpen },
                { id: 'disclaimer', label: 'Haftungsausschluss', icon: ShieldAlert }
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
                  {/* Fact sheet Steckbrief */}
                  <div className="lg:col-span-6 print:col-span-12">
                    <div className="glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-4">
                      <div className="flex items-center space-x-2 text-indigo-400">
                        <Building2 className="w-4.5 h-4.5" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200">Objekt-Steckbrief</h3>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-2 gap-3 text-xs">
                        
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
                          <span className="font-bold text-white text-xs">
                            {input.nutzflaeche && Number(input.nutzflaeche) > 0 ? `${Number(input.nutzflaeche).toLocaleString('de-DE')} m²` : 'nicht erfasst'}
                          </span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Baujahr</span>
                          <span className="font-bold text-white text-xs">{input.baujahr && Number(input.baujahr) > 0 ? input.baujahr : 'nicht erfasst'}</span>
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
                          <span className="font-bold text-white text-xs">{result.energyClass ? `Klasse ${result.energyClass}` : 'nicht erfasst'}</span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Energieträger</span>
                          <span className="font-bold text-white text-xs truncate" title={input.energietraeger}>{input.energietraeger || 'nicht erfasst'}</span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Heizungsart</span>
                          <span className="font-bold text-white text-xs truncate" title={input.heizungsart}>{input.heizungsart || 'nicht erfasst'}</span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Energiebedarf</span>
                          <span className="font-bold text-white text-xs truncate" title={input.energiebedarf && Number(input.energiebedarf) > 0 ? `${input.energiebedarf} kWh/(m²a)` : 'nicht erfasst'}>
                            {input.energiebedarf && Number(input.energiebedarf) > 0 ? `${Number(input.energiebedarf).toLocaleString('de-DE')} kWh/(m²a)` : 'nicht erfasst'}
                          </span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1 relative group">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Wohneinheiten</span>
                            {input.wohneinheiten === 4 && (
                              <span className="bg-rose-500/20 text-rose-455 border border-rose-500/30 text-[8px] font-extrabold px-1.5 py-0.5 rounded shrink-0 uppercase tracking-wider print-text-danger">
                                Datenkonflikt
                              </span>
                            )}
                          </div>
                          <span className="font-bold text-white text-xs">{input.wohneinheiten && Number(input.wohneinheiten) > 0 ? `${input.wohneinheiten} WE` : 'nicht erfasst'}</span>
                          {input.wohneinheiten === 4 && (
                            <span className="text-[8.5px] text-rose-400 font-extrabold leading-tight block mt-1 print-text-danger">
                              Energieausweis nennt 3 Wohnungen – vor Kauf zu verifizieren.
                            </span>
                          )}
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Grundstücksgröße</span>
                          <span className="font-bold text-white text-xs">
                            {result.propertyLandArea && Number(result.propertyLandArea) > 0 ? `${formatNumberDE(result.propertyLandArea)} m²` : 'nicht erfasst'}
                          </span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Bodenrichtwert</span>
                          <span className="font-bold text-white text-xs">
                            {result.landGuidelineValuePerSqm && Number(result.landGuidelineValuePerSqm) > 0 ? `${formatNumberDE(result.landGuidelineValuePerSqm)} €/m²` : 'nicht erfasst'}
                          </span>
                        </div>

                        <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Richtwert-Bodenwert</span>
                          <span className="font-bold text-white text-xs">
                            {result.guidelineLandValue && Number(result.guidelineLandValue) > 0 ? formatCurrencyDE(result.guidelineLandValue, false) : 'nicht erfasst'}
                          </span>
                        </div>
                      </div>

                      {/* Display Modernisierungshistorie as Timeline */}
                      {input.modernisierungshistorie && (
                        <div className="pt-3 border-t border-slate-200">
                          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-2">Modernisierungshistorie</span>
                          <div className="flex flex-wrap gap-4 text-xs font-semibold">
                            {input.modernisierungshistorie.split(/[,\n]/).map((item, idx) => {
                              const trimmed = item.trim();
                              if (!trimmed) return null;
                              const yearMatch = trimmed.match(/^(\d{4})\s*(.*)$/);
                              if (yearMatch) {
                                let details = yearMatch[2].trim();
                                details = details.replace(/^[:\s,\)]+|[:\s,]+$/g, '').trim();
                                if (!details) return null;
                                return (
                                  <div key={idx} className="flex items-center space-x-1 bg-slate-50 px-2 py-1 rounded border border-slate-200">
                                    <span className="text-indigo-650 font-black">{yearMatch[1]}:</span>
                                    <span className="text-slate-650 font-medium">{details}</span>
                                  </div>
                                );
                              }
                              return (
                                <div key={idx} className="bg-slate-50 px-2 py-1 rounded border border-slate-200 text-slate-650 font-medium">
                                  {trimmed}
                                </div>
                              );
                            })}
                          </div>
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
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">3. Finanzierung &amp; Kennzahlen</span>
                  <span className="text-[9px] text-slate-500 group-hover:text-indigo-400/80 transition-colors flex items-center space-x-1 font-bold">
                    {sectionsOpen.financing ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
                    <span>{sectionsOpen.financing ? 'Einklappen' : 'Ausklappen'}</span>
                  </span>
                </div>
              </div>

              <div className="hidden print:flex items-center space-x-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">3. Finanzierung &amp; Kennzahlen</span>
              </div>
              
              <div className={`space-y-6 animate-in fade-in duration-200 ${isPrinting || sectionsOpen.financing ? 'block' : 'hidden print:block'}`}>
                {/* SCREEN ONLY: Financing KPIs and Leverage controls */}
                <div className="no-print space-y-6">
                  {/* Advanced Financial Metrics Row (Capital investments) */}
                  {mode === 'capital' && (
                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                      
                      <div 
                        onClick={() => setExplainerMetric('roe')}
                        className={`glass-card rounded-2xl p-4 flex flex-col justify-between border-l-4 shadow-lg cursor-pointer hover:bg-slate-900/40 transition duration-150 group ${
                          result.roe >= 6.0 ? 'border-emerald-500' :
                          result.roe >= 0.0 ? 'border-amber-500' :
                          'border-rose-500'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                          <span>EK-Rendite (ROE)</span>
                          <HelpCircle className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                        </span>
                        <div className="my-1.5">
                          <span className={`text-base font-black tracking-tight ${
                            result.roe >= 6.0 ? 'text-emerald-450 font-extrabold' :
                            result.roe >= 0.0 ? 'text-amber-500 font-extrabold' :
                            'text-rose-500'
                          }`}>
                            {result.roe.toFixed(2).replace('.', ',')}% p.a.
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-500">
                          Eigenkapital-Verzinsung
                        </span>
                      </div>

                      <div 
                        onClick={() => setExplainerMetric('roi')}
                        className={`glass-card rounded-2xl p-4 flex flex-col justify-between border-l-4 shadow-lg cursor-pointer hover:bg-slate-900/40 transition duration-150 group ${
                          result.roi >= 5.0 ? 'border-emerald-500' :
                          result.roi >= 3.0 ? 'border-amber-500' :
                          'border-rose-500'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                          <span>Gesamtkapital (ROI)</span>
                          <HelpCircle className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                        </span>
                        <div className="my-1.5">
                          <span className={`text-base font-black tracking-tight ${
                            result.roi >= 5.0 ? 'text-emerald-450 font-extrabold' :
                            result.roi >= 3.0 ? 'text-amber-500 font-extrabold' :
                            'text-rose-550'
                          }`}>
                            {result.roi.toFixed(2).replace('.', ',')}% p.a.
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-500">
                          Bruttoertrag zu Investition
                        </span>
                      </div>

                      <div 
                        onClick={() => setExplainerMetric('dscr')}
                        className={`glass-card rounded-2xl p-4 flex flex-col justify-between border-l-4 shadow-lg cursor-pointer hover:bg-slate-900/40 transition duration-150 group ${
                          result.dscr >= 1.20 ? 'border-emerald-500' :
                          result.dscr >= 1.00 ? 'border-amber-500' :
                          'border-rose-500'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                          <span>DSCR (Bank)</span>
                          <HelpCircle className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                        </span>
                        <div className="my-1.5">
                          <span className={`text-base font-black tracking-tight ${
                            result.dscr >= 1.20 ? 'text-emerald-450 font-extrabold' :
                            result.dscr >= 1.00 ? 'text-amber-500 font-extrabold' :
                            'text-rose-500'
                          }`}>
                            {result.dscr.toFixed(2).replace('.', ',')}x
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-500">
                          {result.dscr >= 1.2 ? '🟢 Bankkonform (>1.2)' : '🔴 Unterdeckung (<1.2)'}
                        </span>
                      </div>

                      <div 
                        onClick={() => setExplainerMetric('npv')}
                        className={`glass-card rounded-2xl p-4 flex flex-col justify-between border-l-4 shadow-lg cursor-pointer hover:bg-slate-900/40 transition duration-150 group ${
                          result.npv >= 0 ? 'border-emerald-500' : 'border-rose-500'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                          <span>Kapitalwert (NPV)</span>
                          <HelpCircle className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                        </span>
                        <div className="my-1.5">
                          <span className={`text-base font-black tracking-tight ${result.npv >= 0 ? 'text-emerald-450' : 'text-rose-450'}`}>
                            {formatEuro(result.npv)}
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-500">
                          Abgezinst mit 4,0%
                        </span>
                      </div>

                      <div 
                        onClick={() => setExplainerMetric('factor')}
                        className={`glass-card rounded-2xl p-4 flex flex-col justify-between border-l-4 shadow-lg cursor-pointer hover:bg-slate-900/40 transition duration-150 group ${
                          result.nettofaktor <= 22 ? 'border-emerald-500' :
                          result.nettofaktor <= 30 ? 'border-amber-500' :
                          'border-rose-500'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1 group-hover:text-indigo-400 transition-colors">
                          <span>Kaufpreisfaktor</span>
                          <HelpCircle className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                        </span>
                        <div className="my-1.5">
                          <span className={`text-base font-black tracking-tight ${
                            result.nettofaktor <= 22 ? 'text-emerald-450 font-extrabold' :
                            result.nettofaktor <= 30 ? 'text-amber-500 font-extrabold' :
                            'text-rose-500'
                          }`}>
                            {result.nettofaktor.toFixed(1).replace('.', ',')}x
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-500">
                          Brutto-Faktor: {result.kaufpreisfaktor.toFixed(1).replace('.', ',')}x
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
                </div>

                {/* SCREEN ONLY: Dashboard Charts & Amortization Schedule */}
                  <div className="no-print space-y-6">
                    <DashboardCharts
                      result={result}
                      kaufpreis={input.kaufpreis}
                      sanierung={input.sanierung}
                      zinsPercent={input.zins}
                      tilgungPercent={input.tilgung}
                      mieteM2={result.mieteM2}
                      mode={mode}
                      onSelectMetric={setExplainerMetric}
                      isPrinting={isPrinting}
                    />

                    {/* Add detailed interactive yearly amortization schedule table */}
                    <div className="glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-3">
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

                  {/* PRINT ONLY: Page 3 - Finanzierung & Kennzahlen */}
                  <div className="hidden print:block print-page space-y-5 mb-12">
                    <div className="border-b-2 border-slate-200 pb-3 text-left">
                      <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">3. Finanzierung &amp; Kennzahlen</span>
                    </div>

                    {/* 5 KPI Cards */}
                    <div className="grid grid-cols-5 gap-2">
                      <div className="glass-card print-card p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                        <span className="text-[8.5px] text-slate-500 font-bold uppercase tracking-wider block">EK-Rendite (ROE)</span>
                        <span className={`text-sm font-black mt-1 block ${
                          result.roe >= 6.0 ? 'text-emerald-600 font-extrabold' : 
                          result.roe >= 0.0 ? 'text-amber-600 font-extrabold' : 
                          'text-rose-600'
                        }`}>{result.roe.toFixed(2).replace('.', ',')}% p.a.</span>
                        <span className="text-[8px] text-slate-400 block mt-0.5">Eigenkapital-Verzinsung</span>
                      </div>
                      <div className="glass-card print-card p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                        <span className="text-[8.5px] text-slate-500 font-bold uppercase tracking-wider block">Gesamtkapital (ROI)</span>
                        <span className={`text-sm font-black mt-1 block ${
                          result.roi >= 5.0 ? 'text-emerald-600 font-extrabold' : 
                          result.roi >= 3.0 ? 'text-amber-600 font-extrabold' : 
                          'text-rose-600'
                        }`}>{result.roi.toFixed(2).replace('.', ',')}% p.a.</span>
                        <span className="text-[8px] text-slate-400 block mt-0.5">Bruttoertrag zu Investition</span>
                      </div>
                      <div className="glass-card print-card p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                        <span className="text-[8.5px] text-slate-500 font-bold uppercase tracking-wider block">DSCR (Bank)</span>
                        <span className={`text-sm font-black mt-1 block ${
                          result.dscr >= 1.20 ? 'text-emerald-600 font-extrabold' :
                          result.dscr >= 1.00 ? 'text-amber-600 font-extrabold' :
                          'text-rose-600'
                        }`}>{result.dscr.toFixed(2).replace('.', ',')}x</span>
                        <span className={`text-[8.5px] font-extrabold block mt-0.5 ${result.dscr >= 1.2 ? 'text-emerald-600 font-extrabold' : 'text-rose-600'}`}>
                          {result.dscr >= 1.2 ? '🟢 Bankkonform (≥1.20)' : '🔴 Unterdeckung (<1.20)'}
                        </span>
                      </div>
                      <div className="glass-card print-card p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                        <span className="text-[8.5px] text-slate-500 font-bold uppercase tracking-wider block">Kapitalwert (NPV)</span>
                        <span className={`text-sm font-black mt-1 block ${result.npv >= 0 ? 'text-emerald-600 font-extrabold' : 'text-rose-600'}`}>{formatEuro(result.npv)}</span>
                        <span className="text-[8px] text-slate-400 block mt-0.5">Abgezinst mit 4,0%</span>
                      </div>
                      <div className="glass-card print-card p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                        <span className="text-[8.5px] text-slate-500 font-bold uppercase tracking-wider block">Kaufpreisfaktor</span>
                        <span className={`text-sm font-black mt-1 block ${
                          result.nettofaktor <= 22 ? 'text-emerald-600 font-extrabold' : 
                          result.nettofaktor <= 30 ? 'text-amber-600 font-extrabold' : 
                          'text-rose-600'
                        }`}>{result.nettofaktor.toFixed(1).replace('.', ',')}x</span>
                        <span className="text-[8px] text-slate-400 block mt-0.5">Brutto-Faktor: {result.kaufpreisfaktor.toFixed(1).replace('.', ',')}x</span>
                      </div>
                    </div>
                    <div className="glass-card print-card p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-2">
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Finanzierungshebel &amp; Leverage-Effekt</span>
                      <p className="text-[11px] text-slate-600 leading-relaxed font-normal">
                        <span className={`font-bold ${result.leverageEffect === 'positiv' ? 'text-emerald-600' : 'text-rose-600'}`}>Status: Hebeleffekt ist {result.leverageEffect.toUpperCase()} ({result.roi.toFixed(2).replace('.', ',')}% ROI vs. {input.zins.toFixed(2).replace('.', ',')}% Zins). </span>
                        {result.leverageText}
                      </p>
                    </div>

                    {/* Cost Split Pie Chart & Table layout (Diagram centered, Legend, and detailed Table underneath) */}
                    {(() => {
                      const total = result.gesamtinvest || 1;
                      const kaufpreisPct = (input.kaufpreis / total) * 100;
                      const sanierungPct = (input.sanierung / total) * 100;
                      const nebenkostenPct = (result.kaufnebenkosten / total) * 100;

                      const taxPct = (result.taxEuro / total) * 100;
                      const notarPct = (result.notarEuro / total) * 100;
                      const agentPct = (result.agentEuro / total) * 100;

                      const kaufpreisVal = input.kaufpreis;
                      const sanierungVal = input.sanierung;
                      const nebenkostenVal = result.kaufnebenkosten;
                      const totalVal = kaufpreisVal + sanierungVal + nebenkostenVal || 1;

                      const kaufpreisShare = kaufpreisVal / totalVal;
                      const sanierungShare = sanierungVal / totalVal;
                      const nebenkostenShare = nebenkostenVal / totalVal;

                      const C = 2 * Math.PI * 40; // 251.327

                      const kaufpreisLength = kaufpreisShare * C;
                      const sanierungLength = sanierungShare * C;
                      const nebenkostenLength = nebenkostenShare * C;

                      const kaufpreisOffset = 0;
                      const sanierungOffset = -kaufpreisLength;
                      const nebenkostenOffset = -(kaufpreisLength + sanierungLength);

                      return (
                        <div className="space-y-6">
                          {/* Visual Donut Chart & Legend */}
                          <div className="flex flex-col items-center space-y-4">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Kostenaufteilung (Visuell)</span>
                            
                            <div className="relative flex items-center justify-center">
                              <svg width="200" height="200" viewBox="0 0 120 120">
                                <circle
                                  cx="60"
                                  cy="60"
                                  r="40"
                                  fill="transparent"
                                  stroke="#f1f5f9"
                                  strokeWidth="11"
                                />
                                {kaufpreisLength > 0 && (
                                  <circle
                                    cx="60"
                                    cy="60"
                                    r="40"
                                    fill="transparent"
                                    stroke="#4f46e5"
                                    strokeWidth="11"
                                    strokeDasharray={`${kaufpreisLength} ${C - kaufpreisLength}`}
                                    strokeDashoffset={kaufpreisOffset}
                                    transform="rotate(-90 60 60)"
                                  />
                                )}
                                {sanierungLength > 0 && (
                                  <circle
                                    cx="60"
                                    cy="60"
                                    r="40"
                                    fill="transparent"
                                    stroke="#f97316"
                                    strokeWidth="11"
                                    strokeDasharray={`${sanierungLength} ${C - sanierungLength}`}
                                    strokeDashoffset={sanierungOffset}
                                    transform="rotate(-90 60 60)"
                                  />
                                )}
                                {nebenkostenLength > 0 && (
                                  <circle
                                    cx="60"
                                    cy="60"
                                    r="40"
                                    fill="transparent"
                                    stroke="#64748b"
                                    strokeWidth="11"
                                    strokeDasharray={`${nebenkostenLength} ${C - nebenkostenLength}`}
                                    strokeDashoffset={nebenkostenOffset}
                                    transform="rotate(-90 60 60)"
                                  />
                                )}
                                <text
                                  x="60"
                                  y="63"
                                  textAnchor="middle"
                                  className="text-[10px] font-black fill-slate-800 font-sans"
                                >
                                  {formatCurrencyDE(result.gesamtinvest, false)}
                                </text>
                              </svg>
                            </div>

                            {/* Text Legend with matching colors */}
                            <div className="flex items-center justify-center space-x-6 text-[10px] font-bold">
                              <div className="flex items-center space-x-1.5 text-[#4f46e5] print-text-indigo">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#4f46e5] print-bg-indigo" />
                                <span>Kaufpreis ({formatPercentDE(kaufpreisPct)})</span>
                              </div>
                              {input.sanierung > 0 && (
                                <div className="flex items-center space-x-1.5 text-[#f97316] print-text-orange">
                                  <span className="w-2.5 h-2.5 rounded-full bg-[#f97316] print-bg-orange" />
                                  <span>Sanierung ({formatPercentDE(sanierungPct)})</span>
                                </div>
                              )}
                              <div className="flex items-center space-x-1.5 text-[#64748b] print-text-slate">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#64748b] print-bg-slate" />
                                <span>Nebenkosten ({formatPercentDE(nebenkostenPct)})</span>
                              </div>
                            </div>
                          </div>

                          {/* Detailed Table underneath */}
                          <div className="space-y-2 w-full">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Kostenaufteilung (Details)</span>
                            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                              <table className="w-full text-left text-xs font-semibold leading-normal">
                                <tbody className="divide-y divide-slate-100">
                                  <tr className="bg-slate-50 text-[10px] font-bold text-slate-500">
                                    <td className="py-2 px-3">Kostenart</td>
                                    <td className="py-2 px-3 text-right">Betrag (€)</td>
                                    <td className="py-2 px-3 text-right">Anteil (%)</td>
                                  </tr>
                                  <tr className="text-[#4f46e5] print-text-indigo">
                                    <td className="py-2.5 px-3">Kaufpreis</td>
                                    <td className="py-2.5 px-3 text-right font-black">{formatEuro(input.kaufpreis)}</td>
                                    <td className="py-2.5 px-3 text-right">{kaufpreisPct.toFixed(1).replace('.', ',')}%</td>
                                  </tr>
                                  {input.sanierung > 0 && (
                                    <tr className="text-[#f97316] print-text-orange">
                                      <td className="py-2.5 px-3">Sanierungskosten</td>
                                      <td className="py-2.5 px-3 text-right font-black">{formatEuro(input.sanierung)}</td>
                                      <td className="py-2.5 px-3 text-right">{sanierungPct.toFixed(1).replace('.', ',')}%</td>
                                    </tr>
                                  )}
                                  <tr className="text-[#64748b] print-text-slate font-bold bg-slate-50/50">
                                    <td className="py-2.5 px-3">Kaufnebenkosten (gesamt)</td>
                                    <td className="py-2.5 px-3 text-right font-black">{formatEuro(result.kaufnebenkosten)}</td>
                                    <td className="py-2.5 px-3 text-right">{nebenkostenPct.toFixed(1).replace('.', ',')}%</td>
                                  </tr>
                                  {/* Breakdown of Kaufnebenkosten */}
                                  <tr className="text-[#64748b]/90 text-[11px] font-normal italic print-text-slate">
                                    <td className="py-2 px-6"> davon Grunderwerbsteuer ({result.grunderwerbPercent.toFixed(1).replace('.', ',')}%)</td>
                                    <td className="py-2 px-3 text-right font-medium">{formatEuro(result.taxEuro)}</td>
                                    <td className="py-2 px-3 text-right">{taxPct.toFixed(1).replace('.', ',')}%</td>
                                  </tr>
                                  <tr className="text-[#64748b]/90 text-[11px] font-normal italic print-text-slate">
                                    <td className="py-2 px-6"> davon Notar- &amp; Gerichtskosten ({result.notarPercent.toFixed(1).replace('.', ',')}%)</td>
                                    <td className="py-2 px-3 text-right font-medium">{formatEuro(result.notarEuro)}</td>
                                    <td className="py-2 px-3 text-right">{notarPct.toFixed(1).replace('.', ',')}%</td>
                                  </tr>
                                  {result.agentEuro > 0 && (
                                    <tr className="text-[#64748b]/90 text-[11px] font-normal italic print-text-slate">
                                      <td className="py-2 px-6"> davon Maklerprovision ({result.maklerPercent.toFixed(1).replace('.', ',')}%)</td>
                                      <td className="py-2 px-3 text-right font-medium">{formatEuro(result.agentEuro)}</td>
                                      <td className="py-2 px-3 text-right">{agentPct.toFixed(1).replace('.', ',')}%</td>
                                    </tr>
                                  )}
                                  <tr className="bg-slate-50 text-slate-900 font-black">
                                    <td className="py-2.5 px-3">Gesamtkapitalbedarf</td>
                                    <td className="py-2.5 px-3 text-right text-base">{formatEuro(result.gesamtinvest)}</td>
                                    <td className="py-2.5 px-3 text-right">100%</td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* PRINT ONLY: Page 4 - Monats-Liquidität */}
                  <div className="hidden print:block print-page space-y-5 mb-12 print-page-break-before">
                    <div className="border-b-2 border-slate-200 pb-3 text-left">
                      <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">4. Cashflow &amp; Liquidität</span>
                    </div>

                    {/* Row 1: Cashflow & Reserves info side-by-side */}
                    <div className="grid grid-cols-12 gap-4 items-stretch">
                      {/* Cashflow Nach Steuer Card */}
                      <div className="col-span-6 bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-1">
                        <span className="text-[8.5px] text-slate-500 font-bold uppercase tracking-wider block">Verbleibender Cashflow</span>
                        <div className="py-1">
                          <span className={`text-xl font-black block ${result.cashflowAfterTax >= 0 ? 'text-emerald-600 font-extrabold' : 'text-rose-600'}`}>
                            {result.cashflowAfterTax >= 0 ? '+' : ''}{formatCurrencyDE(result.cashflowAfterTax)} / mtl.
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-400 block font-semibold">Nach Steuern</span>
                      </div>

                      {/* Reserves Card */}
                      <div className="col-span-6 glass-card print-card p-4 rounded-xl border border-slate-200 shadow-sm space-y-2 text-xs font-semibold">
                        <div className="flex justify-between items-center text-slate-700">
                          <div>
                            <span className="font-bold text-slate-800 block">{result.isWEG ? 'Instandhaltungsrücklage (Empfehlung):' : 'modellierte Instandhaltungsreserve:'}</span>
                            <span className="text-[8px] text-slate-450 block">Formel: Wohnfläche ({result.flaeche} m²) × 1,25 € / m²</span>
                          </div>
                          <span className="font-black text-slate-800 shrink-0">{formatCurrencyDE(result.instandhaltungsruecklageMonatlich)} / mtl.</span>
                        </div>
                        <div className="flex justify-between items-center text-slate-700 border-t border-slate-100 pt-2">
                          <div>
                            <span className="font-bold text-slate-800 block">Hausgeld / Bewirtschaftung (Empfehlung):</span>
                            <span className="text-[8px] text-slate-450 block">Formel: Jahressumme ({formatCurrencyDE(result.bewirtschaftung, false)} p.a.) ÷ 12</span>
                          </div>
                          <span className="font-black text-slate-800 shrink-0">{formatCurrencyDE(result.bewirtschaftungMonatlich)} / mtl.</span>
                        </div>
                      </div>
                    </div>

                    {/* Row 2: Cashflow Waterfall calculation & Summary side-by-side */}
                    <div className="grid grid-cols-12 gap-6 items-start">
                      {/* Waterfall Table (Left) */}
                      <div className="col-span-7 space-y-3">
                        <span className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wider block">Cashflow-Berechnung (Monatlich)</span>
                        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                          <table className="w-full text-left text-xs font-semibold leading-normal">
                            <tbody className="divide-y divide-slate-100">
                              <tr className="bg-slate-50 text-[10px] font-bold text-slate-500">
                                <td className="py-2 px-3">Berechnungsschritt</td>
                                <td className="py-2 px-3 text-right">Ist (Aktueller Leerstand)</td>
                                <td className="py-2 px-3 text-right">Soll (Vollvermietung)</td>
                              </tr>
                              <tr>
                                <td className="py-2 px-3 text-slate-700">Bruttokaltmiete</td>
                                <td className="py-2 px-3 text-right text-slate-500 font-bold">0,00 €</td>
                                <td className="py-2 px-3 text-right text-emerald-600 font-black">+{formatCurrencyDE(result.kaltmieteMonatlich)}</td>
                              </tr>
                              <tr>
                                <td className="py-2 px-3 text-slate-700">Zins &amp; Tilgung (Bankrate)</td>
                                <td className="py-2 px-3 text-right text-rose-600">−{formatCurrencyDE(result.rateMonatlich)}</td>
                                <td className="py-2 px-3 text-right text-rose-600">−{formatCurrencyDE(result.rateMonatlich)}</td>
                              </tr>
                              <tr>
                                <td className="py-2 px-3 text-slate-700">{result.isWEG ? 'Instandhaltungsrücklage' : 'modellierte Instandhaltungsreserve'}</td>
                                <td className="py-2 px-3 text-right text-rose-600">−{formatCurrencyDE(result.instandhaltungsruecklageMonatlich)}</td>
                                <td className="py-2 px-3 text-right text-rose-600">−{formatCurrencyDE(result.instandhaltungsruecklageMonatlich)}</td>
                              </tr>
                              <tr>
                                <td className="py-2 px-3 text-slate-700">Verwaltungskosten</td>
                                <td className="py-2 px-3 text-right text-rose-600">−{formatCurrencyDE(result.verwaltungskostenMonatlich)}</td>
                                <td className="py-2 px-3 text-right text-rose-600">−{formatCurrencyDE(result.verwaltungskostenMonatlich)}</td>
                              </tr>
                              <tr>
                                <td className="py-2 px-3 text-slate-700">Nicht umlagefähige Kosten</td>
                                <td className="py-2 px-3 text-right text-rose-600">−{formatCurrencyDE(result.nichtUmlagefaehigeKostenMonatlich)}</td>
                                <td className="py-2 px-3 text-right text-rose-600">−{formatCurrencyDE(result.nichtUmlagefaehigeKostenMonatlich)}</td>
                              </tr>
                              <tr>
                                <td className="py-2 px-3 text-slate-700">Mietausfallwagnis</td>
                                <td className="py-2 px-3 text-right text-slate-500 font-bold">0,00 €</td>
                                <td className="py-2 px-3 text-right text-rose-600">−{formatCurrencyDE(result.mietausfallwagnisMonatlich)}</td>
                              </tr>
                              <tr>
                                <td className="py-2 px-3 text-slate-700">Sonstige Vermieterkosten</td>
                                <td className="py-2 px-3 text-right text-rose-600">−{formatCurrencyDE(result.sonstigeVermieterkostenMonatlich)}</td>
                                <td className="py-2 px-3 text-right text-rose-600">−{formatCurrencyDE(result.sonstigeVermieterkostenMonatlich)}</td>
                              </tr>
                              <tr className="bg-slate-50 font-bold">
                                <td className="py-2 px-3 text-slate-700">Cashflow vor Steuern (Brutto-CF)</td>
                                <td className={`py-2 px-3 text-right font-black ${result.currentCashflowBeforeTax >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                  {result.currentCashflowBeforeTax >= 0 ? '+' : ''}{formatCurrencyDE(result.currentCashflowBeforeTax)}
                                </td>
                                <td className={`py-2 px-3 text-right font-black ${result.stabilizedCashflowBeforeTax >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                  {result.stabilizedCashflowBeforeTax >= 0 ? '+' : ''}{formatCurrencyDE(result.stabilizedCashflowBeforeTax)}
                                </td>
                              </tr>
                              <tr>
                                <td className="py-2 px-3 text-slate-700">Steuereffekt (Modellwert bei Vermietungsabsicht)</td>
                                <td className={`py-2 px-3 text-right font-black ${result.currentCashflowAfterTax - result.currentCashflowBeforeTax >= 0 ? 'text-emerald-600 font-extrabold' : 'text-rose-600'}`}>
                                  {result.currentCashflowAfterTax - result.currentCashflowBeforeTax >= 0 ? '+' : ''}{formatCurrencyDE(result.currentCashflowAfterTax - result.currentCashflowBeforeTax)}
                                </td>
                                <td className={`py-2 px-3 text-right font-black ${result.steuereffektMonatlich >= 0 ? 'text-emerald-600 font-extrabold' : 'text-rose-600'}`}>
                                  {result.steuereffektMonatlich >= 0 ? '+' : ''}{formatCurrencyDE(result.steuereffektMonatlich)}
                                </td>
                              </tr>
                              <tr className="bg-slate-50 font-black text-xs text-slate-900">
                                <td className="py-2.5 px-3">Netto-Cashflow (nach Steuer)</td>
                                <td className={`py-2.5 px-3 text-right ${result.currentCashflowAfterTax >= 0 ? 'text-emerald-600 font-extrabold' : 'text-rose-600'}`}>
                                  {result.currentCashflowAfterTax >= 0 ? '+' : ''}{formatCurrencyDE(result.currentCashflowAfterTax)}
                                </td>
                                <td className={`py-2.5 px-3 text-right ${result.stabilizedCashflowAfterTax >= 0 ? 'text-emerald-600 font-extrabold' : 'text-rose-600'}`}>
                                  {result.stabilizedCashflowAfterTax >= 0 ? '+' : ''}{formatCurrencyDE(result.stabilizedCashflowAfterTax)}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Bar chart explanation / Visual (Right) */}
                      <div className="col-span-5 flex flex-col items-center justify-center pt-8">
                        <div className="border border-slate-200 p-4 rounded-xl bg-white shadow-sm space-y-3 w-full">
                          <span className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wider block">Monatliche Liquiditätsbilanz</span>
                          
                          <div className="space-y-2 text-xs font-semibold">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-600">Einnahmen:</span>
                              <span className="text-emerald-600">+{formatCurrencyDE(result.kaltmieteMonatlich + (result.steuereffektMonatlich >= 0 ? result.steuereffektMonatlich : 0))}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-600">Ausgaben:</span>
                              <span className="text-rose-600">-{formatCurrencyDE(result.rateMonatlich + result.instandhaltungsruecklageMonatlich + result.verwaltungskostenMonatlich + result.nichtUmlagefaehigeKostenMonatlich + result.mietausfallwagnisMonatlich + result.sonstigeVermieterkostenMonatlich + (result.steuereffektMonatlich < 0 ? Math.abs(result.steuereffektMonatlich) : 0))}</span>
                            </div>
                            <div className="border-t border-slate-100 pt-2 flex items-center justify-between font-black">
                              <span>Netto-Ergebnis:</span>
                              <span className={result.cashflowAfterTax >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                                {formatCurrencyDE(result.cashflowAfterTax)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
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
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">5. Wohnungs- &amp; Mietstruktur</span>
                    <span className="text-[9px] text-slate-500 group-hover:text-indigo-400/80 transition-colors flex items-center space-x-1 font-bold">
                      {sectionsOpen.yield ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
                      <span>{sectionsOpen.yield ? 'Einklappen' : 'Ausklappen'}</span>
                    </span>
                  </div>
                </div>

                <div className="hidden print:flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">5. Wohnungs- &amp; Mietstruktur</span>
                </div>

                <div className={`space-y-6 animate-in fade-in duration-200 ${isPrinting || sectionsOpen.yield ? 'block' : 'hidden print:block'}`}>
                    {/* Wide Rental Table */}
                    <RentBreakdownTable
                      result={result}
                      flaeche={input.flaeche}
                      mieteM2={result.mieteM2}
                      onSelectMetric={setExplainerMetric}
                    />

                    {/* Side-by-side Projections and Regulation */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <RentPotentialAndSimulation
                        result={result}
                        mieteM2={result.mieteM2}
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
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">6. Kaufpreis-Sensitivität</span>
                </div>

                <div className="hidden print:flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">6. Kaufpreis-Sensitivität</span>
                </div>

                <div className="animate-in fade-in duration-200">
                  <PriceSensitivityTable
                    kaufpreis={input.kaufpreis}
                    flaeche={input.flaeche}
                    mieteM2={result.mieteM2}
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
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">7. Makro- &amp; Mikrolage</span>
                  <span className="text-[9px] text-slate-500 group-hover:text-indigo-400/80 transition-colors flex items-center space-x-1 font-bold">
                    {sectionsOpen.location ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
                    <span>{sectionsOpen.location ? 'Einklappen' : 'Ausklappen'}</span>
                  </span>
                </div>
              </div>

              <div className="hidden print:flex items-center space-x-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">7. Makro- &amp; Mikrolage</span>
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

                  {/* PRINT ONLY: Page break to separate Makro- (Page 7) and Mikrolage (Page 8) */}
                  <div className="hidden print:block print-page-break-before" />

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
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">8. Steueranalyse</span>
                    <span className="text-[9px] text-slate-500 group-hover:text-indigo-400/80 transition-colors flex items-center space-x-1 font-bold">
                      {sectionsOpen.tax ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
                      <span>{sectionsOpen.tax ? 'Einklappen' : 'Ausklappen'}</span>
                    </span>
                  </div>
                </div>

                <div className="hidden print:flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">8. Steueranalyse</span>
                </div>

                <div className={`space-y-6 animate-in fade-in duration-200 ${isPrinting || sectionsOpen.tax ? 'block' : 'hidden print:block'}`}>
                  {/* SCREEN ONLY: Interactive Tax Cards */}
                  <div className="no-print space-y-6">
                    <div className="glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-5">
                      <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                        <div className="flex items-center space-x-2 text-indigo-400">
                          <Landmark className="w-4.5 h-4.5" />
                          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200">Steuerliche Abschreibungsdaten &amp; Werbungskosten</h3>
                        </div>
                        <span className="text-[9.5px] text-slate-500 font-bold">Status: {result.taxCalculationStatus || 'MODEL_BASED'}</span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        
                        {/* Section A: AfA Calculation */}
                        <div 
                          onClick={() => setExplainerMetric('afa')}
                          className="space-y-2.5 text-xs cursor-pointer hover:bg-white dark:hover:bg-slate-950/40 p-3 rounded-xl border border-transparent dark:hover:border-slate-850/50 transition duration-150 group"
                        >
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between group-hover:text-indigo-400 transition-colors">
                            <span>Abschreibung (AfA)</span>
                            <HelpCircle className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                          </h4>
                          <div className="space-y-2">
                            <div className="flex justify-between border-b border-slate-900 pb-1.5">
                              <span className="text-slate-400">Bodenrichtwert (€/m²):</span>
                              <span className="font-semibold text-white">{result.landGuidelineValuePerSqm} €</span>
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
                            <div className="pt-2 border-t border-slate-800/60 text-[9px] text-slate-500 font-bold space-y-0.5 leading-normal">
                              <div>Kaufpreisaufteilung: <span className="text-amber-400">MODEL_ASSUMPTION</span> (verified = false)</div>
                              <div>Gebäude-AfA: <span className="text-amber-400">MODEL_BASED</span></div>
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
                              <span className="text-slate-400">Abzugsfähige Betriebskosten:</span>
                              <span className="font-semibold text-slate-300">-{formatEuro(result.verwaltungMonatlich + result.nichtUmlagefaehigMonatlich + result.sonstigeBetriebskostenMonatlich)}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-900 pb-1.5 text-slate-500">
                              <span className="text-slate-500">{result.isWEG ? 'Instandhaltungsrücklage' : 'modellierte Instandhaltungsreserve'}:</span>
                              <span className="font-semibold">0 € *</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-900 pb-1.5 text-slate-500">
                              <span className="text-slate-500">Mietausfallwagnis:</span>
                              <span className="font-semibold">0 € *</span>
                            </div>
                            <div className="flex justify-between font-bold text-white border-t border-slate-800 pt-2">
                              <span>Gesamtsumme Abzüge:</span>
                              <span className="text-indigo-400">-{formatEuro(result.werbungskostenMonatlich)} / mtl.</span>
                            </div>
                            <p className="text-[9px] text-slate-500 italic mt-1 leading-normal">
                              * Hinweis: Instandhaltungsrücklagen (bzw. modellierte Instandhaltungsreserve) und Mietausfallwagnis sind bei Zuführung steuerlich nicht abzugsfähig.
                            </p>
                          </div>
                        </div>

                        {/* Section C: Tax limits and traps */}
                        <div 
                          onClick={() => setExplainerMetric('anschaKosten')}
                          className="space-y-2.5 text-xs cursor-pointer hover:bg-white dark:hover:bg-slate-950/40 p-3 rounded-xl border border-transparent dark:hover:border-slate-850/50 transition duration-150 group"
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
                            result.taxTrapStatus === 'UNVERIFIED'
                              ? 'bg-amber-500/10 border-amber-500/20 text-amber-350'
                              : result.hasTaxTrap
                              ? 'bg-rose-500/10 border-rose-500/20 text-rose-350'
                              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-350'
                          }`}>
                            <span>{result.taxTrapStatus === 'UNVERIFIED' ? '⚠️' : result.hasTaxTrap ? '🛑' : '✅'}</span>
                            <span>
                              {result.taxTrapStatus === 'UNVERIFIED'
                                ? 'Die Sanierungskosten liegen rechnerisch unter dem Limit. Die Einhaltung der 15%-Grenze ist jedoch UNVERIFIZIERT, da der Gebäudeanteil von 65% auf einer Modellannahme beruht. Ein offizieller Nachweis (z.B. Sachverständigengutachten) zur Kaufpreisaufteilung ist erforderlich.'
                                : result.hasTaxTrap 
                                ? 'Kosten überschreiten 15% des Gebäudewerts! Sanierung muss über 50 Jahre linear abgeschrieben werden.' 
                                : 'Kosten liegen unter dem Limit. Du kannst die Sanierungskosten sofort voll steuerlich als Werbungskosten abziehen!'
                              }
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Dynamic 15% Modernisierungsgrenze warning box */}
                      {result.taxTrapStatus === 'UNVERIFIED' ? (
                        <div className="print-card-warning p-4 rounded-xl border border-amber-250 bg-amber-50/70 text-amber-900 space-y-2">
                          <div className="flex items-center space-x-2 text-amber-800">
                            <span className="text-lg">⚠️</span>
                            <h4 className="text-xs font-black uppercase tracking-wider">Achtung: Einhaltung der 15%-Grenze ist UNVERIFIZIERT!</h4>
                          </div>
                          <p className="text-xs leading-relaxed font-medium">
                            Die geplanten Netto-Sanierungskosten von <span className="font-bold">{formatEuro(result.modelQualifyingRenovationCostsNet)}</span> liegen rechnerisch unter der 15%-Modernisierungsgrenze von <span className="font-bold">{formatEuro(result.modelThreshold15Pct)}</span> (Gebäudeanteil-Modellwert: {formatEuro(result.modelBuildingAcquisitionCost)}). 
                            Da die Kaufpreisaufteilung (35/65) jedoch eine unbestätigte Modellannahme ist, gilt die Einhaltung der Grenze formal als <span className="font-extrabold underline text-amber-800">UNVERIFIZIERT</span>. 
                            Ein offizieller Nachweis (z.B. ein Sachverständigengutachten zur Kaufpreisaufteilung) ist dringend empfohlen, um Steuernachteile auszuschließen.
                          </p>
                        </div>
                      ) : result.hasTaxTrap ? (
                        <div className="print-card-danger p-4 rounded-xl border border-red-200 bg-red-55/70 text-red-800 space-y-2">
                          <div className="flex items-center space-x-2 text-red-700">
                            <span className="text-lg">🚨</span>
                            <h4 className="text-xs font-black uppercase tracking-wider">Achtung: 15%-Modernisierungsgrenze überschritten!</h4>
                          </div>
                          <p className="text-xs leading-relaxed font-medium">
                            Die geplanten Netto-Sanierungskosten von <span className="font-bold">{formatEuro(result.modelQualifyingRenovationCostsNet)}</span> überschreiten das 15%-Limit von <span className="font-bold">{formatEuro(result.modelThreshold15Pct)}</span> (Gebäudeanteil: {formatEuro(result.modelBuildingAcquisitionCost)}). 
                            Die Sanierungskosten können nicht sofort als Werbungskosten abgezogen werden, sondern müssen über 50 Jahre linear abgeschrieben werden.
                          </p>
                        </div>
                      ) : (
                        <div className="print-card-success p-4 rounded-xl border border-emerald-200 bg-emerald-55/70 text-emerald-800 space-y-2">
                          <div className="flex items-center space-x-2 text-emerald-700">
                            <span className="text-lg">🟢</span>
                            <h4 className="text-xs font-black uppercase tracking-wider">Sofortabzug der Sanierungskosten zulässig</h4>
                          </div>
                          <p className="text-xs leading-relaxed font-medium">
                            Die Sanierungskosten liegen sicher unter der 15%-Modernisierungsgrenze. Ein sofortiger steuerlicher Abzug als Werbungskosten im Erstjahr ist möglich.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-4">
                      <div className="flex items-center space-x-2 text-indigo-400 pb-1.5 border-b border-slate-850">
                        <Landmark className="w-4.5 h-4.5" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200">Weitere steuerliche Aspekte</h3>
                      </div>
                      
                      {/* Speculation Tax and Commercial Trade Warning Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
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
                    </div>

                    {/* Steuerhebel: Bewegliches Zubehör & AfA-Turbo */}
                    <div className="glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-4">
                      <div className="flex items-center space-x-2 text-indigo-400">
                        <Sparkles className="w-4.5 h-4.5 animate-pulse" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200">Steuerhebel &amp; Bewegliches Zubehör (AfA-Turbo)</h3>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                        {/* Left: Rechner */}
                        {result.wertZubehoer > 0 && (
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
                        )}
                        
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
                              <span>{result.isWEG ? "Wichtiger Hinweis zur Instandhaltungsrücklage: Seit dem BFH-Urteil vom 16.09.2020 darf die Instandhaltungsrücklage beim Kauf nicht mehr mindernd von der Grunderwerbsteuer abgezogen werden." : "Hinweis zur Instandhaltungsreserve: Da es sich um ein Alleineigentums-Mehrfamilienhaus handelt (kein WEG-Eigentum), existiert keine gesetzliche WEG-Rücklage. Die Instandhaltungsreserve ist rein kalkulatorisch (economicCashflow = -257,70 €/Monat), und da noch keine Erhaltungsmaßnahme tatsächlich angefallen ist, beträgt die steuerliche Abzugsfähigkeit aktuell Null (taxDeduction = 0 €)."}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PRINT ONLY: Page 9 - Steueranalyse */}
                  <div className="hidden print:block print-page space-y-5 mb-12">
                    <div className="border-b-2 border-slate-200 pb-3 text-left">
                      <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">8. Steueranalyse</span>
                    </div>

                    {/* Row 1: AfA & Steuereffekte side-by-side */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Left: Abschreibung */}
                      <div className="glass-card print-card p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                        <span className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wider block">Abschreibung (AfA)</span>
                        <div className="space-y-2 text-xs font-semibold">
                          <div className="flex justify-between text-slate-700">
                            <span>Bodenrichtwert (€/m²):</span>
                            <span className="text-slate-900">{result.landGuidelineValuePerSqm} €</span>
                          </div>
                          <div className="flex justify-between text-slate-700">
                            <span>Bodenwert (Anteil):</span>
                            <span className="text-slate-900">{formatEuro(Math.round(result.bodenwert || 87500))} (35%)</span>
                          </div>
                          <div className="flex justify-between text-slate-700">
                            <span>Gebäudewert (Anteil):</span>
                            <span className="text-slate-900 font-black">{formatEuro(Math.round(result.gebaeudewert || 162500))} (65%)</span>
                          </div>
                          <div className="flex justify-between text-slate-700 border-t border-slate-100 pt-2 font-bold">
                            <span>AfA-Bemessungsgrundlage:</span>
                            <span className="text-slate-900">{formatEuro(Math.round(result.afaBemessungsgrundlage || 362114))}</span>
                          </div>
                          <div className="flex justify-between text-slate-700">
                            <span>AfA p.a. ({result.afaQuote}%):</span>
                            <span className="text-indigo-650 font-black">{formatEuro(Math.round(result.afaPa || 9053))}</span>
                          </div>
                          <div className="pt-2 border-t border-slate-100 space-y-1 text-[8.5px] text-slate-500 font-bold leading-normal">
                            <div>Kaufpreisaufteilung: <span className="bg-amber-100 text-amber-800 px-1 py-0.5 rounded text-[8px] font-black">MODEL_ASSUMPTION</span> (verified: false)</div>
                            <div>Gebäude-AfA: <span className="bg-amber-100 text-amber-800 px-1 py-0.5 rounded text-[8px] font-black">MODEL_BASED</span></div>
                          </div>
                        </div>
                      </div>

                      {/* Right: Steuereffekte */}
                      <div className="glass-card print-card p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                        <span className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wider block">Weitere Steuereffekte (Monatlich)</span>
                        <div className="space-y-2 text-xs font-semibold">
                          <div className="flex justify-between text-slate-700">
                            <span>Schuldzinsen:</span>
                            <span className="text-slate-900">-{formatEuro(Math.round(result.zinsMonatlich))}</span>
                          </div>
                          <div className="flex justify-between text-slate-700">
                            <span>Werbungskosten (Verwaltung, nicht umlegbar etc.):</span>
                            <span className="text-slate-900">-{formatEuro(Math.round(result.verwaltungskostenMonatlich + result.nichtUmlagefaehigeKostenMonatlich + result.sonstigeVermieterkostenMonatlich))}</span>
                          </div>
                          <div className="flex justify-between text-slate-700">
                            <span>AfA-Gebäudeabnutzung:</span>
                            <span className="text-slate-900">-{formatEuro(Math.round(result.afaPa / 12))}</span>
                          </div>
                          <div className="flex justify-between text-slate-700 border-t border-slate-100 pt-2 font-bold">
                            <span>Gesamteffekt p.a. (Steuervorteil):</span>
                            <span className="text-emerald-600 font-black font-semibold">+{formatEuro(Math.round(Math.abs(result.steuereffektMonatlich * 12)))}</span>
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
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">9. Szenario &amp; Exit</span>
                    <span className="text-[9px] text-slate-500 group-hover:text-indigo-400/80 transition-colors flex items-center space-x-1 font-bold">
                      {sectionsOpen.scenario ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
                      <span>{sectionsOpen.scenario ? 'Einklappen' : 'Ausklappen'}</span>
                    </span>
                  </div>
                </div>

                <div className="hidden print:flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">9. Szenario &amp; Exit</span>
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
                      <div className="bg-slate-50 dark:bg-slate-950/45 p-3 rounded-xl border border-slate-200 dark:border-slate-900 space-y-2">
                        <div className="flex justify-between">
                          <label className="block text-[9px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Mietinflation p.a.</label>
                          <span className="font-extrabold text-indigo-600 dark:text-indigo-400">{(input.inflationRate !== undefined ? input.inflationRate : 2.0).toFixed(1)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="8"
                          step="0.5"
                          value={input.inflationRate !== undefined ? input.inflationRate : 2.0}
                          onChange={(e) => setInput({ ...input, inflationRate: parseFloat(e.target.value) })}
                          className="w-full h-1.5 bg-slate-300 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
                        />
                        <span className="text-[9px] text-slate-500 block leading-tight">Jährlicher Anstieg der Miete &amp; Bewirtschaftung.</span>
                      </div>

                      {/* 3. Value Appreciation Rate */}
                      <div className="bg-slate-50 dark:bg-slate-950/45 p-3 rounded-xl border border-slate-200 dark:border-slate-900 space-y-2">
                        <div className="flex justify-between">
                          <label className="block text-[9px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Wertsteigerung p.a.</label>
                          <span className="font-extrabold text-indigo-600 dark:text-indigo-400">{(input.valueAppreciationRate !== undefined ? input.valueAppreciationRate : 2.5).toFixed(1)}%</span>
                        </div>
                        <input
                          type="range"
                          min="-2"
                          max="8"
                          step="0.5"
                          value={input.valueAppreciationRate !== undefined ? input.valueAppreciationRate : 2.5}
                          onChange={(e) => setInput({ ...input, valueAppreciationRate: parseFloat(e.target.value) })}
                          className="w-full h-1.5 bg-slate-300 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
                        />
                        <span className="text-[9px] text-slate-500 block leading-tight">Prognostizierte Wertänderung des Gebäudes.</span>
                      </div>

                      {/* 4. Sondertilgung */}
                      <div className="bg-slate-50 dark:bg-slate-950/45 p-3 rounded-xl border border-slate-200 dark:border-slate-900 space-y-2">
                        <div className="flex justify-between">
                          <label className="block text-[9px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Sondertilgung p.a.</label>
                          <span className="font-extrabold text-indigo-600 dark:text-indigo-400">{(input.sondertilgung || 0).toFixed(1)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="10"
                          step="0.5"
                          value={input.sondertilgung || 0}
                          onChange={(e) => setInput({ ...input, sondertilgung: parseFloat(e.target.value) })}
                          className="w-full h-1.5 bg-slate-300 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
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
                              <CartesianGrid strokeDasharray="3 3" stroke={isLight ? "#e2e8f0" : "#1e293b"} opacity={isLight ? 0.7 : 0.3} />
                              <XAxis dataKey="name" stroke={isLight ? "#475569" : "#64748b"} fontSize={9} />
                              <YAxis tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} stroke={isLight ? "#475569" : "#64748b"} fontSize={9} />
                              <Tooltip content={({ active, payload }: any) => {
                                if (active && payload && payload.length) {
                                  return (
                                    <div className="bg-white dark:bg-slate-950/95 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-xl space-y-1 text-xs">
                                      <p className="font-bold text-slate-900 dark:text-white mb-1">{payload[0].payload.name}</p>
                                      <p className="text-emerald-600 dark:text-emerald-400 font-semibold">Laufender CF (kum.): {formatEuro(payload[0].value)}</p>
                                      <p className="text-indigo-600 dark:text-indigo-400 font-semibold">Netto-Wert (Equity): {formatEuro(payload[1].value)}</p>
                                      <p className="text-slate-900 dark:text-white font-extrabold border-t border-slate-200 dark:border-slate-800 pt-1 mt-1">Vermögenszuwachs: {formatEuro(payload[2].value)}</p>
                                    </div>
                                  );
                                }
                                return null;
                              }} />
                              <Legend wrapperStyle={{ fontSize: 9 }} verticalAlign="top" height={36} />
                              <Area type="monotone" dataKey="Laufender Cashflow (kumuliert)" stroke="#10b981" fillOpacity={0.1} fill="#10b981" />
                              <Area type="monotone" dataKey="Immobilien-Netto-Wert (Equity)" stroke="#6366f1" fillOpacity={0.1} fill="#6366f1" />
                              <Area type="monotone" dataKey="Reiner Vermögenszuwachs" stroke={isLight ? "#0f172a" : "#ffffff"} fillOpacity={isLight ? 0.08 : 0.05} fill={isLight ? "#0f172a" : "#ffffff"} strokeWidth={2} />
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
                  <span className="text-[10px] font-bold text-slate-200 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">10. Due Diligence</span>
                  <span className="text-[9px] text-slate-500 group-hover:text-indigo-400/80 transition-colors flex items-center space-x-1 font-bold">
                    {sectionsOpen.dueDiligence ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronUp className="w-3.5 h-3.5 shrink-0" />}
                    <span>{sectionsOpen.dueDiligence ? 'Einklappen' : 'Ausklappen'}</span>
                  </span>
                </div>
              </div>

              <div className="hidden print:flex items-center space-x-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">10. Due Diligence</span>
              </div>

              <div className={`animate-in fade-in duration-200 ${isPrinting || sectionsOpen.dueDiligence ? 'block' : 'hidden print:block'}`}>
                  {/* KI-Bewertung block moved here */}
                  <div className="bg-slate-900/40 p-4.5 rounded-2xl border border-slate-850 mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">KI-Einschätzung &amp; Investment-Bewertung</span>
                      <p className="text-slate-350 text-xs font-medium leading-relaxed">
                        Die künstliche Intelligenz bewertet die wirtschaftliche Attraktivität dieses Objekts basierend auf den finanziellen Kennzahlen, Renditen und Risiken als: <strong className="text-white">{result.recommendationText}</strong>.
                      </p>
                      <p className="text-[10.5px] text-slate-400 leading-relaxed">
                        Hinweis zum Unterschied: Der <strong className="text-indigo-300">KI-Score</strong> bewertet die wirtschaftliche Attraktivität des Deals (Rendite, Cashflow, Kaufpreis im Marktvergleich), während der <strong className="text-emerald-400">DD-Score</strong> darunter die formale Vollständigkeit und Qualität der vorliegenden Prüfunterlagen misst.
                      </p>
                    </div>
                    
                    <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-900 flex items-center justify-between gap-6 shrink-0 md:text-right">
                      <div title="KI-Score: Wirtschaftliche Attraktivität des Investments (Rendite, Cashflow, Kaufpreis im Marktvergleich)" className="cursor-help">
                        <span className="text-[9.5px] text-slate-500 uppercase tracking-wider block font-bold">KI-Score (Deal)</span>
                        <span className="text-xl font-black text-indigo-300 block mt-0.5">{result.investmentScore} / 100</span>
                        <span className="text-[8px] text-slate-400 font-semibold block">Wirtschaftlichkeit</span>
                      </div>
                      <div className="border-l border-slate-900 pl-6">
                        <span className="text-[9.5px] text-slate-500 uppercase tracking-wider block font-bold">Empfehlung</span>
                        <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[9.5px] font-black uppercase mt-1 ${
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
                    </div>
                  </div>

                  <DueDiligenceAnalysis 
                    result={result}
                    mode={mode}
                    input={input}
                    uploadedDocs={parsedDocs}
                    setUploadedDocs={setUploadedDocs}
                    isPrinting={isPrinting}
                  />
                </div>
            </section>

            {/* ---------------- SECTION 10: ANHANG (Tilgungsplan vollständig) ---------------- */}
            {mode === 'capital' && (
              <section className="hidden print:block space-y-4 print-page-break-before">
                <div className="flex items-center space-x-2 border-b border-slate-350 pb-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Anhang: Detaillierter Tilgungsplan bis zur vollständigen Rückzahlung</span>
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
                  <div className="border-t border-slate-800 pt-3 text-[9px] text-slate-400 space-y-1">
                    <div className="flex justify-between items-center text-slate-300 font-bold">
                      <span>Anschlussfinanzierung Parameter:</span>
                      <span>Zinsbindung: {input.zinsbindung || 10} Jahre | Anschlusszins: {(input.anschlusszins || 4.0).toFixed(2).replace('.', ',')}% | Quelle: MODEL_ASSUMPTION | Verifiziert: false</span>
                    </div>
                    <p className="leading-relaxed">
                      Ab Jahr {Number(input.zinsbindung || 10) + 1} wird in der Modellrechnung mit einem angenommenen Anschlusszins von {(input.anschlusszins || 4.0).toFixed(2).replace('.', ',')}% p.a. gerechnet. Die tatsächliche Anschlussfinanzierung kann je nach Marktlage abweichen.
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* ---------------- SECTION 11: GLOSSAR & BEGRIFFSERKLÄRUNGEN ---------------- */}
            <section className={`space-y-4 print-page-break-before print-avoid-break ${isPrinting || activeTab === 'glossary' ? 'block' : 'print-tab-hidden'}`}>
              <div className="flex items-center space-x-2 border-b border-slate-300 pb-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">13. GLOSSAR &amp; BEGRIFFSERKLÄRUNGEN</span>
              </div>

              <div className="glass-card print-card rounded-2xl p-5 print:p-3 border border-slate-800 space-y-6 print:space-y-3">
                <p className="text-xs text-slate-400 leading-relaxed no-print">
                  Dieses Glossar erklärt wichtige Fachbegriffe rund um Immobilien-Investments, Finanzierung und Steuern in laienverständlicher Sprache.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 print:gap-x-6 print:gap-y-3 text-slate-300 text-xs print:text-[10.5px]">
                  {/* Spalte 1: Rentabilitäts- & Renditekennzahlen */}
                  <div className="space-y-5 print:space-y-3">
                    <div>
                      <h3 className="text-sm print:text-xs font-black text-indigo-400 mb-3 print:mb-1.5 border-b border-slate-800 pb-1">Rentabilitäts- &amp; Renditekennzahlen</h3>
                      
                      <div className="space-y-4 print:space-y-2">
                        <div>
                          <h4 className="font-extrabold text-white text-[12px] print:text-[11px]">Brutto- vs. Nettomietrendite</h4>
                          <ul className="list-disc pl-4 mt-1 print:mt-0.5 space-y-1 print:space-y-0.5 text-slate-400 print:text-[10px] print:leading-snug">
                            <li><strong>Bruttomietrendite:</strong> Verhältnis der Jahreskaltmiete zum reinen Kaufpreis – grober Richtwert für die erste Einordnung.</li>
                            <li><strong>Nettomietrendite:</strong> Das realistischere Maß, da es die Mieteinnahmen abzüglich nicht umlegbarer Bewirtschaftungskosten (Verwaltung, Instandhaltung) ins Verhältnis zur tatsächlichen Gesamtinvestition setzt.</li>
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-extrabold text-white text-[12px] print:text-[11px]">Kaufpreisfaktor (Vervielfältiger / Multiplikator)</h4>
                          <p className="text-slate-400 mt-1 print:mt-0.5 print:text-[10px] print:leading-snug">
                            Gibt an, wie viele Jahreskaltmieten rechnerisch nötig sind, um den Kaufpreis zu bezahlen. Ein Faktor von 15 bedeutet, dass die Immobilie rechnerisch nach 15 Jahren über die Kaltmiete abbezahlt wäre.
                          </p>
                        </div>

                        <div>
                          <h4 className="font-extrabold text-white text-[12px] print:text-[11px]">Operativer Cashflow (vor / nach Steuer)</h4>
                          <p className="text-slate-400 mt-1 print:mt-0.5 print:text-[10px] print:leading-snug">
                            Der Betrag, der am Monatsende tatsächlich auf dem Konto übrig bleibt (Überschuss = Grün) oder den man aus eigener Tasche monatlich zuschießen muss (Defizit = Rot).
                          </p>
                        </div>

                        <div>
                          <h4 className="font-extrabold text-white text-[12px] print:text-[11px]">Eigenkapitalrendite (ROE)</h4>
                          <p className="text-slate-400 mt-1 print:mt-0.5 print:text-[10px] print:leading-snug">
                            Gibt an, wie effektiv sich das tatsächlich eingesetzte eigene Geld verzinst – inklusive des Vermögensaufbaus durch die laufende Kredittilgung.
                          </p>
                        </div>

                        <div>
                          <h4 className="font-extrabold text-white text-[12px] print:text-[11px]">Gesamtkapitalrendite (ROI)</h4>
                          <p className="text-slate-400 mt-1 print:mt-0.5 print:text-[10px] print:leading-snug">
                            Die Verzinsung des gesamten im Objekt gebundenen Kapitals, unabhängig davon, wie viel Kredit aufgenommen wurde.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm print:text-xs font-black text-indigo-400 mb-3 print:mb-1.5 border-b border-slate-800 pb-1 mt-2 print:mt-1">Steuer- &amp; Rechtsbegriffe</h3>
                      <div className="space-y-4 print:space-y-2">
                        <div>
                          <h4 className="font-extrabold text-white text-[12px] print:text-[11px]">AfA (Absetzung für Abnutzung)</h4>
                          <p className="text-slate-400 mt-1 print:mt-0.5 print:text-[10px] print:leading-snug">
                            Die jährliche steuerliche Abschreibung des reinen Gebäudeanteils. Mindert die Steuerlast auf die Mieteinnahmen.
                          </p>
                        </div>

                        <div>
                          <h4 className="font-extrabold text-white text-[12px] print:text-[11px]">15%-Sanierungsgrenze (§ 6 Abs. 1 Nr. 1a EStG)</h4>
                          <p className="text-slate-400 mt-1 print:mt-0.5 print:text-[10px] print:leading-snug">
                            Übersteigen Renovierungskosten in den ersten 3 Jahren nach dem Kauf 15 % des Gebäudewerts, können sie nicht sofort von der Steuer abgesetzt werden, sondern müssen über Jahrzehnte abgeschrieben werden.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Spalte 2: Bank-, Finanzierungsbegriffe & restliche Begriffe */}
                  <div className="space-y-5 print:space-y-3">
                    <div>
                      <h3 className="text-sm print:text-xs font-black text-indigo-400 mb-3 print:mb-1.5 border-b border-slate-800 pb-1">Bank- &amp; Finanzierungsbegriffe</h3>
                      
                      <div className="space-y-4 print:space-y-2">
                        <div>
                          <h4 className="font-extrabold text-white text-[12px] print:text-[11px]">DSCR (Debt Service Coverage Ratio)</h4>
                          <p className="text-slate-400 mt-1 print:mt-0.5 print:text-[10px] print:leading-snug">
                            Banken-Tragfähigkeitskennzahl: Deckt der bereinigte Mietertrag die jährliche Bankrate (Zins + Tilgung)? Ein Wert unter 1,2x signalisiert Banken ein erhöhtes Kreditausfallrisiko.
                          </p>
                        </div>

                        <div>
                          <h4 className="font-extrabold text-white text-[12px] print:text-[11px]">LTV (Loan-to-Value / Beleihungsauslauf)</h4>
                          <p className="text-slate-400 mt-1 print:mt-0.5 print:text-[10px] print:leading-snug">
                            Verhältnis der Darlehenssumme zum Marktwert der Immobilie. Liegt der LTV über 100 %, finanziert die Bank auch die Kaufnebenkosten mit.
                          </p>
                        </div>

                        <div>
                          <h4 className="font-extrabold text-white text-[12px] print:text-[11px]">Annuität</h4>
                          <p className="text-slate-400 mt-1 print:mt-0.5 print:text-[10px] print:leading-snug">
                            Die feste monatliche Rate an die Bank, die sich aus einem Zinsanteil (Kosten des Geldes) und einem Tilgungsanteil (eigener Vermögensaufbau) zusammensetzt.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm print:text-xs font-black text-indigo-400 mb-3 print:mb-1.5 border-b border-slate-800 pb-1 mt-2 print:mt-1">Weitere Steuer- &amp; Rechtsbegriffe</h3>
                      <div className="space-y-4 print:space-y-2">
                        <div>
                          <h4 className="font-extrabold text-white text-[12px] print:text-[11px]">Kappungsgrenze (§ 558 BGB)</h4>
                          <p className="text-slate-400 mt-1 print:mt-0.5 print:text-[10px] print:leading-snug">
                            Gesetzliche Obergrenze für Mieterhöhungen bei bestehenden Mietverträgen (in der Regel max. 15 % oder 20 % innerhalb von 3 Jahren bis zur ortsüblichen Vergleichsmiete).
                          </p>
                        </div>

                        <div>
                          <h4 className="font-extrabold text-white text-[12px] print:text-[11px]">GEG (Gebäudeenergiegesetz)</h4>
                          <p className="text-slate-400 mt-1 print:mt-0.5 print:text-[10px] print:leading-snug">
                            Gesetzliche Vorgaben zur Energieeffizienz. Bei schlechten Energieklassen (z. B. F, G, H) drohen bei Eigentümerwechsel Nachrüst- und Dämmpflichten oder der Austausch alter Heizkessel.
                          </p>
                        </div>

                        <div>
                          <h4 className="font-extrabold text-white text-[12px] print:text-[11px]">Abteilung II &amp; III im Grundbuch</h4>
                          <ul className="list-disc pl-4 mt-1 print:mt-0.5 space-y-1 print:space-y-0.5 text-slate-400 print:text-[10px] print:leading-snug">
                            <li><strong>Abt. II:</strong> Lasten und Beschränkungen (z. B. Wohnrechte, Wegerechte, Sanierungsvermerke).</li>
                            <li><strong>Abt. III:</strong> Grundschulden und Hypotheken der Banken.</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ---------------- SECTION 14: METHODIK, KI-HINWEIS & HAFTUNGSAUSSCHLUSS ---------------- */}
            <section className={`space-y-4 print-page-break-before print-avoid-break ${isPrinting || activeTab === 'disclaimer' ? 'block' : 'print-tab-hidden'}`}>
              <div className="flex items-center space-x-2 border-b border-slate-300 pb-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">14. METHODIK, KI-HINWEIS &amp; HAFTUNGSAUSSCHLUSS</span>
              </div>

              <div className="glass-card print-card rounded-2xl p-6 border border-slate-800 space-y-6">
                <div className="space-y-6 text-slate-300 text-xs md:text-sm leading-relaxed">
                  <div>
                    <h3 className="text-sm md:text-base font-bold text-indigo-400 mb-2 border-b border-slate-800 pb-1">Automatisierte Analyse &amp; KI-Verfahren</h3>
                    <p className="text-slate-400">
                      Sämtliche in diesem Dokument dargestellten Inhalte, Kennzahlen, Risikobewertungen und Textbausteine wurden vollautomatisiert mittels künstlicher Intelligenz (KI) auf Basis der vom Nutzer hochgeladenen Unterlagen und öffentlich zugänglichen Marktdatenbanken erstellt.
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm md:text-base font-bold text-indigo-400 mb-2 border-b border-slate-800 pb-1">Keine Rechts-, Steuer- oder Anlageberatung</h3>
                    <p className="text-slate-400">
                      Dieser Bericht dient ausschließlich Informations- und Orientierungszwecken. Die Berechnungen stellen unverbindliche Modellrechnungen dar und ersetzen keine individuelle rechtliche, steuerliche, bautechnische oder finanzielle Fachberatung (z. B. durch Notare, Fachanwälte, Steuerberater, Bausachverständige oder Banken).
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm md:text-base font-bold text-indigo-400 mb-2 border-b border-slate-800 pb-1">Haftungsausschluss &amp; Gewährleistung</h3>
                    <p className="text-slate-400">
                      Alle Angaben erfolgen ohne Gewähr auf Vollständigkeit, Richtigkeit oder Aktualität. Eine Haftung für finanzielle, steuerliche oder wirtschaftliche Entscheidungen, die auf Basis dieses Berichts getroffen werden, ist vollumfänglich ausgeschlossen.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
          </>
        )}



      </main>

      <MetricExplainerModal metricId={explainerMetric} onClose={() => setExplainerMetric(null)} />

      {isPrinting && (
        <div className="fixed inset-0 bg-slate-950/90 z-[9999] flex flex-col items-center justify-center space-y-4 no-print">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-bold text-white uppercase tracking-wider">Erstelle Bericht...</p>
          <p className="text-xs text-slate-500">Der PDF-Druckdialog öffnet sich in Kürze.</p>
        </div>
      )}

      {verifyingPayment && (
        <div className="fixed inset-0 bg-slate-950/85 z-[9999] flex flex-col items-center justify-center space-y-4 no-print backdrop-blur-sm">
          <div className="w-12 h-12 border-4 border-[#635BFF] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-black text-white uppercase tracking-wider">Zahlung wird verifiziert...</p>
          <p className="text-[10px] text-slate-500 font-semibold">Bitte schließe dieses Fenster nicht.</p>
        </div>
      )}

      {/* Dashboard Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4 no-print">
          <div className="bg-[#020617] border border-slate-850 max-w-sm w-full rounded-3xl p-6 shadow-2xl relative space-y-5">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white transition cursor-pointer bg-transparent border-0"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center space-y-1">
              <h3 className="text-lg font-black text-white tracking-tight">
                {authMode === 'register' ? 'Konto erstellen' : 'Einloggen'}
              </h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                {authMode === 'register' 
                  ? 'Erstelle ein Konto, um deine Analysen und Guthaben zu verwalten.' 
                  : 'Melde dich an, um auf deine Analysen zuzugreifen.'}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">E-Mail-Adresse</label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
                  placeholder="name@beispiel.de"
                />
              </div>
              
              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Passwort</label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
                  placeholder="••••••••"
                />
              </div>

              {authMode === 'register' && (
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Passwort bestätigen</label>
                  <input
                    type="password"
                    required
                    value={passwordConfirmInput}
                    onChange={(e) => setPasswordConfirmInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
                    placeholder="••••••••"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-[#635BFF] hover:bg-[#5249f0] text-white font-black py-3 rounded-xl transition duration-150 text-xs shadow-lg shadow-indigo-600/15 cursor-pointer font-bold"
              >
                {authMode === 'register' ? 'Kostenlos Registrieren' : 'Jetzt Einloggen'}
              </button>
            </form>

            <p className="text-[10px] text-center text-slate-400 font-semibold">
              {authMode === 'register' ? 'Schon registriert?' : 'Noch kein Konto?'} {' '}
              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'register' ? 'login' : 'register')}
                className="text-[#635BFF] font-bold hover:underline cursor-pointer bg-transparent border-0"
              >
                {authMode === 'register' ? 'Jetzt einloggen' : 'Registrieren'}
              </button>
            </p>
          </div>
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
