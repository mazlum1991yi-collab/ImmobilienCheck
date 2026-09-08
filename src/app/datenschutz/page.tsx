'use client';

import React from 'react';
import { ArrowLeft, Shield, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function DatenschutzPage() {
  const tocItems = [
    { id: 'verantwortlich', label: '1. Verantwortlicher' },
    { id: 'allgemeines', label: '2. Allgemeines zur Datenverarbeitung' },
    { id: 'serverlogs', label: '3. Bereitstellung der Plattform / Server-Logfiles' },
    { id: 'kernverarbeitung', label: '4. Hochgeladene Immobiliendokumente' },
    { id: 'ki', label: '5. Automatisierte Verarbeitung / KI' },
    { id: 'zahlung', label: '6. Zahlungsabwicklung' },
    { id: 'kontakt', label: '7. Kontaktaufnahme' },
    { id: 'empfaenger', label: '8. Empfänger und Auftragsverarbeiter' },
    { id: 'drittland', label: '9. Übermittlung in Drittländer' },
    { id: 'rechte', label: '10. Ihre Rechte' },
    { id: 'cookies', label: '11. Cookies und Tracking' },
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
              <Shield className="w-4 h-4" />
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
              <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest block">Datenschutz nach DSGVO</span>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Datenschutzerklärung</h1>
              <p className="text-xs text-slate-500 font-medium">Letzte Aktualisierung: 27. August 2026</p>
            </header>

            <div className="prose prose-invert max-w-none text-sm text-slate-350 space-y-8 leading-relaxed font-medium">
              
              {/* Sec 1 */}
              <section id="verantwortlich" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">1. Verantwortlicher</h2>
                <p>
                  {renderPlaceholder('[Firmenname]')}, {renderPlaceholder('[Anschrift]')},{' '}
                  {renderPlaceholder('[E-Mail]')}, {renderPlaceholder('[Telefon]')}
                </p>
                <p>
                  {renderPlaceholder('[Falls vorhanden: Datenschutzbeauftragter — Name, Kontakt]')}
                </p>
              </section>

              {/* Sec 2 */}
              <section id="allgemeines" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">2. Allgemeines zur Datenverarbeitung</h2>
                <p>
                  Wir verarbeiten personenbezogene Daten nur im erforderlichen Umfang und auf Grundlage
                  einer gesetzlichen Erlaubnis (Art. 6 DSGVO) — insbesondere zur Vertragserfüllung
                  (Art. 6 Abs. 1 lit. b), aufgrund berechtigter Interessen (lit. f) oder Einwilligung (lit. a).
                </p>
              </section>

              {/* Sec 3 */}
              <section id="serverlogs" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">3. Bereitstellung der Plattform / Server-Logfiles</h2>
                <p>
                  Beim Aufruf der Plattform erhebt unser Hosting-Anbieter {renderPlaceholder('[Hosting-Anbieter, z. B. Vercel Inc.]')}{' '}
                  automatisch Server-Logdaten (IP-Adresse, Zeitpunkt, aufgerufene Seite, Browsertyp).
                </p>
                <p>
                  {renderPlaceholder('[Falls Hosting außerhalb der EU/EWG: Drittlandtransfer-Hinweis, siehe Abschnitt 9]')}
                </p>
              </section>

              {/* Sec 4 */}
              <section id="kernverarbeitung" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">4. Hochgeladene Immobiliendokumente (Kernverarbeitung)</h2>
                <p>
                  Zur Erbringung unserer Analyse-Leistung laden Sie Dokumente hoch (z. B. Exposé,
                  Grundbuchauszug, Energieausweis, Rechnungen). Diese Dokumente können personenbezogene
                  Daten Dritter enthalten (z. B. Namen von Verkäufern, Mietern, Handwerkern).
                </p>
                <p><strong>Zweck:</strong> automatisierte KI-gestützte Analyse und Erstellung Ihres Berichts.</p>
                <p><strong>Rechtsgrundlage:</strong> Vertragserfüllung, Art. 6 Abs. 1 lit. b DSGVO.</p>
                <p>
                  <strong>Speicherdauer:</strong>{' '}
                  {renderPlaceholder('[genaue Dauer festlegen, z. B. „30 Tage nach Berichtserstellung, danach automatische Löschung, sofern nicht gesetzliche Aufbewahrungspflichten entgegenstehen“]')}
                </p>
                <p>
                  <strong>Weitergabe an Dritte:</strong>{' '}
                  {renderPlaceholder('[KI-Modell-/API-Anbieter benennen, z. B. „OpenAI/Anthropic/Microsoft Azure im Rahmen eines Auftragsverarbeitungsvertrags nach Art. 28 DSGVO“]')}
                </p>
                <div className="bg-indigo-500/5 border border-indigo-500/10 p-4 rounded-xl text-xs mt-4">
                  Mehr dazu, wenn Sie selbst nicht unser:e Kund:in sind, aber Ihre Daten in einem Bericht auftauchen:{' '}
                  <Link href="/eigentuemer-information" className="text-[#635BFF] hover:underline font-bold">
                    Information für Eigentümer:innen
                  </Link>.
                </div>
              </section>

              {/* Sec 5 */}
              <section id="ki" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">5. Automatisierte Verarbeitung / KI-gestützte Bewertung</h2>
                <p>
                  Der von Ihnen erhaltene Investment-Score und das KI-Fazit werden automatisiert erstellt.
                  Es handelt sich nicht um eine automatisierte Entscheidung mit rechtlicher Wirkung im Sinne
                  von Art. 22 DSGVO, da die Einschätzung eine unverbindliche Empfehlung darstellt und keine
                  automatisierte Vertrags- oder Finanzierungsentscheidung trifft.{' '}
                  {renderPlaceholder('[Diese Einordnung von einem Anwalt bestätigen lassen, insbesondere falls die Ausgabe an Banken/Finanzierungsprozesse weitergegeben werden könnte.]')}
                </p>
              </section>

              {/* Sec 6 */}
              <section id="zahlung" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">6. Zahlungsabwicklung</h2>
                <p>
                  Für die Zahlungsabwicklung setzen wir {renderPlaceholder('[Zahlungsdienstleister, z. B. Stripe/PayPal]')} ein.
                  Hierbei werden Zahlungsdaten direkt an den jeweiligen Anbieter übermittelt.
                </p>
                <p>
                  {renderPlaceholder('[Datenschutzerklärung des Zahlungsdienstleisters verlinken]')}
                </p>
              </section>

              {/* Sec 7 */}
              <section id="kontakt" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">7. Kontaktaufnahme</h2>
                <p>
                  Wenn Sie uns per E-Mail oder Kontaktformular kontaktieren, verarbeiten wir die
                  übermittelten Daten zur Bearbeitung Ihrer Anfrage (Art. 6 Abs. 1 lit. b/f DSGVO).
                </p>
              </section>

              {/* Sec 8 */}
              <section id="empfaenger" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">8. Empfänger und Auftragsverarbeiter</h2>
                <p>
                  {renderPlaceholder('[Liste aller Dienstleister mit Zugriff auf personenbezogene Daten: Hosting, KI-API, E-Mail-Versand, Zahlungsdienstleister, Analyse-/Tracking-Tools — je mit AVV nach Art. 28 DSGVO]')}
                </p>
              </section>

              {/* Sec 9 */}
              <section id="drittland" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">9. Übermittlung in Drittländer</h2>
                <p>
                  {renderPlaceholder('[Falls US-Anbieter (KI-API, Hosting, E-Mail) genutzt werden: Standardvertragsklauseln (SCC) oder Angemessenheitsbeschluss benennen, auf den sich die Übermittlung stützt]')}
                </p>
              </section>

              {/* Sec 10 */}
              <section id="rechte" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">10. Ihre Rechte</h2>
                <p>
                  Sie haben das Recht auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17),
                  Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch
                  (Art. 21) sowie das Recht auf Beschwerde bei einer Datenschutzaufsichtsbehörde (Art. 77).
                </p>
                <p>
                  Zuständige Aufsichtsbehörde: {renderPlaceholder('[Landesdatenschutzbehörde am Firmensitz]')}
                </p>
              </section>

              {/* Sec 11 */}
              <section id="cookies" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">11. Cookies und Tracking</h2>
                <p>
                  {renderPlaceholder('[Falls eingesetzt: Analytics-/Marketing-Tools benennen, Einwilligungsmechanismus (Cookie-Banner) beschreiben, Opt-out-Möglichkeit nennen. Falls keine Cookies über technisch notwendige hinaus eingesetzt werden: das ausdrücklich so festhalten.]')}
                </p>
              </section>

            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
