'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Eye, CreditCard, Sparkles, Building2, UserPlus, ArrowRight, X } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const { isLoggedIn, userEmail, logout, register, purchasePackageSimulate } = useAuth();
  
  const [showCheckout, setShowCheckout] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [selectedPackage, setSelectedPackage] = useState<{ name: string; price: number; credits: number } | null>(null);

  // Form states
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);

  const packages = [
    {
      name: 'Basic-Check',
      description: 'Einmalige Prüfung von 1 Objekt',
      price: 14.99,
      credits: 1,
      popular: false,
      features: [
        '1 vollständige Immobilienanalyse',
        'Exposé PDF-Upload & KI-Auslesung',
        'Live-Dashboard (Rendite, Cashflow)',
        '15%-Steuergrenzen-Kalkulator',
        'Inklusive Lage- & POI-Analyse'
      ]
    },
    {
      name: 'Premium-Check',
      description: 'Prüfung von 2 Objekten',
      price: 24.99,
      credits: 2,
      popular: true,
      features: [
        '2 vollständige Immobilienanalysen',
        'Exposé PDF-Upload & KI-Auslesung',
        'Live-Dashboard (Rendite, Cashflow)',
        '15%-Steuergrenzen-Kalkulator',
        'Inklusive Lage- & POI-Analyse',
        'PDF-Berichtsexport für Banken'
      ]
    },
    {
      name: 'Pro-Check',
      description: 'Prüfung von 3 Objekten',
      price: 29.99,
      credits: 3,
      popular: false,
      features: [
        '3 vollständige Immobilienanalysen',
        'Exposé PDF-Upload & KI-Auslesung',
        'Live-Dashboard (Rendite, Cashflow)',
        '15%-Steuergrenzen-Kalkulator',
        'Inklusive Lage- & POI-Analyse',
        'PDF-Berichtsexport für Banken',
        'Premium Support per E-Mail'
      ]
    }
  ];

  const handleBuyClick = (pkg: typeof packages[0]) => {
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
      // Register with credits based on selected package (or 0 if none)
      const startingCredits = selectedPackage ? selectedPackage.credits : 0;
      await register(emailInput, startingCredits);
      setShowAuthModal(false);
      
      if (selectedPackage) {
        setShowCheckout(true);
      } else {
        router.push('/dashboard');
      }
    } else {
      // Simple login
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
    // Navigate straight to dashboard in guest / demo mode
    router.push('/dashboard?demo=true');
  };

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900/50 via-slate-950 to-slate-950">
      
      {/* Background glowing effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-emerald-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => router.push('/')}>
            <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-white">Immo<span className="text-indigo-500">-Check</span></span>
              <span className="text-[10px] block text-slate-400 font-bold uppercase tracking-wider">Investitionsanalyse</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <div className="flex items-center space-x-4">
                <div className="text-right hidden sm:block">
                  <span className="text-xs font-semibold text-white block">{userEmail}</span>
                  <span className="text-[10px] text-indigo-400 font-bold">Credits vorhanden</span>
                </div>
                <button
                  onClick={() => router.push('/dashboard')}
                  className="bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs py-2 px-4 rounded-xl transition border border-slate-700"
                >
                  Dashboard
                </button>
                <button
                  onClick={logout}
                  className="text-xs text-rose-400 hover:text-rose-300 font-semibold transition bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/10 px-3 py-1.5 rounded-xl"
                >
                  Abmelden
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setShowAuthModal(true);
                  }}
                  className="text-xs font-bold text-slate-300 hover:text-white transition"
                >
                  Einloggen
                </button>
                <button
                  onClick={() => {
                    setAuthMode('register');
                    setShowAuthModal(true);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-4 rounded-xl transition shadow-lg shadow-indigo-600/15"
                >
                  Konto erstellen
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-16 text-center space-y-6 relative z-10 flex-1 flex flex-col justify-center">
        <div className="inline-flex items-center space-x-1.5 bg-indigo-500/10 text-indigo-400 text-xs font-bold px-4 py-1.5 rounded-full border border-indigo-500/20 uppercase tracking-wider mb-2">
          <Sparkles className="w-4.5 h-4.5" />
          <span>KI-gestützte Immobilienbewertung</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight max-w-4xl mx-auto leading-[1.1]">
          Immobilie kaufen oder nicht? <br />
          <span className="bg-gradient-to-r from-indigo-400 via-indigo-500 to-indigo-600 bg-clip-text text-transparent">
            Entscheide mit der Sicherheit von Profis.
          </span>
        </h1>
        
        <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
          Lade einfach dein Exposé-PDF hoch. Unsere integrierte KI extrahiert alle relevanten Kennzahlen und berechnet Rendite, Steuervorteile, Sanierungskosten und Zinsrisiken live im Dashboard.
        </p>

        <div className="pt-6 flex flex-col sm:flex-row justify-center items-center gap-4">
          <button
            onClick={handleDemoClick}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 px-8 rounded-2xl transition duration-200 glow-button text-sm flex items-center justify-center space-x-2"
          >
            <Eye className="w-4.5 h-4.5" />
            <span>Muster-Dashboard live testen</span>
          </button>
          <a
            href="#pricing"
            className="text-xs font-bold text-slate-300 hover:text-white transition py-3 px-6 flex items-center space-x-1"
          >
            <span>Preismodelle ansehen</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Live preview representation */}
        <div className="pt-10 max-w-4xl mx-auto">
          <div className="rounded-3xl border border-slate-900 bg-slate-950/60 p-3 shadow-2xl relative group overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10" />
            
            <div className="bg-slate-900/20 rounded-2xl overflow-hidden aspect-video border border-slate-800/80 flex items-center justify-center relative min-h-[300px]">
              {/* Graphical simulation of dashboard dashboard preview */}
              <div className="absolute inset-0 p-6 grid grid-cols-12 gap-4 text-left select-none opacity-20 pointer-events-none">
                <div className="col-span-3 space-y-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-850">
                  <div className="h-3 bg-slate-700 rounded w-3/4" />
                  <div className="h-6 bg-slate-850 rounded" />
                  <div className="h-6 bg-slate-850 rounded" />
                </div>
                <div className="col-span-6 space-y-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-850">
                  <div className="h-3 bg-slate-700 rounded w-1/2" />
                  <div className="h-28 bg-slate-850 rounded" />
                </div>
                <div className="col-span-3 space-y-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-850">
                  <div className="h-3 bg-slate-700 rounded w-2/3" />
                  <div className="h-20 bg-slate-850 rounded-full w-20 mx-auto" />
                </div>
              </div>

              <div className="z-20 text-center space-y-4 max-w-sm px-6">
                <div className="bg-indigo-600/10 text-indigo-400 p-4 rounded-2xl inline-block border border-indigo-500/25">
                  <Building2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white tracking-tight">Vollständiges Interaktives Musterobjekt</h3>
                <p className="text-xs text-slate-400">
                  Teste alle Berechnungsmodi (Eigennutzung vs. Kapitalanlage) vorab live mit echten Muster-Daten aus Bochum.
                </p>
                <button
                  onClick={handleDemoClick}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-6 rounded-xl transition text-xs shadow-lg shadow-indigo-600/15"
                >
                  Demo-Daten laden
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Models */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 py-24 border-t border-slate-900 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <h2 className="text-3xl font-black text-white tracking-tight">Einfache, transparente Preise</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Egal ob du dein Traumhaus suchst oder dein nächstes Renditeobjekt planst. Wähle das passende Paket. Keine Abonnements.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-stretch">
          {packages.map((pkg, i) => (
            <div
              key={i}
              className={`glass-card rounded-3xl p-8 flex flex-col justify-between border relative transition duration-300 hover:-translate-y-1 ${
                pkg.popular 
                  ? 'border-indigo-500 shadow-xl shadow-indigo-500/5' 
                  : 'border-slate-850 hover:border-slate-800'
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[9px] font-black tracking-widest uppercase px-3.5 py-1 rounded-full shadow-md shadow-indigo-500/20">
                  Beliebtestes Paket
                </div>
              )}
              
              <div>
                <h3 className="text-base font-black text-white">{pkg.name}</h3>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal">{pkg.description}</p>
                
                <div className="my-6">
                  <span className="text-4xl font-black text-white">{pkg.price.toFixed(2).replace('.', ',')} €</span>
                  <span className="text-[10px] text-slate-500 block mt-1.5 uppercase font-bold tracking-wider">Einmalige Zahlung</span>
                </div>

                <ul className="space-y-3.5 text-xs text-slate-350">
                  {pkg.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start space-x-2.5">
                      <ShieldCheck className="w-4.5 h-4.5 text-indigo-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <button
                  onClick={() => handleBuyClick(pkg)}
                  className={`w-full font-bold py-3 px-4 rounded-xl text-xs transition duration-150 ${
                    pkg.popular
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/15 glow-button'
                      : 'bg-slate-850 hover:bg-slate-800 text-slate-200 border border-slate-700'
                  }`}
                >
                  Jetzt buchen
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-card max-w-sm w-full rounded-3xl p-6 shadow-2xl relative space-y-5 border border-slate-800">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center space-y-1">
              <h3 className="text-xl font-black text-white tracking-tight">
                {authMode === 'register' ? 'Konto erstellen' : 'Einloggen'}
              </h3>
              <p className="text-[10px] text-slate-400">
                {authMode === 'register' 
                  ? 'Erstelle ein Konto, um deine Analysen dauerhaft zu speichern.' 
                  : 'Melde dich an, um auf deine gespeicherten Objekte zuzugreifen.'}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">E-Mail-Adresse</label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
                  placeholder="name@beispiel.de"
                />
              </div>
              
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Passwort</label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition duration-150 text-xs shadow-lg shadow-indigo-600/15"
              >
                {authMode === 'register' ? 'Kostenlos Registrieren' : 'Jetzt Einloggen'}
              </button>
            </form>

            <p className="text-[10px] text-center text-slate-400">
              {authMode === 'register' ? 'Schon registriert?' : 'Noch kein Konto?'} {' '}
              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'register' ? 'login' : 'register')}
                className="text-indigo-400 font-bold hover:underline"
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
          <div className="bg-slate-950 max-w-md w-full rounded-3xl p-6 border-2 border-indigo-600 shadow-2xl relative space-y-6">
            <button
              onClick={() => setShowCheckout(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white transition"
              disabled={processingPayment}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-indigo-400 justify-center">
              <CreditCard className="w-5 h-5" />
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-200">Stripe Checkout Simulator</h3>
            </div>

            <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-850 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Produkt:</span>
                <span className="font-bold text-white">{selectedPackage.name}</span>
              </div>
              <div className="flex justify-between text-xs border-b border-slate-800 pb-2">
                <span className="text-slate-400">Guthaben:</span>
                <span className="font-bold text-indigo-400">+{selectedPackage.credits} Analysen</span>
              </div>
              <div className="flex justify-between text-sm pt-1 font-black">
                <span className="text-slate-350">Gesamtbetrag:</span>
                <span className="text-white">{selectedPackage.price.toFixed(2).replace('.', ',')} €</span>
              </div>
            </div>

            <form onSubmit={handleStripeCheckout} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Karteninhaber</label>
                <input
                  type="text"
                  required
                  defaultValue="Dr. Max Mustermann"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Kartennummer</label>
                <input
                  type="text"
                  required
                  defaultValue="4242 4242 4242 4242"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Gültig bis</label>
                  <input
                    type="text"
                    required
                    defaultValue="12/28"
                    placeholder="MM/JJ"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">CVC / Prüfziffer</label>
                  <input
                    type="text"
                    required
                    defaultValue="123"
                    placeholder="123"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={processingPayment}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-850 text-white font-bold py-3.5 rounded-xl transition duration-150 text-xs shadow-lg shadow-indigo-600/15 flex items-center justify-center space-x-2"
              >
                {processingPayment ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Verarbeite Zahlung...</span>
                  </>
                ) : (
                  <>
                    <span>Jetzt sicher bezahlen</span>
                  </>
                )}
              </button>
            </form>

            <p className="text-[10px] text-center text-slate-500 flex items-center justify-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Sichere 256-Bit SSL-Verschlüsselung</span>
            </p>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-10 px-6 mt-auto text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <span>&copy; 2026 Immo-Check. Alle Rechte vorbehalten.</span>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-slate-350 transition">Impressum</a>
            <a href="#" className="hover:text-slate-350 transition">Datenschutz</a>
            <a href="#" className="hover:text-slate-350 transition">AGB</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
