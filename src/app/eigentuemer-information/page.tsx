import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/LegalPageShell';

export const metadata: Metadata = {
  title: 'Eigentümer- & Haftungsinformation · ImmoKenner',
  robots: { index: false, follow: false },
};

export default function EigentuemerInfoPage() {
  return (
    <LegalPageShell title="Eigentümer- & Nutzungsinformation" updatedAt="02. Dezember 2026">
      <section className="space-y-2">
        <h2 className="font-semibold text-base">Keine Maklertätigkeit & kein Finanzvertrieb</h2>
        <p className="text-[var(--muted)]">
          ImmoKenner arbeitet unabhängig von Maklern, Banken, Bauträgern und Finanzvertrieben. Es werden keine Provisionen für Kaufentscheidungen oder Finanzierungsvermittlungen vereinnahmt.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">Hinweis zur Weitergabe von Auswertungen</h2>
        <p className="text-[var(--muted)]">
          Exportierte PDF-Berichte und Tabellen können Sie frei für Ihr persönliches Bankgespräch, Ihre Familie oder Ihren Steuerberater verwenden. Eine gewerbliche Weiterveräußerung automatisierter Einzelauswertungen ohne entsprechende Profi-Lizenz ist nicht gestattet.
        </p>
      </section>
    </LegalPageShell>
  );
}
