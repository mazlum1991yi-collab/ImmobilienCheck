import type { Metadata } from 'next';
import Link from 'next/link';
import { MiniReportWidget } from '@/components/landing/MiniReportWidget';
import { RentTableShowcase } from '@/components/landing/RentTableShowcase';
import { DocumentContradictionDemo } from '@/components/landing/DocumentContradictionDemo';
import { PricingSection } from '@/components/landing/PricingSection';

export const metadata: Metadata = {
  title: 'Für Anleger (Kapitalanlage) · ImmoKenner',
  description:
    'Cashflow nach Steuer, Rendite, Mietaufstellung, Widerspruchsprüfung und tragfähiger Zielpreis für Immobilieninvestoren.',
};

export default function AnlegerPage() {
  return (
    <div>
      {/* HERO */}
      <section className="py-14 sm:py-20 isolate">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              Für Anleger · Kapitalanlage
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--text)] leading-[1.12]">
              Rechnet sich das Objekt?{' '}
              <span className="text-[var(--accent)]">Bevor Sie bieten.</span>
            </h1>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              Cashflow nach Steuer, Netto-Rendite und wirtschaftlicher Grenzpreis. Dazu die strukturierte Mietaufstellung aus Verträgen und Exposés mit allen erkannten Abweichungen.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a href="#preise-anleger" className="btn-primary px-5 py-2.5 text-sm">
                Objekt prüfen
              </a>
              <Link href="/analyse?mode=capital&demo=helenenstrasse" className="btn-ghost px-5 py-2.5 text-sm">
                MFH-Beispiel öffnen
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[var(--border)] text-xs">
              <div>
                <strong className="block text-sm text-[var(--text)]">ab 10 €</strong>
                <span className="text-[var(--muted)]">pro Objekt im Pro-Check</span>
              </div>
              <div>
                <strong className="block text-sm text-[var(--text)]">Cashflow & Steuer</strong>
                <span className="text-[var(--muted)]">vor und nach AfA</span>
              </div>
              <div>
                <strong className="block text-sm text-[var(--text)]">Bank-Kennzahlen</strong>
                <span className="text-[var(--muted)]">DSCR & Beleihung</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <MiniReportWidget mode="capital" />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-16 bg-[var(--bg-alt)]/60 border-y border-[var(--border)] isolate">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Was im Bericht steckt</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text)]">
              Die Arbeit von Stunden — sauber gegliedert.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="editorial-card p-5 space-y-2">
              <span className="text-xs font-semibold text-[var(--accent)]">Mieten</span>
              <h3 className="font-semibold text-base">Mietaufstellung</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Einzelverträge und Mieterlisten zusammengeführt — mit Ist-/Soll-Miete und Mietspiegel-Potenzial je Einheit.
              </p>
            </div>

            <div className="editorial-card p-5 space-y-2">
              <span className="text-xs font-semibold text-[var(--accent)]">Prüfung</span>
              <h3 className="font-semibold text-base">Widersprüche finden</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Fläche laut Exposé anders als im Energieausweis? Abweichende Einheiten? Jeder Konflikt wird klar markiert.
              </p>
            </div>

            <div className="editorial-card p-5 space-y-2">
              <span className="text-xs font-semibold text-[var(--accent)]">Steuern · ab Premium</span>
              <h3 className="font-semibold text-base">AfA & 15-%-Grenze</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Gebäudeanteil, Abschreibung, 15-%-Steuerfalle bei Sanierungen und Exit-Prognose nach 10 Jahren.
              </p>
            </div>

            <div className="editorial-card p-5 space-y-2">
              <span className="text-xs font-semibold text-[var(--accent)]">Verhandlung · im Check</span>
              <h3 className="font-semibold text-base">Grenzpreis & Excel</h3>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Kaufpreissensitivität für Zielrendite, Cashflow = 0 und DSCR ≥ 1,20x sowie direkter CSV/Excel-Export.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* RENT TABLE */}
      <section id="mieten" className="py-16 isolate">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Mieten</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text)]">
              Mieterliste und Verträge in einer Tabelle.
            </h2>
            <p className="text-sm text-[var(--muted)]">
              ImmoKenner führt alle Mietunterlagen zusammen und berechnet je Einheit das Mietspiegel-Potenzial auf Basis der individuellen Wohnfläche.
            </p>
          </div>
          <RentTableShowcase />
        </div>
      </section>

      {/* CONTRADICTION DEMO */}
      <section id="docs-s" className="py-16 bg-[var(--bg-alt)]/60 border-t border-[var(--border)] isolate">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              Unterlagen-Prüfung
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text)]">
              Wir lesen jede Seite. Und vergleichen.
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Klicken Sie rechts auf einen Befund — ImmoKenner markiert sofort die widersprüchliche Stelle in den Dokumenten.
            </p>
          </div>
          <DocumentContradictionDemo />
        </div>
      </section>

      <PricingSection variant="anleger" id="preise-anleger" />
    </div>
  );
}
