import React from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft } from 'lucide-react';

interface LegalPageShellProps {
  title: string;
  updatedAt: string;
  children: React.ReactNode;
}

export function LegalPageShell({ title, updatedAt, children }: LegalPageShellProps) {
  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="p-3.5 rounded-xl border border-[var(--warn)]/30 bg-[var(--warn-soft)] text-[var(--warn)] text-xs font-medium flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            ENTWURF — Nicht zur Veröffentlichung freigegeben. Bitte Platzhalter ausfüllen und vor Livegang rechtlich prüfen lassen.
          </span>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)]"
        >
          <ArrowLeft className="w-4 h-4" />
          Zurück zur Startseite
        </Link>

        <article className="editorial-card p-6 sm:p-10 space-y-6">
          <header className="border-b border-[var(--border)] pb-5 space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              Rechtliche Hinweise
            </span>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text)]">
              {title}
            </h1>
            <p className="text-xs text-[var(--muted)]">Stand: {updatedAt}</p>
          </header>

          <div className="space-y-6 text-sm text-[var(--text)] leading-relaxed">{children}</div>
        </article>
      </div>
    </div>
  );
}
