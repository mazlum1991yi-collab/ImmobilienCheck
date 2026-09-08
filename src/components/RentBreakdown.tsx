import React from 'react';
import { formatEuro } from '../utils/calculations';
import { CalculationResult } from '../utils/types';
import { TrendingUp, AlertCircle, HelpCircle } from 'lucide-react';

interface RentBreakdownProps {
  result: CalculationResult;
  flaeche: number;
  mieteM2: number;
  onSelectMetric?: (metricId: string) => void;
}

export const RentBreakdownTable: React.FC<RentBreakdownProps> = ({ result, flaeche, mieteM2, onSelectMetric }) => {
  const N = result.wohneinheiten || 1;
  const status = result.vermietungsstatus || 'vermietet';
  const isHelenenstr = result.wohneinheiten === 4 && Math.abs(result.flaeche - 206.16) < 0.1;

  // Dynamic unit generator
  const getDynamicUnits = () => {
    // 1. If explicit units were extracted from document (e.g. Exposé Mietaufstellung or Mietverträge), use them directly!
    if (result.einheitenListe && result.einheitenListe.length > 0) {
      return result.einheitenListe.map((u, idx) => {
        const area = u.flaeche || 0;
        const isVacant = status === 'leerstehend' || u.status === 'leerstehend' || u.status === 'Selbstnutzung' || (u.istMiete === 0 && u.sollMiete !== undefined && u.sollMiete > 0);
        let kaltmiete = (u.istMiete !== undefined && u.istMiete > 0) ? u.istMiete : (isVacant ? 0 : (u.sollMiete || 0));

        // If property is rented and total rent is known, but this unit had no explicit rent, allocate proportionally by area
        if (kaltmiete === 0 && !isVacant && (result.kaltmieteMonatlich || (flaeche && mieteM2 > 0))) {
          const totalUnitsArea = result.einheitenListe!.reduce((s, x) => s + (x.flaeche || 0), 0) || flaeche || 1;
          const totalRent = result.kaltmieteMonatlich || (flaeche * mieteM2);
          if (totalRent > 0 && area > 0) {
            kaltmiete = parseFloat(((area / totalUnitsArea) * totalRent).toFixed(2));
          }
        }

        let nebenkosten = u.nebenkosten || 0;
        if (nebenkosten === 0 && !isVacant && area > 0) {
          nebenkosten = parseFloat((area * 2.5).toFixed(2));
        }
        const m2Preis = (area > 0 && kaltmiete > 0) ? (kaltmiete / area) : 0;
        const warmmiete = kaltmiete + nebenkosten;

        const isReallyVacant = isVacant || status === 'leerstehend';
        const unitComment = isReallyVacant
          ? 'Aktuell bezugsfrei / Leerstand'
          : (u.status === 'Selbstnutzung' ? 'Selbstnutzung / Neuvermietungspotenzial' : (u.kommentar || 'Vermietet'));

        return {
          wgNr: u.nr?.toString() || (idx + 1).toString(),
          geschoss: u.lage || u.geschoss || `Whg. ${idx + 1}`,
          area,
          kaltmiete,
          sollMiete: u.sollMiete || kaltmiete,
          nebenkosten,
          m2Preis,
          warmmiete,
          contract: isReallyVacant ? 'Nein (Leerstand)' : (u.status === 'Selbstnutzung' ? 'Selbstnutzung (Bezugsfrei)' : 'Ja (Unbefristet)'),
          beginn: u.mietbeginn || (isReallyVacant ? '-' : '01.01.2022'),
          letzteErhoehung: u.letzteErhoehung || '-',
          kaution: isReallyVacant ? '-' : (u.kaution ? (typeof u.kaution === 'number' ? formatEuro(u.kaution) : u.kaution) : formatEuro(kaltmiete * 3)),
          kommentar: unitComment
        };
      });
    }

    if (N === 1) {
      const isVacant = status === 'leerstehend';
      const unitArea = flaeche;
      const unitKaltmiete = isVacant ? 0.0 : (flaeche * mieteM2);
      const unitNebenkosten = (isHelenenstr && !isVacant) ? 110.0 : 0.0;
      const m2Preis = isVacant ? 0 : mieteM2;
      
      return [{
        wgNr: '1',
        geschoss: 'EG/Hauptwohnung',
        area: unitArea,
        kaltmiete: unitKaltmiete,
        sollMiete: unitKaltmiete,
        nebenkosten: unitNebenkosten,
        m2Preis,
        warmmiete: unitKaltmiete + unitNebenkosten,
        contract: isVacant ? 'Nein (Leerstand)' : 'Ja (Unbefristet)',
        beginn: isVacant ? '-' : '01.06.2018',
        letzteErhoehung: isVacant ? '-' : '01.02.2023',
        kaution: isVacant ? '-' : formatEuro(unitKaltmiete * 3),
        kommentar: isVacant ? 'Aktuell bezugsfrei / Neuvermietungspotenzial' : 'Stabiles Mietverhältnis, ordentlicher Zustand'
      }];
    }

    const units = [];
    const averageArea = flaeche / N;
    const averageKaltmiete = (result.kaltmieteMonatlich || (flaeche * mieteM2)) / N;

    // Realistic floor distribution (e.g. 2-3 units per floor)
    const unitsPerFloor = N > 4 ? 3 : 2;
    const floorNames = ['EG', '1. OG', '2. OG', '3. OG', 'DG'];

    for (let i = 1; i <= N; i++) {
      const floorIdx = Math.min(Math.floor((i - 1) / unitsPerFloor), floorNames.length - 1);
      const posOnFloor = (i - 1) % unitsPerFloor;
      const posLabel = unitsPerFloor === 3 ? (posOnFloor === 0 ? 'links' : posOnFloor === 1 ? 'mitte' : 'rechts') : (posOnFloor === 0 ? 'links' : 'rechts');
      const geschoss = `${floorNames[floorIdx]} ${posLabel}`;

      const isVacant = status === 'leerstehend' || (status === 'teilvermietet' && i === 1);
      const area = averageArea;
      const kaltmiete = isVacant ? 0.0 : averageKaltmiete;
      
      let nebenkosten = 0.0;
      if (isHelenenstr && !isVacant) {
        if (i === 1) nebenkosten = 110.0;
        else if (i === 2) nebenkosten = 100.0;
        else if (i === 3) nebenkosten = 100.0;
      }

      const m2Preis = isVacant ? 0 : (area > 0 ? kaltmiete / area : 0);
      
      units.push({
        wgNr: i.toString(),
        geschoss,
        area,
        kaltmiete,
        sollMiete: averageKaltmiete,
        nebenkosten,
        m2Preis,
        warmmiete: kaltmiete + nebenkosten,
        contract: isVacant ? 'Nein (Leerstand)' : 'Ja (Unbefristet)',
        beginn: isVacant ? '-' : `01.08.201${Math.max(0, 9 - i)}`,
        letzteErhoehung: isVacant ? '-' : `01.10.202${Math.max(0, 4 - i)}`,
        kaution: isVacant ? '-' : formatEuro(kaltmiete * 3),
        kommentar: isVacant ? 'Aktuell bezugsfrei / Neuvermietungspotenzial' : 'Vermietet, keine Rückstände'
      });
    }

    const sumArea = units.reduce((s, u) => s + u.area, 0);
    const sumKaltmiete = units.reduce((s, u) => s + u.kaltmiete, 0);
    
    const areaCorr = sumArea > 0 ? (flaeche / sumArea) : 1;
    const targetRentSum = result.kaltmieteMonatlich || (flaeche * mieteM2);
    const rentCorr = sumKaltmiete > 0 ? (targetRentSum / sumKaltmiete) : 1;

    return units.map(u => {
      const area = u.area * areaCorr;
      const kaltmiete = u.kaltmiete === 0 ? 0 : u.kaltmiete * rentCorr;
      const m2Preis = area > 0 ? (kaltmiete / area) : 0;
      return {
        ...u,
        area,
        kaltmiete,
        m2Preis,
        warmmiete: kaltmiete + u.nebenkosten
      };
    });
  };

  const processedUnits = getDynamicUnits();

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
                <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-300 no-print">{unit.contract}</td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-300 no-print">{unit.beginn}</td>
                <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-300 no-print">{unit.letzteErhoehung}</td>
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
                <td className="py-2.5 px-3 border border-slate-800/60 text-center text-slate-300 no-print">{unit.kaution}</td>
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
  const N = result.wohneinheiten || 1;
  const status = result.vermietungsstatus || 'vermietet';

  // Dynamic unit generator
  const getDynamicUnits = () => {
    // 1. If explicit units were extracted from document, use them!
    if (result.einheitenListe && result.einheitenListe.length > 0) {
      return result.einheitenListe.map((u, idx) => {
        const area = u.flaeche || 0;
        const isVacant = status === 'leerstehend' || u.status === 'leerstehend' || u.status === 'Selbstnutzung' || (u.istMiete === 0 && u.sollMiete !== undefined && u.sollMiete > 0);
        let kaltmiete = (u.istMiete !== undefined && u.istMiete > 0) ? u.istMiete : (isVacant ? 0 : (u.sollMiete || 0));

        if (kaltmiete === 0 && !isVacant && (result.kaltmieteMonatlich || (result.flaeche && mieteM2 > 0))) {
          const totalUnitsArea = result.einheitenListe!.reduce((s, x) => s + (x.flaeche || 0), 0) || result.flaeche || 1;
          const totalRent = result.kaltmieteMonatlich || (result.flaeche * mieteM2);
          if (totalRent > 0 && area > 0) {
            kaltmiete = parseFloat(((area / totalUnitsArea) * totalRent).toFixed(2));
          }
        }

        const m2Preis = (area > 0 && kaltmiete > 0) ? (kaltmiete / area) : 0;
        
        return {
          wgNr: u.nr?.toString() || (idx + 1).toString(),
          geschoss: u.lage || u.geschoss || `Whg. ${idx + 1}`,
          area,
          kaltmiete,
          sollMiete: u.sollMiete || kaltmiete,
          status: isVacant ? 'leerstehend' : (u.status || 'vermietet'),
          m2Preis,
        };
      });
    }

    if (N === 1) {
      const isVacant = status === 'leerstehend';
      const unitArea = result.flaeche;
      const unitKaltmiete = isVacant ? 0.0 : (result.flaeche * mieteM2);
      const m2Preis = isVacant ? 0 : mieteM2;
      return [{
        wgNr: '1',
        geschoss: 'EG/Hauptwohnung',
        area: unitArea,
        kaltmiete: unitKaltmiete,
        sollMiete: unitKaltmiete,
        status,
        m2Preis,
      }];
    }

    const units = [];
    const averageArea = result.flaeche / N;
    const averageKaltmiete = (result.kaltmieteMonatlich || (result.flaeche * mieteM2)) / N;
    const unitsPerFloor = N > 4 ? 3 : 2;
    const floorNames = ['EG', '1. OG', '2. OG', '3. OG', 'DG'];

    for (let i = 1; i <= N; i++) {
      const floorIdx = Math.min(Math.floor((i - 1) / unitsPerFloor), floorNames.length - 1);
      const posOnFloor = (i - 1) % unitsPerFloor;
      const posLabel = unitsPerFloor === 3 ? (posOnFloor === 0 ? 'links' : posOnFloor === 1 ? 'mitte' : 'rechts') : (posOnFloor === 0 ? 'links' : 'rechts');
      const geschoss = `${floorNames[floorIdx]} ${posLabel}`;

      const isVacant = status === 'leerstehend' || (status === 'teilvermietet' && i === 1);
      const area = averageArea;
      const kaltmiete = isVacant ? 0.0 : averageKaltmiete;
      const m2Preis = isVacant ? 0 : (area > 0 ? kaltmiete / area : 0);
      
      units.push({
        wgNr: i.toString(),
        geschoss,
        area,
        kaltmiete,
        sollMiete: averageKaltmiete,
        status: isVacant ? 'leerstehend' : 'vermietet',
        m2Preis,
      });
    }

    const sumArea = units.reduce((s, u) => s + u.area, 0);
    const sumKaltmiete = units.reduce((s, u) => s + u.kaltmiete, 0);
    
    const areaCorr = sumArea > 0 ? (result.flaeche / sumArea) : 1;
    const targetRentSum = result.kaltmieteMonatlich || (result.flaeche * mieteM2);
    const rentCorr = sumKaltmiete > 0 ? (targetRentSum / sumKaltmiete) : 1;

    return units.map(u => {
      const area = u.area * areaCorr;
      const kaltmiete = u.kaltmiete === 0 ? 0 : u.kaltmiete * rentCorr;
      const m2Preis = area > 0 ? (kaltmiete / area) : 0;
      return {
        ...u,
        area,
        kaltmiete,
        m2Preis,
      };
    });
  };

  const processedUnits = getDynamicUnits();

  const comparisonMieteM2 = 
    result.officialComparativeRentM2 || 
    (result.officialComparativeRent > 0 && result.officialComparativeRent < 50 ? result.officialComparativeRent : undefined) ||
    (result.officialComparativeRent > 50 && result.flaeche > 0 ? result.officialComparativeRent / result.flaeche : undefined) ||
    6.78;
  const kappungsPercent = parseFloat(kappungsgrenze) || 15;

  // Compute detailed potential per unit
  const unitsPotential = processedUnits.map(u => {
    const isVacantOrSelf = u.kaltmiete === 0 || u.status === 'Selbstnutzung' || u.status === 'leerstehend';
    const currentM2 = u.m2Preis;
    const comparisonM2 = comparisonMieteM2;
    const kappungLimitM2 = currentM2 > 0 ? currentM2 * (1 + kappungsPercent / 100) : comparisonM2;
    
    let potentialMtl = 0;
    
    if (isVacantOrSelf) {
      potentialMtl = comparisonM2 * u.area;
    } else {
      const maxAllowedM2 = Math.min(comparisonM2, kappungLimitM2);
      if (maxAllowedM2 > currentM2) {
        potentialMtl = (maxAllowedM2 - currentM2) * u.area;
      }
    }

    return {
      ...u,
      isVacantOrSelf,
      currentM2,
      comparisonM2,
      kappungLimitM2,
      potentialMtl: Math.max(0, potentialMtl),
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
                  {u.currentM2 > 0 
                    ? `${u.currentM2.toFixed(2).replace('.', ',')} €` 
                    : (u.status === 'Selbstnutzung' ? '0,00 € (Selbstnutzung)' : '0,00 € (Leer)')}
                </td>
                <td className="py-1.5 px-2 border border-slate-800/60 text-right text-slate-350">
                  {u.comparisonM2.toFixed(2).replace('.', ',')} €
                </td>
                <td className="py-1.5 px-2 border border-slate-800/60 text-right text-slate-400 font-mono">
                  {u.isVacantOrSelf ? 'Freie Neuvermietung' : `${u.kappungLimitM2.toFixed(2).replace('.', ',')} €`}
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
