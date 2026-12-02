'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import CookieConsent from '../components/CookieConsent';
import ThemeToggle from '../components/ThemeToggle';
import { 
  ShieldCheck, 
  CreditCard, 
  Sparkles, 
  Building2, 
  X, 
  Menu,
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
  const [passwordConfirmInput, setPasswordConfirmInput] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);

  // Safe smooth scroll helper
  const scrollToAnchor = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Handle direct #hash link on mount reliably without compositing/blank-page glitches
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (!hash) return;

    const targetId = hash.replace('#', '');
    const alignHash = () => {
      const el = document.getElementById(targetId);
      if (el) {
        requestAnimationFrame(() => {
          el.scrollIntoView({ behavior: 'auto', block: 'start' });
        });
      }
    };

    // Run after paint
    if (document.readyState === 'complete') {
      alignHash();
    } else {
      window.addEventListener('load', alignHash, { once: true });
      const timer = setTimeout(alignHash, 50);
      return () => {
        window.removeEventListener('load', alignHash);
        clearTimeout(timer);
      };
    }
  }, []);

  // FAQ Accordion states
  const [faqOpen, setFaqOpen] = useState<{ [key: number]: boolean }>({
    0: true,
    1: false,
    2: false,
    3: false,
    4: false,
    5: false,
    6: false,
  });

  // Active tab in sample analysis mockup
  const [activePreviewTab, setActivePreviewTab] = useState<'overview' | 'finance' | 'location' | 'docs' | 'risks'>('overview');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Live-Score-Widget & Compliance state
  const [demoKaufpreis, setDemoKaufpreis] = useState(317500);
  const [withdrawalWaiver, setWithdrawalWaiver] = useState(false);

  const demoFairValue = React.useMemo(() => Math.round(demoKaufpreis * 1.21889), [demoKaufpreis]);
  const demoYieldValue = React.useMemo(() => parseFloat((5.67 * 317500 / demoKaufpreis).toFixed(2)), [demoKaufpreis]);
  const demoScore = React.useMemo(() => Math.min(99, Math.max(10, Math.round(81 * Math.sqrt(317500 / demoKaufpreis)))), [demoKaufpreis]);
  const demoTrafficLight = React.useMemo(() => {
    if (demoScore >= 85) return { color: 'text-emerald-400', text: 'Kaufen', badge: 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold' };
    if (demoScore >= 70) return { color: 'text-amber-500', text: 'Prüfen', badge: 'bg-amber-500/10 border border-amber-500/20 text-amber-400 font-extrabold' };
    return { color: 'text-rose-500', text: 'Risikoreich', badge: 'bg-rose-500/10 border border-rose-500/20 text-rose-455 font-extrabold' };
  }, [demoScore]);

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
      if (passwordInput !== passwordConfirmInput) {
        alert('Die angegebenen Passwörter stimmen nicht überein.');
        return;
      }
      const startingCredits = selectedPackage ? selectedPackage.credits : 0;
      await register(emailInput, startingCredits);
      setShowAuthModal(false);
      setPasswordConfirmInput('');
      
      if (selectedPackage) {
        setShowCheckout(true);
      } else {
        router.push('/dashboard');
      }
    } else {
      await register(emailInput, 3); // Free test user gets 3 analyses
      setShowAuthModal(false);
      setPasswordConfirmInput('');
      router.push('/dashboard');
    }
  };

  const handleStripeCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackage) return;

    if (!withdrawalWaiver) {
      alert("Bitte stimme dem vorzeitigen Erlöschen des Widerrufsrechts zu, um den Kauf abzuschließen.");
      return;
    }

    setProcessingPayment(true);
    try {
      // 1. Log consumer consent
      console.log("[Widerrufsverzicht protokolliert]:", {
        email: userEmail || emailInput,
        agreed: true,
        timestamp: new Date().toISOString(),
        textVersion: "Ich stimme der sofortigen Ausführung des Vertrages zu und bestätige, dass ich mein Widerrufsrecht bei Beginn der Ausführung verliere."
      });

      // 2. Call our API checkout creator
      const res = await fetch('/api/checkout/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageName: selectedPackage.name,
          price: selectedPackage.price,
          credits: selectedPackage.credits,
          email: userEmail || emailInput,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Fallback to simulation mode if keys are not configured
        if (data.fallback) {
          console.warn("Stripe is not configured. Falling back to simulator mode.");
          await purchasePackageSimulate(selectedPackage.name, selectedPackage.price);
          trackEvent('checkout_completed', { name: selectedPackage.name, simulated: true });
          alert(`[SIMULATION] Zahlung von ${selectedPackage.price.toFixed(2)} € für das Paket "${selectedPackage.name}" war erfolgreich!`);
          setShowCheckout(false);
          setWithdrawalWaiver(false);
          router.push('/dashboard');
          return;
        }
        throw new Error(data.error || 'Zahlungsfehler bei der Erstellung der Sitzung.');
      }

      // 3. Track checkout start event
      trackEvent('checkout_redirected', { name: selectedPackage.name });

      // 4. Redirect user to Stripe hosted checkout page
      window.location.href = data.url;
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
    <div className="flex-1 flex flex-col relative bg-slate-950 text-slate-100 selection:bg-indigo-500/20 selection:text-indigo-200">
      
      {/* Stripe-like high-end glowing background nodes */}
      <div className="absolute top-0 left-[20%] w-[600px] h-[600px] bg-[radial-gradient(circle,_rgba(99,91,255,0.05)_0%,_transparent_70%)] pointer-events-none z-0" />
      <div className="absolute top-[40%] right-[10%] w-[500px] h-[500px] bg-[radial-gradient(circle,_rgba(16,185,129,0.02)_0%,_transparent_70%)] pointer-events-none z-0" />

      {/* 1. Header (Sticky) */}
      <header className="no-print border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-6 py-3.5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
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
                scrollToAnchor('how-it-works');
              }}
              className="hover:text-white transition cursor-pointer bg-transparent border-0 font-bold text-slate-400"
            >
              So funktioniert es
            </button>
            <button 
              onClick={() => {
                trackEvent('navigation_clicked', { link: 'sample-analysis' });
                scrollToAnchor('sample-analysis');
              }}
              className="hover:text-white transition cursor-pointer bg-transparent border-0 font-bold text-slate-400"
            >
              Beispielanalyse
            </button>
            <button 
              onClick={() => {
                trackEvent('navigation_clicked', { link: 'pricing' });
                scrollToAnchor('pricing');
              }}
              className="hover:text-white transition cursor-pointer bg-transparent border-0 font-bold text-slate-400"
            >
              Pakete
            </button>
            <button 
              onClick={() => {
                trackEvent('navigation_clicked', { link: 'faq' });
                scrollToAnchor('faq');
              }}
              className="hover:text-white transition cursor-pointer bg-transparent border-0 font-bold text-slate-400"
            >
              FAQ
            </button>
          </nav>

          <div className="flex items-center space-x-3 sm:space-x-4">
            <ThemeToggle />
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
              <div className="flex items-center space-x-2 sm:space-x-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setAuthMode('login');
                    setShowAuthModal(true);
                  }}
                  className="hidden sm:inline-block text-xs font-bold text-slate-400 hover:text-white transition cursor-pointer bg-transparent border-0"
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
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition cursor-pointer bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 px-3 py-1.5 rounded-xl font-bold"
                >
                  Konto erstellen
                </button>
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('hero_cta_clicked', { source: 'header' });
                    scrollToAnchor('pricing');
                  }}
                  className="hidden sm:inline-flex bg-[#635BFF] hover:bg-[#5249f0] text-white font-black text-xs py-2 px-4 rounded-xl transition shadow-lg shadow-indigo-650/10 cursor-pointer"
                >
                  Immobilie prüfen
                </button>
              </div>
            )}

            {/* Mobile Hamburger Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 text-slate-400 hover:text-white rounded-xl bg-slate-900 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              aria-label="Menü öffnen"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav className="md:hidden pt-4 pb-2 border-t border-slate-850 mt-3 flex flex-col space-y-2.5">
            <button 
              type="button"
              onClick={() => {
                trackEvent('navigation_clicked', { link: 'how-it-works' });
                scrollToAnchor('how-it-works');
                setMobileMenuOpen(false);
              }}
              className="text-left text-xs font-bold text-slate-300 hover:text-white py-2 px-3 rounded-xl hover:bg-slate-900/50 transition cursor-pointer"
            >
              So funktioniert es
            </button>
            <button 
              type="button"
              onClick={() => {
                trackEvent('navigation_clicked', { link: 'sample-analysis' });
                scrollToAnchor('sample-analysis');
                setMobileMenuOpen(false);
              }}
              className="text-left text-xs font-bold text-slate-300 hover:text-white py-2 px-3 rounded-xl hover:bg-slate-900/50 transition cursor-pointer"
            >
              Beispielanalyse
            </button>
            <button 
              type="button"
              onClick={() => {
                trackEvent('navigation_clicked', { link: 'pricing' });
                scrollToAnchor('pricing');
                setMobileMenuOpen(false);
              }}
              className="text-left text-xs font-bold text-slate-300 hover:text-white py-2 px-3 rounded-xl hover:bg-slate-900/50 transition cursor-pointer"
            >
              Pakete
            </button>
            <button 
              type="button"
              onClick={() => {
                trackEvent('navigation_clicked', { link: 'faq' });
                scrollToAnchor('faq');
                setMobileMenuOpen(false);
              }}
              className="text-left text-xs font-bold text-slate-300 hover:text-white py-2 px-3 rounded-xl hover:bg-slate-900/50 transition cursor-pointer"
            >
              FAQ
            </button>
            {!isLoggedIn && (
              <div className="pt-2 border-t border-slate-850 flex flex-col space-y-2 sm:hidden">
                <button 
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setShowAuthModal(true);
                    setMobileMenuOpen(false);
                  }}
                  className="text-left text-xs font-bold text-slate-300 hover:text-white py-2 px-3 rounded-xl hover:bg-slate-900/50 transition cursor-pointer"
                >
                  Anmelden
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setShowAuthModal(true);
                    setMobileMenuOpen(false);
                  }}
                  className="text-left text-xs font-bold text-indigo-400 hover:text-indigo-300 py-2 px-3 rounded-xl hover:bg-indigo-500/10 transition cursor-pointer"
                >
                  Konto erstellen
                </button>
              </div>
            )}
          </nav>
        )}
        </div>
      </header>

      {/* 2. Hero-Bereich */}
      <section className="max-w-7xl w-full mx-auto px-6 pt-10 pb-16 lg:pt-16 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        
        {/* Left: Copywriting */}
        <div className="lg:col-span-5 text-left space-y-6">
          <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest block">
            Vollständige Immobilienanalyse ab 14,99 €
          </span>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.05] max-w-xl">
            Prüfe eine Immobilie, bevor du zu viel bezahlst.
          </h1>

          <p className="text-slate-350 text-sm leading-relaxed max-w-lg font-semibold">
            18 Dokumente, 1 Widerspruch, 3 Minuten: So findet die KI, was dein Notar sonst erst am Vertragstermin sieht.
          </p>

          <div className="pt-3.5 space-y-2">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <button
                onClick={() => {
                  trackEvent('hero_cta_clicked', { source: 'hero' });
                  document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto bg-[#635BFF] hover:bg-[#5249f0] text-white font-black py-3.5 px-8 rounded-2xl transition duration-200 text-xs shadow-lg shadow-indigo-650/15 cursor-pointer text-center"
              >
                Meine Immobilie in 60 Sek. prüfen
              </button>
              <button
                onClick={() => {
                  trackEvent('sample_analysis_viewed', { source: 'hero' });
                  document.getElementById('sample-analysis')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto bg-slate-900 border border-slate-850 hover:border-slate-800 text-slate-300 hover:text-white font-bold py-3.5 px-8 rounded-2xl transition text-xs cursor-pointer text-center"
              >
                Echten 23-Seiten-Bericht ansehen
              </button>
            </div>
            <span className="block text-[10px] text-slate-500 font-semibold">
              Ab 14,99 € · Einmalzahlung · Kein Abo
            </span>
          </div>

          {/* Trust bar */}
          <div className="grid grid-cols-1 sm:grid-cols-1 gap-2.5 pt-4 border-t border-slate-900 max-w-md text-[10px] font-black uppercase tracking-wider text-slate-400">
            <div className="flex items-center space-x-2">
              <span className="text-indigo-400 shrink-0">🔒</span>
              <span>DSGVO-konform · EU-Server</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-indigo-400 shrink-0">🏦</span>
              <span>Bankfähig: DSCR &amp; Tilgungsplan</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-indigo-400 shrink-0">📊</span>
              <span>Amtliche Bodenrichtwerte · GEG · BKI</span>
            </div>
          </div>
        </div>

        {/* Right: Live-Score-Widget */}
        <div className="lg:col-span-7 relative">
          <div className="bg-white/80 dark:bg-slate-900/40 rounded-3xl p-3 border border-slate-200 dark:border-slate-900 shadow-xl dark:shadow-2xl relative overflow-hidden transition-colors duration-200">
            <div className="bg-slate-50/70 dark:bg-[#020617] border border-slate-200 dark:border-slate-850/80 rounded-2xl p-4 sm:p-5 space-y-4 text-[10.5px] leading-normal text-slate-600 dark:text-slate-400">
              
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-900 pb-3">
                <div>
                  <h4 className="font-extrabold text-slate-500 uppercase tracking-widest text-[9px]">LIVE-VORSCHAU</h4>
                  <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white block mt-1">
                    {demoKaufpreis.toLocaleString('de-DE')} €
                  </span>
                </div>
                <span className="text-slate-500 text-[9px] uppercase tracking-wider font-bold">
                  Angebotspreis
                </span>
              </div>

              {/* Slider */}
              <div className="space-y-1">
                <div className="relative w-full h-6 flex items-center">
                  {/* Background Track */}
                  <div className="absolute left-0 right-0 h-1.5 bg-slate-300 dark:bg-slate-800 rounded-full pointer-events-none"></div>
                  
                  {/* Filled Track (Progress) */}
                  <div 
                    className="absolute left-0 h-1.5 bg-[#635BFF] rounded-full pointer-events-none" 
                    style={{ width: `${((demoKaufpreis - 100000) / (1000000 - 100000)) * 100}%` }}
                  ></div>
                  
                  {/* Actual Slider Input */}
                  <input
                    type="range"
                    min="100000"
                    max="1000000"
                    step="5000"
                    value={demoKaufpreis}
                    aria-label="Kaufpreis-Regler"
                    onChange={(e) => setDemoKaufpreis(Number(e.target.value))}
                    className="absolute w-full h-6 appearance-none bg-transparent cursor-pointer outline-none z-10 custom-slider-input"
                  />
                </div>
                <div className="flex justify-between text-[8px] text-slate-500 dark:text-slate-600 font-bold uppercase tracking-wider">
                  <span>100.000 €</span>
                  <span>1.000.000 €</span>
                </div>
              </div>

              {/* 2 sub-KPIs */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="bg-white dark:bg-slate-900/25 p-3 rounded-xl border border-slate-200 dark:border-slate-900 shadow-sm flex flex-col justify-between h-18 text-left">
                  <span className="text-[8px] text-slate-500 uppercase tracking-wider font-bold">Fairer Marktwert</span>
                  <span className="text-sm font-black text-slate-900 dark:text-white">{demoFairValue.toLocaleString('de-DE')} €</span>
                  <span className="text-[7.5px] text-slate-500 font-semibold" title="Modellwert basiert u. a. auf Ertragswert und amtlichem Bodenrichtwert">
                    Modellwert (u. a. Bodenrichtwert)
                  </span>
                </div>
                <div className="bg-white dark:bg-slate-900/25 p-3 rounded-xl border border-slate-200 dark:border-slate-900 shadow-sm flex flex-col justify-between h-18 text-left">
                  <span className="text-[8px] text-slate-500 uppercase tracking-wider font-bold">Nettorendite p.a.</span>
                  <span className="text-sm font-black text-slate-900 dark:text-white">{demoYieldValue.toString().replace('.', ',')}%</span>
                  <span className="text-[7.5px] text-slate-500 font-semibold">Modellrechnung</span>
                </div>
              </div>

              {/* Investment-Score Card */}
              <div className="bg-white dark:bg-slate-900/25 p-4 rounded-xl border border-slate-200 dark:border-slate-900 shadow-sm flex items-center justify-between">
                <div className="text-left space-y-0.5">
                  <span className="text-[8px] text-slate-500 tracking-wider font-extrabold uppercase">INVESTMENT-SCORE</span>
                  <div className="text-lg font-black text-slate-900 dark:text-white">
                    {demoScore} <span className="text-slate-400 dark:text-slate-600 font-bold">/ 100</span>
                  </div>
                </div>
                
                <div className={`text-[8.5px] font-black uppercase px-3 py-1.5 rounded-lg flex items-center space-x-1.5 ${demoTrafficLight.badge}`}>
                  <span>• {demoTrafficLight.text}</span>
                </div>
              </div>

              {/* Bottom Chip */}
              <button
                onClick={() => {
                  trackEvent('hero_sample_report_clicked');
                  document.getElementById('sample-analysis')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full text-left bg-indigo-50 dark:bg-indigo-500/5 hover:bg-indigo-100 dark:hover:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/10 p-2.5 rounded-xl flex items-center justify-between text-[9px] text-indigo-600 dark:text-indigo-400 font-bold cursor-pointer transition"
              >
                <span>📄 Vollständiger Bericht: 23 Seiten, inkl. Tilgungsplan &amp; Steueranalyse</span>
                <span>Ansehen →</span>
              </button>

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

      {/* 4b. Beweis-Sektion */}
      <section className="max-w-5xl w-full mx-auto px-6 py-20 space-y-12 relative z-10 text-center border-t border-slate-200 dark:border-slate-900">
        <div className="space-y-3.5 max-w-2xl mx-auto">
          <span className="bg-[#635BFF]/10 text-indigo-400 border border-indigo-500/20 text-[9px] font-black uppercase px-2.5 py-1 rounded-lg w-fit mx-auto block">
            Beweis statt Behauptung
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Die KI vergleicht jedes Dokument gegen jedes andere.
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed font-semibold">
            Kein Abgleich per Hand, keine Excel-Zeile — Widersprüche zwischen deinen Unterlagen werden automatisch markiert, mit Fundstelle und Handlungsempfehlung.
          </p>
        </div>

        {/* Split-Card Container */}
        <div className="bg-white dark:bg-[#020617] border border-slate-200 dark:border-slate-850 rounded-3xl p-6.5 max-w-4xl mx-auto space-y-6 shadow-xl dark:shadow-2xl relative transition-colors duration-200">
          
          <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center relative">
            {/* Left Column */}
            <div className="md:col-span-5 bg-slate-50 dark:bg-slate-900/25 p-5 rounded-2xl border border-slate-200 dark:border-slate-900 text-left space-y-2.5 relative min-h-36 flex flex-col justify-between">
              <span className="text-[8px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-extrabold flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 inline-block mr-1"></span>
                01_EXPOSÉ.PDF, S. 1
              </span>
              <p className="text-[11px] leading-relaxed text-slate-800 dark:text-slate-300 font-semibold italic">
                "Das gepflegte Mehrfamilienhaus verfügt über <br /> <mark className="bg-rose-500/10 dark:bg-rose-500/20 border border-rose-500/30 text-rose-600 dark:text-rose-400 px-1 py-0.5 rounded font-bold not-italic">4 Wohneinheiten</mark> auf insgesamt 170 m² Wohnfläche..."
              </p>
            </div>

            {/* Conflict Circle (Middle) */}
            <div className="md:col-span-1 flex justify-center z-10 my-2 md:my-0">
              <div className="w-10 h-10 rounded-full bg-rose-500/10 border border-rose-500/35 flex items-center justify-center text-rose-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                <AlertTriangle className="w-5 h-5 text-rose-500 stroke-[2.2]" />
              </div>
            </div>

            {/* Right Column */}
            <div className="md:col-span-5 bg-slate-50 dark:bg-slate-900/25 p-5 rounded-2xl border border-slate-200 dark:border-slate-900 text-left space-y-2.5 relative min-h-36 flex flex-col justify-between">
              <span className="text-[8px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-extrabold flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 inline-block mr-1"></span>
                04_ENERGIEAUSWEIS.PDF, S. 1
              </span>
              <p className="text-[11px] leading-relaxed text-slate-800 dark:text-slate-300 font-semibold italic">
                "Der vorliegende Energieausweis wurde für <mark className="bg-rose-500/10 dark:bg-rose-500/20 border border-rose-500/30 text-rose-600 dark:text-rose-400 px-1 py-0.5 rounded font-bold not-italic">3 Wohneinheiten</mark> ausgestellt..."
              </p>
            </div>
          </div>

          {/* Conflict Detected Alert Block */}
          <div className="bg-rose-50/80 dark:bg-rose-500/5 border border-rose-200 dark:border-rose-500/15 p-4.5 rounded-2xl text-left space-y-1">
            <span className="font-extrabold text-[8.5px] uppercase tracking-wider text-rose-600 dark:text-rose-400 block">DATENKONFLIKT ERKANNT</span>
            <p className="text-[10px] text-slate-800 dark:text-white leading-relaxed font-semibold">
              Exposé nennt 4 Wohneinheiten, Energieausweis nur 3 — vor Kauf beim Verkäufer zu verifizieren. Auswirkung: mittleres Risiko auf Flächen- und Mietberechnung.
            </p>
          </div>

        </div>

        {/* Small chips grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto text-left">
          
          <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-900 flex items-start space-x-3.5 shadow-md dark:shadow-lg">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0 mt-1"></div>
            <div className="space-y-1">
              <h4 className="text-xs font-black text-slate-900 dark:text-white">Grundschuld nicht gelöscht</h4>
              <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed font-semibold">
                70.000 € (Sparkasse Bochum, 2006) im Grundbuch eingetragen — Löschung bislang nicht nachgewiesen.
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-900 flex items-start space-x-3.5 shadow-md dark:shadow-lg">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0 mt-1"></div>
            <div className="space-y-1">
              <h4 className="text-xs font-black text-slate-900 dark:text-white">Bergbau-Bodensenkungsrisiko</h4>
              <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed font-semibold">
                Lage im historischen Bergbaugebiet — automatisch angereichert über amtliche Geodaten.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 5. Interaktive Beispielanalyse */}
      <section id="sample-analysis" className="isolate scroll-mt-20 max-w-7xl w-full mx-auto px-6 py-20 space-y-12 relative z-10 text-center border-t border-slate-200 dark:border-slate-900">
        <div className="space-y-3.5 max-w-2xl mx-auto">
          <span className="text-[9px] text-[#635BFF] font-black uppercase tracking-widest">PRODUKTVORSCHAU</span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">Das fertige Gutachten im Überblick</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Klicke dich durch die Tabs, um eine echte, realistische Beispielanalyse anzusehen (Beispielinhalt).
          </p>
        </div>

        {/* Tab buttons */}
        <div className="flex flex-wrap justify-center border-b border-slate-200 dark:border-slate-900 max-w-xl mx-auto gap-1 mb-6">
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
                    ? 'border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-white bg-indigo-50/70 dark:bg-indigo-500/5' 
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tabbed content box */}
        <div className="max-w-4xl mx-auto bg-white dark:bg-[#020617] border border-slate-200 dark:border-slate-850 rounded-3xl p-6 text-left shadow-xl dark:shadow-2xl relative transition-colors duration-200">
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-900 pb-3 mb-4">
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Beispiel-Objekt</span>
              <h4 className="text-sm font-black text-slate-900 dark:text-white">Mühlental 1+3, 44809 Bochum</h4>
            </div>
            <span className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[10px] px-2.5 py-1 rounded-xl font-bold">
              Kaufpreis: 250.000 € (1.389 € / m²)
            </span>
          </div>

          {/* Conditional content render based on activePreviewTab */}
          {activePreviewTab === 'overview' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Investment Score</span>
                  <span className="text-lg font-black text-slate-900 dark:text-white block mt-1">84 / 100</span>
                  <span className="text-[8px] text-emerald-600 dark:text-emerald-450 font-bold">🟢 Stabiler Deal mit solider Rendite</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Faire Marktbewertung</span>
                  <span className="text-lg font-black text-indigo-600 dark:text-indigo-400 block mt-1">238.000 €</span>
                  <span className="text-[8px] text-slate-500 font-medium">Mietwertschätzung</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Max. Kaufpreis</span>
                  <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 block mt-1">225.000 €</span>
                  <span className="text-[8px] text-slate-500 font-medium">Für angestrebten Cashflow</span>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-900 space-y-2">
                <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">KI-Investmentfazit (Beispiel)</span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-semibold">
                  Das Objekt im Mühlental rechnet sich dank der soliden Mieteinnahmen grundsätzlich gut, der Angebotspreis liegt jedoch rund 5% über dem fairen Marktwert. Zwingende Sanierungsauflagen bezüglich der Dämmung (GEG) mindern die Nettoerträge. Eine Preisverhandlung um mindestens 12.000 € wird dringend empfohlen.
                </p>
              </div>
            </div>
          )}

          {activePreviewTab === 'finance' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Nettorendite</span>
                  <span className="text-lg font-black text-indigo-600 dark:text-indigo-400 block mt-1">3,55 %</span>
                  <span className="text-[8px] text-slate-500 font-medium">Brutto: 9,07%</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Netto-Cashflow</span>
                  <span className="text-lg font-black text-rose-600 dark:text-rose-400 block mt-1">-141 € / mtl.</span>
                  <span className="text-[8px] text-slate-500 font-medium">Vor Steuern</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Monatliche Bankrate</span>
                  <span className="text-lg font-black text-slate-900 dark:text-white block mt-1">979 €</span>
                  <span className="text-[8px] text-slate-500 font-medium">Zins &amp; Tilgung</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-900">
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Zinssatz</span>
                  <span className="text-lg font-black text-slate-900 dark:text-white block mt-1">3,85 %</span>
                  <span className="text-[8px] text-slate-500 font-medium">2,0% Tilgung</span>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-900">
                <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Finanzielle Einschätzung</span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mt-1 font-medium">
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
                  <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-900 space-y-2">
                    <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Lage-Kennzahlen</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-xl font-black text-slate-900 dark:text-white">78 / 100</span>
                      <span className="text-xs text-emerald-600 dark:text-emerald-450 font-bold">🟢 Solide Mikrolage</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-semibold">
                      Die Lage zeichnet sich durch eine gute Anbindung und eine konstante Mietnachfrage aus. Leerstandsrisiko ist sehr gering.
                    </p>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-900 space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                    <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Entfernungen zu POIs</span>
                    <div className="flex justify-between border-b border-slate-200 dark:border-slate-900 pb-1 font-semibold">
                      <span>🚆 ÖPNV (U-Bahn)</span>
                      <span className="font-bold text-slate-900 dark:text-white">2 min (150m)</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200 dark:border-slate-900 pb-1 font-semibold">
                      <span>🛒 Supermarkt</span>
                      <span className="font-bold text-slate-900 dark:text-white">3 min (280m)</span>
                    </div>
                    <div className="flex justify-between pb-1 font-semibold">
                      <span>🚗 Autobahn-Anschluss</span>
                      <span className="font-bold text-slate-900 dark:text-white">4 min (1.8km)</span>
                    </div>
                  </div>
                </div>

                {/* Right Side: Google Maps Map (6 Columns) */}
                <div className="lg:col-span-6 min-h-[220px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-900 relative bg-slate-100 dark:bg-slate-950">
                  <iframe 
                    title="Objektlage Mühlental 1+3"
                    src="https://maps.google.com/maps?q=M%C3%BChlental%201%2B3,%20Bochum&t=&z=15&ie=UTF8&iwloc=&output=embed"
                    className="absolute inset-0 w-full h-full border-0 grayscale opacity-80 contrast-125 dark:invert"
                    allowFullScreen
                    loading="lazy"
                  />
                  <div className="absolute bottom-2 left-2 bg-white/90 dark:bg-[#020617]/90 border border-slate-200 dark:border-slate-850 px-2.5 py-1 rounded-xl text-[9px] font-bold text-slate-800 dark:text-slate-300 pointer-events-none select-none shadow-sm">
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
                <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-900 flex justify-between items-center">
                  <span className="text-slate-800 dark:text-slate-300">✓ Grundbuchauszug</span>
                  <span className="text-emerald-600 dark:text-emerald-450 font-bold">Ausgelesen</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-900 flex justify-between items-center">
                  <span className="text-slate-800 dark:text-slate-300">✓ Energieausweis</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">Ausgelesen</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-900 flex justify-between items-center">
                  <span className="text-slate-800 dark:text-slate-300">✓ Mietverträge</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">Ausgelesen</span>
                </div>
                <div className="bg-amber-50/50 dark:bg-slate-950 p-3 rounded-xl border border-amber-200 dark:border-rose-500/15 flex justify-between items-center">
                  <span className="text-slate-800 dark:text-slate-300">⚠️ Teilungserklärung</span>
                  <span className="text-amber-600 dark:text-amber-400 font-bold">Fehlt noch</span>
                </div>
              </div>
            </div>
          )}

          {activePreviewTab === 'risks' && (
            <div className="space-y-3 animate-fadeIn font-semibold">
              <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider block">Erkannte Risiken &amp; Auflagen</span>
              
              <div className="bg-rose-50/70 dark:bg-rose-500/5 border border-rose-200 dark:border-rose-500/10 p-3 rounded-2xl flex items-start space-x-3">
                <div className="p-1 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-455 mt-0.5 shrink-0">
                  <AlertTriangle className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-slate-200 text-xs block">Gesetzliche Dämmungspflichten (GEG)</span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed font-semibold">
                    Nach Eigentumswechsel müssen laut GEG die obersten Geschossdecken gedämmt werden, da das Baujahr der Immobilie 1904 ist und keine Dämmung nachweisbar ist. Geschätzter Puffer: 8.500 €.
                  </p>
                </div>
              </div>

              <div className="bg-emerald-50/70 dark:bg-emerald-500/5 border border-emerald-200 dark:border-emerald-500/10 p-3 rounded-2xl flex items-start space-x-3">
                <div className="p-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 mt-0.5 shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-slate-200 text-xs block">15%-Sanierungsgrenze (Steuerlich)</span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed font-semibold">
                    Die geplanten Instandhaltungskosten von 30.000 € liegen unter der kritischen 15%-Grenze des Gebäudewerts (exkl. Grundstück). Die Kosten sind sofort voll als Erhaltungsaufwand absetzbar.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Call to live demo */}
          <div className="border-t border-slate-200 dark:border-slate-900 pt-4 mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <span className="text-slate-600 dark:text-slate-300 font-semibold">Willst du die Berechnungen live testen?</span>
            <button
              onClick={handleDemoClick}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-black py-2 px-4.5 rounded-xl transition cursor-pointer text-center font-bold shadow-md"
            >
              Vollständige interaktive Demo testen
            </button>
          </div>
        </div>
      </section>

      {/* 6. So funktioniert es */}
      <section id="how-it-works" className="isolate scroll-mt-20 max-w-7xl w-full mx-auto px-6 py-20 space-y-12 relative z-10 text-center border-t border-slate-200 dark:border-slate-900">
        <div className="space-y-3.5 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">So einfach funktioniert es</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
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

      {/* 7. Pricing */}
      <section id="pricing" className="isolate scroll-mt-20 max-w-7xl mx-auto px-6 py-20 border-t border-slate-200 dark:border-slate-900 relative z-10 text-center">
        <div className="max-w-2xl mx-auto space-y-4 mb-14">
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Wähle deine Immobilienanalyse</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed font-medium">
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
                <li className="text-[10px] text-slate-500 font-bold uppercase tracking-wider list-none -ml-1 pb-1">
                  Enthalten:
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
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>Dokumentenanalyse &amp; Due Diligence</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>Automatische Makler-Fragen</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>PDF-Berichtsexport</span>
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
              <p className="text-[10px] text-slate-400 mt-1 font-semibold">Für eine vollständige Kaufprüfung — z. B. wenn du zwei Angebote parallel verhandelst.</p>
              
              <div className="my-5">
                <span className="text-3.5xl font-black text-white">24,99 €</span>
                <span className="text-[8px] text-slate-500 block mt-1 uppercase font-bold tracking-wider">Einmalzahlung</span>
              </div>

              <ul className="space-y-3 text-xs text-slate-300 border-t border-slate-900 pt-4 font-semibold">
                <li className="text-[10px] text-slate-500 font-bold uppercase tracking-wider list-none -ml-1 pb-1">
                  Enthalten:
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
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>Dokumentenanalyse &amp; Due Diligence</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>Automatische Makler-Fragen</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>PDF-Berichtsexport</span>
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
              <p className="text-[10px] text-slate-400 mt-1 font-semibold">Für mehrere Kaufkandidaten — der günstigste Preis pro Analyse.</p>
              
              <div className="my-5">
                <span className="text-3.5xl font-black text-white">29,99 €</span>
                <span className="text-[8px] text-slate-500 block mt-1 uppercase font-bold tracking-wider">Einmalzahlung</span>
              </div>

              <ul className="space-y-3 text-xs text-slate-300 border-t border-slate-900 pt-4 font-semibold">
                <li className="text-[10px] text-slate-500 font-bold uppercase tracking-wider list-none -ml-1 pb-1">
                  Enthalten:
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
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>Dokumentenanalyse &amp; Due Diligence</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>Automatische Makler-Fragen</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <span className="text-[#635BFF]">✔</span>
                  <span>PDF-Berichtsexport</span>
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

      {/* 8. Vergleichstabelle */}
      <section className="max-w-7xl w-full mx-auto px-6 py-20 space-y-12 relative z-10 text-center border-t border-slate-900">
        <div className="space-y-3.5 max-w-2xl mx-auto">
          <span className="bg-[#635BFF]/10 text-indigo-400 border border-indigo-500/20 text-[9px] font-black uppercase px-2.5 py-1 rounded-lg w-fit mx-auto block">
            Klarer Vergleich
          </span>
          <h2 className="comparison-section-title text-2xl sm:text-3xl font-black tracking-tight">
            Warum nicht Excel oder ein Online-Rechner?
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-lg mx-auto leading-relaxed font-semibold">
            Kein Feature-Vergleich mit anderen Anbietern — nur der ehrliche Unterschied zu dem, was du heute vermutlich schon tust.
          </p>
        </div>

        {/* Desktop View: Comparison Table */}
        <div className="comparison-table-wrapper hidden md:block w-full overflow-x-auto custom-scrollbar border rounded-3xl shadow-xl">
          <table className="w-full border-collapse text-left text-[11px] font-semibold min-w-[700px]">
            <thead>
              <tr className="comparison-row-border border-b">
                <th className="comparison-other-header py-3.5 px-5 font-bold uppercase tracking-wider text-[9px] w-[25%]">Kriterium</th>
                <th className="comparison-immo-header py-3.5 px-5 font-bold uppercase tracking-wider text-[9px] w-[25%] border-x text-center">
                  Immo-Check
                </th>
                <th className="comparison-other-header py-3.5 px-5 font-bold uppercase tracking-wider text-[9px] w-[25%] text-center">Online-Rechner</th>
                <th className="comparison-other-header py-3.5 px-5 font-bold uppercase tracking-wider text-[9px] w-[25%] text-center">Excel / manuell</th>
              </tr>
            </thead>
            <tbody className="comparison-row-border divide-y">
              
              {/* Row 1 */}
              <tr>
                <td className="comparison-immo-text py-3 px-4 font-black">Dokumente werden geprüft</td>
                <td className="comparison-immo-cell py-3 px-4 border-x text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 flex items-center justify-center mx-auto text-[9.5px] font-black">✓</div>
                    <span className="comparison-immo-text text-[10px] font-extrabold block">18+ Dokumente automatisch</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-455 flex items-center justify-center mx-auto text-[9.5px] font-black">✗</div>
                    <span className="comparison-other-text text-[10px] font-bold block">nur deine Eingabewerte</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-455 flex items-center justify-center mx-auto text-[9.5px] font-black">✗</div>
                    <span className="comparison-other-text text-[10px] font-bold block">nur was du selbst einträgst</span>
                  </div>
                </td>
              </tr>

              {/* Row 2 */}
              <tr>
                <td className="comparison-immo-text py-3 px-4 font-black">Widersprüche werden erkannt</td>
                <td className="comparison-immo-cell py-3 px-4 border-x text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 flex items-center justify-center mx-auto text-[9.5px] font-black">✓</div>
                    <span className="comparison-immo-text text-[10px] font-extrabold block">automatisch, mit Fundstelle</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-455 flex items-center justify-center mx-auto text-[9.5px] font-black">✗</div>
                    <span className="comparison-other-text text-[10px] font-bold block">nicht vorgesehen</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-455 flex items-center justify-center mx-auto text-[9.5px] font-black">✗</div>
                    <span className="comparison-other-text text-[10px] font-bold block">nur wenn du es selbst bemerkst</span>
                  </div>
                </td>
              </tr>

              {/* Row 3 */}
              <tr>
                <td className="comparison-immo-text py-3 px-4 font-black">Bankfähige Kennzahlen</td>
                <td className="comparison-immo-cell py-3 px-4 border-x text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 flex items-center justify-center mx-auto text-[9.5px] font-black">✓</div>
                    <span className="comparison-immo-text text-[10px] font-extrabold block">DSCR, 30-Jahre-Tilgungsplan</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-450 flex items-center justify-center mx-auto text-[9.5px] font-black">~</div>
                    <span className="comparison-other-text text-[10px] font-bold block">grobe Schätzung</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-450 flex items-center justify-center mx-auto text-[9.5px] font-black">~</div>
                    <span className="comparison-other-text text-[10px] font-bold block">möglich, aber fehleranfällig</span>
                  </div>
                </td>
              </tr>

              {/* Row 4 */}
              <tr>
                <td className="comparison-immo-text py-3 px-4 font-black">Steueranalyse (AfA, 15 %)</td>
                <td className="comparison-immo-cell py-3 px-4 border-x text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 flex items-center justify-center mx-auto text-[9.5px] font-black">✓</div>
                    <span className="comparison-immo-text text-[10px] font-extrabold block">inklusive</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-455 flex items-center justify-center mx-auto text-[9.5px] font-black">✗</div>
                    <span className="comparison-other-text text-[10px] font-bold block">meist nicht enthalten</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-450 flex items-center justify-center mx-auto text-[9.5px] font-black">~</div>
                    <span className="comparison-other-text text-[10px] font-bold block">nur mit Steuerberater</span>
                  </div>
                </td>
              </tr>

              {/* Row 5 */}
              <tr>
                <td className="comparison-immo-text py-3 px-4 font-black">Zeitaufwand</td>
                <td className="comparison-immo-cell py-3 px-4 border-x text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 flex items-center justify-center mx-auto text-[9.5px] font-black">✓</div>
                    <span className="comparison-immo-text text-[10px] font-extrabold block">&lt; 60 Sekunden</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-450 flex items-center justify-center mx-auto text-[9.5px] font-black">~</div>
                    <span className="comparison-other-text text-[10px] font-bold block">ca. 5 Minuten</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-455 flex items-center justify-center mx-auto text-[9.5px] font-black">✗</div>
                    <span className="comparison-other-text text-[10px] font-bold block">3–6 Stunden</span>
                  </div>
                </td>
              </tr>

              {/* Row 6 */}
              <tr>
                <td className="comparison-immo-text py-3 px-4 font-black">Preis</td>
                <td className="comparison-immo-cell py-3 px-4 border-x text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 flex items-center justify-center mx-auto text-[9.5px] font-black">✓</div>
                    <span className="comparison-immo-text text-[10px] font-extrabold block">14,99–29,99 € einmalig</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-450 flex items-center justify-center mx-auto text-[9.5px] font-black">~</div>
                    <span className="comparison-other-text text-[10px] font-bold block">meist kostenlos, aber oberflächlich</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <div className="space-y-1.5">
                    <div className="w-5.5 h-5.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-450 flex items-center justify-center mx-auto text-[9.5px] font-black">~</div>
                    <span className="comparison-other-text text-[10px] font-bold block">kostenlos, kostet aber deine Zeit</span>
                  </div>
                </td>
              </tr>

            </tbody>
          </table>
        </div>

        {/* Mobile View: Card List (No horizontal scrolling, beautifully responsive) */}
        <div className="block md:hidden space-y-4 text-left">
          {[
            {
              title: "Dokumente werden geprüft",
              ic: { badge: "✓", badgeColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", desc: "18+ Dokumente automatisch" },
              or: { badge: "✗", badgeColor: "text-rose-400 bg-rose-500/10 border-rose-500/20", desc: "nur deine Eingabewerte" },
              em: { badge: "✗", badgeColor: "text-rose-400 bg-rose-500/10 border-rose-500/20", desc: "nur was du selbst einträgst" },
            },
            {
              title: "Widersprüche werden erkannt",
              ic: { badge: "✓", badgeColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", desc: "automatisch, mit Fundstelle" },
              or: { badge: "✗", badgeColor: "text-rose-400 bg-rose-500/10 border-rose-500/20", desc: "nicht vorgesehen" },
              em: { badge: "✗", badgeColor: "text-rose-400 bg-rose-500/10 border-rose-500/20", desc: "nur wenn du es selbst bemerkst" },
            },
            {
              title: "Bankfähige Kennzahlen",
              ic: { badge: "✓", badgeColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", desc: "DSCR, 30-Jahre-Tilgungsplan" },
              or: { badge: "~", badgeColor: "text-amber-400 bg-amber-500/10 border-amber-500/20", desc: "grobe Schätzung" },
              em: { badge: "~", badgeColor: "text-amber-400 bg-amber-500/10 border-amber-500/20", desc: "möglich, aber fehleranfällig" },
            },
            {
              title: "Steueranalyse (AfA, 15 %)",
              ic: { badge: "✓", badgeColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", desc: "inklusive" },
              or: { badge: "✗", badgeColor: "text-rose-400 bg-rose-500/10 border-rose-500/20", desc: "meist nicht enthalten" },
              em: { badge: "~", badgeColor: "text-amber-400 bg-amber-500/10 border-amber-500/20", desc: "nur mit Steuerberater" },
            },
            {
              title: "Zeitaufwand",
              ic: { badge: "✓", badgeColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", desc: "< 60 Sekunden" },
              or: { badge: "~", badgeColor: "text-amber-400 bg-amber-500/10 border-amber-500/20", desc: "ca. 5 Minuten" },
              em: { badge: "✗", badgeColor: "text-rose-400 bg-rose-500/10 border-rose-500/20", desc: "3–6 Stunden" },
            },
            {
              title: "Preis",
              ic: { badge: "✓", badgeColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", desc: "14,99–29,99 € einmalig" },
              or: { badge: "~", badgeColor: "text-amber-400 bg-amber-500/10 border-amber-500/20", desc: "meist kostenlos, aber oberflächlich" },
              em: { badge: "~", badgeColor: "text-amber-400 bg-amber-500/10 border-amber-500/20", desc: "kostenlos, kostet aber deine Zeit" },
            }
          ].map((row, idx) => (
            <div key={idx} className="comparison-table-wrapper rounded-3xl p-5 space-y-3 shadow-md border">
              <h3 className="comparison-immo-text text-xs font-black uppercase tracking-wider">{row.title}</h3>
              
              <div className="space-y-2">
                {/* Immo-Check (Highlighted) */}
                <div className="comparison-immo-cell flex items-center space-x-3 border p-3 rounded-2xl">
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center font-black text-[10px] shrink-0 ${row.ic.badgeColor}`}>
                    {row.ic.badge}
                  </div>
                  <div>
                    <span className="text-indigo-700 dark:text-indigo-400 font-black block text-[8px] uppercase tracking-wider">Immo-Check</span>
                    <span className="comparison-immo-text font-extrabold text-[11px] leading-snug">{row.ic.desc}</span>
                  </div>
                </div>

                {/* Online-Rechner */}
                <div className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-900/60 p-3 rounded-2xl">
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center font-black text-[10px] shrink-0 ${row.or.badgeColor}`}>
                    {row.or.badge}
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-600 font-bold block text-[8px] uppercase tracking-wider">Online-Rechner</span>
                    <span className="comparison-other-text font-medium text-[11px] leading-snug">{row.or.desc}</span>
                  </div>
                </div>

                {/* Excel / manuell */}
                <div className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-900/60 p-3 rounded-2xl">
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center font-black text-[10px] shrink-0 ${row.em.badgeColor}`}>
                    {row.em.badge}
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-600 font-bold block text-[8px] uppercase tracking-wider">Excel / Manuell</span>
                    <span className="comparison-other-text font-medium text-[11px] leading-snug">{row.em.desc}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Dokumentenanalyse */}
      <section className="bg-slate-50/50 dark:bg-slate-900/15 border-t border-slate-200 dark:border-slate-900 border-b border-slate-200 dark:border-slate-900 py-20 relative z-10 text-center">
        <div className="max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center text-left">
          
          <div className="lg:col-span-5 space-y-5">
            <span className="text-[9px] text-[#635BFF] font-black uppercase tracking-widest block">DUE DILIGENCE</span>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              Risiken erkennen, bevor du unterschreibst.
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-semibold">
              Immo-Check prüft hochgeladene Dokumente auf fehlende Angaben, auffällige Klauseln und mögliche Risiken und erstellt daraus konkrete Rückfragen für Makler oder Eigentümer.
            </p>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-[#020617] border border-slate-200 dark:border-slate-850 rounded-3xl p-6 space-y-4 shadow-xl dark:shadow-2xl transition-colors duration-200">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-900 pb-3">
              <span className="font-extrabold text-slate-900 dark:text-white text-xs uppercase tracking-wider">Beispielanalyse: Geprüfte Unterlagen</span>
              <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold">Qualitätscheck</span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-50 dark:bg-slate-950/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-900 flex justify-between items-start font-semibold">
                <div>
                  <strong className="text-slate-900 dark:text-white block">1. Grundbuch &amp; Lasten</strong>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">Prüfe Abteilung II &amp; III auf Nießbrauch, Grundschulden oder Wegerechte.</p>
                </div>
                <span className="text-[9px] font-bold text-slate-500">Muster</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-900 flex justify-between items-start font-semibold">
                <div>
                  <strong className="text-slate-900 dark:text-white block">2. Energieausweis &amp; Sanierung</strong>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">Erkenne gesetzliche Sanierungspflichten (GEG) und Dämmungsbedarf.</p>
                </div>
                <span className="text-[9px] font-bold text-slate-500">Muster</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-900 flex justify-between items-start font-semibold">
                <div>
                  <strong className="text-slate-900 dark:text-white block">3. Mietvertrag &amp; Teilungserklärung</strong>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">Prüfe Sondernutzungsrechte, Betriebskosten-Umlage und Mietklauseln.</p>
                </div>
                <span className="text-[9px] font-bold text-slate-500">Muster</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 10. FAQ */}
      <section id="faq" className="isolate scroll-mt-20 max-w-2xl w-full mx-auto px-6 py-20 space-y-12 relative z-10 text-left border-t border-slate-900/50">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight text-center">Häufig gestellte Fragen</h2>
        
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
            },
            {
              q: 'Ist das bankfähig?',
              a: 'Ja: DSCR, Beleihungsauslauf und Tilgungsplan folgen der Systematik, die Banken für die Kapitaldienstfähigkeit prüfen.'
            },
            {
              q: 'Woher kommen eure Zahlen?',
              a: 'Amtliche Bodenrichtwerte der Gutachterausschüsse (BORIS), offizielle Mietspiegel der Kommunen, GEG-Vorgaben und Baukosten nach BKI-Index — die wesentlichen Marktdaten und Bewertungsansätze sind im Bericht transparent mit Quelle und Herleitung ausgewiesen.'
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
      <footer className="border-t border-slate-900 bg-slate-950/60 py-16 px-6 mt-auto text-xs text-slate-500 no-print pb-28 md:pb-16 relative z-10">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="grid grid-cols-2 md:grid-cols-12 gap-8 text-left">
            
            {/* Column 1: Logo & Info */}
            <div className="col-span-2 md:col-span-4 space-y-3.5">
              <div className="flex items-center space-x-2 text-white">
                <Building2 className="w-5 h-5 text-[#635BFF]" />
                <span className="text-sm font-black tracking-tight">Immo-Check</span>
              </div>
              <p className="text-[10px] text-slate-500 font-semibold leading-relaxed max-w-xs">
                KI-gestützte Immobilienanalyse aus Dokumenten in unter 60 Sekunden. Bankfähig, quellenoffen, ohne Abo.
              </p>
            </div>

            {/* Column 2: Product */}
            <div className="col-span-1 md:col-span-2 space-y-3.5">
              <span className="text-[9px] text-white font-extrabold uppercase tracking-wider block">Produkt</span>
              <ul className="space-y-2 font-semibold">
                <li>
                  <a 
                    href="#pricing" 
                    onClick={(e) => { e.preventDefault(); scrollToAnchor('pricing'); }}
                    className="hover:text-slate-350 transition cursor-pointer"
                  >
                    Preise
                  </a>
                </li>
                <li>
                  <a 
                    href="#sample-analysis" 
                    onClick={(e) => { e.preventDefault(); scrollToAnchor('sample-analysis'); }}
                    className="hover:text-slate-350 transition cursor-pointer"
                  >
                    Beispielanalyse
                  </a>
                </li>
                <li>
                  <a 
                    href="#faq" 
                    onClick={(e) => { e.preventDefault(); scrollToAnchor('faq'); }}
                    className="hover:text-slate-350 transition cursor-pointer"
                  >
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Company */}
            <div className="col-span-1 md:col-span-2 space-y-3.5">
              <span className="text-[9px] text-white font-extrabold uppercase tracking-wider block">Unternehmen</span>
              <ul className="space-y-2 font-semibold">
                <li>
                  <span className="text-slate-600 block">Über uns</span>
                </li>
                <li>
                  <span className="text-slate-600 block">Kontakt</span>
                </li>
              </ul>
            </div>

            {/* Column 4: Legal */}
            <div className="col-span-1 md:col-span-2 space-y-3.5">
              <span className="text-[9px] text-white font-extrabold uppercase tracking-wider block">Rechtliches</span>
              <ul className="space-y-2 font-semibold text-xs text-slate-500">
                <li>
                  <button
                    onClick={() => window.dispatchEvent(new Event('open-cookie-settings'))}
                    className="hover:text-slate-350 transition bg-transparent border-0 p-0 text-left cursor-pointer font-semibold font-sans text-xs text-slate-500"
                  >
                    Cookie-Einstellungen
                  </button>
                </li>
                <li>
                  <span className="text-slate-600 cursor-default" title="In anwaltlicher Prüfung vor Veröffentlichung">
                    Impressum (In Prüfung)
                  </span>
                </li>
                <li>
                  <span className="text-slate-600 cursor-default" title="In anwaltlicher Prüfung vor Veröffentlichung">
                    Datenschutz (In Prüfung)
                  </span>
                </li>
                <li>
                  <span className="text-slate-600 cursor-default" title="In anwaltlicher Prüfung vor Veröffentlichung">
                    AGB (In Prüfung)
                  </span>
                </li>
              </ul>
            </div>

            {/* Column 5: Social */}
            <div className="col-span-1 md:col-span-2 space-y-3.5">
              <span className="text-[9px] text-white font-extrabold uppercase tracking-wider block">Folgen</span>
              <div className="flex items-center space-x-3.5">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-slate-900 border border-slate-850 hover:border-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition"
                  aria-label="Instagram"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
                  </svg>
                </a>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-slate-900 border border-slate-850 hover:border-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition"
                  aria-label="TikTok"
                >
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.86-.74-3.94-1.74-.22-.2-.43-.4-.63-.62v7.26c.12 4.05-2.65 7.98-6.79 8.78-4.63.95-9.41-2.22-9.98-6.88-.63-4.71 2.87-9.51 7.6-9.98.6-.07 1.21-.07 1.81.01v4.13c-.94-.3-1.99-.21-2.86.32-.97.58-1.57 1.66-1.56 2.78.02 2.13 2.1 3.92 4.24 3.52 1.34-.23 2.45-1.39 2.52-2.76.02-2.31.01-4.63.01-6.95v-10c-.03-.02-.04-.04-.07-.06z"/>
                  </svg>
                </a>
              </div>
            </div>

          </div>

          {/* Bottom Line */}
          <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-slate-900 gap-4 text-[10px] font-black uppercase tracking-wider">
            <span>&copy; 2026 Immo-Check. Alle Rechte vorbehalten.</span>
            <div className="flex space-x-1 text-slate-600">
              <span>DSGVO-konform</span>
              <span>·</span>
              <span>EU-Server</span>
              <span>·</span>
              <span>Bundesweite Analyse</span>
            </div>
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

      {/* Stripe Payment Checkout Modal */}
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
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-200">Bestellung abschließen</h3>
            </div>
 
            <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-900 space-y-2 text-left">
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
 
            <form onSubmit={handleStripeCheckout} className="space-y-5">
              {/* Mandatory Checklist for premature waiver of right of withdrawal */}
              <div className="flex items-start space-x-2.5 text-left">
                <input
                  type="checkbox"
                  id="withdrawalWaiver"
                  required
                  checked={withdrawalWaiver}
                  onChange={(e) => setWithdrawalWaiver(e.target.checked)}
                  className="w-4 h-4 bg-slate-950 border border-slate-850 rounded text-indigo-650 focus:ring-indigo-500 shrink-0 mt-0.5"
                />
                <label htmlFor="withdrawalWaiver" className="text-[9.5px] text-slate-400 font-semibold leading-relaxed cursor-pointer select-none">
                  Ich stimme der sofortigen Ausführung des Vertrages zu und bestätige, dass ich mein Widerrufsrecht bei Beginn der Ausführung verliere.
                </label>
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
                    <span>Weiter zur sicheren Zahlung</span>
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
