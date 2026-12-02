'use client';

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CalculationResult, PropertyInput, RentalUnit } from '@/utils/types';
import { formatEuro } from '@/utils/calculations';

interface RentUnitsTabProps {
  property: PropertyInput;
  calculations: CalculationResult;
  onChangeUnits: (units: RentalUnit[]) => void;
}

export function RentUnitsTab({ property, calculations, onChangeUnits }: RentUnitsTabProps) {
  const units: RentalUnit[] =
    property.einheitenListe && property.einheitenListe.length > 0
      ? property.einheitenListe
      : [
          {
            nr: 1,
            typ: 'Wohnung',
            lage: 'Gesamtobjekt',
            flaeche: property.flaeche || 0,
            istMiete:
              property.vermietungsstatus === 'leerstehend'
                ? 0
                : Math.round((property.flaeche || 0) * (property.mieteM2 || 0)),
            sollMiete: Math.round((property.flaeche || 0) * (property.mietspiegel || property.mieteM2 || 0)),
            nebenkosten: 0,
            status: property.vermietungsstatus || 'vermietet',
            kommentar:
              property.vermietungsstatus === 'leerstehend'
                ? 'Aktuell bezugsfrei / Leerstand'
                : 'Aus Stammdaten abgeleitet',
          },
        ];

  const compM2 = calculations.officialComparativeRentM2 || property.mietspiegel || 6.78;
  const totalFlaeche = units.reduce((acc, u) => acc + (u.flaeche || 0), 0);
  const totalIst = units.reduce((acc, u) => acc + (u.istMiete || 0), 0);
  const totalSoll = units.reduce((acc, u) => acc + (u.sollMiete || compM2 * (u.flaeche || 0)), 0);

  const handleAddUnit = () => {
    const next: RentalUnit = {
      nr: units.length + 1,
      typ: 'Wohnung',
      lage: `Einheit ${units.length + 1}`,
      flaeche: 60,
      istMiete: 500,
      sollMiete: Math.round(60 * compM2),
      nebenkosten: 150,
      status: 'vermietet',
      kommentar: '',
    };
    onChangeUnits([...units, next]);
  };

  const handleUpdateUnit = (idx: number, patch: Partial<RentalUnit>) => {
    const updated = units.map((u, i) => (i === idx ? { ...u, ...patch } : u));
    onChangeUnits(updated);
  };

  const handleRemoveUnit = (idx: number) => {
    if (units.length <= 1) return;
    onChangeUnits(units.filter((_, i) => i !== idx));
  };

  return (
    <div className="editorial-card p-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-base text-[var(--text)]">Mietaufstellung je Einheit</h3>
          <p className="text-xs text-[var(--muted)]">
            Ortsübliche Vergleichsmiete pro Einheit = Satz ({compM2.toFixed(2).replace('.', ',')} €/m²) × tatsächliche Wohnfläche der jeweiligen Einheit.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddUnit}
          className="btn-ghost px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          Einheit hinzufügen
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] text-[var(--muted)]">
              <th className="py-2 pr-3 font-semibold">Lage / Einheit</th>
              <th className="py-2 px-2 font-semibold">Fläche (m²)</th>
              <th className="py-2 px-2 font-semibold">Ist-Kaltmiete (€)</th>
              <th className="py-2 px-2 font-semibold">€/m²</th>
              <th className="py-2 px-2 font-semibold">Nebenkosten (€)</th>
              <th className="py-2 px-2 font-semibold">Vergleichsmiete Einheit</th>
              <th className="py-2 px-2 font-semibold">Status & Hinweis</th>
              <th className="py-2 pl-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]/70">
            {units.map((u, idx) => {
              const unitPerSqm = u.flaeche > 0 && u.istMiete > 0 ? u.istMiete / u.flaeche : 0;
              const unitCompRent = compM2 * (u.flaeche || 0);
              return (
                <tr key={idx}>
                  <td className="py-2.5 pr-3">
                    <input
                      type="text"
                      value={u.lage || ''}
                      onChange={(e) => handleUpdateUnit(idx, { lage: e.target.value })}
                      className="w-36 px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)] text-xs"
                    />
                  </td>
                  <td className="py-2.5 px-2">
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={u.flaeche}
                      onChange={(e) => handleUpdateUnit(idx, { flaeche: Number(e.target.value) || 0 })}
                      className="w-20 px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)] font-num text-xs"
                    />
                  </td>
                  <td className="py-2.5 px-2">
                    <input
                      type="number"
                      min={0}
                      step={10}
                      value={u.istMiete}
                      onChange={(e) => handleUpdateUnit(idx, { istMiete: Number(e.target.value) || 0 })}
                      className="w-24 px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)] font-num text-xs"
                    />
                  </td>
                  <td className="py-2.5 px-2 font-num text-[var(--muted)]">
                    {unitPerSqm > 0 ? `${unitPerSqm.toFixed(2).replace('.', ',')} €` : '—'}
                  </td>
                  <td className="py-2.5 px-2">
                    <input
                      type="number"
                      min={0}
                      step={10}
                      value={u.nebenkosten || 0}
                      onChange={(e) => handleUpdateUnit(idx, { nebenkosten: Number(e.target.value) || 0 })}
                      className="w-20 px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)] font-num text-xs"
                    />
                  </td>
                  <td className="py-2.5 px-2 font-num text-[var(--text)]">
                    {unitCompRent > 0 ? formatEuro(unitCompRent) : '—'}
                  </td>
                  <td className="py-2.5 px-2 text-[var(--muted)]">
                    {u.istMiete <= 0
                      ? 'Aktuell bezugsfrei / Leerstand'
                      : u.kommentar || 'Vermietet'}
                  </td>
                  <td className="py-2.5 pl-2 text-right">
                    {units.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveUnit(idx)}
                        aria-label="Einheit entfernen"
                        className="text-[var(--muted)] hover:text-[var(--bad)] cursor-pointer p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-[var(--border)] font-semibold bg-[var(--bg-alt)]/40">
              <td className="py-2.5 pr-3">Gesamt ({units.length} Einheiten)</td>
              <td className="py-2.5 px-2 font-num">{totalFlaeche.toFixed(1).replace('.', ',')} m²</td>
              <td className="py-2.5 px-2 font-num">{formatEuro(totalIst)} / mtl.</td>
              <td className="py-2.5 px-2 font-num">
                {totalFlaeche > 0 && totalIst > 0
                  ? `${(totalIst / totalFlaeche).toFixed(2).replace('.', ',')} €`
                  : '—'}
              </td>
              <td className="py-2.5 px-2" />
              <td className="py-2.5 px-2 font-num text-[var(--accent)]">{formatEuro(totalSoll)} / mtl.</td>
              <td className="py-2.5 px-2 text-[var(--muted)]" colSpan={2}>
                Jahres-Ist: {formatEuro(totalIst * 12)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
