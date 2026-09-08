'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { calculateProperty, formatEuro, PropertyInput } from '../../utils/calculations';
import { PropertyInputs } from '../../components/PropertyInputs';
import { DashboardCharts } from '../../components/DashboardCharts';
import { RiskAnalysis, KIEvaluationConclusion } from '../../components/RiskAnalysis';
import { RentBreakdownTable, RentPotentialAndSimulation } from '../../components/RentBreakdown';
import { PriceSensitivityTable } from '../../components/PriceSensitivity';
import { LocationMap } from '../../components/LocationMap';
import { Building2, ArrowLeft, Printer, ShieldAlert, ArrowRightLeft, Landmark, TrendingDown } from 'lucide-react';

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
};

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoggedIn, userEmail, credits, logout } = useAuth();
  
  const [input, setInput] = useState<PropertyInput>(DEFAULT_INPUT);
  const [mode, setMode] = useState<'capital' | 'owner'>('capital');
  const [activeDetailTab, setActiveDetailTab] = useState<'rent' | 'tax'>('rent');

  // Trigger demo load if URL search parameters contain ?demo=true
  useEffect(() => {
    if (searchParams.get('demo') === 'true') {
      setInput(DEMO_INPUT);
    }
  }, [searchParams]);

  const handleSetDemo = () => {
    setInput(DEMO_INPUT);
  };

  const handlePrint = () => {
    window.print();
  };

  const result = calculateProperty(input, mode);

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-100 min-h-screen">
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
            <div className="text-right hidden sm:block">
              <span className="text-xs font-semibold text-white block">
                {isLoggedIn ? userEmail : 'Gast-Modus / Demo'}
              </span>
              <span className="text-[10px] text-indigo-400 font-bold">
                {isLoggedIn ? `Verbleibende Analysen: ${credits}` : 'Eingeschränktes Testobjekt'}
              </span>
            </div>
            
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
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6 print-area">
        
        {/* Title and Purpose Switch - Mode-Toggle */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-900 pb-5 print-border">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-white print-text-dark tracking-tight">
              {input.adresse || 'Unbenanntes Objekt'}
            </h1>
            <p className="text-xs text-slate-400 print-text-muted flex items-center space-x-2">
              <span>{input.flaeche} m² Wohnfläche</span>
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

        {/* 5 KPI Dashboard Cards (Top) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          
          {/* Card 1: Kaufpreis */}
          <div className="glass-card print-card rounded-2xl p-4 flex flex-col justify-between border-l-4 border-indigo-500">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider print-text-muted">Kaufpreis</span>
            <div className="my-2">
              <span className="text-lg sm:text-2xl font-black text-white print-text-dark tracking-tight">
                {formatEuro(input.kaufpreis)}
              </span>
            </div>
            <span className="text-[9px] text-slate-500 print-text-muted">
              Gesamt-Invest: {formatEuro(result.gesamtinvest)} | {Math.round(input.flaeche > 0 ? result.gesamtinvest / input.flaeche : 0).toLocaleString('de-DE')} €/m²
            </span>
          </div>

          {/* Card 2: Render Yield or Rent savings */}
          {mode === 'capital' ? (
            <div 
              className="glass-card print-card rounded-2xl p-4 flex flex-col justify-between border-l-4 border-indigo-400 cursor-help"
              title="Formel-Erklärung:&#10;- Bruttorendite = (Jahreskaltmiete / Kaufpreis) * 100&#10;- Nettorendite = (Jahreskaltmiete / Gesamtinvestition) * 100&#10;- Soll-Rendite = (Soll-Jahreskaltmiete inkl. Mietsteigerung / Kaufpreis) * 100"
            >
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider print-text-muted">Rendite (Brutto / Netto)</span>
              <div className="my-2">
                <span className={`text-lg sm:text-2xl font-black tracking-tight ${
                  result.bruttorendite >= 8 ? 'text-emerald-400 print-text-dark' : result.bruttorendite >= 7 ? 'text-amber-400 print-text-dark' : 'text-rose-455 print-text-dark'
                }`}>
                  {result.bruttorendite.toFixed(2).replace('.', ',')} %
                </span>
              </div>
              <span className="text-[9px] text-slate-500 print-text-muted">
                Netto: {result.nettorendite.toFixed(2).replace('.', ',')}% | Soll: {result.sollRendite.toFixed(2).replace('.', ',')}%
              </span>
            </div>
          ) : (
            <div className="glass-card print-card rounded-2xl p-4 flex flex-col justify-between border-l-4 border-emerald-500">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider print-text-muted">Miet-Ersparnis (mtl.)</span>
              <div className="my-2">
                <span className="text-lg sm:text-2xl font-black text-emerald-455 print-text-dark tracking-tight">
                  {formatEuro(result.mieteMonatlich)}
                </span>
              </div>
              <span className="text-[9px] text-slate-500 print-text-muted">Eingesparte Kaltmiete</span>
            </div>
          )}

          {/* Card 3: Purchase Factor or Bank Rate */}
          {mode === 'capital' ? (
            <div 
              className="glass-card print-card rounded-2xl p-4 flex flex-col justify-between border-l-4 border-slate-700 cursor-help"
              title="Formel-Erklärung:&#10;- Brutto-Faktor = Kaufpreis / Jahreskaltmiete&#10;- Netto-Faktor = Gesamtinvestition / Jahreskaltmiete"
            >
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider print-text-muted">Faktor (Brutto / Netto)</span>
              <div className="my-2">
                <span className="text-lg sm:text-2xl font-black text-white print-text-dark tracking-tight">
                  {result.kaufpreisfaktor.toFixed(2).replace('.', ',')}x
                </span>
              </div>
              <span className="text-[9px] text-slate-500 print-text-muted">
                Netto-Faktor: {result.nettofaktor.toFixed(2).replace('.', ',')}x
              </span>
            </div>
          ) : (
            <div className="glass-card print-card rounded-2xl p-4 flex flex-col justify-between border-l-4 border-indigo-400">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider print-text-muted">Monatliche Bankrate</span>
              <div className="my-2">
                <span className="text-lg sm:text-2xl font-black text-white print-text-dark tracking-tight">
                  {formatEuro(result.rateMonatlich)}
                </span>
              </div>
              <span className="text-[9px] text-slate-500 print-text-muted">
                Zins: {input.zins}% | Tilgung: {input.tilgung}%
              </span>
            </div>
          )}

          {/* Card 4: Net Cashflow or Fiktive Warmmiete */}
          {mode === 'capital' ? (
            <div 
              className={`glass-card print-card rounded-2xl p-4 flex flex-col justify-between border-l-4 cursor-help ${
                result.cashflowNachSteuern >= 0 ? 'border-emerald-500' : 'border-rose-500'
              }`}
              title="Formel-Erklärung:&#10;- Cashflow (nach Steuern) = Kaltmiete - Bankrate (Zins & Tilgung) - Hausgeld/Bewirtschaftung - Instandhaltungsrücklagen - Steuereffekt (Ueberschuss * Steuersatz)"
            >
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider print-text-muted">Cashflow (nach Steuern)</span>
              <div className="my-2">
                <span className={`text-lg sm:text-2xl font-black tracking-tight ${
                  result.cashflowNachSteuern >= 0 ? 'text-emerald-400 print-text-dark' : 'text-rose-400 print-text-dark'
                }`}>
                  {result.cashflowNachSteuern >= 0 ? '+' : ''} {formatEuro(result.cashflowNachSteuern)}
                </span>
              </div>
              <span className="text-[9px] text-slate-500 print-text-muted truncate">
                {result.steuereffektMonatlich < 0
                  ? `Inkl. ${formatEuro(Math.abs(result.steuereffektMonatlich))} mtl. Steuervorteil`
                  : `Zzgl. ${formatEuro(result.steuereffektMonatlich)} mtl. Einkommensteuer`}
              </span>
            </div>
          ) : (
            <div className="glass-card print-card rounded-2xl p-4 flex flex-col justify-between border-l-4 border-slate-700">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider print-text-muted">Fiktive Warmmiete</span>
              <div className="my-2">
                <span className="text-lg sm:text-2xl font-black text-white print-text-dark tracking-tight">
                  {formatEuro(result.fiktiveWarmmiete)}
                </span>
              </div>
              <span className="text-[9px] text-slate-500 print-text-muted">
                Rate + Hausgeld (ohne Rücklage)
              </span>
            </div>
          )}

          {/* Card 5: Purchase Price per m² */}
          <div 
            className="glass-card print-card rounded-2xl p-4 flex flex-col justify-between border-l-4 border-indigo-400 cursor-help"
            title="Formel-Erklärung:&#10;- Kaufpreis / m² = Reiner Kaufpreis / Gesamt-Wohnfläche"
          >
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider print-text-muted">Kaufpreis / m²</span>
            <div className="my-2">
              <span className="text-lg sm:text-2xl font-black text-indigo-400 print-text-dark tracking-tight">
                {formatEuro(input.flaeche > 0 ? input.kaufpreis / input.flaeche : 0)}
              </span>
            </div>
            <span className="text-[9px] text-slate-500 print-text-muted">
              Exkl. Nebenkosten & Sanierung
            </span>
          </div>

        </div>

        {/* Core Layout Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Panel: Inputs & Map & Taxes (6 Columns on large screen) */}
          <div className="lg:col-span-6 space-y-6">
            <div className="no-print">
              <PropertyInputs
                input={input}
                onChange={setInput}
                onSetDemo={handleSetDemo}
              />
            </div>
          </div>

          {/* Right Panel: Analysis Widgets (6 Columns, or 12 in print) */}
          <div className="lg:col-span-6 print:col-span-12 space-y-6">
            {/* Cost, Liquidity, Debt trajcetory Charts */}
            <DashboardCharts
              result={result}
              kaufpreis={input.kaufpreis}
              sanierung={input.sanierung}
              zinsPercent={input.zins}
              tilgungPercent={input.tilgung}
              mieteM2={input.mieteM2}
            />

            {/* Objekt-Steckbrief (Fact Sheet) - Displays critical qualitative/quantitative aspects */}
            <div className="glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-4">
              <div className="flex items-center space-x-2 text-indigo-400">
                <Building2 className="w-4.5 h-4.5" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200">Objekt-Steckbrief</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {/* 1. Objekttyp */}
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
                
                {/* 2. Wohnfläche */}
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Wohnfläche</span>
                  <span className="font-bold text-white text-xs">{input.flaeche.toLocaleString('de-DE')} m²</span>
                </div>

                {/* 3. Grundstücksfläche */}
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Grundstück</span>
                  <span className="font-bold text-white text-xs">{input.grundstuecksflaeche.toLocaleString('de-DE')} m²</span>
                </div>

                {/* 4. Baujahr */}
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Baujahr</span>
                  <span className="font-bold text-white text-xs">{input.baujahr}</span>
                </div>

                {/* 5. Zustand */}
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1 col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Zustand</span>
                  <span className="font-bold text-white text-xs truncate" title={input.zustand}>{input.zustand}</span>
                </div>

                {/* 6. Einrichtung */}
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1 col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Einrichtung</span>
                  <span className="font-bold text-white text-xs truncate" title={input.einrichtung}>{input.einrichtung}</span>
                </div>

                {/* 7. Energieklasse */}
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Effizienz</span>
                  <span className="font-bold text-white text-xs">Klasse {result.energyClass}</span>
                </div>

                {/* 8. Energieträger */}
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Energieträger</span>
                  <span className="font-bold text-white text-xs truncate" title={input.energietraeger}>{input.energietraeger}</span>
                </div>

                {/* 9. Heizungsart */}
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Heizungsart</span>
                  <span className="font-bold text-white text-xs truncate" title={input.heizungsart}>{input.heizungsart}</span>
                </div>

                {/* 10. Energiebedarf */}
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Energiebedarf</span>
                  <span className="font-bold text-white text-xs truncate" title={`${input.energiebedarf} kWh/(m²a)`}>
                    {input.energiebedarf.toLocaleString('de-DE')} kWh/(m²a)
                  </span>
                </div>

                {/* 11. Wohneinheiten */}
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Wohneinheiten</span>
                  <span className="font-bold text-white text-xs">{input.wohneinheiten} WE</span>
                </div>

                {/* 12. Bauweise */}
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Bauweise</span>
                  <span className="font-bold text-white text-xs truncate" title={input.bauweise}>{input.bauweise}</span>
                </div>

                {/* 13. Inventar */}
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 flex flex-col justify-between space-y-1 col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Inventar</span>
                  <span className="font-bold text-white text-xs truncate" title={input.inventar}>{input.inventar}</span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Interactive Price Sensitivity Analysis (Full Width) */}
        {mode === 'capital' && (
          <PriceSensitivityTable
            kaufpreis={input.kaufpreis}
            flaeche={input.flaeche}
            mieteM2={input.mieteM2}
            onSelectKaufpreis={(newPrice) => setInput({ ...input, kaufpreis: newPrice })}
          />
        )}

        {/* Micro-Location Map and POI distances (Full Width) */}
        <LocationMap
          adresse={input.adresse}
        />

        {/* Steuern & Abschreibung (AfA) Card with 15% Limit details (Full Width) */}
        {mode === 'capital' && (
          <div className="glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-4">
            <div className="flex items-center space-x-2 text-indigo-400">
              <Landmark className="w-4.5 h-4.5" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200">Steuern & Abschreibung (AfA)</h3>
            </div>
            
            {/* 2-Column inner grid: AfA on left, 15%-Limit on right */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Section A: AfA Calculation */}
              <div className="space-y-2 text-xs">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Lineare Gebäude-AfA</h4>
                <div className="space-y-2.5">
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-400">Gebäudewert (Anteil):</span>
                    <span className="font-semibold text-white">{formatEuro(result.gebaeudewert)}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-400">AfA-Bemessungsgrundlage:</span>
                    <span className="font-semibold text-white">{formatEuro(result.afaBemessungsgrundlage)}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-400">Bodenwert (Anteil):</span>
                    <span className="font-semibold text-white">{formatEuro(result.bodenwert)}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-400">Abschreibung p.a. ({result.afaQuote}%):</span>
                    <span className="font-semibold text-indigo-400">{formatEuro(result.afaPa)}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-400">Gebäude-Nebenkosten:</span>
                    <span className="font-semibold text-white">{formatEuro(result.anteiligeNebenkostenGebaeude)}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span className="text-slate-400">Abschreibung monatlich:</span>
                    <span className="font-semibold text-indigo-400">{formatEuro(result.afaMonatlich)} / mtl.</span>
                  </div>
                </div>
              </div>

              {/* Section B: 15% Herstellungsnahe Kosten Rule */}
              <div className="space-y-3 text-xs border-t md:border-t-0 md:border-l md:border-slate-850 pt-3.5 md:pt-0 md:pl-6">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Anschaffungsnahe Herstellungskosten (§ 6 Abs. 1 Nr. 1a EStG)
                </h4>
                
                <div 
                  className="bg-slate-950/45 p-3 rounded-xl border border-slate-900 space-y-2 cursor-help"
                  title="Berechnung:&#10;- Netto = Sanierungskosten ohne MwSt. (steuerlich maßgebend)&#10;- Brutto = Sanierungskosten inkl. 19% MwSt.&#10;&#10;In den ersten 3 Jahren nach Erwerb dürfen Instandsetzungsarbeiten 15% des Gebäudewerts nicht überschreiten, andernfalls müssen sie über 50 Jahre abgeschrieben werden."
                >
                  {/* Header Row */}
                  <div className="grid grid-cols-3 text-[9px] font-bold text-slate-555 uppercase tracking-wider pb-1 border-b border-slate-900">
                    <span>Kategorie</span>
                    <span className="text-right">Netto</span>
                    <span className="text-right">Brutto (MwSt)</span>
                  </div>

                  {/* 15% Limit Row */}
                  <div className="grid grid-cols-3 pt-1">
                    <span className="text-slate-400">15%-Limit:</span>
                    <span className="font-semibold text-slate-200 text-right">{formatEuro(result.tax15PercentLimit)}</span>
                    <span className="font-semibold text-slate-350 text-right">{formatEuro(result.tax15PercentLimit * 1.19)}</span>
                  </div>

                  {/* Planned Sanierung Row */}
                  <div className="grid grid-cols-3">
                    <span className="text-slate-400">Sanierung:</span>
                    <span className="font-semibold text-slate-200 text-right">{formatEuro(result.sanierung / 1.19)}</span>
                    <span className="font-semibold text-slate-200 text-right">{formatEuro(result.sanierung)}</span>
                  </div>

                  {/* Buffer / Excess Row */}
                  <div className="grid grid-cols-3 border-t border-slate-900 pt-1.5 mt-1">
                    <span className="text-slate-455">{result.hasTaxTrap ? 'Überhang:' : 'Puffer:'}</span>
                    <span className={`font-extrabold text-right ${result.hasTaxTrap ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {formatEuro(Math.abs(result.tax15PercentLimit - (result.sanierung / 1.19)))}
                    </span>
                    <span className={`font-extrabold text-right ${result.hasTaxTrap ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {formatEuro(Math.abs((result.tax15PercentLimit * 1.19) - result.sanierung))}
                    </span>
                  </div>
                </div>

                <div className={`p-3 rounded-xl border text-[10.5px] leading-relaxed flex items-start space-x-2 ${
                  result.hasTaxTrap 
                    ? 'bg-rose-500/10 border-rose-500/20 text-rose-350'
                    : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-350'
                }`}>
                  <span className="text-base shrink-0 mt-0.5">{result.hasTaxTrap ? '⚠️' : '✅'}</span>
                  <span>
                    {result.hasTaxTrap 
                      ? `Die Sanierungskosten überschreiten das 15%-Limit des Gebäudewerts innerhalb der ersten 3 Jahre nach Kauf. Die Kosten können NICHT sofort als Werbungskosten abgezogen werden, sondern müssen über 50 Jahre linear abgeschrieben werden.`
                      : `Die Sanierungskosten liegen innerhalb der ersten 3 Jahre nach Kauf unter dem 15%-Limit. Du kannst die gesamten Sanierungskosten sofort voll steuerlich als Werbungskosten geltend machen!`
                    }
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Full Width bottom section for wide tables and detailed results */}
        {mode === 'capital' && (
          <div className="space-y-6 mt-6">
            
            {/* 1. Wide Rental Table */}
            <RentBreakdownTable
              result={result}
              flaeche={input.flaeche}
              mieteM2={input.mieteM2}
            />

            {/* 2. Side-by-side Projections and Regulation cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Left card: Erhöhungsspielraum */}
              <RentPotentialAndSimulation
                result={result}
                mieteM2={input.mieteM2}
                kappungsgrenze={input.kappungsgrenze}
              />

              {/* Right card: Regulierung & Kappungsgrenze */}
              <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 text-indigo-400 mb-2">
                    <TrendingDown className="w-5 h-5 animate-pulse" />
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
                      Die Kappungsgrenze nach § 558 BGB beschränkt Mieterhöhungen auf Bestandsmieten innerhalb von 3 Jahren. In Gebieten mit angespanntem Wohnungsmarkt (z.B. Bochum) ist die Erhöhung gesetzlich auf maximal 15% gedeckelt.
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* 3. Opportunities & Risks SWOT Analysis (Full Width) */}
        <div className="mt-6">
          <RiskAnalysis
            result={result}
            mode={mode}
          />
        </div>

        {/* 4. Final KI-Kaufbewertung & Fazit (Full Width) */}
        <div className="mt-6">
          <KIEvaluationConclusion
            result={result}
            mode={mode}
          />
        </div>

        {/* Print Export Footer for Page margins */}
        <div className="hidden print:block text-center text-[10px] text-slate-550 border-t border-slate-300 pt-6 mt-6">
          Erstellt mit Immo-Check Immobilienbewertungs-Plattform. Alle Berechnungen sind Richtwerte.
        </div>

      </main>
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
