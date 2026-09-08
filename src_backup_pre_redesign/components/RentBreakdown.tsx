import React from 'react';
import { CalculationResult, formatEuro } from '../utils/calculations';
import { TrendingUp, AlertCircle } from 'lucide-react';

interface RentBreakdownProps {
  result: CalculationResult;
  flaeche: number;
  mieteM2: number;
}

export const RentBreakdownTable: React.FC<RentBreakdownProps> = ({ result, flaeche, mieteM2 }) => {
  // Base values from the user's spreadsheet screenshot (which total to 206.16 m² and 2.585,76 € Kaltmiete)
  const baseUnits = [
    {
      wgNr: '1',
      geschoss: 'EG',
      baseArea: 55.92,
      baseKaltmiete: 782.88,
      baseNebenkosten: 110.00,
      contract: '',
      beginn: '',
      letzteErhoehung: '',
      kaution: '',
      kommentar: 'Vermietung inkl. Küche und Terrasse',
    },
    {
      wgNr: '2',
      geschoss: '1.OG',
      baseArea: 55.92,
      baseKaltmiete: 671.04,
      baseNebenkosten: 100.00,
      contract: '',
      beginn: '',
      letzteErhoehung: '',
      kaution: '',
      kommentar: 'Vermietung inkl. Küche und Terrasse',
    },
    {
      wgNr: '3',
      geschoss: '2.OG',
      baseArea: 55.92,
      baseKaltmiete: 1131.84,
      baseNebenkosten: 100.00,
      contract: '',
      beginn: '',
      letzteErhoehung: '',
      kaution: '',
      kommentar: 'Vermietung inkl. Küche und Terrasse',
    },
    {
      wgNr: '4',
      geschoss: 'DG',
      baseArea: 38.40,
      baseKaltmiete: 0.00,
      baseNebenkosten: 0.00,
      contract: '',
      beginn: '',
      letzteErhoehung: '',
      kaution: '',
      kommentar: '',
    },
  ];

  // Calculate dynamic scaling factors based on user inputs
  const areaFactor = flaeche / 206.16;
  
  // Total base kaltmiete is 2585.76. Total current kaltmiete is flaeche * mieteM2
  const targetTotalKaltmiete = flaeche * mieteM2;
  const kaltmieteFactor = targetTotalKaltmiete > 0 ? targetTotalKaltmiete / 2585.76 : 0;

  // Process units
  const processedUnits = baseUnits.map(u => {
    const area = u.baseArea * areaFactor;
    const kaltmiete = u.baseKaltmiete * kaltmieteFactor;
    const nebenkosten = u.baseNebenkosten * areaFactor;
    const m2Preis = area > 0 ? kaltmiete / area : 0;
    const warmmiete = kaltmiete + nebenkosten;

    return {
      ...u,
      area,
      kaltmiete,
      nebenkosten,
      m2Preis,
      warmmiete
    };
  });

  // Totals calculations
  const totalArea = processedUnits.reduce((sum, u) => sum + u.area, 0);
  const totalKaltmiete = processedUnits.reduce((sum, u) => sum + u.kaltmiete, 0);
  const totalNebenkosten = processedUnits.reduce((sum, u) => sum + u.nebenkosten, 0);
  const totalWarmmiete = processedUnits.reduce((sum, u) => sum + u.warmmiete, 0);
  const avgMieteM2 = totalArea > 0 ? totalKaltmiete / totalArea : 0;

  return (
    <div className="glass-card print-card rounded-2xl border border-slate-800 overflow-hidden">
      <div className="p-4 border-b border-slate-800 bg-slate-900/30">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Wohnungs- & Mietstruktur</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse border border-slate-800/60">
          <thead>
            <tr className="border-b border-slate-800 text-slate-450 font-bold bg-slate-950/40 text-[10px]">
              <th className="py-2.5 px-3 border border-slate-800/60 text-center">WG-Nr.</th>
              <th className="py-2.5 px-3 border border-slate-800/60">Whg. / Geschoss</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-right">m²</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-center">Mietvertrag</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-center">Mietbeginn</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-center">Letzte Mieterhöhung</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-right">Kaltmiete [€ / mtl]</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-right">m²-Preis [€/m²]</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-right">Nebenkosten [€/mtl.]</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-right text-indigo-400">Warmmiete [€/mtl.]</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-center">Kaution</th>
              <th className="py-2.5 px-3 border border-slate-800/60">Kommentar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {processedUnits.map((unit, i) => (
              <tr key={i} className="hover:bg-slate-900/20 transition">
                <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-400">{unit.wgNr}</td>
                <td className="py-2.5 px-3 border border-slate-800/60 font-semibold text-white">{unit.geschoss}</td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-right font-medium text-slate-200">
                  {unit.area.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-500 font-mono">-</td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-500 font-mono">-</td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-500 font-mono">-</td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-right font-bold text-white">
                  {unit.kaltmiete > 0 ? formatEuro(unit.kaltmiete) : '- €'}
                </td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-right text-slate-300 font-medium">
                  {unit.kaltmiete > 0 ? `${unit.m2Preis.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €` : '- €'}
                </td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-right text-slate-400">
                  {unit.nebenkosten > 0 ? formatEuro(unit.nebenkosten) : '- €'}
                </td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-right font-bold text-indigo-400">
                  {unit.warmmiete > 0 ? formatEuro(unit.warmmiete) : '- €'}
                </td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-500 font-mono">-</td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-slate-350 italic text-[11px] max-w-[200px] truncate" title={unit.kommentar}>
                  {unit.kommentar || '-'}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-slate-900/35 font-bold border-t-2 border-slate-800 text-slate-200">
              <td className="py-2.5 px-3 border border-slate-800/60 text-right text-slate-400" colSpan={2}>∑ m²</td>
              <td className="py-2.5 px-3 border border-slate-800/60 text-right text-white decoration-double underline underline-offset-4">
                {totalArea.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </td>
              <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-500" colSpan={3}>-</td>
              <td className="py-2.5 px-3 border border-slate-800/60 text-right text-white decoration-double underline underline-offset-4">
                {formatEuro(totalKaltmiete)}
              </td>
              <td className="py-2.5 px-3 border border-slate-800/60 text-right text-indigo-400 decoration-double underline underline-offset-4">
                {avgMieteM2.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
              </td>
              <td className="py-2.5 px-3 border border-slate-800/60 text-right text-slate-300 decoration-double underline underline-offset-4">
                {formatEuro(totalNebenkosten)}
              </td>
              <td className="py-2.5 px-3 border border-slate-800/60 text-right text-indigo-400 decoration-double underline underline-offset-4">
                {formatEuro(totalWarmmiete)}
              </td>
              <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-500 decoration-double underline underline-offset-4">- €</td>
              <td className="py-2.5 px-3 border border-slate-800/60 font-normal text-slate-500 text-[10px] italic">
                Gesamthaus-Summe
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

interface RentPotentialProps {
  result: CalculationResult;
  mieteM2: number;
  kappungsgrenze: string;
}

export const RentPotentialAndSimulation: React.FC<RentPotentialProps> = ({ result, mieteM2, kappungsgrenze }) => {
  return (
    /* Mietsteigerungspotenzial */
    <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4">
      <div className="flex items-center space-x-2">
        <AlertCircle className="w-5 h-5 text-indigo-400" />
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Erhöhungsspielraum</h3>
      </div>
      
      <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900 space-y-3">
        <div className="flex justify-between text-xs border-b border-slate-800/80 pb-2">
          <span className="text-slate-400">Vergleichsmiete (Mietspiegel):</span>
          <span className="font-semibold text-white">{formatEuro(result.zulaessigeSollMieteM2)} / m²</span>
        </div>
        
        <div className="flex justify-between text-xs border-b border-slate-800/80 pb-2">
          <span className="text-slate-400">Kappungsgrenze-Limit:</span>
          <span className="font-semibold text-amber-400">Max. {result.maxMieteKappung.toFixed(2).replace('.', ',')} € / m²</span>
        </div>

        <div className="flex justify-between text-xs pb-1">
          <span className="text-slate-400">Zulässiges Erhöhungspotenzial:</span>
          <span className="font-extrabold text-emerald-400">+{formatEuro(result.cashflowErhoehungsPotenzial)} / mtl.</span>
        </div>
      </div>

      <p className="text-xs text-slate-450 leading-relaxed">
        {result.cashflowErhoehungsPotenzial > 0 ? (
          <span>
            Die Ist-Miete liegt unter dem ortsüblichen Niveau. Du kannst die Miete gesetzeskonform um bis zu <strong>{formatEuro(result.cashflowErhoehungsPotenzial)}</strong> anheben, womit sich deine Bruttorendite von {result.bruttorendite.toFixed(2)}% auf <strong>{result.sollRendite.toFixed(2)}%</strong> steigert.
          </span>
        ) : (
          <span>
            Die aktuelle Miete reizt den ortsüblichen Mietspiegel bereits voll aus. Es ist kurzfristig kein regulärer Erhöhungsspielraum vorhanden.
          </span>
        )}
      </p>
    </div>
  );
};
