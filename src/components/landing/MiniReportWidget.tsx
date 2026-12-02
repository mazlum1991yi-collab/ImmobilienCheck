'use client';

import React, { useMemo, useState } from 'react';
import { BOCHUM_EHRENFELD_DOCS, BOCHUM_EHRENFELD_INPUT } from '@/fixtures/bochumEhrenfeld';
import { calculateProperty, formatEuro } from '@/utils/calculations';
import { ScoreRing } from '@/components/ScoreRing';

interface MiniReportWidgetProps {
  mode: 'owner' | 'capital';
}

type MiniTab = 'ov' | 'cash' | 'loc' | 'doc' | 'risk';

export function MiniReportWidget({ mode }: MiniReportWidgetProps) {
  const [tab, setTab] = useState<MiniTab>('ov');
  const [price, setPrice] = useState(289000);

  const calc = useMemo(() => {
    return calculateProperty({ ...BOCHUM_EHRENFELD_INPUT, kaufpreis: price }, mode, BOCHUM_EHRENFELD_DOCS);
  }, [price, mode]);

  const comparableRent = Math.round(BOCHUM_EHRENFELD_INPUT.flaeche * BOCHUM_EHRENFELD_INPUT.mietspiegel);
  const monthlyOwn = Math.round(calc.rateMonatlich + (BOCHUM_EHRENFELD_INPUT.nichtUmlagefaehig || 58) + 90);
  const targetPrice = mode === 'owner' ? 245000 : 218000;
  const dealScore = Math.max(15, Math.min(96, Math.round(92 - ((price - 210000) / 140000) * 58)));

  const verdict =
    price <= targetPrice
      ? { label: 'Kaufen', cls: 'text-[var(--ok)] bg-[var(--ok-soft)]' }
      : price <= targetPrice + 45000
      ? { label: 'Nachverhandeln', cls: 'text-[var(--warn)] bg-[var(--warn-soft)]' }
      : { label: 'Zu teuer', cls: 'text-[var(--bad)] bg-[var(--bad-soft)]' };

  return (
    <div className="editorial-card-elevated p-5 space-y-4">
      <div className="flex items-start justify-between gap-2 border-b border-[var(--border)] pb-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--accent)]">
            Beispielobjekt · {mode === 'owner' ? 'Eigennutzung' : 'Kapitalanlage'}
          </span>
          <h3 className="font-semibold text-[var(--text)]">3-Zimmer-Wohnung, Bochum-Ehrenfeld</h3>
          <p className="text-xs text-[var(--muted)]">72 m² · Baujahr 1994 · Gas-Zentralheizung · Klasse D</p>
        </div>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${verdict.cls}`}>
          {verdict.label}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['ov', 'Übersicht'],
            ['cash', 'Liquidität'],
            ['loc', 'Lage'],
            ['doc', 'Dokumente'],
            ['risk', 'Risiken'],
          ] as Array<[MiniTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === id
                ? 'bg-[var(--accent)] text-white dark:text-[#0F1419]'
                : 'bg-[var(--bg-alt)] text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="min-h-[155px] p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
        {tab === 'ov' && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-2 text-sm">
              {mode === 'owner' ? (
                <>
                  <div>
                    <span className="text-xs text-[var(--muted)] block">Ihre Wohnkosten im Monat</span>
                    <strong className="font-num text-xl text-[var(--text)]">{formatEuro(monthlyOwn)}</strong>
                    <span className="text-xs text-[var(--muted)] ml-2">(Miete vor Ort ~{formatEuro(comparableRent)})</span>
                  </div>
                  <p className="text-xs text-[var(--muted)]">
                    Zielpreis fürs Gespräch: <strong className="text-[var(--text)] font-num">{formatEuro(targetPrice)}</strong>
                  </p>
                </>
              ) : (
                <>
                  <div>
                    <span className="text-xs text-[var(--muted)] block">Cashflow nach Steuer / Nettorendite</span>
                    <strong className="font-num text-xl text-[var(--text)]">
                      {calc.cashflowAfterTax >= 0 ? '+' : ''}
                      {formatEuro(calc.cashflowAfterTax)} / mtl. · {calc.nettorendite.toFixed(2).replace('.', ',')} %
                    </strong>
                  </div>
                  <p className="text-xs text-[var(--muted)]">
                    Tragfähiger Zielpreis: <strong className="text-[var(--text)] font-num">{formatEuro(targetPrice)}</strong> · Faktor{' '}
                    {calc.kaufpreisfaktor.toFixed(1).replace('.', ',')}x
                  </p>
                </>
              )}
            </div>
            <div className="flex gap-3">
              <ScoreRing value={dealScore} label="Deal" size={56} />
              <ScoreRing value={64} label="Unterlagen" size={56} tone="warn" />
              <ScoreRing value={100} label="Lage" size={56} tone="ok" />
            </div>
          </div>
        )}

        {tab === 'cash' && (
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-[var(--muted)] block">Gesamtinvestition</span>
              <strong className="font-num text-base">{formatEuro(calc.gesamtinvest)}</strong>
            </div>
            <div>
              <span className="text-[var(--muted)] block">Kaufnebenkosten</span>
              <strong className="font-num text-base">{formatEuro(calc.kaufnebenkosten)}</strong>
            </div>
            <div>
              <span className="text-[var(--muted)] block">Monatliche Bankrate</span>
              <strong className="font-num text-base">{formatEuro(calc.rateMonatlich)}</strong>
            </div>
            <div>
              <span className="text-[var(--muted)] block">Restschuld nach 10 Jahren</span>
              <strong className="font-num text-base">{formatEuro(calc.restschuldExit)}</strong>
            </div>
          </div>
        )}

        {tab === 'loc' && (
          <div className="space-y-2 text-xs">
            <p className="font-semibold text-[var(--text)]">Lage-Score 100 / 100 · Sehr gute Alltagslage</p>
            <p className="text-[var(--muted)]">U-Bahn Ehrenfeld 1 Min., Supermarkt 3 Min., Kita 4 Min. zu Fuß.</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="px-2 py-0.5 rounded bg-[var(--ok-soft)] text-[var(--ok)]">Hochwasser: gering</span>
              <span className="px-2 py-0.5 rounded bg-[var(--warn-soft)] text-[var(--warn)]">Straßenlärm: mittel</span>
            </div>
          </div>
        )}

        {tab === 'doc' && (
          <ul className="space-y-1.5 text-xs">
            <li>• Exposé.pdf: Wohnfläche 72 m², Heizung „modernisiert 2015“</li>
            <li className="text-[var(--warn)] font-medium">• Energieausweis.pdf: 68,4 m², Kessel Baujahr 1994</li>
            <li className="text-[var(--bad)] font-medium">• Protokolle 2025: TOP 4 Sonderumlage Dach beschlossen</li>
          </ul>
        )}

        {tab === 'risk' && (
          <ul className="space-y-2 text-xs">
            <li className="text-[var(--bad)] font-medium">1. Sonderumlage Dach (TOP 4) schriftlich bei der Verwaltung abfragen.</li>
            <li className="text-[var(--warn)] font-medium">2. 3,6 m² Flächenabweichung mit Wohnflächenberechnung klären.</li>
            <li className="text-[var(--muted)]">3. Alter der Gasheizung (1994) im Kaufpreis berücksichtigen.</li>
          </ul>
        )}
      </div>

      {/* Slider */}
      <div className="space-y-2 pt-1">
        <div className="flex justify-between text-xs">
          <span className="text-[var(--muted)]">Kaufpreis simulieren</span>
          <strong className="font-num text-[var(--text)]">{formatEuro(price)}</strong>
        </div>
        <input
          type="range"
          min={200000}
          max={360000}
          step={1000}
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          aria-label="Kaufpreis simulieren"
          className="ik-slider"
        />
      </div>
    </div>
  );
}
