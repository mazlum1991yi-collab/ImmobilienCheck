'use client';

import React from 'react';
import { ArrowLeft, Landmark, FileText, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function ImpressumPage() {
  const tocItems = [
    { id: 'allgemein', label: 'Angaben gemäß § 5 DDG' },
    { id: 'vertreten', label: 'Vertretung' },
    { id: 'kontakt', label: 'Kontakt' },
    { id: 'register', label: 'Registereintrag' },
    { id: 'ustid', label: 'Umsatzsteuer-ID' },
    { id: 'verantwortlich', label: 'Verantwortlich nach § 18 MStV' },
    { id: 'streit', label: 'EU-Streitschlichtung' },
    { id: 'verbraucher', label: 'Verbraucherstreitbeilegung' },
  ];

  const renderPlaceholder = (text: string) => (
    <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono rounded px-1.5 py-0.5 text-xs inline-block my-0.5">
      {text}
    </span>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500/20 selection:text-indigo-200">
      <head>
        <meta name="robots" content="noindex, nofollow" />
      </head>
      {/* Top Warning Banner */}
      <div className="border-b border-amber-500/20 bg-amber-500/5 py-3 px-6 text-center text-xs font-semibold text-amber-400 flex items-center justify-center space-x-2">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>ENTWURF - Nicht zur Veröffentlichung freigegeben. Bitte vor Livegang von einem Rechtsanwalt prüfen lassen.</span>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Back Link */}
        <Link 
          href="/" 
          className="inline-flex items-center space-x-2 text-xs font-bold text-slate-400 hover:text-white transition mb-8 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Zurück zur Startseite</span>
        </Link>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left: Sticky ToC */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24 h-fit hidden lg:block space-y-6">
            <div className="flex items-center space-x-2 text-indigo-400 font-bold border-b border-slate-900 pb-3">
              <Landmark className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider">Inhaltsverzeichnis</span>
            </div>
            <nav className="flex flex-col space-y-2.5 text-xs font-bold">
              {tocItems.map((item) => (
                <a 
                  key={item.id} 
                  href={`#${item.id}`} 
                  className="text-slate-400 hover:text-white transition duration-150 block"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </aside>

          {/* Right: Legal Text */}
          <main className="lg:col-span-9 space-y-12">
            <header className="space-y-4">
              <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest block">Rechtliche Pflichtangaben</span>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Impressum</h1>
              <p className="text-xs text-slate-500 font-medium">Letzte Aktualisierung: 27. August 2026</p>
            </header>

            <div className="prose prose-invert max-w-none text-sm text-slate-350 space-y-8 leading-relaxed font-medium">
              
              {/* Sec 1 */}
              <section id="allgemein" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">Angaben gemäß § 5 DDG</h2>
                <div className="space-y-1">
                  <p className="block">
                    {renderPlaceholder('[Firmenname / Rechtsform, z. B. „Immo-Check GmbH“ oder bei Einzelunternehmen: Vor- und Nachname]')}
                  </p>
                  <p className="block">
                    {renderPlaceholder('[Straße, Hausnummer]')}
                  </p>
                  <p className="block">
                    {renderPlaceholder('[PLZ, Ort]')}
                  </p>
                  <p className="block">
                    {renderPlaceholder('[Land]')}
                  </p>
                </div>
              </section>

              {/* Sec 2 */}
              <section id="vertreten" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">Vertreten durch:</h2>
                <p>
                  {renderPlaceholder('[Name(n) der Geschäftsführer/Vorstände/Inhaber]')}
                </p>
              </section>

              {/* Sec 3 */}
              <section id="kontakt" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">Kontakt:</h2>
                <div className="space-y-1">
                  <p className="flex items-center space-x-2">
                    <span className="text-slate-500">Telefon:</span>
                    <span>{renderPlaceholder('[Telefonnummer]')}</span>
                  </p>
                  <p className="flex items-center space-x-2">
                    <span className="text-slate-500">E-Mail:</span>
                    <span>{renderPlaceholder('[E-Mail-Adresse]')}</span>
                  </p>
                </div>
              </section>

              {/* Sec 4 */}
              <section id="register" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">Registereintrag:</h2>
                <div className="space-y-2">
                  <p>Eintragung im Handelsregister</p>
                  <p className="flex items-center space-x-2">
                    <span className="text-slate-500">Registergericht:</span>
                    <span>{renderPlaceholder('[z. B. Amtsgericht Bochum]')}</span>
                  </p>
                  <p className="flex items-center space-x-2">
                    <span className="text-slate-500">Registernummer:</span>
                    <span>{renderPlaceholder('[HRB …]')}</span>
                  </p>
                </div>
              </section>

              {/* Sec 5 */}
              <section id="ustid" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">Umsatzsteuer-ID:</h2>
                <p>
                  Umsatzsteuer-Identifikationsnummer gemäß §27a Umsatzsteuergesetz:{' '}
                  {renderPlaceholder('[DE…]')}
                </p>
              </section>

              {/* Sec 6 */}
              <section id="verantwortlich" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV:</h2>
                <p>
                  {renderPlaceholder('[Name, Anschrift — nur nötig, falls redaktionelle/journalistische Inhalte wie ein Blog angeboten werden]')}
                </p>
              </section>

              {/* Sec 7 */}
              <section id="streit" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">EU-Streitschlichtung</h2>
                <p>
                  Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:{' '}
                  <a 
                    href="https://ec.europa.eu/consumers/odr/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[#635BFF] hover:underline"
                  >
                    https://ec.europa.eu/consumers/odr/
                  </a>.
                </p>
                <p>Unsere E-Mail-Adresse finden Sie oben im Impressum.</p>
              </section>

              {/* Sec 8 */}
              <section id="verbraucher" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">Verbraucherstreitbeilegung</h2>
                <p>
                  Wir sind {renderPlaceholder('[nicht bereit / bereit]')}, an einem Streitbeilegungsverfahren vor einer
                  Verbraucherschlichtungsstelle teilzunehmen. {renderPlaceholder('[Falls bereit: Stelle benennen]')}
                </p>
              </section>

            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
