import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/LegalPageShell';

export const metadata: Metadata = {
  title: 'Datenschutzerklärung · ImmoKenner',
  robots: { index: false, follow: false },
};

export default function DatenschutzPage() {
  return (
    <LegalPageShell title="Datenschutzerklärung" updatedAt="02. Dezember 2026">
      <section className="space-y-2">
        <h2 className="font-semibold text-base">1. Verantwortlicher</h2>
        <p className="text-[var(--muted)]">
          Verantwortlich für die Datenverarbeitung auf dieser Website im Sinne der DSGVO ist der im Impressum genannte Betreiber: [Name, Anschrift, E-Mail einfügen].
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">2. Kontodaten & Analysen</h2>
        <p className="text-[var(--muted)]">
          Bei Registrierung und Nutzung Ihres ImmoKenner-Kontos verarbeiten wir Ihren Namen, Ihre E-Mail-Adresse, Ihre gewählte Perspektive sowie Ihre gespeicherten Prüfergebnisse (Art. 6 Abs. 1 lit. b DSGVO). Sie können Ihr Konto inklusive aller gespeicherten Berichte jederzeit selbst unter „Konto“ vollständig löschen.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">3. KI-Dokumentenprüfung mit Google (Gemini)</h2>
        <p className="text-[var(--muted)]">
          Wenn Sie eigene PDF-Dokumente zur automatisierten Prüfung einlesen oder Fragen im Chat „Frag dein Objekt“ stellen, werden die aus Ihren Dokumenten extrahierten Textpassagen zur Auswertung verschlüsselt an Google Ireland Limited (Gemini API) übermittelt. Wir speichern hochgeladene Original-PDFs nicht dauerhaft auf unseren Servern. Vor dem Hochladen empfiehlt es sich, nicht erforderliche personenbezogene Daten Dritter (z. B. Namen von Mietern oder Kontodaten) unkenntlich zu machen.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">4. Zahlungsabwicklung über Stripe</h2>
        <p className="text-[var(--muted)]">
          Zahlungen werden durch unseren Zahlungsdienstleister Stripe Payments Europe, Ltd. abgewickelt. Ihre Zahlungsdaten (Kartennummer, Kontodaten) werden ausschließlich durch Stripe verarbeitet und erreichen unsere Server zu keinem Zeitpunkt.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">5. Ihre Rechte</h2>
        <p className="text-[var(--muted)]">
          Sie haben jederzeit das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung sowie Datenübertragbarkeit (Art. 15–20 DSGVO) und das Recht zur Beschwerde bei einer Datenschutz-Aufsichtsbehörde.
        </p>
      </section>
    </LegalPageShell>
  );
}
