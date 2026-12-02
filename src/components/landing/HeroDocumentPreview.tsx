'use client';

import React, { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { ScoreRing } from '@/components/ScoreRing';

const SAMPLE_DOCS = [
  { name: 'Exposé.pdf', pages: '6 Seiten' },
  { name: 'Energieausweis.pdf', pages: '4 Seiten' },
  { name: 'Grundbuchauszug.pdf', pages: '5 Seiten' },
  { name: 'Protokolle 2023–2025.pdf', pages: '18 Seiten' },
  { name: 'Teilungserklärung.pdf', pages: '22 Seiten' },
];

export function HeroDocumentPreview() {
  const [step, setStep] = useState(5);

  useEffect(() => {
    setStep(1);
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 2; i <= 5; i++) {
      timers.push(setTimeout(() => setStep(i), (i - 1) * 320));
    }
    return () => timers.forEach(clearTimeout);
  }, []);

  const progress = Math.min(100, step * 20);
  const done = step >= 5;

  return (
    <div className="editorial-card-elevated p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent)]">
          <span
            className={`w-2 h-2 rounded-full ${
              done ? 'bg-[var(--ok)]' : 'bg-[var(--warn)] animate-pulse'
            }`}
          />
          {done ? 'Prüfung abgeschlossen' : 'Unterlagen werden gelesen …'}
        </span>
        <span className="text-[var(--muted)] font-medium">Beispiel · Bochum, 72 m²</span>
      </div>

      {/* PDF files list */}
      <ul className="space-y-2">
        {SAMPLE_DOCS.map((doc, idx) => {
          const active = step > idx;
          return (
            <li
              key={doc.name}
              className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-all duration-300 ${
                active
                  ? 'border-[var(--border)] bg-[var(--bg-alt)]/70 text-[var(--text)] opacity-100'
                  : 'border-transparent bg-transparent text-[var(--muted)] opacity-50'
              }`}
            >
              <span className="flex items-center gap-2 font-medium">
                <FileText className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                {doc.name}
              </span>
              <span className="text-[var(--muted)] font-num">{doc.pages}</span>
            </li>
          );
        })}
      </ul>

      {/* Progress bar */}
      <div className="h-1.5 w-full rounded-full bg-[var(--border)] overflow-hidden">
        <div
          className="h-full bg-[var(--accent)] transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Three Score Rings */}
      <div className="grid grid-cols-3 gap-2 pt-1">
        <ScoreRing value={done ? 40 : 12} label="Deal-Score" size={64} tone="bad" />
        <ScoreRing value={done ? 64 : 24} label="Unterlagen" size={64} tone="warn" />
        <ScoreRing value={done ? 100 : 35} label="Lage-Score" size={64} tone="ok" />
      </div>

      {/* Clear Verdict */}
      <div className="p-3.5 rounded-xl bg-[var(--bad-soft)] border border-[var(--bad)]/25 space-y-1">
        <p className="text-sm font-bold text-[var(--bad)]">Finger weg bei 289.000 €</p>
        <p className="text-xs text-[var(--text)] leading-relaxed">
          3,6 m² weniger Fläche als im Exposé, Sonderumlage fürs Dach beschlossen. Tragfähig ab rund 218.000 €.
        </p>
      </div>
    </div>
  );
}
