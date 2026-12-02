'use client';

import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CalculationResult, PropertyInput } from '@/utils/types';
import { formatEuro } from '@/utils/calculations';

interface FinanceChartsProps {
  property: PropertyInput;
  calculations: CalculationResult;
  mode: 'owner' | 'capital';
}

export function FinanceCharts({ property, calculations, mode }: FinanceChartsProps) {
  const loanSeries = (calculations.loanYearlyState || []).map((item: { year: number; debt: number; tilgung: number }, idx: number) => ({
    year: `Jahr ${item.year || idx + 1}`,
    Restschuld: Math.round(item.debt || 0),
    TilgungJahr: Math.round(item.tilgung || 0),
  }));

  const comparableRent = Math.round((property.flaeche || 0) * (property.mietspiegel || 11.5));
  const ownMonthly = Math.round(
    (calculations.rateMonatlich || 0) + (property.nichtUmlagefaehig || 58) + (calculations.ruecklageMonatlich || 0)
  );

  const comparisonData =
    mode === 'owner'
      ? [
          { name: 'Vergleichsmiete', Betrag: comparableRent },
          { name: 'Wohnkosten Kauf', Betrag: ownMonthly },
          { name: 'Davon Tilgung (Vermögen)', Betrag: Math.round(calculations.tilgungMonatlich || 0) },
        ]
      : [
          { name: 'Kaltmiete', Betrag: Math.round(calculations.kaltmieteMonatlich || 0) },
          { name: 'Bankrate', Betrag: Math.round(calculations.rateMonatlich || 0) },
          { name: 'CF vor Steuer', Betrag: Math.round(calculations.cashflowBeforeTax || 0) },
          { name: 'CF nach Steuer', Betrag: Math.round(calculations.cashflowAfterTax || 0) },
        ];

  const sensitivityRows = (calculations.priceSensitivity?.rows || []) as Array<{
    kaufpreis: number;
    bruttorendite: number;
    nettorendite: number;
    faktor: number;
    preisM2: number;
    rating: string;
  }>;

  return (
    <div className="space-y-6">
      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="editorial-card p-5 space-y-3">
          <div>
            <h3 className="font-semibold text-sm text-[var(--text)]">Restschuldentwicklung ({property.holdingPeriod || 10} Jahre)</h3>
            <p className="text-xs text-[var(--muted)]">
              Darlehenssumme {formatEuro(calculations.darlehensSumme)} → Restschuld {formatEuro(calculations.restschuldExit)}
            </p>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={loanSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: 'var(--muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--muted)' }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip
                  formatter={(value: unknown) => formatEuro(Number(value) || 0)}
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    borderColor: 'var(--border)',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="Restschuld"
                  stroke="var(--accent)"
                  fill="var(--accent-soft)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="editorial-card p-5 space-y-3">
          <div>
            <h3 className="font-semibold text-sm text-[var(--text)]">
              {mode === 'owner' ? 'Monatlicher Kostenvergleich (€/Monat)' : 'Cashflow-Struktur (€/Monat)'}
            </h3>
            <p className="text-xs text-[var(--muted)]">
              {mode === 'owner'
                ? 'Kaltmiete vor Ort im Vergleich zu Rate + Bewirtschaftung + eigenem Tilgungsanteil'
                : 'Gegenüberstellung von Mieteinnahmen, Kapitaldienst und Cashflow vor/nach Steuern'}
            </p>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--muted)' }} />
                <Tooltip
                  formatter={(value: unknown) => formatEuro(Number(value) || 0)}
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    borderColor: 'var(--border)',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Betrag" fill="var(--accent)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tax & 15% Rule Summary */}
      <div className="editorial-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="font-semibold text-base text-[var(--text)]">
            {mode === 'owner' ? 'Verkauf & Haltedauer (Spekulationsfrist)' : 'Steuern, AfA & 15-%-Grenze'}
          </h3>
          <span className="text-xs text-[var(--muted)]">
            Modellannahme 65 % Gebäude / 35 % Boden · persönlicher Steuersatz {property.steuersatz || 42} %
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
            <span className="text-[var(--muted)] block">AfA-Bemessungsgrundlage</span>
            <strong className="font-num text-base text-[var(--text)]">
              {formatEuro(calculations.afaBemessungsgrundlage)}
            </strong>
            <span className="text-[var(--muted)] block mt-0.5">
              AfA-Satz: {calculations.afaQuote.toFixed(1).replace('.', ',')} % ({formatEuro(calculations.afaPa)} / Jahr)
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
            <span className="text-[var(--muted)] block">15-%-Grenze (3 Jahre)</span>
            <strong className="font-num text-base text-[var(--text)]">
              {formatEuro(calculations.threshold15Pct)}
            </strong>
            <span className={`block mt-0.5 font-semibold ${calculations.hasTaxTrap ? 'text-[var(--bad)]' : 'text-[var(--ok)]'}`}>
              {calculations.hasTaxTrap ? 'Achtung: Überschritten (herstellungsnah)' : 'Im grünen Bereich'}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
            <span className="text-[var(--muted)] block">Progn. Wert bei Exit ({property.holdingPeriod || 10} J.)</span>
            <strong className="font-num text-base text-[var(--text)]">
              {formatEuro(calculations.verkaufspreis)}
            </strong>
            <span className="text-[var(--muted)] block mt-0.5">
              bei {property.valueAppreciationRate || 2.5} % p.a. Wertsteigerung
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
            <span className="text-[var(--muted)] block">Spekulationssteuer</span>
            <strong className="font-num text-base text-[var(--text)]">
              {formatEuro(calculations.spekulationssteuer)}
            </strong>
            <span className="text-[var(--muted)] block mt-0.5">
              {(property.holdingPeriod || 10) >= 10
                ? mode === 'owner'
                  ? 'Bei Eigennutzung ohnehin steuerfrei'
                  : 'Nach 10 Jahren i. d. R. steuerfrei'
                : 'Unter 10 Jahren Haltedauer zu prüfen'}
            </span>
          </div>
        </div>
      </div>

      {/* Price Sensitivity Table */}
      {sensitivityRows.length > 0 && (
        <div className="editorial-card p-5 space-y-3 overflow-x-auto">
          <h3 className="font-semibold text-sm text-[var(--text)]">Kaufpreis-Sensitivität</h3>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-2 pr-3 font-semibold">Kaufpreis</th>
                <th className="py-2 px-3 font-semibold">€/m²</th>
                <th className="py-2 px-3 font-semibold">Brutto-Rendite</th>
                <th className="py-2 px-3 font-semibold">Netto-Rendite</th>
                <th className="py-2 px-3 font-semibold">Faktor</th>
                <th className="py-2 pl-3 font-semibold">Einschätzung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/70">
              {sensitivityRows.map((row) => {
                const isCurrent = Math.abs(row.kaufpreis - property.kaufpreis) < 2500;
                return (
                  <tr
                    key={row.kaufpreis}
                    className={isCurrent ? 'bg-[var(--accent-soft)]/60 font-semibold' : ''}
                  >
                    <td className="py-2 pr-3 font-num">{formatEuro(row.kaufpreis)}</td>
                    <td className="py-2 px-3 font-num">{formatEuro(row.preisM2)}</td>
                    <td className="py-2 px-3 font-num">{row.bruttorendite.toFixed(2).replace('.', ',')} %</td>
                    <td className="py-2 px-3 font-num">{row.nettorendite.toFixed(2).replace('.', ',')} %</td>
                    <td className="py-2 px-3 font-num">{row.faktor.toFixed(1).replace('.', ',')}x</td>
                    <td className="py-2 pl-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                          row.rating === 'gut'
                            ? 'bg-[var(--ok-soft)] text-[var(--ok)]'
                            : row.rating === 'ok'
                            ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                            : 'bg-[var(--bad-soft)] text-[var(--bad)]'
                        }`}
                      >
                        {row.rating === 'gut' ? 'Attraktiv' : row.rating === 'ok' ? 'Grenzbereich' : 'Zu teuer'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
