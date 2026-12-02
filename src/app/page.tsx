import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, FileSpreadsheet, FileText } from 'lucide-react';
import { HashScrollHandler } from '@/components/HashScrollHandler';
import { HeroDocumentPreview } from '@/components/landing/HeroDocumentPreview';
import { TwinCalculator } from '@/components/landing/TwinCalculator';
import { ContradictionCostCalculator } from '@/components/landing/ContradictionCostCalculator';
import { PricingSection } from '@/components/landing/PricingSection';
import { ScoreRing } from '@/components/ScoreRing';

export const metadata: Metadata = {
  title: 'ImmoKenner · Immobilie prüfen, bevor Sie unterschreiben',
  description:
    'ImmoKenner prüft Exposé und Unterlagen, bevor Sie eine Immobilie kaufen: Kosten, Lage, Widersprüche, Rendite und ein klarer Zielpreis. Für Ihr Zuhause und für Anleger.',
};

const FAQ_ITEMS = [
  {
    q: 'Ich kaufe zum ersten Mal. Verstehe ich den Bericht?',
    a: 'Ja. Ganz oben steht eine klare Entscheidung in einem Satz. Jedes Fachwort ist einfach erklärt, und im Chat „Frag dein Objekt“ stellen Sie Fragen in Ihren eigenen Worten.',
  },
  {
    q: 'Welches Paket passt zu mir?',
    a: 'Wenn Sie selbst einziehen möchten, wählen Sie den Zuhause-Check. Wenn Sie vermieten, eines der Anleger-Pakete. Die jeweils andere Sicht schalten Sie jederzeit im Bericht für 5 € je Objekt dazu.',
  },
  {
    q: 'Welche Unterlagen brauche ich?',
    a: 'Das Exposé oder die wichtigsten Eckdaten reichen für den Start. Mit Grundbuchauszug, Energieausweis, Teilungserklärung, WEG-Protokollen und Mietverträgen wird die Prüfung deutlich genauer (bis zu 50 Unterlagen je Objekt).',
  },
  {
    q: 'Wie lange dauert eine Analyse?',
    a: 'Die finanzielle Berechnung sehen Sie sofort bei jeder Änderung. Die KI-Prüfung hochgeladener PDFs dauert je nach Seitenumfang meist wenige Sekunden bis zu einer knappen Minute.',
  },
  {
    q: 'Kann ich den Bericht speichern oder für die Bank exportieren?',
    a: 'Ja. Sie können den gesamten Bericht als PDF drucken bzw. speichern und alle Zahlen inklusive Tilgungsplan als Excel/CSV-Datei herunterladen.',
  },
  {
    q: 'Hilft mir der Bericht beim Gespräch mit der Bank?',
    a: 'Ja. Der Bericht zeigt genau die Kennzahlen, auf die Banken achten: Beleihungsauslauf (LTV), Schuldendienstdeckung (DSCR) und den Tilgungsplan über die Laufzeit.',
  },
  {
    q: 'Was passiert mit meinen Dokumenten?',
    a: 'Zur automatischen Text- und Risikoprüfung werden erfasste Textauszüge verschlüsselt an Google (Gemini) übermittelt, sofern diese Funktion aktiviert ist. Ihre Original-PDFs werden nicht dauerhaft auf unseren Servern abgelegt, und gespeicherte Berichte können Sie jederzeit in Ihrem Konto löschen.',
  },
  {
    q: 'Ersetzt ImmoKenner einen Gutachter, Anwalt oder Steuerberater?',
    a: 'Nein. ImmoKenner liefert Ihnen eine fundierte rechnerische und dokumentenbasierte Entscheidungsgrundlage. Für rechtsverbindliche Bau-, Steuer- oder Vertragsfragen ersetzt dies keine Fachberatung.',
  },
  {
    q: 'Wie bezahle ich, und wie lange gilt ein Paket?',
    a: 'Sie zahlen einmalig und sicher über Stripe (Karte, SEPA oder Klarna) ohne automatisches Abo. Erworbene Analysen bleiben 12 Monate in Ihrem Konto gültig.',
  },
];

