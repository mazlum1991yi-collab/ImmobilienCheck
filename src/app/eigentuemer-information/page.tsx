'use client';

import React from 'react';
import { ArrowLeft, Users, Info, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function EigentuemerInformationPage() {
  const tocItems = [
    { id: 'worum', label: '1. Worum es hier geht' },
    { id: 'herkunft', label: '2. Woher Ihre Daten stammen' },
    { id: 'nutzung', label: '3. Wofür wir sie nutzen' },
    { id: 'rechtsgrundlage', label: '4. Rechtsgrundlage' },
    { id: 'speicher', label: '5. Speicherdauer' },
    { id: 'empfaenger', label: '6. Empfänger / KI-Verarbeitung' },
    { id: 'warum-oeffentlich', label: '7. Warum öffentliche Information' },
    { id: 'rechte', label: '8. Ihre Rechte & Kontakt' },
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
      {/* Violet Info Banner */}
      <div className="border-b border-indigo-550/20 bg-indigo-950/20 py-3 px-6 text-center text-xs font-semibold text-indigo-400 flex items-center justify-center space-x-2">
        <Info className="w-4 h-4 shrink-0 text-indigo-400" />
        <span>DATENSCHUTZHINWEIS - Information für Dritte nach Art. 14 DSGVO bei der Auswertung von Immobiliendokumenten.</span>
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
              <Users className="w-4 h-4" />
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
              <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest block">Art. 14 DSGVO Pflichtinformation</span>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Information für Eigentümerinnen und Eigentümer</h1>
              <p className="text-xs text-slate-500 font-medium">Letzte Aktualisierung: 27. August 2026</p>
            </header>

            <div className="prose prose-invert max-w-none text-sm text-slate-350 space-y-8 leading-relaxed font-medium">
              
              {/* Sec 1 */}
              <section id="worum" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">1. Worum es hier geht</h2>
                <p>
                  Immo-Check ist eine Plattform, mit der Kaufinteressent:innen Immobiliendokumente
                  hochladen und automatisiert auswerten lassen, bevor sie eine Immobilie kaufen.
                  Wenn Sie diese Seite über einen Link in einem Bericht oder in unserer
                  Datenschutzerklärung erreicht haben, ist es möglich, dass Ihre Immobilie oder
                  Ihr Name Teil einer solchen Analyse war — ohne dass Sie selbst Kund:in von
                  uns sind.
                </p>
              </section>

              {/* Sec 2 */}
              <section id="herkunft" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">2. Woher Ihre Daten stammen</h2>
                <p>
                  Wir haben Ihre Daten nicht direkt bei Ihnen erhoben. Sie stammen aus
                  Dokumenten, die eine dritte Person (unser:e zahlende:r Kund:in, i. d. R. eine
                  kaufinteressierte Person) im Rahmen einer eigenen Kaufprüfung hochgeladen hat,
                  etwa: Grundbuchauszug, Exposé/Grundriss, Energieausweis, Mietverträge oder
                  WEG-Protokolle (sofern hochgeladen), Nebenkosten-/Hausgeldabrechnungen.
                </p>
              </section>

              {/* Sec 3 */}
              <section id="nutzung" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">3. Wofür wir sie nutzen</h2>
                <p>
                  Ausschließlich zur Erstellung des Analyseberichts für unsere:n Kund:in. Wir
                  nutzen die Daten nicht für Werbung, verkaufen sie nicht weiter und erstellen
                  kein Profil über Sie. Es findet keine automatisierte Entscheidung mit
                  rechtlicher Wirkung Ihnen gegenüber statt (Art. 22 DSGVO) — der Bericht ist
                  eine unverbindliche Einschätzung für die kaufende Person.
                </p>
              </section>

              {/* Sec 4 */}
              <section id="rechtsgrundlage" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">4. Rechtsgrundlage</h2>
                <p>
                  Die Verarbeitung stützt sich auf unser berechtigtes Interesse bzw. das
                  unserer Kund:innen, eine informierte Kaufentscheidung treffen zu können
                  (Art. 6 Abs. 1 lit. f DSGVO).
                </p>
                <p>
                  {renderPlaceholder('[Von Anwalt final bestätigen lassen — insbesondere die Interessenabwägung gegenüber den Interessen der betroffenen Eigentümer:innen, das ist die juristisch anspruchsvollste Einzelfrage auf dieser Seite.]')}
                </p>
              </section>

              {/* Sec 5 */}
              <section id="speicher" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">5. Speicherdauer</h2>
                <p>
                  Hochgeladene Quelldokumente werden {renderPlaceholder('[X Tage, z. B. 30 Tage]')} nach Erstellung
                  des Berichts automatisch gelöscht. Der fertige Bericht selbst wird für{' '}
                  {renderPlaceholder('[Dauer, z. B. 12 Monate]')} unter einer Referenznummer gespeichert, danach
                  ebenfalls gelöscht, sofern keine gesetzliche Aufbewahrungspflicht entgegensteht.
                </p>
              </section>

              {/* Sec 6 */}
              <section id="empfaenger" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">6. Empfänger / KI-Verarbeitung</h2>
                <p>
                  Die automatisierte Analyse läuft über {renderPlaceholder('[KI-Anbieter benennen]')} als
                  Auftragsverarbeiter innerhalb der EU. Vertraglich ausgeschlossen: Nutzung
                  Ihrer Daten zum Training von KI-Modellen. Kein Zugriff durch Dritte
                  außerhalb der Vertragsverarbeitung.
                </p>
              </section>

              {/* Sec 7 */}
              <section id="warum-oeffentlich" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">7. Warum Sie diese öffentliche Information statt einer persönlichen Benachrichtigung erhalten</h2>
                <p>
                  Uns lagen zum Zeitpunkt der Verarbeitung keine Kontaktdaten von Ihnen vor,
                  um Sie individuell zu benachrichtigen (Art. 14 Abs. 5 lit. b DSGVO). Diese
                  Seite ist unser Weg, unserer gesetzlichen Informationspflicht dennoch
                  nachzukommen.
                </p>
              </section>

              {/* Sec 8 */}
              <section id="rechte" className="scroll-mt-28 space-y-4">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">8. Ihre Rechte</h2>
                <p>
                  Sie haben das Recht auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung
                  (Art. 17) und Widerspruch gegen die Verarbeitung (Art. 21 DSGVO) — formlos
                  per E-Mail an uns. Zusätzlich können Sie sich bei der für uns zuständigen
                  Datenschutzaufsichtsbehörde beschweren:{' '}
                  {renderPlaceholder('[Landesdatenschutzbehörde am Firmensitz einfügen]')}.
                </p>

                <div className="bg-slate-900/40 border border-slate-900 p-5 rounded-2xl space-y-2 mt-6">
                  <h3 className="font-black text-white text-xs uppercase tracking-wider">Kontakt für Auskunft, Berichtigung oder Löschung:</h3>
                  <div className="text-xs text-slate-400 space-y-1">
                    <p className="flex items-center space-x-2">
                      <span className="text-slate-500">Name:</span>
                      <span>{renderPlaceholder('[Firmenname]')}</span>
                    </p>
                    <p className="flex items-center space-x-2">
                      <span className="text-slate-500">E-Mail:</span>
                      <span>{renderPlaceholder('[E-Mail-Adresse]')}</span>
                    </p>
                    <p className="flex items-center space-x-2">
                      <span className="text-slate-500">Anschrift:</span>
                      <span>{renderPlaceholder('[Anschrift]')}</span>
                    </p>
                  </div>
                </div>
              </section>

            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
