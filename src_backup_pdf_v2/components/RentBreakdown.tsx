import React from 'react';
import { CalculationResult, formatEuro } from '../utils/calculations';
import { TrendingUp, AlertCircle, HelpCircle } from 'lucide-react';

interface RentBreakdownProps {
  result: CalculationResult;
  flaeche: number;
  mieteM2: number;
  onSelectMetric?: (metricId: string) => void;
}

export const RentBreakdownTable: React.FC<RentBreakdownProps> = ({ result, flaeche, mieteM2, onSelectMetric }) => {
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
      <div 
        onClick={() => onSelectMetric?.('mietvertraege')}
        className="p-4 border-b border-slate-800 bg-slate-900/30 cursor-pointer hover:bg-slate-900/50 transition duration-150 flex items-center justify-between group no-print"
      >
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest flex items-center space-x-1.5 group-hover:text-indigo-400 transition-colors">
          <span>Wohnungs- &amp; Mietstruktur</span>
          <HelpCircle className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
        </h3>
        <span className="text-[10px] text-slate-500 group-hover:text-indigo-400 font-bold transition-colors">ℹ Mietverträge &amp; Regulierung</span>
      </div>
      
      {/* Standard non-interactive header for print */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/30 hidden print:flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Wohnungs- &amp; Mietstruktur</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse border border-slate-800/60">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-950/40 text-[10px]">
              <th className="py-2.5 px-3 border border-slate-800/60 text-center">WG-Nr.</th>
              <th className="py-2.5 px-3 border border-slate-800/60">Whg. / Geschoss</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-right">m²</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-center no-print">Mietvertrag</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-center no-print">Mietbeginn</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-center no-print">Letzte Mieterhöhung</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-right">Kaltmiete [€ / mtl]</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-right">m²-Preis [€/m²]</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-right">Nebenkosten [€/mtl.]</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-right text-indigo-400">Warmmiete [€/mtl.]</th>
              <th className="py-2.5 px-3 border border-slate-800/60 text-center no-print">Kaution</th>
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
                <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-500 font-mono no-print">-</td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-500 font-mono no-print">-</td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-500 font-mono no-print">-</td>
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
                <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-500 font-mono no-print">-</td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-slate-300 italic text-[11px] max-w-[200px] truncate" title={unit.kommentar}>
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
              <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-500 no-print" colSpan={3}>-</td>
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
              <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-500 decoration-double underline underline-offset-4 no-print">- €</td>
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
  onSelectMetric?: (metricId: string) => void;
}

export const RentPotentialAndSimulation: React.FC<RentPotentialProps> = ({ result, mieteM2, kappungsgrenze, onSelectMetric }) => {
  const baseUnits = [
    { wgNr: '1', geschoss: 'EG', baseArea: 55.92, baseKaltmiete: 782.88 },
    { wgNr: '2', geschoss: '1.OG', baseArea: 55.92, baseKaltmiete: 671.04 },
    { wgNr: '3', geschoss: '2.OG', baseArea: 55.92, baseKaltmiete: 1131.84 },
    { wgNr: '4', geschoss: 'DG', baseArea: 38.40, baseKaltmiete: 0.00 },
  ];

  const areaFactor = result.flaeche / 206.16;
  const targetTotalKaltmiete = result.flaeche * mieteM2;
  const kaltmieteFactor = targetTotalKaltmiete > 0 ? targetTotalKaltmiete / 2585.76 : 0;

  const processedUnits = baseUnits.map(u => {
    const area = u.baseArea * areaFactor;
    const kaltmiete = u.baseKaltmiete * kaltmieteFactor;
    const m2Preis = area > 0 ? kaltmiete / area : 0;
    return {
      ...u,
      area,
      kaltmiete,
      m2Preis,
    };
  });

  const comparisonMieteM2 = result.zulaessigeSollMieteM2 || 11.50;
  const kappungsPercent = parseFloat(kappungsgrenze) || 15;

  // Compute detailed potential per unit
  const unitsPotential = processedUnits.map(u => {
    const isVacant = u.kaltmiete === 0;
    const currentM2 = u.m2Preis;
    const comparisonM2 = comparisonMieteM2;
    const kappungLimitM2 = currentM2 * (1 + kappungsPercent / 100);
    const targetM2 = isVacant ? comparisonM2 : Math.min(comparisonM2, kappungLimitM2);
    const potentialM2 = Math.max(0, targetM2 - currentM2);
    const potentialMtl = potentialM2 * u.area;

    return {
      ...u,
      isVacant,
      currentM2,
      comparisonM2,
      kappungLimitM2,
      targetM2,
      potentialMtl,
    };
  });

  const totalPotentialMtl = unitsPotential.reduce((sum, u) => sum + u.potentialMtl, 0);

  return (
    <div 
      onClick={() => onSelectMetric?.('mietvertraege')}
      className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4 cursor-pointer hover:bg-slate-900/30 transition duration-150 group"
    >
      <div className="flex items-center space-x-2">
        <TrendingUp className="w-5 h-5 text-indigo-400" />
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest flex items-center space-x-1.5 group-hover:text-indigo-400 transition-colors">
          <span>Theoretisches Mieterhöhungspotenzial</span>
        </h3>
      </div>
      
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left text-[11px] border-collapse border border-slate-800/60 leading-normal">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-950/40 text-[9.5px]">
              <th className="py-1.5 px-2 border border-slate-800/60">Einheit</th>
              <th className="py-1.5 px-2 border border-slate-800/60 text-right">Ist-Miete/m²</th>
              <th className="py-1.5 px-2 border border-slate-800/60 text-right">Vergleichsmiete/m²</th>
              <th className="py-1.5 px-2 border border-slate-800/60 text-right">Kappungs-Limit</th>
              <th className="py-1.5 px-2 border border-slate-800/60 text-right text-emerald-450">Potenzial [€/Mtl.]</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40">
            {unitsPotential.map((u, i) => (
              <tr key={i} className="hover:bg-slate-900/10">
                <td className="py-1.5 px-2 border border-slate-800/60 font-semibold text-white">{u.geschoss}</td>
                <td className="py-1.5 px-2 border border-slate-800/60 text-right text-slate-300">
                  {u.currentM2 > 0 ? `${u.currentM2.toFixed(2).replace('.', ',')} €` : '0,00 € (Leer)'}
                </td>
                <td className="py-1.5 px-2 border border-slate-800/60 text-right text-slate-350">
                  {u.comparisonM2.toFixed(2).replace('.', ',')} €
                </td>
                <td className="py-1.5 px-2 border border-slate-800/60 text-right text-slate-400 font-mono">
                  {u.isVacant ? 'N/A (Leerstand)' : `${u.kappungLimitM2.toFixed(2).replace('.', ',')} €`}
                </td>
                <td className={`py-1.5 px-2 border border-slate-800/60 text-right font-extrabold ${u.potentialMtl > 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {u.potentialMtl > 0 ? `+${formatEuro(Math.round(u.potentialMtl))}` : '0,00 €'}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-slate-900/30 font-bold border-t border-slate-800 text-slate-200">
              <td className="py-2 px-2 border border-slate-800/60 text-right" colSpan={4}>Theoretisches Gesamtpotenzial:</td>
              <td className="py-2 px-2 border border-slate-800/60 text-right text-emerald-450 text-xs font-black">
                +{formatEuro(Math.round(totalPotentialMtl))} / mtl.
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-900 text-[10px] text-slate-450 leading-relaxed space-y-1">
        <div className="flex items-start space-x-1.5 text-rose-455 font-bold">
          <span className="shrink-0">⚠️</span>
          <span>HINWEIS ZUR RECHTLICHEN PRÜFUNG</span>
        </div>
        <p className="font-semibold text-slate-400">
          Es handelt sich hierbei um eine rein modellhafte und theoretische Erhöhungskalkulation. Die konkreten mietrechtlichen Voraussetzungen (z. B. vertraglich vereinbarte Staffelmieten, Indexmieten, Sperrfristen nach Eigentümerwechsel sowie Kappungsgrenzen-Regelungen der Bundesländer) müssen zwingend für jeden Mietvertrag individuell geprüft werden.
        </p>
      </div>
    </div>
  );
};
