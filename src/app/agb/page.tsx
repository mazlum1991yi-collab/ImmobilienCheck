'use client';

import React from 'react';
import { ArrowLeft, Scale, AlertTriangle, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

export default function AgbPage() {
  const tocItems = [
    { id: 'geltung', label: '§1 Geltungsbereich' },
    { id: 'gegenstand', label: '§2 Vertragsgegenstand' },
    { id: 'vertrag', label: '§3 Vertragsschluss' },
    { id: 'preise', label: '§4 Preise & Zahlung' },
    { id: 'leistung', label: '§5 Leistungserbringung' },
    { id: 'widerruf', label: '§6 Widerrufsrecht & Belehrung' },
    { id: 'nutzung', label: '§7 Nutzungsrechte' },
    { id: 'haftung', label: '§8 Haftung' },
    { id: 'schluss', label: '§9 Schlussbestimmungen' },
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
              <Scale className="w-4 h-4" />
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
              <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest block">Geschäftsbedingungen</span>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Allgemeine Geschäftsbedingungen</h1>
              <p className="text-xs text-slate-500 font-medium">Letzte Aktualisierung: 27. August 2026</p>
            </header>

            <div className="prose prose-invert max-w-none text-sm text-slate-350 space-y-8 leading-relaxed font-medium">
              
              {/* Sec 1 */}
              <section id="geltung" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">§ 1 Geltungsbereich</h2>
                <p>
                  Diese AGB gelten für alle Verträge zwischen {renderPlaceholder('[Firmenname]')}, {renderPlaceholder('[Anschrift]')} („wir“) und
                  Verbrauchern, die über die Plattform Immo-Check abgeschlossen werden.
                </p>
              </section>

              {/* Sec 2 */}
              <section id="gegenstand" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">§ 2 Vertragsgegenstand</h2>
                <p>
                  Wir bieten eine automatisierte, KI-gestützte Analyse von durch den Kunden hochgeladenen
                  Immobiliendokumenten an. Das Ergebnis ist eine automatisierte Ersteinschätzung
                  (Investment-Score, Ampel, Bericht) und ersetzt keine Rechtsberatung, keine Steuerberatung
                  und kein Gutachten eines öffentlich bestellten Sachverständigen. Für Vollständigkeit
                  und Richtigkeit der aus den hochgeladenen Dokumenten extrahierten Daten übernehmen wir
                  keine Gewähr, soweit gesetzlich zulässig.
                </p>
              </section>

              {/* Sec 3 */}
              <section id="vertrag" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">§ 3 Vertragsschluss</h2>
                <p>
                  {renderPlaceholder('[Bestellablauf beschreiben: Auswahl des Pakets → Zahlung → Bestätigungs-E-Mail. Festlegen, ob die Darstellung im Shop ein bindendes Angebot ist oder erst die Bestätigungs-E-Mail den Vertrag schließt.]')}
                </p>
              </section>

              {/* Sec 4 */}
              <section id="preise" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">§ 4 Preise und Zahlungsbedingungen</h2>
                <p>
                  Es gelten die zum Bestellzeitpunkt auf der Plattform ausgewiesenen Preise als
                  Einmalzahlung, jeweils inklusive der gesetzlichen Umsatzsteuer. Die Zahlung erfolgt
                  über {renderPlaceholder('[Zahlungsdienstleister]')} mittels {renderPlaceholder('[Zahlungsmethoden]')}.
                </p>
              </section>

              {/* Sec 5 */}
              <section id="leistung" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">§ 5 Leistungserbringung</h2>
                <p>
                  Die Analyse wird als digitaler Inhalt unmittelbar nach Zahlungseingang bereitgestellt.
                </p>
              </section>

              {/* Sec 6 */}
              <section id="widerruf" className="scroll-mt-28 space-y-4">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">§ 6 Widerrufsrecht</h2>
                <p>
                  Verbrauchern steht grundsätzlich ein 14-tägiges Widerrufsrecht zu. Da es sich bei
                  unserer Leistung um digitale Inhalte handelt, die nicht auf einem körperlichen
                  Datenträger geliefert werden, erlischt das Widerrufsrecht vorzeitig, sobald wir mit
                  der Ausführung des Vertrags begonnen haben, wenn:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    der Kunde vor Beginn der Ausführung ausdrücklich zugestimmt hat, dass wir mit der
                    Vertragsausführung vor Ablauf der Widerrufsfrist beginnen, und
                  </li>
                  <li>
                    der Kunde bestätigt hat, dass ihm bekannt ist, dass er durch seine Zustimmung mit
                    Beginn der Ausführung sein Widerrufsrecht verliert.
                  </li>
                </ul>

                {/* Warning Red Box */}
                <div className="border-l-4 border-rose-500 bg-rose-500/5 p-5 rounded-r-2xl space-y-4 mt-6">
                  <div className="flex items-center space-x-2 text-rose-400 font-extrabold text-sm">
                    <ShieldAlert className="w-5 h-5 shrink-0" />
                    <span>Widerrufsbelehrung &amp; Erlöschen des Widerrufsrechts</span>
                  </div>
                  
                  <div className="space-y-3 text-xs leading-relaxed text-slate-300">
                    <h3 className="font-black text-white uppercase text-[10px] tracking-wider">Widerrufsrecht</h3>
                    <p>
                      Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu
                      widerrufen. Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsschlusses.
                    </p>
                    <p>
                      Um Ihr Widerrufsrecht auszuüben, müssen Sie uns (
                      {renderPlaceholder('[Firmenname]')}, {renderPlaceholder('[Anschrift]')},{' '}
                      {renderPlaceholder('[Telefon]')}, {renderPlaceholder('[E-Mail]')}
                      ) mittels einer eindeutigen Erklärung (z. B. per Post versandter Brief oder E-Mail)
                      über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren.
                    </p>

                    <h3 className="font-black text-white uppercase text-[10px] tracking-wider pt-2">Folgen des Widerrufs</h3>
                    <p>
                      Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen
                      erhalten haben, unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag
                      zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf bei uns eingegangen ist.
                    </p>

                    <h3 className="font-black text-white uppercase text-[10px] tracking-wider pt-2">Erlöschen des Widerrufsrechts</h3>
                    <p>
                      Ihr Widerrufsrecht erlischt vorzeitig, wenn wir die Ausführung des Vertrags erst
                      begonnen haben, nachdem Sie Ihre ausdrückliche Zustimmung dazu gegeben und gleichzeitig
                      Ihre Kenntnis darüber bestätigt haben, dass Sie durch Ihre Zustimmung Ihr
                      Widerrufsrecht verlieren.
                    </p>
                  </div>
                </div>

                {/* Muster-Widerrufsformular */}
                <div className="bg-slate-900/40 border border-slate-900 p-5 rounded-2xl space-y-3 mt-6 text-xs text-slate-400">
                  <h3 className="font-black text-white text-xs">Muster-Widerrufsformular</h3>
                  <p className="italic">
                    (Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus
                    und senden Sie es zurück.)
                  </p>
                  <div className="border-t border-slate-800/80 pt-3 space-y-2 font-mono">
                    <p>An {renderPlaceholder('[Firmenname, Anschrift, E-Mail-Adresse]')}:</p>
                    <p>Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf der folgenden Dienstleistung: Immobilienanalyse {renderPlaceholder('[Paketname]')}</p>
                    <p>Bestellt am (*):</p>
                    <p>Name des/der Verbraucher(s):</p>
                    <p>Anschrift des/der Verbraucher(s):</p>
                    <p>Datum:</p>
                    <p className="text-[10px] italic">(*) Unzutreffendes streichen.</p>
                  </div>
                </div>
              </section>

              {/* Sec 7 */}
              <section id="nutzung" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">§ 7 Nutzungsrechte</h2>
                <p>
                  Der Kunde erhält ein einfaches, nicht übertragbares Nutzungsrecht am erstellten Bericht
                  für private, nicht-kommerzielle Zwecke.
                </p>
              </section>

              {/* Sec 8 */}
              <section id="haftung" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">§ 8 Haftung</h2>
                <p>
                  Wir haften unbeschränkt für Vorsatz und grobe Fahrlässigkeit sowie nach Maßgabe des
                  Produkthaftungsgesetzes. Für leichte Fahrlässigkeit haften wir nur bei Verletzung einer
                  wesentlichen Vertragspflicht (Kardinalpflicht), begrenzt auf den vertragstypisch
                  vorhersehbaren Schaden.{' '}
                  {renderPlaceholder('[Diesen Absatz zwingend von einem Anwalt gegenprüfen lassen — AGB-rechtliche Haftungsbeschränkungen gegenüber Verbrauchern sind eng reglementiert und ein häufiger Abmahngrund bei fehlerhafter Formulierung.]')}
                </p>
              </section>

              {/* Sec 9 */}
              <section id="schluss" className="scroll-mt-28 space-y-3">
                <h2 className="text-lg font-black text-white tracking-tight border-b border-slate-900 pb-2">§ 9 Schlussbestimmungen</h2>
                <p>
                  Es gilt deutsches Recht unter Ausschluss des UN-Kaufrechts. Ist der Kunde Verbraucher
                  mit Wohnsitz in einem anderen EU-Mitgliedstaat, bleiben zwingende Verbraucherschutz-
                  vorschriften dieses Staates unberührt. Wir sind {renderPlaceholder('[nicht verpflichtet / bereit]')}, an einem
                  Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
                </p>
              </section>

            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
