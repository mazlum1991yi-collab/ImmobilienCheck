import type { Metadata } from 'next';
import { LegalPageShell } from '@/components/LegalPageShell';

export const metadata: Metadata = {
  title: 'Widerrufsbelehrung · ImmoKenner',
  robots: { index: false, follow: false },
};

export default function WiderrufPage() {
  return (
    <LegalPageShell title="Widerrufsbelehrung" updatedAt="02. Dezember 2026">
      <section className="space-y-2">
        <h2 className="font-semibold text-base">Widerrufsrecht</h2>
        <p className="text-[var(--muted)]">
          Als Verbraucher haben Sie das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses.
        </p>
        <p className="text-[var(--muted)]">
          Um Ihr Widerrufsrecht auszuüben, müssen Sie uns ([Betreiber, Anschrift, E-Mail einfügen]) mittels einer eindeutigen Erklärung (z. B. ein mit der Post versandter Brief oder eine E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">Folgen des Widerrufs</h2>
        <p className="text-[var(--muted)]">
          Wenn Sie diesen Vertrag widerrufen, erstatten wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurück, an dem die Mitteilung über Ihren Widerruf bei uns eingegangen ist.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold text-base">Besonderer Hinweis zum vorzeitigen Erlöschen des Widerrufsrechts</h2>
        <p className="text-[var(--muted)]">
          Bei einem Vertrag über die Bereitstellung nicht auf einem körperlichen Datenträger befindlicher digitaler Inhalte bzw. digitaler Dienstleistungen erlischt Ihr Widerrufsrecht vorzeitig, wenn wir mit der Vertragserfüllung begonnen haben (z. B. durch Einlösung eines Analyse-Guthabens und Durchführung einer individuellen KI-Dokumentenprüfung), nachdem Sie ausdrücklich zugestimmt und Ihre Kenntnis vom Erlöschen des Widerrufsrechts bestätigt haben (§ 356 Abs. 5 BGB).
        </p>
      </section>
    </LegalPageShell>
  );
}
