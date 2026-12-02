import React from 'react';
import Link from 'next/link';

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-alt)]/60 py-10 no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <Link href="/" className="font-editorial font-semibold text-lg text-[var(--text)]">
            ImmoKenner
          </Link>
          <p className="text-sm text-[var(--muted)]">
            Immobilie prüfen, bevor Sie unterschreiben.{' '}
            <Link href="/zuhause" className="underline underline-offset-2 hover:text-[var(--text)]">
              Für Ihr Zuhause
            </Link>{' '}
            ·{' '}
            <Link href="/anleger" className="underline underline-offset-2 hover:text-[var(--text)]">
              Für Anleger
            </Link>{' '}
            ·{' '}
            <Link href="/analyse" className="underline underline-offset-2 hover:text-[var(--text)]">
              Analyse-Tool
            </Link>
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--muted)]" aria-label="Rechtliches">
          <Link href="/impressum" rel="nofollow" className="hover:text-[var(--text)]">
            Impressum
          </Link>
          <Link href="/datenschutz" rel="nofollow" className="hover:text-[var(--text)]">
            Datenschutz
          </Link>
          <Link href="/agb" rel="nofollow" className="hover:text-[var(--text)]">
            AGB
          </Link>
          <Link href="/widerruf" rel="nofollow" className="hover:text-[var(--text)]">
            Widerruf
          </Link>
          <Link href="/eigentuemer-information" rel="nofollow" className="hover:text-[var(--text)]">
            Eigentümer-Information
          </Link>
        </nav>

        <p className="text-xs text-[var(--muted)]">
          © {year} ImmoKenner. Keine Anlage-, Steuer- oder Rechtsberatung.
        </p>
      </div>
    </footer>
  );
}
