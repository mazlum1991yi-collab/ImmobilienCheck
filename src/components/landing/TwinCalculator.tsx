'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { BOCHUM_EHRENFELD_DOCS, BOCHUM_EHRENFELD_INPUT } from '@/fixtures/bochumEhrenfeld';
import { calculateProperty, formatEuro } from '@/utils/calculations';

const QUICK_PRICES = [230000, 260000, 289000, 320000];

export function TwinCalculator() {
  const [price, setPrice] = useState(289000);

  const { ownerCalc, investorCalc } = useMemo(() => {
    const input = { ...BOCHUM_EHRENFELD_INPUT, kaufpreis: price };
    return {
      ownerCalc: calculateProperty(input, 'owner', BOCHUM_EHRENFELD_DOCS),
      investorCalc: calculateProperty(input, 'capital', BOCHUM_EHRENFELD_DOCS),
    };
  }, [price]);

  const comparableRent = Math.round(BOCHUM_EHRENFELD_INPUT.flaeche * BOCHUM_EHRENFELD_INPUT.mietspiegel);
  const ownerMonthlyCost = Math.round(ownerCalc.rateMonatlich + (BOCHUM_EHRENFELD_INPUT.nichtUmlagefaehig || 58) + 90);
  const ownerDiff = ownerMonthlyCost - comparableRent;

  const ownerBadge =
    ownerDiff <= 0
      ? { label: 'Günstiger als Miete', cls: 'bg-[var(--ok-soft)] text-[var(--ok)]' }
      : ownerDiff <= 180
      ? { label: 'Knapp, nachverhandeln', cls: 'bg-[var(--warn-soft)] text-[var(--warn)]' }
      : { label: 'Zu teuer im Vergleich zur Miete', cls: 'bg-[var(--bad-soft)] text-[var(--bad)]' };

  const invCf = Math.round(investorCalc.cashflowAfterTax);
  const invBadge =
    invCf >= 0 && investorCalc.nettorendite >= 4.0
      ? { label: 'Tragfähig', cls: 'bg-[var(--ok-soft)] text-[var(--ok)]' }
      : invCf >= -150
      ? { label: 'Nachverhandeln', cls: 'bg-[var(--warn-soft)] text-[var(--warn)]' }
      : { label: 'Negativer Cashflow', cls: 'bg-[var(--bad-soft)] text-[var(--bad)]' };

  return (
    <div className="editorial-card-elevated p-5 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="text-sm font-medium text-[var(--muted)]">
          Kaufpreis · 3-Zimmer-Wohnung, 72 m², Bochum-Ehrenfeld
        </span>
        <output className="font-num text-2xl sm:text-3xl font-bold text-[var(--text)]">
          {formatEuro(price)}
        </output>
      </div>

      <div className="space-y-3">
        <input
          type="range"
          min={200000}
          max={340000}
          step={1000}
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          aria-label="Kaufpreis simulieren"
          className="ik-slider"
        />
        <div className="flex flex-wrap gap-2">
          {QUICK_PRICES.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPrice(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-num font-semibold border transition-colors cursor-pointer ${
                price === p
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {formatEuro(p)}
            </button>
          ))}
        </div>
      </div>

      {/* Twin comparison cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        {/* Owner View */}
        <div className="p-5 rounded-xl border border-[var(--border)] bg-[var(--bg)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                Für Ihr Zuhause
              </span>
              <h3 className="font-semibold text-[var(--text)]">Selbst einziehen</h3>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${ownerBadge.cls}`}>
              {ownerBadge.label}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-xs text-[var(--muted)] block">Wohnkosten / Monat</span>
              <strong className="font-num text-xl text-[var(--text)]">{formatEuro(ownerMonthlyCost)}</strong>
              <span className="text-[11px] text-[var(--muted)] block">
                Vergleichsmiete {formatEuro(comparableRent)}
              </span>
            </div>
            <div>
              <span className="text-xs text-[var(--muted)] block">Restschuld nach 10 J.</span>
              <strong className="font-num text-xl text-[var(--text)]">
                {formatEuro(ownerCalc.restschuldExit)}
              </strong>
              <span className="text-[11px] text-[var(--muted)] block">
                Nebenkosten {formatEuro(ownerCalc.kaufnebenkosten)}
              </span>
            </div>
          </div>

          <Link
            href={`/analyse?mode=owner&demo=ehrenfeld&price=${price}`}
            className="inline-flex text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            In der Vollanalyse öffnen →
          </Link>
        </div>

        {/* Investor View */}
        <div className="p-5 rounded-xl border border-[var(--border)] bg-[var(--bg)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                Für Anleger
              </span>
              <h3 className="font-semibold text-[var(--text)]">Vermieten</h3>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${invBadge.cls}`}>
              {invBadge.label}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-xs text-[var(--muted)] block">Cashflow nach Steuer</span>
              <strong
                className={`font-num text-xl ${
                  invCf >= 0 ? 'text-[var(--ok)]' : 'text-[var(--bad)]'
                }`}
              >
                {invCf >= 0 ? '+' : ''}
                {formatEuro(invCf)} / mtl.
              </strong>
              <span className="text-[11px] text-[var(--muted)] block">
                Vor Steuer: {formatEuro(investorCalc.cashflowBeforeTax)}
              </span>
            </div>
            <div>
              <span className="text-xs text-[var(--muted)] block">Netto-Rendite / Faktor</span>
              <strong className="font-num text-xl text-[var(--text)]">
                {investorCalc.nettorendite.toFixed(2).replace('.', ',')} %
              </strong>
              <span className="text-[11px] text-[var(--muted)] block">
                Faktor {investorCalc.kaufpreisfaktor.toFixed(1).replace('.', ',')}x · DSCR{' '}
                {investorCalc.dscr.toFixed(2).replace('.', ',')}
              </span>
            </div>
          </div>

          <Link
            href={`/analyse?mode=capital&demo=ehrenfeld&price=${price}`}
            className="inline-flex text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            Als Kapitalanlage öffnen →
          </Link>
        </div>
      </div>
    </div>
  );
}