export default function HomePage() {
  return (
    <div>
      <HashScrollHandler />

      {/* HERO */}
      <section className="py-14 sm:py-20 isolate">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              Immobilienprüfung für Käufer und Anleger
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--text)] leading-[1.12]">
              Bevor Sie unterschreiben,{' '}
              <span className="text-[var(--accent)]">prüfen wir nach.</span>
            </h1>
            <p className="text-base sm:text-lg text-[var(--muted)] max-w-xl leading-relaxed">
              Wofür kaufen Sie? Wählen Sie Ihren Weg — ImmoKenner zeigt Ihnen genau die Zahlen, Widersprüche und Argumente, die für Sie zählen.
            </p>

            {/* Two-path cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <Link
                href="/zuhause"
                className="editorial-card p-5 hover:border-[var(--accent)] transition-all group flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[var(--accent)]">
                    Ich will selbst einziehen
                  </span>
                  <h2 className="font-editorial text-xl font-semibold text-[var(--text)]">
                    Für Ihr Zuhause
                  </h2>
                  <ul className="space-y-1 text-xs text-[var(--muted)]">
                    <li>• Kann ich mir das jeden Monat leisten?</li>
                    <li>• Ist Kaufen hier besser als Mieten?</li>
                    <li>• Was übersehe ich in den Unterlagen?</li>
                  </ul>
                </div>
                <span className="btn-primary px-4 py-2 text-xs text-center inline-block w-fit group-hover:translate-x-0.5 transition-transform">
                  Ab 19,99 € →
                </span>
              </Link>

              <Link
                href="/anleger"
                className="editorial-card p-5 hover:border-[var(--accent)] transition-all group flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[var(--accent)]">
                    Ich will vermieten
                  </span>
                  <h2 className="font-editorial text-xl font-semibold text-[var(--text)]">
                    Für Anleger
                  </h2>
                  <ul className="space-y-1 text-xs text-[var(--muted)]">
                    <li>• Bleibt nach Bank und Steuer etwas übrig?</li>
                    <li>• Stimmen die Mieten in den Unterlagen?</li>
                    <li>• Welcher Kaufpreis ist tragfähig?</li>
                  </ul>
                </div>
                <span className="btn-primary px-4 py-2 text-xs text-center inline-block w-fit group-hover:translate-x-0.5 transition-transform">
                  Ab 14,99 € →
                </span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--muted)] pt-1">
              <span>✓ Einmal zahlen, kein Abo</span>
              <span>✓ Bericht in Minuten</span>
              <span>✓ Jedes Fachwort erklärt</span>
              <Link href="/analyse?demo=ehrenfeld" className="font-semibold text-[var(--accent)] underline underline-offset-2">
                Kostenlos mit Beispiel testen
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroDocumentPreview />
          </div>
        </div>
      </section>

      {/* TWIN CALCULATOR */}
      <section id="zwei" className="py-16 sm:py-20 bg-[var(--bg-alt)]/60 border-y border-[var(--border)] isolate">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Live ausprobieren</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text)]">
              Dieselbe Wohnung. Zwei Antworten.
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Ziehen Sie am Kaufpreis. Links rechnet ImmoKenner für Sie als Bewohner, rechts für einen Kapitalanleger — live mit unserem echten Rechenkern.
            </p>
          </div>
          <TwinCalculator />
        </div>
      </section>

      {/* CLEAR DECISION & EXPORT */}
      <section id="entscheiden" className="py-16 sm:py-20 isolate">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              Was Sie am Ende in der Hand haben
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text)]">
              Eine klare Entscheidung. Und alles für Bank und Makler.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <h3 className="font-editorial text-2xl font-semibold text-[var(--text)]">Klare Entscheidung</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Kaufen, nachverhandeln oder Finger weg — inklusive Ihrer monatlichen Belastung und den konkreten Punkten, die Sie vor dem Notartermin klären sollten.
              </p>
              <ul className="space-y-1.5 text-sm text-[var(--text)]">
                <li>• Ein klarer Satz statt 40 Seiten Rohdaten</li>
                <li>• Transparent getrennt: Wirtschaftlichkeit vs. Aktenqualität</li>
              </ul>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="editorial-card p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
                  <div>
                    <span className="text-xs text-[var(--muted)] block">Entscheidung bei 289.000 €</span>
                    <strong className="text-xl font-bold text-[var(--warn)]">Knapp, nachverhandeln</strong>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      Bis ca. 245.000 € für Eigennutzer deutlich vorteilhaft.
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <span className="text-xs text-[var(--muted)] block">Vergleichbare Miete vor Ort</span>
                    <strong className="font-num text-xl text-[var(--text)]">1.115 € / mtl.</strong>
                    <p className="text-xs text-[var(--muted)]">72 m² · Bochum-Ehrenfeld</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <ScoreRing value={53} label="Deal-Score" sublabel="Wirtschaftlichkeit" size={56} tone="warn" />
                  <ScoreRing value={64} label="Unterlagen" sublabel="Aktenlage" size={56} tone="warn" />
                  <ScoreRing value={100} label="Lage" sublabel="Infrastruktur" size={56} tone="ok" />
                  <ScoreRing value={62} label="Gesamtbild" sublabel="Mit Vorbehalt" size={56} tone="warn" />
                </div>
              </div>

              <div className="editorial-card p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <h4 className="font-semibold text-[var(--ok)] mb-2">Spricht dafür</h4>
                  <ul className="space-y-1 text-[var(--text)]">
                    <li>• Sehr gute Mikrolage, Bahn in 2 Minuten</li>
                    <li>• Kita, Ärzte und Supermarkt fußläufig</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-[var(--bad)] mb-2">Spricht dagegen</h4>
                  <ul className="space-y-1 text-[var(--text)]">
                    <li>
                      • Sonderumlage fürs Dach beschlossen
                      <span className="block text-[var(--muted)]">Verwaltung: Höhe schriftlich erfragen</span>
                    </li>
                    <li>
                      • Fläche widersprüchlich (72 vs. 68,4 m²)
                      <span className="block text-[var(--muted)]">Makler: Wohnflächenberechnung anfordern</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1">
              <div className="editorial-card p-6 space-y-4">
                <div className="flex items-center justify-between text-xs border-b border-[var(--border)] pb-3">
                  <strong className="text-sm text-[var(--text)]">Bericht für Bank und Verhandlung</strong>
                  <span className="text-[var(--muted)] font-medium">PDF & Excel/CSV</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-4 p-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] space-y-2 text-center">
                    <FileText className="w-7 h-7 text-[var(--accent)] mx-auto" />
                    <div className="text-xs font-bold text-[var(--text)]">Prüfbericht (PDF)</div>
                    <div className="h-1.5 w-3/4 mx-auto rounded bg-[var(--accent)]/40" />
                    <div className="h-1.5 w-2/3 mx-auto rounded bg-[var(--border)]" />
                  </div>
                  <ul className="sm:col-span-8 space-y-2 text-xs text-[var(--text)]">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[var(--accent)] shrink-0" />
                      Liegt die Wohnflächenberechnung nach WoFlV vor?
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[var(--accent)] shrink-0" />
                      Wie hoch ist die beschlossene Sonderumlage fürs Dach?
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[var(--accent)] shrink-0" />
                      Wie hoch ist die aktuelle Erhaltungsrücklage der WEG?
                    </li>
                    <li className="flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-[var(--accent)] shrink-0" />
                      Excel-Export inkl. komplettem Tilgungsplan & Steuerdaten
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 space-y-3">
              <h3 className="font-editorial text-2xl font-semibold text-[var(--text)]">Export & Checkliste</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Laden Sie den kompletten Bericht als PDF für Bank und Familie herunter, exportieren Sie alle Kennzahlen für Excel und nehmen Sie einen abhakbaren Fragenkatalog direkt mit zur Besichtigung.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CONTRADICTION COST CALCULATOR */}
      <section className="py-16 sm:py-20 bg-[var(--bg-alt)]/60 border-y border-[var(--border)] isolate">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Rechnen Sie selbst</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text)]">
              Was kostet ein Widerspruch, den niemand bemerkt?
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Tragen Sie die Zahlen aus Ihrem Exposé ein. Schon wenige Quadratmeter Abweichung kosten oft ein Vielfaches der gesamten Prüfung.
            </p>
          </div>
          <ContradictionCostCalculator />
        </div>
      </section>

      {/* COMPARISON TABLE */}
      <section id="vergleich" className="py-16 sm:py-20 isolate">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Vergleich</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text)]">
              Warum nicht einfach eine Excel-Tabelle?
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Kann man machen. Aber jede Rechnung ist nur so gut wie die Zahlen und Risiken, die man vorher entdeckt.
            </p>
          </div>

          <div className="editorial-card overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bg-alt)]/60 text-xs text-[var(--muted)]">
                  <th className="py-3.5 px-4 font-semibold">Aufgabe</th>
                  <th className="py-3.5 px-4 font-semibold">Eigene Excel</th>
                  <th className="py-3.5 px-4 font-semibold">Online-Rechner</th>
                  <th className="py-3.5 px-4 font-semibold text-[var(--accent)] bg-[var(--accent-soft)]/50">
                    ImmoKenner
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-xs sm:text-sm">
                {[
                  ['Daten aus dem Exposé auslesen', 'von Hand', 'von Hand', 'automatisch'],
                  ['Unterlagen prüfen (Grundbuch, Energie, WEG)', '—', '—', '✓ systematisch'],
                  ['Widersprüche zwischen Dokumenten finden', 'nur zufällig', '—', '✓ mit Fundstelle'],
                  ['Bankkennzahlen (DSCR, LTV, Tilgungsplan)', 'fehleranfällig', 'grob', '✓ vollständig'],
                  ['AfA, 15-%-Grenze & Spekulationsfrist', 'wenn man daran denkt', 'selten', '✓ integriert'],
                  ['Zielpreis & Fragenkatalog für den Makler', '—', '—', '✓ direkt exportierbar'],
                  ['Zeitaufwand pro Objekt', '3–6 Stunden', '20–40 Minuten', 'wenige Minuten'],
                ].map(([label, excel, calc, ik]) => (
                  <tr key={label}>
                    <td className="py-3 px-4 font-medium text-[var(--text)]">{label}</td>
                    <td className="py-3 px-4 text-[var(--muted)]">{excel}</td>
                    <td className="py-3 px-4 text-[var(--muted)]">{calc}</td>
                    <td className="py-3 px-4 font-semibold text-[var(--accent)] bg-[var(--accent-soft)]/30">
                      {ik}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <PricingSection variant="all" id="preise" />

      {/* FAQ */}
      <section id="faq" className="py-16 sm:py-20 bg-[var(--bg-alt)]/60 border-t border-[var(--border)] isolate">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Fragen</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text)]">
              Häufig gefragt.
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => (
              <details
                key={item.q}
                open={idx === 0}
                className="editorial-card p-5 group"
              >
                <summary className="font-semibold text-sm sm:text-base text-[var(--text)] cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{item.q}</span>
                  <span className="text-[var(--muted)] group-open:rotate-45 transition-transform text-lg leading-none">
                    +
                  </span>
                </summary>
                <p className="text-sm text-[var(--muted)] mt-3 leading-relaxed border-t border-[var(--border)]/60 pt-3">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-14 isolate">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="editorial-card-elevated p-8 sm:p-10 text-center space-y-4">
            <h2 className="font-editorial text-3xl font-semibold text-[var(--text)]">
              Kaufen Sie mit klarem Kopf.
            </h2>
            <p className="text-sm sm:text-base text-[var(--muted)] max-w-lg mx-auto">
              Exposé hochladen oder Eckdaten eintippen, Bericht verstehen und mit den richtigen Fragen ins Gespräch gehen.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link href="/analyse?demo=ehrenfeld" className="btn-primary px-6 py-3 text-sm">
                Jetzt kostenlos ausprobieren
              </Link>
              <a href="#preise" className="btn-ghost px-6 py-3 text-sm">
                Pakete ansehen
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
