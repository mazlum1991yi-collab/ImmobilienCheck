import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/LegalPageShell';

export const metadata: Metadata = {
  title: 'Allgemeine Geschäftsbedingungen · ImmoKenner',
  robots: { index: false, follow: false },
};

export default function AgbPage() {
  return (
    <LegalPageShell title="Allgemeine Geschäftsbedingungen (AGB)" updatedAt="02. Dezember 2026">
      <section className="space-y-2">
        <h2 className="font-semibold text-base">§ 1 Geltungsbereich & Leistungsgegenstand</h2>
        <p className="text-[var(--muted)]">
          ImmoKenner stellt eine softwaregestützte Plattform zur finanziellen und dokumentenbasierten Vorprüfung von Wohn- und Anlageimmobilien bereit. Die angebotenen Analysen dienen ausschließlich als rechnerische und strukturierte Entscheidungshilfe und stellen ausdrücklich keine Rechts-, Steuer-, Bau- oder Anlageberatung dar.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">§ 2 Pakete, Einmalzahlung & Gültigkeit</h2>
        <p className="text-[var(--muted)]">
          Bei den Paketen „Zuhause-Check“, „Zuhause-Check 3er“, „Basic-Check“, „Premium-Check“ und „Pro-Check“ handelt es sich um einmalige Käufe ohne automatische Verlängerung. Alle Preise verstehen sich inklusive 19 % gesetzlicher Umsatzsteuer. Erworbene Analyse-Kontingente bleiben 12 Monate ab Kaufdatum in Ihrem Konto gültig.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">§ 3 Kostenlose Beispiel- und Manuell-Funktion</h2>
        <p className="text-[var(--muted)]">
          Die Nutzung der interaktiven Beispielobjekte sowie der manuellen Kennzahlenberechnung ist kostenlos. Ein kostenpflichtiges Kontingent wird erst mit dem Einlesen eigener Dokumentenpakete in Anspruch genommen.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">§ 4 Haftungsbeschränkung</h2>
        <p className="text-[var(--muted)]">
          Die Auswertungen beruhen auf den vom Nutzer eingegebenen Daten und übermittelten Dokumenten sowie modellhaften Annahmen. Vor Unterzeichnung eines notariellen Kaufvertrags wird empfohlen, rechtliche, steuerliche und bautechnische Fragen durch entsprechende Fachberater verifizieren zu lassen.
        </p>
      </section>
    </LegalPageShell>
  );
}
