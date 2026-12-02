import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/LegalPageShell';

export const metadata: Metadata = {
  title: 'Impressum · ImmoKenner',
  robots: { index: false, follow: false },
};

export default function ImpressumPage() {
  return (
    <LegalPageShell title="Impressum" updatedAt="02. Dezember 2026">
      <section className="space-y-2">
        <h2 className="font-semibold text-base">Angaben gemäß § 5 DDG</h2>
        <p className="text-[var(--muted)]">
          [Unternehmensname / Betreiber einfügen]
          <br />
          [Straße und Hausnummer einfügen]
          <br />
          [PLZ und Ort einfügen]
          <br />
          Deutschland
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">Kontakt</h2>
        <p className="text-[var(--muted)]">
          Telefon: [Telefonnummer einfügen]
          <br />
          E-Mail: [kontakt@beispiel.de]
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">Registereintrag & Umsatzsteuer-ID</h2>
        <p className="text-[var(--muted)]">
          Handelsregister: [Amtsgericht & HRB-Nummer, falls vorhanden]
          <br />
          Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG: [DE…]
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">Verantwortlich nach § 18 Abs. 2 MStV</h2>
        <p className="text-[var(--muted)]">[Name und Anschrift der verantwortlichen Person]</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">Verbraucherstreitbeilegung (§ 36 VSBG)</h2>
        <p className="text-[var(--muted)]">
          Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
        </p>
      </section>
    </LegalPageShell>
  );
}
