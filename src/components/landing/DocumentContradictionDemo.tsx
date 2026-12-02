'use client';

import React, { useState } from 'react';

type FindingKey = 'area' | 'heating' | 'roof';

const FINDINGS: Array<{
  key: FindingKey;
  tag: string;
  tagTone: 'bad' | 'warn';
  title: string;
  desc: string;
  action: string;
}> = [
  {
    key: 'area',
    tag: 'Widerspruch',
    tagTone: 'bad',
    title: '3,6 m² weniger Wohnfläche',
    desc: 'Exposé 72 m², Energieausweis 68,4 m².',
    action: '→ Rund 14.450 € Kaufpreisdifferenz. Wohnflächenberechnung anfordern.',
  },
  {
    key: 'heating',
    tag: 'Widerspruch',
    tagTone: 'warn',
    title: 'Heizung älter als angegeben',
    desc: 'Exposé „modernisiert 2015“, Energieausweis Baujahr 1994.',
    action: '→ Austausch einplanen und im Angebot berücksichtigen.',
  },
  {
    key: 'roof',
    tag: 'Befund',
    tagTone: 'bad',
    title: 'Sonderumlage fürs Dach beschlossen',
    desc: 'TOP 4 im Protokoll der Eigentümerversammlung 2025.',
    action: '→ Hausverwaltung: Betrag für Ihre Wohnung schriftlich erfragen.',
  },
];

export function DocumentContradictionDemo() {
  const [active, setActive] = useState<FindingKey>('area');

  const markCls = (key: FindingKey) =>
    active === key
      ? 'bg-amber-300/80 dark:bg-amber-400/35 text-[var(--text)] px-1 rounded ring-2 ring-[var(--accent)] font-semibold'
      : 'bg-[var(--bg-alt)] text-[var(--muted)] px-1 rounded';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* 3 Document Previews */}
      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="editorial-card p-4 space-y-2.5 text-xs">
          <div className="font-semibold text-[var(--muted)] border-b border-[var(--border)] pb-2">
            Exposé · S. 1
          </div>
          <div className="h-2 w-3/4 rounded bg-[var(--border)]/60" />
          <p className="leading-relaxed text-[var(--text)]">
            Helle 3-Zimmer-Wohnung, Wohnfläche ca.{' '}
            <mark className={markCls('area')}>72 m²</mark>.
          </p>
          <p className="leading-relaxed text-[var(--text)]">
            Heizung <mark className={markCls('heating')}>modernisiert 2015</mark>.
          </p>
          <div className="h-2 w-5/6 rounded bg-[var(--border)]/60" />
        </div>

        <div className="editorial-card p-4 space-y-2.5 text-xs">
          <div className="font-semibold text-[var(--muted)] border-b border-[var(--border)] pb-2">
            Energieausweis · S. 1
          </div>
          <div className="h-2 w-2/3 rounded bg-[var(--border)]/60" />
          <p className="leading-relaxed text-[var(--text)]">
            Wohnfläche <mark className={markCls('area')}>68,4 m²</mark>
          </p>
          <p className="leading-relaxed text-[var(--text)]">
            Baujahr Wärmeerzeuger <mark className={markCls('heating')}>1994</mark>
          </p>
          <div className="h-2 w-4/5 rounded bg-[var(--border)]/60" />
        </div>

        <div className="editorial-card p-4 space-y-2.5 text-xs">
          <div className="font-semibold text-[var(--muted)] border-b border-[var(--border)] pb-2">
            Protokoll 2025 · S. 3
          </div>
          <div className="h-2 w-1/2 rounded bg-[var(--border)]/60" />
          <p className="leading-relaxed text-[var(--text)]">
            TOP 4: Die Eigentümer beschließen die{' '}
            <mark className={markCls('roof')}>Sanierung des Daches</mark>. Finanzierung über{' '}
            <mark className={markCls('roof')}>Sonderumlage</mark>.
          </p>
          <div className="h-2 w-3/4 rounded bg-[var(--border)]/60" />
        </div>
      </div>

      {/* Clickable Findings */}
      <div className="lg:col-span-5 space-y-3">
        {FINDINGS.map((f) => {
          const isSelected = active === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setActive(f.key)}
              className={`w-full text-left editorial-card p-4 transition-all cursor-pointer ${
                isSelected ? 'ring-2 ring-[var(--accent)] bg-[var(--card)]' : 'opacity-80 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                    f.tagTone === 'bad'
                      ? 'bg-[var(--bad-soft)] text-[var(--bad)]'
                      : 'bg-[var(--warn-soft)] text-[var(--warn)]'
                  }`}
                >
                  {f.tag}
                </span>
                <span className="text-[11px] text-[var(--muted)]">
                  {isSelected ? 'Im Dokument markiert' : 'Klicken zum Hervorheben'}
                </span>
              </div>
              <div className="font-semibold text-sm text-[var(--text)]">{f.title}</div>
              <p className="text-xs text-[var(--muted)] mt-0.5">{f.desc}</p>
              <p className="text-xs font-medium text-[var(--accent)] mt-2">{f.action}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
