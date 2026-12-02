import type { Metadata } from 'next';
import Link from 'next/link';
import { MiniReportWidget } from '@/components/landing/MiniReportWidget';
import { InteractiveLocationPreview } from '@/components/landing/InteractiveLocationPreview';
import { PricingSection } from '@/components/landing/PricingSection';

export const metadata: Metadata = {
  title: 'Für Ihr Zuhause (Eigennutzer) · ImmoKenner',
  description:
    'Wohnung oder Haus selbst kaufen ohne böse Überraschungen: monatliche Gesamtbelastung, Kaufen vs. Mieten, Unterlagen-Prüfung und Alltagslage.',
};

export default function ZuhausePage() {
  return (
    <div>
      {/* HERO */}
      <section className="py-14 sm:py-20 isolate">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              Für Ihr Zuhause · Eigennutzung
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--text)] leading-[1.12]">
              Ihr Zuhause.{' '}
              <span className="text-[var(--accent)]">Ohne böse Überraschungen.</span>
            </h1>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              Sie kaufen vielleicht zum ersten Mal. Wir zeigen Ihnen in verständlicher Sprache, was die Wohnung jeden Monat wirklich kostet, ob Kaufen hier besser ist als Mieten und welche Risiken in Protokollen oder Teilungserklärung stecken.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a href="#preise-zuhause" className="btn-primary px-5 py-2.5 text-sm">
                Wohnung prüfen
              </a>
              <Link href="/analyse?mode=owner&demo=ehrenfeld" className="btn-ghost px-5 py-2.5 text-sm">
                Beispiel live öffnen
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[var(--border)] text-xs">
              <div>
                <strong className="block text-sm text-[var(--text)]">19,99 €</strong>
                <span className="text-[var(--muted)]">einmalig, alles drin</span>
              </div>
              <div>
                <strong className="block text-sm text-[var(--text)]">Kaufen oder Mieten</strong>
                <span className="text-[var(--muted)]">ehrlich gerechnet</span>
              </div>
              <div>
                <strong className="block text-sm text-[var(--text)]">Jedes Fachwort</strong>
                <span className="text-[var(--muted)]">einfach erklärt</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <MiniReportWidget mode="owner" />
          </div>
        </div>
      </section>

      {/* THREE QUESTIONS */}
      <section id="fragen" className="py-16 bg-[var(--bg-alt)]/60 border-y border-[var(--border)] isolate">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              Die drei Fragen vor dem Kauf
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text)]">
              Wir beantworten sie, bevor Sie unterschreiben.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="editorial-card p-6 space-y-2">
              <span className="font-num text-xs font-bold text-[var(--accent)]">01</span>
              <h3 className="font-semibold text-lg text-[var(--text)]">Kann ich mir das leisten?</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Kreditrate, Hausgeld, Rücklage und Kaufnebenkosten in einer klaren Zahl pro Monat — inklusive Restschuld nach 10 Jahren und Vergleich mit Ihrer aktuellen Miete.
              </p>
            </div>

            <div className="editorial-card p-6 space-y-2">
              <span className="font-num text-xs font-bold text-[var(--accent)]">02</span>
              <h3 className="font-semibold text-lg text-[var(--text)]">Was steht im Kleingedruckten?</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Wir prüfen Protokolle, Energieausweis, Grundbuch und Teilungserklärung. Beschlossene Sonderumlagen oder fehlende Nachweise sehen Sie sofort.
              </p>
            </div>

            <div className="editorial-card p-6 space-y-2">
              <span className="font-num text-xs font-bold text-[var(--accent)]">03</span>
              <h3 className="font-semibold text-lg text-[var(--text)]">Passt die Gegend zum Alltag?</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Kita, Schule, Arzt, Supermarkt und Bus oder Bahn im Umkreis, plus Hinweise zu Lärm und Bodenrichtwert.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* LOCATION PREVIEW */}
      <section id="lage" className="py-16 isolate">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Lage-Vorschau</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text)]">
              Die Lage prüfen, bevor Sie hinfahren.
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Tippen Sie auf eine Kategorie und prüfen Sie die Gehzeiten im Umkreis am Beispiel Bochum-Ehrenfeld.
            </p>
          </div>
          <InteractiveLocationPreview />
        </div>
      </section>

      {/* TARGET PRICE & OBJECT CHAT PREVIEW */}
      <section id="verhandeln" className="py-16 bg-[var(--bg-alt)]/60 border-t border-[var(--border)] isolate">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Vor dem Angebot</p>
              <h2 className="font-editorial text-3xl font-semibold text-[var(--text)]">
                Mit Zielpreis ins Gespräch.
              </h2>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Bis zu welchem Kaufpreis lohnt sich der Erwerb? Sie erhalten ein klares Verhandlungsziel und sachliche Argumente direkt aus Ihren Unterlagen.
              </p>
            </div>

            <div className="lg:col-span-7 editorial-card p-6 space-y-5">
              <div className="flex items-center justify-between text-xs">
                <strong className="text-sm text-[var(--text)]">Welcher Preis passt?</strong>
                <span className="text-[var(--muted)]">Ihr Verhandlungsziel</span>
              </div>

              <div className="space-y-2">
                <div className="h-3 rounded-full overflow-hidden flex">
                  <div className="bg-[var(--ok)] h-full" style={{ width: '38%' }} />
                  <div className="bg-[var(--warn)] h-full" style={{ width: '36%' }} />
                  <div className="bg-[var(--bad)] h-full" style={{ width: '26%' }} />
                </div>
                <div className="flex justify-between text-xs font-num">
                  <span className="text-[var(--ok)] font-semibold">Ihr Ziel: 245.000 €</span>
                  <span className="text-[var(--warn)] font-semibold">Miet-Grenze: 271.000 €</span>
                  <span className="text-[var(--bad)] font-semibold">Angebot: 289.000 €</span>
                </div>
              </div>

              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Argumente fürs Gespräch: 3,6 m² weniger Fläche im Energieausweis, beschlossene Dach-Sonderumlage (TOP 4), ältere Heizungsanlage (1994).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 editorial-card p-6 space-y-3 order-2 lg:order-1">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5 text-xs">
                <strong className="text-sm text-[var(--text)]">„Frag dein Objekt“</strong>
                <span className="text-[var(--muted)]">Antworten aus Ihrem Bericht</span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="ml-auto max-w-md p-3 rounded-xl bg-[var(--accent)] text-white dark:text-[#0F1419]">
                  Was passiert, wenn der Zins nach 10 Jahren auf 5 % steigt?
                </div>
                <div className="max-w-lg p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
                  <p>
                    Dann finanzieren Sie die Restschuld von rund 172.000 € neu. Mit 5 % Zins und 2 % Tilgung läge die Monatsrate bei etwa 1.003 €.
                  </p>
                  <span className="inline-block px-2 py-0.5 rounded bg-[var(--bg-alt)] text-[var(--muted)] text-[11px]">
                    Finanzen · Kredit & Tilgung
                  </span>
                </div>
                <div className="ml-auto max-w-md p-3 rounded-xl bg-[var(--accent)] text-white dark:text-[#0F1419]">
                  Wie viel Eigenkapital brauche ich mindestens?
                </div>
                <div className="max-w-lg p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
                  <p>
                    Mindestens die Kaufnebenkosten von rund 34.882 € (Notar, Grunderwerbsteuer, Makler). Banken finanzieren diese in der Regel nicht mit.
                  </p>
                  <span className="inline-block px-2 py-0.5 rounded bg-[var(--bg-alt)] text-[var(--muted)] text-[11px]">
                    Übersicht · Kaufkosten
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3 order-1 lg:order-2">
              <h3 className="font-editorial text-2xl font-semibold text-[var(--text)]">Frag dein Objekt</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Stellen Sie jede Frage in Ihren eigenen Worten — der Chat rechnet mit Ihren konkreten Objektdaten und nennt die passende Stelle im Bericht.
              </p>
              <Link href="/analyse?mode=owner&demo=ehrenfeld" className="inline-block text-sm font-semibold text-[var(--accent)] hover:underline">
                Im Analyse-Tool testen →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PricingSection variant="zuhause" id="preise-zuhause" />
    </div>
  );
}
