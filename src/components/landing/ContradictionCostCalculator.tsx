'use client';

import React, { useMemo, useState } from 'react';
import { calculateContradictionCost } from '@/utils/contradictionCost';
import { formatEuro } from '@/utils/calculations';

function parseGermanNumber(raw: string): number {
  const cleaned = raw.replace(/[^\d.,-]/g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export function ContradictionCostCalculator() {
  const [priceRaw, setPriceRaw] = useState('289000');
  const [exposeAreaRaw, setExposeAreaRaw] = useState('72');
  const [actualAreaRaw, setActualAreaRaw] = useState('68,4');
  const [sonderumlageRaw, setSonderumlageRaw] = useState('6000');

  const result = useMemo(() => {
    return calculateContradictionCost({
      kaufpreis: parseGermanNumber(priceRaw),
      flaecheExpose: parseGermanNumber(exposeAreaRaw),
      flaecheTatsaechlich: parseGermanNumber(actualAreaRaw),
      sonderumlage: parseGermanNumber(sonderumlageRaw),
    });
  }, [priceRaw, exposeAreaRaw, actualAreaRaw, sonderumlageRaw]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
      <form onSubmit={(e) => e.preventDefault()} className="editorial-card p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[var(--muted)] block">
              Kaufpreis laut Exposé (€)
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={priceRaw}
              onChange={(e) => setPriceRaw(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] font-num text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[var(--muted)] block">
              Wohnfläche laut Exposé (m²)
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={exposeAreaRaw}
              onChange={(e) => setExposeAreaRaw(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] font-num text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[var(--muted)] block">
              Wohnfläche Energieausweis (m²)
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={actualAreaRaw}
              onChange={(e) => setActualAreaRaw(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] font-num text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[var(--muted)] block">
              Beschlossene Sonderumlage (€)
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={sonderumlageRaw}
              onChange={(e) => setSonderumlageRaw(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] font-num text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>
      </form>

      <div className="editorial-card p-6 bg-[var(--bg)] flex flex-col justify-between space-y-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--bad)]">
            Unbemerktes Risiko beim Kauf
          </span>
          <div className="font-num text-3xl sm:text-4xl font-bold text-[var(--text)] mt-1">
            {formatEuro(result.gesamtschaden)}
          </div>
          <p className="text-sm text-[var(--muted)] mt-1">
            {result.flaechenDifferenz > 0 ? (
              <>
                <strong className="text-[var(--text)]">{result.flaechenDifferenz} m²</strong> weniger Fläche bei{' '}
                {formatEuro(result.preisProQmExpose)}/m² kosten inkl. Nebenkosten{' '}
                <strong className="text-[var(--text)]">
                  {formatEuro(result.ueberzahlungInklNebenkosten)}
                </strong>{' '}
                zu viel — zuzüglich {formatEuro(result.sonderumlage)} Sonderumlage.
              </>
            ) : (
              <>
                Aktuelle Sonderumlage bzw. Zusatzkosten: {formatEuro(result.sonderumlage)}.
              </>
            )}
          </p>
        </div>

        <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
          <span className="text-[var(--muted)]">Vergleich mit ImmoKenner-Prüfung (19,99 €)</span>
          <strong className="font-num text-[var(--accent)]">
            {result.hebelFaktor > 0 ? `${result.hebelFaktor}× Kostenhebel` : 'Ab 19,99 €'}
          </strong>
        </div>
      </div>
    </div>
  );
}
