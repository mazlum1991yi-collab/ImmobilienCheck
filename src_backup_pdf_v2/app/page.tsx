'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  CreditCard, 
  Sparkles, 
  Building2, 
  X, 
  AlertTriangle, 
  TrendingUp, 
  ChevronDown, 
  ChevronUp, 
  FileCheck2, 
  Scale, 
  Landmark,
  Compass
} from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const { isLoggedIn, userEmail, logout, register, purchasePackageSimulate } = useAuth();
  
  // Checkout & Auth states
  const [showCheckout, setShowCheckout] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [selectedPackage, setSelectedPackage] = useState<{ name: string; price: number; credits: number } | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);

  // FAQ Accordion states
  const [faqOpen, setFaqOpen] = useState<{ [key: number]: boolean }>({
    0: true,
    1: false,
    2: false,
    3: false,
    4: false,
  });

  // Active tab in sample analysis mockup
  const [activePreviewTab, setActivePreviewTab] = useState<'overview' | 'finance' | 'location' | 'docs' | 'risks'>('overview');
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const trackEvent = (eventName: string, metadata?: any) => {
    console.log(`[Event Tracked]: ${eventName}`, metadata || {});
  };

  const toggleFaq = (index: number) => {
    trackEvent('faq_opened', { index });
    setFaqOpen(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const packages = [
    {
      name: 'Basic-Check',
      description: 'Einmalige, präzise Prüfung von einem Objekt',
      price: 14.99,
      credits: 1,
      popular: false,
      features: [
        '1 vollständige Immobilienanalyse',
        'Kaufpreis-, Rendite- & Lageanalyse',
        'SWOT-Analyse (Chancen & Risiken)',
        'Live-Dashboard'
      ]
    },
    {
      name: 'Premium-Check',
      description: 'Der Standard für aktive Immobilienkäufer',
      price: 24.99,
      credits: 2,
      popular: true,
      features: [
        '2 vollständige Immobilienanalysen',
        'Alles aus Basic plus:',
        'PDF-Berichtsexport',
        'Dokumentenanalyse & Due Diligence',
        'Automatische Makler-Fragen'
      ]
    },
    {
      name: 'Pro-Check',
      description: 'Für Investoren mit mehreren Kaufkandidaten',
      price: 29.99,
      credits: 3,
      popular: false,
      features: [
        '3 vollständige Immobilienanalysen',
        'Alles aus Premium plus:',
        'Priorisierter E-Mail-Support'
      ]
    }
  ];

  const handleBuyClick = (pkg: typeof packages[0]) => {
    trackEvent('package_selected', { name: pkg.name });
    trackEvent('checkout_started', { name: pkg.name });
    setSelectedPackage(pkg);
    setEmailInput(userEmail || '');
    if (isLoggedIn) {
      setShowCheckout(true);
    } else {
      setAuthMode('register');
      setShowAuthModal(true);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || passwordInput.length < 6) {
      alert('Bitte fülle alle Felder korrekt aus (Passwort min. 6 Zeichen).');
      return;
    }

    if (authMode === 'register') {
      const startingCredits = selectedPackage ? selectedPackage.credits : 0;
      await register(emailInput, startingCredits);
      setShowAuthModal(false);
      
      if (selectedPackage) {
        setShowCheckout(true);
      } else {
        router.push('/dashboard');
      }
    } else {
      await register(emailInput, 3); // Free test user gets 3 analyses
      setShowAuthModal(false);
      router.push('/dashboard');
    }
  };

  const handleStripeCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackage) return;

    setProcessingPayment(true);
    try {
      await purchasePackageSimulate(selectedPackage.name, selectedPackage.price);
      trackEvent('checkout_completed', { name: selectedPackage.name });
      alert(`Zahlung von ${selectedPackage.price.toFixed(2)} € für das Paket "${selectedPackage.name}" war erfolgreich!`);
      setShowCheckout(false);
      router.push('/dashboard');
    } catch (err: any) {
      alert('Zahlungsfehler: ' + err.message);
    } finally {
      setProcessingPayment(false);
    }
  };

  const handleDemoClick = () => {
    trackEvent('sample_analysis_viewed', { mode: 'interactive_demo' });
    router.push('/dashboard?demo=true');
  };

  return (
    <div className="flex-1 flex flex-col relative bg-slate-950 text-slate-100 selection:bg-indigo-500/20 selection:text-indigo-200 animate-fadeIn">
      
      {/* Stripe-like high-end glowing background nodes */}
      <div className="absolute top-0 left-[20%] w-[600px] h-[600px] bg-[radial-gradient(circle,_rgba(99,91,255,0.05)_0%,_transparent_70%)] pointer-events-none z-0" />
      <div className="absolute top-[40%] right-[10%] w-[500px] h-[500px] bg-[radial-gradient(circle,_rgba(16,185,129,0.02)_0%,_transparent_70%)] pointer-events-none z-0" />

      {/* 1. Header (Sticky) */}
      <header className="no-print border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => router.push('/')}>
            <div className="w-8.5 h-8.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-indigo-400 font-black text-sm shadow-inner shadow-white/5">
              I
            </div>
            <div>
              <span className="text-sm font-black tracking-tight text-white uppercase">Immo<span className="text-[#635BFF]">-Check</span></span>
              <span className="text-[9px] block text-slate-500 font-bold uppercase tracking-widest leading-none mt-0.5">Analytic Engine</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6 text-xs font-bold text-slate-400">
            <button 
              onClick={() => {
                trackEvent('navigation_clicked', { link: 'how-it-works' });
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hover:text-white transition cursor-pointer bg-transparent border-0 font-bold text-slate-400"
            >
              So funktioniert es
            </button>
            <button 
              onClick={() => {
                trackEvent('navigation_clicked', { link: 'sample-analysis' });
                document.getElementById('sample-analysis')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hover:text-white transition cursor-pointer bg-transparent border-0 font-bold text-slate-400"
            >
              Beispielanalyse
            </button>
            <button 
              onClick={() => {
                trackEvent('navigation_clicked', { link: 'pricing' });
                document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hover:text-white transition cursor-pointer bg-transparent border-0 font-bold text-slate-400"
            >
              Pakete
            </button>
            <button 
              onClick={() => {
                trackEvent('navigation_clicked', { link: 'faq' });
                document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hover:text-white transition cursor-pointer bg-transparent border-0 font-bold text-slate-400"
            >
              FAQ
            </button>
          </nav>

          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <div className="relative">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => router.push('/dashboard')}
                    className="bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs py-2 px-4.5 rounded-xl transition border border-slate-850 cursor-pointer shadow-sm"
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="w-8.5 h-8.5 rounded-xl bg-slate-900 border border-slate-850 flex items-center justify-center text-indigo-400 hover:text-white hover:border-slate-700 transition cursor-pointer"
                  >
                    <Building2 className="w-4 h-4" />
                  </button>
                </div>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-[#020617] border border-slate-850 rounded-2xl p-2 shadow-2xl z-50 text-left">
                    <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider px-3 py-1.5 truncate">{userEmail}</span>
                    <button
                      onClick={() => {
                        logout();
                        setUserMenuOpen(false);
                      }}
                      className="w-full text-left text-xs font-bold text-rose-400 hover:text-rose-350 hover:bg-rose-500/5 px-3 py-2 rounded-xl transition mt-1 cursor-pointer"
                    >
                      Abmelden
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setShowAuthModal(true);
                  }}
                  className="text-xs font-bold text-slate-400 hover:text-white transition cursor-pointer bg-transparent border-0 font-bold"
                >
                  Anmelden
                </button>
                <button
                  onClick={() => {
                    trackEvent('hero_cta_clicked', { source: 'header' });
                    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="bg-[#635BFF] hover:bg-[#5249f0] text-white font-black text-xs py-2 px-4 rounded-xl transition shadow-lg shadow-indigo-650/10 cursor-pointer"
                >
                  Immobilie prüfen
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. Hero-Bereich */}
      <section className="max-w-7xl w-full mx-auto px-6 pt-16 pb-16 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left: Copywriting */}
        <div className="lg:col-span-5 text-left space-y-6">
          <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest block">
            Vollständige Immobilienanalyse ab 14,99 €
          </span>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.05] max-w-xl">
            Prüfe eine Immobilie, bevor du zu viel bezahlst.
          </h1>

          <p className="text-slate-400 text-sm leading-relaxed max-w-lg">
            Lade das Exposé hoch und erhalte eine vollständige Analyse von Kaufpreis, Rendite, Finanzierung, Lage, Dokumenten und Risiken.
          </p>

          {/* Three core bullet benefits */}
          <div className="space-y-2.5 pt-1 text-xs text-slate-300 font-semibold">
            <div className="flex items-center space-x-2.5">
              <span className="text-[#635BFF]">✔</span>
              <span>Fairen Kaufpreis und Verhandlungsspielraum erkennen</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <span className="text-[#635BFF]">✔</span>
              <span>Echten monatlichen Cashflow berechnen</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <span className="text-[#635BFF]">✔</span>
              <span>Dokumenten-, Sanierungs- und Standortrisiken aufdecken</span>
            </div>
          </div>

          <div className="pt-3.5 space-y-2">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <button
                onClick={() => {
                  trackEvent('hero_cta_clicked', { source: 'hero' });
                  document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto bg-[#635BFF] hover:bg-[#5249f0] text-white font-black py-3.5 px-8 rounded-2xl transition duration-200 text-xs shadow-lg shadow-indigo-650/15 cursor-pointer text-center"
              >
                Immobilie jetzt prüfen
              </button>
              <button
                onClick={() => {
                  trackEvent('sample_analysis_viewed', { source: 'hero' });
                  document.getElementById('sample-analysis')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto bg-slate-900 border border-slate-850 hover:border-slate-800 text-slate-300 hover:text-white font-bold py-3.5 px-8 rounded-2xl transition text-xs cursor-pointer text-center"
              >
                Beispielanalyse ansehen
              </button>
            </div>
            <span className="block text-[10px] text-slate-500 font-semibold">
              Ab 14,99 € · Einmalzahlung · Kein Abo
            </span>
          </div>

          <div className="text-[10px] text-slate-500 border-t border-slate-900 pt-3 max-w-sm font-medium">
            Deine Daten werden geschützt verarbeitet. Keine automatische Vertragsverlängerung.
          </div>
        </div>

        {/* Right: Dashboard Mockup */}
        <div className="lg:col-span-7 relative">
          <div className="bg-slate-900/40 rounded-3xl p-3 border border-slate-900 shadow-2xl relative overflow-hidden">
            <div className="bg-[#020617] border border-slate-850/80 rounded-2xl p-5 space-y-4 text-[10.5px] leading-normal text-slate-400">
              
              <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                <div>
                  <h4 className="font-black text-white text-xs">Mühlental 1+3</h4>
                  <span className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wider">ETW • 170 m² • Baujahr 1904</span>
                </div>
                <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-lg">
                  Kaufpreis: 250.000 €
                </span>
              </div>

              {/* 4 Mock KPIs grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-900/20 p-2.5 rounded-xl border border-slate-900 flex flex-col justify-between h-16">
                  <span className="text-[8.5px] text-slate-500 uppercase tracking-wider font-bold">Investment Score</span>
                  <span className="text-xs font-black text-white">84 / 100</span>
                  <span className="text-[7.5px] text-emerald-450">🟢 Gut</span>
                </div>
                <div className="bg-slate-900/20 p-2.5 rounded-xl border border-slate-900 flex flex-col justify-between h-16">
                  <span className="text-[8.5px] text-slate-500 uppercase tracking-wider font-bold">Fairer Marktwert</span>
                  <span className="text-xs font-black text-indigo-400">238.000 €</span>
                  <span className="text-[7.5px] text-slate-500">Mischschätzung</span>
                </div>
                <div className="bg-slate-900/20 p-2.5 rounded-xl border border-slate-900 flex flex-col justify-between h-16">
                  <span className="text-[8.5px] text-slate-500 uppercase tracking-wider font-bold">Netto-Cashflow</span>
                  <span className="text-xs font-black text-rose-400">-141 € / mtl.</span>
                  <span className="text-[7.5px] text-slate-500">Vor Steuern</span>
                </div>
                <div className="bg-slate-900/20 p-2.5 rounded-xl border border-slate-900 flex flex-col justify-between h-16">
                  <span className="text-[8.5px] text-slate-500 uppercase tracking-wider font-bold">Nettorendite</span>
                  <span className="text-xs font-black text-indigo-400">3,55 % p.a.</span>
                  <span className="text-[7.5px] text-slate-500">Ist-Miete</span>
                </div>
              </div>

              {/* Warnings and decision */}
              <div className="space-y-2">
                <div className="bg-rose-500/5 border border-rose-500/10 p-3 rounded-xl flex items-start space-x-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold text-[8.5px] uppercase tracking-wide text-rose-400">Wichtigste Warnung</span>
                    <p className="text-[9.5px] text-slate-300 mt-0.5 leading-relaxed font-medium">
                      GEG-Nachrüstpflicht: Die Heizungsanlage (Baujahr 1994) entspricht den Vorgaben nicht mehr und muss nach Eigentumswechsel energetisch erneuert werden.
                    </p>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-900 p-2.5 rounded-xl text-center text-xs font-extrabold text-slate-200">
                  Kaufempfehlung: <span className="text-amber-400">PRÜFEN (Risiken vorhanden)</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* 3. Trust- und Nutzenleiste */}
      <section className="border-t border-slate-900 bg-slate-950/60 py-7 no-print relative z-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <span className="text-xs font-black text-white block">Einmalzahlung statt Abo</span>
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold block">Keine Folgekosten</span>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-black text-white block">Ergebnis in wenigen Minuten</span>
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold block">Schnelle KI-Auswertung</span>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-black text-white block">Kapitalanlage &amp; Eigennutzung</span>
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold block">Individuell anpassbar</span>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-black text-white block">Analyse als PDF exportierbar</span>
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold block">Perfekt für Verhandlungen</span>
          </div>
        </div>
      </section>

      {/* 4. Das konkrete Ergebnis */}
      <section className="max-w-7xl w-full mx-auto px-6 py-20 space-y-14 relative z-10 text-center border-t border-slate-900">
        <div className="space-y-3.5 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Alles, was du vor dem Kauf wissen musst.</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Immo-Check bewertet alle Aspekte der Immobilie und fasst sie in verständlichen Auswertungen zusammen.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto text-left">
          
          <div className="bg-slate-900/10 border border-slate-900 p-5 rounded-3xl space-y-3">
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl w-fit border border-indigo-500/20">
              <Scale className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-black uppercase tracking-wider text-white">1. Kaufpreisbewertung</h3>
            <p className="text-[11.5px] text-slate-400 leading-relaxed font-semibold">
              Erkenne, ob der Angebotspreis fair ist und wie hoch dein realistischer Verhandlungsspielraum ausfällt.
            </p>
            <span className="text-[9.5px] text-indigo-400 font-bold block pt-1">
              Ergebnis: Konkreter fairer Marktwert und Preisgrenzen für deine Kaufentscheidung.
            </span>
          </div>

          <div className="bg-slate-900/10 border border-slate-900 p-5 rounded-3xl space-y-3">
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl w-fit border border-indigo-500/20">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-black uppercase tracking-wider text-white">2. Rendite und Cashflow</h3>
            <p className="text-[11.5px] text-slate-400 leading-relaxed font-semibold">
              Erkenne, ob die Immobilie jeden Monat Geld bringt oder zusätzliches Kapital benötigt.
            </p>
            <span className="text-[9.5px] text-indigo-400 font-bold block pt-1">
              Ergebnis: Präzise Berechnung von Nettorendite und Netto-Cashflow nach allen Abzügen.
            </span>
          </div>

          <div className="bg-slate-900/10 border border-slate-900 p-5 rounded-3xl space-y-3">
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl w-fit border border-indigo-500/20">
              <Landmark className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-black uppercase tracking-wider text-white">3. Finanzierung</h3>
            <p className="text-[11.5px] text-slate-400 leading-relaxed font-semibold">
              Berechne deine monatliche Bankrate, Zins und Tilgung sowie die reale Belastung.
            </p>
            <span className="text-[9.5px] text-indigo-400 font-bold block pt-1">
              Ergebnis: Verwertbare Zins- und Tilgungspläne für deine Finanzierungsbestätigung.
            </span>
          </div>

          <div className="bg-slate-900/10 border border-slate-900 p-5 rounded-3xl space-y-3">
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl w-fit border border-indigo-500/20">
              <Compass className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-black uppercase tracking-wider text-white">4. Lage und Markt</h3>
            <p className="text-[11.5px] text-slate-400 leading-relaxed font-semibold">
              Bewerte Vermietbarkeit, Nahversorgung, ÖPNV-Anbindung und Standortrisiken.
            </p>
            <span className="text-[9.5px] text-indigo-400 font-bold block pt-1">
              Ergebnis: Automatischer Lage-Score und POI-Distanzberechnungen für optimale Vermietbarkeit.
            </span>
          </div>

          <div className="bg-slate-900/10 border border-slate-900 p-5 rounded-3xl space-y-3">
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl w-fit border border-indigo-500/20">
              <FileCheck2 className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-black uppercase tracking-wider text-white">5. Dokumente und Risiken</h3>
            <p className="text-[11.5px] text-slate-400 leading-relaxed font-semibold">
              Prüfe Dokumente auf Klauseln, fehlende Angaben und gesetzliche Nachrüstpflichten.
            </p>
            <span className="text-[9.5px] text-indigo-400 font-bold block pt-1">
              Ergebnis: Risikobericht und automatisch generierter Fragenkatalog für den Makler.
            </span>
          </div>

          <div className="bg-slate-900/10 border border-slate-900 p-5 rounded-3xl space-y-3">
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl w-fit border border-indigo-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-black uppercase tracking-wider text-white">6. Klare Kaufempfehlung</h3>
            <p className="text-[11.5px] text-slate-400 leading-relaxed font-semibold">
              Erhalte ein strukturiertes KI-Fazit und einen leicht verständlichen Investment Score.
            </p>
            <span className="text-[9.5px] text-indigo-400 font-bold block pt-1">
              Ergebnis: Ein datenbasiertes Votum als verlässliche Entscheidungsgrundlage vor dem Kauf.
            </span>
          </div>

        </div>
      </section>

      {/* 5. Interaktive Beispielanalyse */}
      <section id="sample-analysis" className="max-w-7xl w-full mx-auto px-6 py-20 space-y-12 relative z-10 text-center border-t border-slate-900">
        <div className="space-y-3.5 max-w-2xl mx-auto">
          <span className="text-[9px] text-[#635BFF] font-black uppercase tracking-widest">PRODUKTVORSCHAU</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Das fertige Gutachten im Überblick</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Klicke dich durch die Tabs, um eine echte, realistische Beispielanalyse anzusehen (Beispielinhalt).
          </p>
        </div>

        {/* Tab buttons */}
        <div className="flex flex-wrap justify-center border-b border-slate-900 max-w-xl mx-auto gap-1 mb-6">
          {[
            { id: 'overview', label: 'Übersicht' },
            { id: 'finance', label: 'Finanzierung' },
            { id: 'location', label: 'Lage' },
            { id: 'docs', label: 'Dokumente' },
            { id: 'risks', label: 'Risiken' }
          ].map(t => {
            const isActive = activePreviewTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  trackEvent('sample_analysis_viewed', { tab: t.id });
                  setActivePreviewTab(t.id as any);
                }}
                className={`py-2.5 px-4.5 text-xs font-bold transition-all border-b-2 -mb-[2px] cursor-pointer ${
                  isActive 
                    ? 'border-indigo-500 text-white bg-indigo-500/5' 
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tabbed content box */}
        <div className="max-w-4xl mx-auto bg-[#020617] border border-slate-850 rounded-3xl p-6 text-left shadow-2xl relative">
          <div className="flex justify-between items-center border-b border-slate-900 pb-3 mb-4">
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Beispiel-Objekt</span>
              <h4 className="text-sm font-black text-white">Mühlental 1+3, 44809 Bochum</h4>
            </div>
            <span className="bg-slate-900 border border-slate-800 text-slate-300 text-[10px] px-2.5 py-1 rounded-xl font-bold">
              Kaufpreis: 250.000 € (1.389 € / m²)
            </span>
          </div>

          {/* Conditional content render based on activePreviewTab */}
          {activePreviewTab === 'overview' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Investment Score</span>
                  <span className="text-lg font-black text-white block mt-1">84 / 100</span>
                  <span className="text-[8px] text-emerald-450">🟢 Stabiler Deal mit solider Rendite</span>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Faire Marktbewertung</span>
                  <span className="text-lg font-black text-indigo-400 block mt-1">238.000 €</span>
                  <span className="text-[8px] text-slate-500">Mietwertschätzung</span>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Max. Kaufpreis</span>
                  <span className="text-lg font-black text-emerald-400 block mt-1">225.000 €</span>
                  <span className="text-[8px] text-slate-500">Für angestrebten Cashflow</span>
                </div>
              </div>

              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-900 space-y-2">
                <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">KI-Investmentfazit (Beispiel)</span>
                <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                  Das Objekt im Mühlental rechnet sich dank der soliden Mieteinnahmen grundsätzlich gut, der Angebotspreis liegt jedoch rund 5% über dem fairen Marktwert. Zwingende Sanierungsauflagen bezüglich der Dämmung (GEG) mindern die Nettoerträge. Eine Preisverhandlung um mindestens 12.000 € wird dringend empfohlen.
                </p>
              </div>
            </div>
          )}

          {activePreviewTab === 'finance' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Nettorendite</span>
                  <span className="text-lg font-black text-indigo-400 block mt-1">3,55 %</span>
                  <span className="text-[8px] text-slate-500 font-medium">Brutto: 9,07%</span>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Netto-Cashflow</span>
                  <span className="text-lg font-black text-rose-400 block mt-1">-141 € / mtl.</span>
                  <span className="text-[8px] text-slate-500 font-medium">Vor Steuern</span>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Monatliche Bankrate</span>
                  <span className="text-lg font-black text-white block mt-1">979 €</span>
                  <span className="text-[8px] text-slate-500 font-medium">Zins &amp; Tilgung</span>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Zinssatz</span>
                  <span className="text-lg font-black text-white block mt-1">3,85 %</span>
                  <span className="text-[8px] text-slate-500 font-medium">2,0% Tilgung</span>
                </div>
              </div>

              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-900">
                <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Finanzielle Einschätzung</span>
                <p className="text-xs text-slate-300 leading-relaxed mt-1 font-medium">
                  Durch das eingesetzte Eigenkapital von 50.000 € beläuft sich der Fremdkapitalbedarf auf 215.000 €. Aufgrund der laufenden Bewirtschaftungskosten ergibt sich vor Steuern ein monatlicher Tilgungsüberschuss, der durch Steuervergünstigungen (AfA) ausgeglichen werden kann.
                </p>
              </div>
            </div>
          )}

          {activePreviewTab === 'location' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                
                {/* Left Side: Stats and POIs (6 Columns) */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-900 space-y-2">
                    <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Lage-Kennzahlen</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-xl font-black text-white">78 / 100</span>
                      <span className="text-xs text-emerald-450 font-bold">🟢 Solide Mikrolage</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                      Die Lage zeichnet sich durch eine gute Anbindung und eine konstante Mietnachfrage aus. Leerstandsrisiko ist sehr gering.
                    </p>
                  </div>

                  <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-900 space-y-2.5 text-xs text-slate-300">
                    <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Entfernungen zu POIs</span>
                    <div className="flex justify-between border-b border-slate-900 pb-1 font-semibold">
                      <span>🚆 ÖPNV (U-Bahn)</span>
                      <span className="font-bold text-white">2 min (150m)</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900 pb-1 font-semibold">
                      <span>🛒 Supermarkt</span>
                      <span className="font-bold text-white">3 min (280m)</span>
                    </div>
                    <div className="flex justify-between pb-1 font-semibold">
                      <span>🚗 Autobahn-Anschluss</span>
                      <span className="font-bold text-white">4 min (1.8km)</span>
                    </div>
                  </div>
                </div>

                {/* Right Side: Google Maps Map (6 Columns) */}
                <div className="lg:col-span-6 min-h-[220px] rounded-2xl overflow-hidden border border-slate-900 relative bg-slate-950">
                  <iframe 
                    title="Objektlage Mühlental 1+3"
                    src="https://maps.google.com/maps?q=M%C3%BChlental%201%2B3,%20Bochum&t=&z=15&ie=UTF8&iwloc=&output=embed"
                    className="absolute inset-0 w-full h-full border-0 grayscale opacity-80 contrast-125 invert"
                    allowFullScreen
                    loading="lazy"
                  />
                  <div className="absolute bottom-2 left-2 bg-[#020617]/90 border border-slate-850 px-2.5 py-1 rounded-xl text-[9px] font-bold text-slate-300 pointer-events-none select-none">
                    📍 Mühlental 1+3, Bochum
                  </div>
                </div>

              </div>
            </div>
          )}

          {activePreviewTab === 'docs' && (
            <div className="space-y-4 animate-fadeIn font-semibold">
              <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Due Diligence Checklist</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 flex justify-between items-center">
                  <span className="text-slate-300">✓ Grundbuchauszug</span>
                  <span className="text-emerald-450 font-bold">Ausgelesen</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 flex justify-between items-center">
                  <span className="text-slate-300">✓ Energieausweis</span>
                  <span className="text-emerald-400 font-bold">Ausgelesen</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 flex justify-between items-center">
                  <span className="text-slate-300">✓ Mietverträge</span>
                  <span className="text-emerald-400 font-bold">Ausgelesen</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-rose-500/15 flex justify-between items-center">
                  <span className="text-slate-300">⚠️ Teilungserklärung</span>
                  <span className="text-amber-400 font-bold">Fehlt noch</span>
                </div>
              </div>
            </div>
          )}

          {activePreviewTab === 'risks' && (
            <div className="space-y-3 animate-fadeIn font-semibold">
              <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Erkannte Risiken &amp; Auflagen</span>
              
              <div className="bg-rose-500/5 border border-rose-500/10 p-3 rounded-2xl flex items-start space-x-3">
                <div className="p-1 rounded-lg bg-rose-500/10 text-rose-455 mt-0.5 shrink-0">
                  <AlertTriangle className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-extrabold text-slate-200 text-xs block">Gesetzliche Dämmungspflichten (GEG)</span>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    Nach Eigentumswechsel müssen laut GEG die obersten Geschossdecken gedämmt werden, da das Baujahr der Immobilie 1904 ist und keine Dämmung nachweisbar ist. Geschätzter Puffer: 8.500 €.
                  </p>
                </div>
              </div>

              <div className="bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-2xl flex items-start space-x-3">
                <div className="p-1 rounded-lg bg-emerald-500/10 text-emerald-450 mt-0.5 shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-extrabold text-slate-200 text-xs block">15%-Sanierungsgrenze (Steuerlich)</span>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    Die geplanten Instandhaltungskosten von 30.000 € liegen unter der kritischen 15%-Grenze des Gebäudewerts (exkl. Grundstück). Die Kosten sind sofort voll als Erhaltungsaufwand absetzbar.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Call to live demo */}
          <div className="border-t border-slate-900 pt-4 mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <span className="text-slate-500 font-semibold">Willst du die Berechnungen live testen?</span>
            <button
              onClick={handleDemoClick}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-black py-2 px-4.5 rounded-xl transition cursor-pointer text-center font-bold"
            >
              Vollständige interaktive Demo testen
            </button>
          </div>
        </div>
      </section>

      {/* 6. So funktioniert es */}
      <section id="how-it-works" className="max-w-7xl w-full mx-auto px-6 py-20 space-y-12 relative z-10 text-center border-t border-slate-900">
        <div className="space-y-3.5 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">So einfach funktioniert es</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            In drei Schritten von den Unterlagen zur fundierten Kaufentscheidung.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto text-left relative">
          <div className="bg-slate-900/10 border border-slate-900 p-6 rounded-3xl space-y-4">
            <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-indigo-400 font-bold text-xs">
              1
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Dokumente hochladen</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-semibold">
              Lade dein Exposé (PDF oder Bild) per Drag &amp; Drop hoch. Die KI liest alle relevanten Projektdaten automatisch aus.
            </p>
          </div>

          <div className="bg-slate-900/10 border border-slate-900 p-6 rounded-3xl space-y-4">
            <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-indigo-400 font-bold text-xs">
              2
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Daten prüfen</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-semibold">
              Kontrolliere die erfassten Werte und passe Annahmen wie Zins, Tilgung oder Sanierungsbedarf nach deinen Wünschen an.
            </p>
          </div>

          <div className="bg-slate-900/10 border border-slate-900 p-6 rounded-3xl space-y-4">
            <div className="w-9 h-9 rounded-xl bg-[#635BFF]/10 border border-[#635BFF]/25 flex items-center justify-center text-[#8680ff] font-bold text-xs">
              3
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Analyse erhalten</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-semibold">
              Dein fertiges Gutachten mit Score, Verhandlungsleitfaden und Risikobericht steht sofort für dich bereit.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Pakete */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 py-20 border-t border-slate-900 relative z-10 text-center">
        <div className="max-w-2xl mx-auto space-y-4 mb-14">
          <h2 className="text-3xl font-black text-white tracking-tight">Wähle deine Immobilienanalyse</h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed font-medium">
            Einmal zahlen. Kein Abo. Keine automatische Verlängerung.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-stretch text-left">
          
          {/* Basic-Check */}
          <div className="bg-slate-950 rounded-3xl p-6.5 flex flex-col justify-between border border-slate-900 hover:border-slate-850 transition duration-300">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white">Basic-Check</h3>
                <span className="text-[8.5px] font-bold text-slate-500 uppercase tracking-widest bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  Für 1 Objekt
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 font-semibold">Für einen schnellen ersten Check.</p>
              
              <div className="my-5">
                <span className="text-3xl font-black text-white">14,99 €</span>
                <span className="text-[8px] text-slate-500 block mt-1 uppercase font-bold tracking-wider">Einmalzahlung</span>
              </div>

              <ul className="space-y-3 text-xs text-slate-300 border-t border-slate-900 pt-4 font-semibold">
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>1 Immobilienanalyse</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>Kaufpreis-, Rendite- &amp; Lageanalyse</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>SWOT-Analyse</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>Live-Dashboard</span>
                </li>
              </ul>
            </div>

            <div className="mt-8">
              <button
                onClick={() => handleBuyClick(packages[0])}
                className="w-full font-black py-3 px-4 rounded-xl text-xs bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 transition duration-150 cursor-pointer text-center font-bold"
              >
                1 Immobilie prüfen
              </button>
            </div>
          </div>

          {/* Premium-Check */}
          <div className="bg-slate-950 rounded-3xl p-6.5 flex flex-col justify-between border border-[#635BFF] shadow-2xl shadow-indigo-650/5 relative hover:-translate-y-1 transition duration-300">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#635BFF] text-white text-[8.5px] font-black tracking-widest uppercase px-3 py-1 rounded-full border border-indigo-400/20 shadow-md">
              Empfohlen
            </div>

            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white">Premium-Check</h3>
                <span className="text-[8.5px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                  Für 2 Objekte
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 font-semibold">Für eine vollständige Kaufprüfung.</p>
              
              <div className="my-5">
                <span className="text-3.5xl font-black text-white">24,99 €</span>
                <span className="text-[8px] text-slate-500 block mt-1 uppercase font-bold tracking-wider">Einmalzahlung</span>
              </div>

              <ul className="space-y-3 text-xs text-slate-300 border-t border-slate-900 pt-4 font-semibold">
                <li className="text-[10px] text-slate-500 font-bold uppercase tracking-wider list-none -ml-1 pb-1">
                  Alles aus Basic plus:
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>PDF-Berichtsexport</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>Dokumentenanalyse &amp; Due Diligence</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>Automatische Makler-Fragen</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 space-y-2 text-center">
              <button
                onClick={() => handleBuyClick(packages[1])}
                className="w-full font-black py-3 px-4 rounded-xl text-xs bg-[#635BFF] hover:bg-[#5249f0] text-white transition duration-150 cursor-pointer text-center font-bold"
              >
                Premium-Check wählen
              </button>
              <span className="block text-[9px] text-slate-500 font-bold">12,50 € je Analyse</span>
            </div>
          </div>

          {/* Pro-Check */}
          <div className="bg-slate-950 rounded-3xl p-6.5 flex flex-col justify-between border border-slate-900 hover:border-slate-850 transition duration-300">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white">Pro-Check</h3>
                <span className="text-[8.5px] font-bold text-slate-500 uppercase tracking-widest bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  Für 3 Objekte
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 font-semibold">Für mehrere Kaufkandidaten.</p>
              
              <div className="my-5">
                <span className="text-3.5xl font-black text-white">29,99 €</span>
                <span className="text-[8px] text-slate-500 block mt-1 uppercase font-bold tracking-wider">Einmalzahlung</span>
              </div>

              <ul className="space-y-3 text-xs text-slate-300 border-t border-slate-900 pt-4 font-semibold">
                <li className="text-[10px] text-slate-500 font-bold uppercase tracking-wider list-none -ml-1 pb-1">
                  Alles aus Premium plus:
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>3 Immobilienanalysen</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>Priorisierter E-Mail-Support</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 space-y-2 text-center">
              <button
                onClick={() => handleBuyClick(packages[2])}
                className="w-full font-black py-3 px-4 rounded-xl text-xs bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 transition duration-150 cursor-pointer text-center font-bold"
              >
                3 Immobilien prüfen
              </button>
              <span className="block text-[9px] text-slate-500 font-bold">10,00 € je Analyse</span>
            </div>
          </div>

        </div>
      </section>

      {/* 8. Objection Handler */}
      <section className="max-w-7xl w-full mx-auto px-6 py-20 space-y-12 relative z-10 text-center border-t border-slate-900">
        <div className="space-y-3.5 max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Warum nicht einfach Excel oder ein Online-Rechner?</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Online-Renditerechner greifen oft zu kurz. Immo-Check bietet entscheidende Vorteile für deine Prüfung:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto text-left">
          
          <div className="bg-slate-900/10 p-5.5 rounded-3xl border border-slate-900 space-y-3">
            <span className="text-xs font-bold text-white uppercase tracking-wider block">Zusammenhängende Analyse</span>
            <p className="text-[11.5px] text-slate-400 leading-relaxed font-semibold">
              Excel berechnet nur isolierte Renditen. Immo-Check verknüpft Kaufpreis, Finanzierung, Mikrolage und Dokumentenrisiken direkt in einem einzigen System.
            </p>
          </div>

          <div className="bg-slate-900/10 p-5.5 rounded-3xl border border-slate-900 space-y-3">
            <span className="text-xs font-bold text-white uppercase tracking-wider block">Weniger manuelle Arbeit</span>
            <p className="text-[11.5px] text-slate-400 leading-relaxed font-semibold">
              Statt Daten stundenlang abzutippen, übernimmt unsere KI die wichtigsten Eckdaten deines Exposés und deiner Dokumente in wenigen Sekunden.
            </p>
          </div>

          <div className="bg-slate-900/10 p-5.5 rounded-3xl border border-slate-900 space-y-3">
            <span className="text-xs font-bold text-white uppercase tracking-wider block">Nachvollziehbare Entscheidung</span>
            <p className="text-[11.5px] text-slate-400 leading-relaxed font-semibold">
              Du erhältst ein klares Votum, das auf realen Werten, Gesetzesgrenzen (GEG, 15%-Steuerregel) und nachvollziehbaren Markt-Scores basiert.
            </p>
          </div>

        </div>
      </section>

      {/* 9. Dokumentenanalyse */}
      <section className="bg-slate-900/15 border-t border-slate-900 border-b border-slate-900 py-20 relative z-10 text-center">
        <div className="max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center text-left">
          
          <div className="lg:col-span-5 space-y-5">
            <span className="text-[9px] text-[#635BFF] font-black uppercase tracking-widest block">DUE DILIGENCE</span>
            <h2 className="text-3xl font-black text-white tracking-tight leading-tight">
              Risiken erkennen, bevor du unterschreibst.
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Immo-Check prüft hochgeladene Dokumente auf fehlende Angaben, auffällige Klauseln und mögliche Risiken und erstellt daraus konkrete Rückfragen für Makler oder Eigentümer.
            </p>
          </div>

          <div className="lg:col-span-7 bg-[#020617] border border-slate-850 rounded-3xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-900 pb-3">
              <span className="font-extrabold text-white text-xs uppercase tracking-wider">Beispielanalyse: Geprüfte Unterlagen</span>
              <span className="text-[9px] text-slate-500 font-bold">Qualitätscheck</span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-900 flex justify-between items-start font-semibold">
                <div>
                  <strong className="text-white block">1. Grundbuch &amp; Lasten</strong>
                  <p className="text-[11px] text-slate-400 mt-0.5">Prüfe Abteilung II &amp; III auf Nießbrauch, Grundschulden oder Wegerechte.</p>
                </div>
                <span className="text-[9px] font-bold text-slate-500">Muster</span>
              </div>
              <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-900 flex justify-between items-start font-semibold">
                <div>
                  <strong className="text-white block">2. Energieausweis &amp; Sanierung</strong>
                  <p className="text-[11px] text-slate-400 mt-0.5">Erkenne gesetzliche Sanierungspflichten (GEG) und Dämmungsbedarf.</p>
                </div>
                <span className="text-[9px] font-bold text-slate-500">Muster</span>
              </div>
              <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-900 flex justify-between items-start font-semibold">
                <div>
                  <strong className="text-white block">3. Mietvertrag &amp; Teilungserklärung</strong>
                  <p className="text-[11px] text-slate-400 mt-0.5">Prüfe Sondernutzungsrechte, Betriebskosten-Umlage und Mietklauseln.</p>
                </div>
                <span className="text-[9px] font-bold text-slate-500">Muster</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 10. FAQ */}
      <section id="faq" className="max-w-2xl w-full mx-auto px-6 py-20 space-y-12 relative z-10 text-left border-t border-slate-900/50">
        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight text-center">Häufig gestellte Fragen</h2>
        
        <div className="space-y-4 font-semibold">
          {[
            {
              q: 'Welche Unterlagen kann ich hochladen?',
              a: 'Du kannst Exposés, Grundbuchauszüge, Energieausweise, Mietverträge und WEG-Protokolle hochladen. Die KI extrahiert die enthaltenen Parameter automatisch.'
            },
            {
              q: 'Wie lange dauert eine Analyse?',
              a: 'Deine erste Analyse steht in der Regel bereits in wenigen Minuten nach dem Hochladen der Dokumente für dich bereit.'
            },
            {
              q: 'Wie werden meine Daten verarbeitet?',
              a: 'Deine Dokumente werden verschlüsselt und geschützt verarbeitet. Wir speichern deine hochgeladenen Originaldateien nicht dauerhaft auf unseren Servern.'
            },
            {
              q: 'Was ist in den Paketen enthalten?',
              a: 'Jedes Paket enthält feste Analyse-Credits zur Erstellung von Gutachten. Es gibt keine monatlichen Gebühren, keine versteckten Kosten und kein Abo.'
            },
            {
              q: 'Kann ich meine Ergebnisse als PDF exportieren?',
              a: 'Ja, ab dem Premium-Check kannst du dein vollständiges Gutachten inklusive aller Berechnungen, Lage-Scores und Risikolisten als PDF exportieren.'
            }
          ].map((faq, idx) => (
            <div key={idx} className="border-b border-slate-900 pb-4">
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full flex items-center justify-between py-2 text-left cursor-pointer font-bold text-xs text-slate-200 uppercase tracking-wider bg-transparent border-0 font-bold text-slate-200"
              >
                <span>{faq.q}</span>
                {faqOpen[idx] ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>
              {faqOpen[idx] && (
                <p className="text-xs text-slate-400 mt-2 leading-relaxed animate-fadeIn font-medium">
                  {faq.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 11. Finaler Kaufbereich */}
      <section className="bg-slate-900/10 border-t border-slate-900 py-20 text-center space-y-7 relative z-10 no-print">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight max-w-2xl mx-auto">
          Finde heraus, ob deine nächste Immobilie wirklich zu dir passt.
        </h2>
        <p className="text-slate-400 text-xs max-w-md mx-auto font-medium">
          Prüfe Kaufpreis, Finanzierung, Rendite, Lage und Risiken, bevor du eine Entscheidung triffst.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4.5 max-w-sm mx-auto">
          <button
            onClick={() => {
              trackEvent('hero_cta_clicked', { source: 'final_cta' });
              document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full sm:w-auto bg-[#635BFF] hover:bg-[#5249f0] text-white font-black py-4 px-8 rounded-2xl transition duration-200 text-xs shadow-lg shadow-indigo-650/15 cursor-pointer text-center font-bold"
          >
            Immobilie jetzt prüfen
          </button>
          <button
            onClick={() => {
              trackEvent('sample_analysis_viewed', { source: 'final_cta' });
              document.getElementById('sample-analysis')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full sm:w-auto bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 text-slate-300 hover:text-white font-bold py-4 px-8 rounded-2xl transition text-xs cursor-pointer text-center font-bold"
          >
            Beispielanalyse ansehen
          </button>
        </div>
        <span className="block text-[10px] text-slate-500 font-semibold pt-1">
          Ab 14,99 € · Einmalzahlung · Kein Abo
        </span>
      </section>

      {/* Mobile Sticky Bottom CTA */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-3 bg-slate-950/90 backdrop-blur-md border-t border-slate-900 z-40 no-print">
        <button
          onClick={() => {
            trackEvent('hero_cta_clicked', { source: 'mobile_sticky' });
            document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="w-full bg-[#635BFF] hover:bg-[#5249f0] text-white font-black py-3 rounded-xl transition text-xs shadow-lg shadow-indigo-660/10 cursor-pointer text-center block font-bold"
        >
          Jetzt prüfen · ab 14,99 €
        </button>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-10 px-6 mt-auto text-center text-xs text-slate-500 no-print pb-20 md:pb-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <span>&copy; 2026 Immo-Check. Alle Rechte vorbehalten.</span>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-slate-300 transition">Impressum</a>
            <a href="#" className="hover:text-slate-300 transition">Datenschutz</a>
            <a href="#" className="hover:text-slate-300 transition">AGB</a>
          </div>
        </div>
      </footer>

      {/* Auth Modal Inline */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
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
                  ? 'Erstelle ein Konto, um deine Analysen dauerhaft zu speichern.' 
                  : 'Melde dich an, um auf deine gespeicherten Objekte zuzugreifen.'}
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

      {/* Stripe Payment Checkout Simulator Modal */}
      {showCheckout && selectedPackage && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-950 max-w-md w-full rounded-3xl p-6 border-2 border-[#635BFF] shadow-2xl relative space-y-6">
            <button
              onClick={() => setShowCheckout(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white transition cursor-pointer bg-transparent border-0"
              disabled={processingPayment}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-indigo-400 justify-center">
              <CreditCard className="w-5 h-5" />
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-200">Stripe Checkout Simulator</h3>
            </div>

            <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-900 space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-500 uppercase">Produkt:</span>
                <span className="font-bold text-white">{selectedPackage.name}</span>
              </div>
              <div className="flex justify-between text-xs border-b border-slate-900 pb-2 font-semibold">
                <span className="text-slate-500 uppercase">Guthaben:</span>
                <span className="font-bold text-indigo-400">+{selectedPackage.credits} Analysen</span>
              </div>
              <div className="flex justify-between text-sm pt-1 font-black">
                <span className="text-slate-300">Gesamtbetrag:</span>
                <span className="text-white">{selectedPackage.price.toFixed(2).replace('.', ',')} €</span>
              </div>
            </div>

            <form onSubmit={handleStripeCheckout} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Karteninhaber</label>
                <input
                  type="text"
                  required
                  defaultValue="Dr. Max Mustermann"
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Kartennummer</label>
                <input
                  type="text"
                  required
                  defaultValue="4242 4242 4242 4242"
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Gültig bis</label>
                  <input
                    type="text"
                    required
                    defaultValue="12/28"
                    placeholder="MM/JJ"
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">CVC / Prüfziffer</label>
                  <input
                    type="text"
                    required
                    defaultValue="123"
                    placeholder="123"
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={processingPayment}
                className="w-full bg-[#635BFF] hover:bg-[#5249f0] disabled:bg-slate-850 text-white font-bold py-3.5 rounded-xl transition duration-150 text-xs shadow-lg shadow-indigo-650/15 flex items-center justify-center space-x-2 cursor-pointer font-bold"
              >
                {processingPayment ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin mr-2" />
                    <span>Verarbeite Zahlung...</span>
                  </>
                ) : (
                  <>
                    <span>Jetzt sicher bezahlen</span>
                  </>
                )}
              </button>
            </form>

            <p className="text-[10px] text-center text-slate-500 flex items-center justify-center space-x-1.5 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Sichere 256-Bit SSL-Verschlüsselung</span>
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
