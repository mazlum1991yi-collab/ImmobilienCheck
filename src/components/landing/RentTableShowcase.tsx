'use client';

import React from 'react';
import { FileText } from 'lucide-react';

const SOURCES = [
  { name: 'Mieterliste.pdf', meta: '5 Einträge' },
  { name: 'Mietvertrag EG links.pdf', meta: 'S. 1–8' },
  { name: 'Mietvertrag EG rechts.pdf', meta: 'S. 1–9' },
  { name: 'Mietvertrag 1. OG links.pdf', meta: 'S. 1–7' },
];

const ROWS = [
  {
    unit: 'EG links',
    area: '58,40',
    contract: 'Ja',
    vacant: false,
    since: '01.04.2016',
    rent: '460 €',
    sqm: '7,88 €',
    deposit: '1.300 €',
    note: 'Kaution: Mieterliste nennt 1.380 €',
    tone: 'warn' as const,
  },
  {
    unit: 'EG rechts',
    area: '61,10',
    contract: 'Ja',
    vacant: false,
    since: '15.09.2021',
    rent: '520 €',
    sqm: '8,51 €',
    deposit: '1.500 €',
    note: 'Vertrag 490 € → heute 520 €',
    tone: 'neutral' as const,
  },
  {
    unit: '1. OG links',
    area: '58,40',
    contract: 'Ja',
    vacant: false,
    since: '01.02.2012',
    rent: '410 €',
    sqm: '7,02 €',
    deposit: '900 €',
    note: '12 % unter Mietspiegel',
    tone: 'ok' as const,
  },
  {
    unit: '1. OG rechts',
    area: '61,10',
    contract: 'Nein (leer)',
    vacant: true,
    since: '—',
    rent: '—',
    sqm: '—',
    deposit: '—',
    note: 'Leerstand, Soll-Ansatz 500 €',
    tone: 'neutral' as const,
  },
  {
    unit: 'Garage 1',
    area: '—',
    contract: 'Nein (leer)',
    vacant: true,
    since: '—',
    rent: '—',
    sqm: '—',
    deposit: '—',
    note: 'Leer, Ansatz 50 € (Schätzwert)',
    tone: 'warn' as const,
  },
];

export function RentTableShowcase() {
  return (
    <div className="editorial-card-elevated overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--bg-alt)] flex items-center justify-between text-xs">
        <span className="font-semibold text-[var(--text)]">
          ImmoKenner · Mietaufstellung · Mehrfamilienhaus (4 Wohnungen + Garage)
        </span>
        <span className="text-[var(--muted)] hidden sm:inline">Automatisch abgeglichen</span>
      </div>

      <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ul className="lg:col-span-3 space-y-2">
          {SOURCES.map((src) => (
            <li
              key={src.name}
              className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] flex items-center justify-between text-xs"
            >
              <span className="flex items-center gap-2 font-medium text-[var(--text)] truncate">
                <FileText className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                <span className="truncate">{src.name}</span>
              </span>
              <span className="text-[var(--muted)] font-num shrink-0 ml-2">{src.meta}</span>
            </li>
          ))}
        </ul>

        <div className="lg:col-span-9 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-2 pr-3 font-semibold">Einheit</th>
                <th className="py-2 px-2 font-semibold">m²</th>
                <th className="py-2 px-2 font-semibold">Vertrag</th>
                <th className="py-2 px-2 font-semibold hidden md:table-cell">Beginn</th>
                <th className="py-2 px-2 font-semibold">Kaltmiete</th>
                <th className="py-2 px-2 font-semibold hidden sm:table-cell">€/m²</th>
                <th className="py-2 px-2 font-semibold">Kaution</th>
                <th className="py-2 pl-2 font-semibold">Hinweis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/70">
              {ROWS.map((row) => (
                <tr key={row.unit}>
                  <td className="py-2.5 pr-3 font-semibold text-[var(--text)]">{row.unit}</td>
                  <td className="py-2.5 px-2 font-num">{row.area}</td>
                  <td className="py-2.5 px-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        row.vacant
                          ? 'bg-[var(--bg-alt)] text-[var(--muted)]'
                          : 'bg-[var(--ok-soft)] text-[var(--ok)]'
                      }`}
                    >
                      {row.contract}
                    </span>
                  </td>
                  <td className="py-2.5 px-2 font-num hidden md:table-cell">{row.since}</td>
                  <td className="py-2.5 px-2 font-num font-semibold text-[var(--text)]">{row.rent}</td>
                  <td className="py-2.5 px-2 font-num hidden sm:table-cell">{row.sqm}</td>
                  <td className="py-2.5 px-2 font-num">{row.deposit}</td>
                  <td className="py-2.5 pl-2">
                    <span
                      className={
                        row.tone === 'warn'
                          ? 'text-[var(--warn)] font-medium'
                          : row.tone === 'ok'
                          ? 'text-[var(--ok)] font-medium'
                          : 'text-[var(--muted)]'
                      }
                    >
                      {row.note}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[var(--border)] font-semibold text-[var(--text)] bg-[var(--bg-alt)]/40">
                <td className="py-2.5 pr-3">Summe</td>
                <td className="py-2.5 px-2 font-num">239,00</td>
                <td className="py-2.5 px-2">3 von 5</td>
                <td className="py-2.5 px-2 hidden md:table-cell" />
                <td className="py-2.5 px-2 font-num">1.390 €</td>
                <td className="py-2.5 px-2 hidden sm:table-cell" />
                <td className="py-2.5 px-2 font-num">3.700 €</td>
                <td className="py-2.5 pl-2 text-[var(--accent)]">Sollmiete voll vermietet: 1.940 €</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
