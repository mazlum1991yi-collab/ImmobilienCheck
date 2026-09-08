'use client';

import React from 'react';
import { formatEuro } from '../utils/calculations';
import { Scale, Sliders } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

interface PriceSensitivityProps {
  kaufpreis: number;
  flaeche: number;
  mieteM2: number;
  onSelectKaufpreis: (newPrice: number) => void;
}

export const PriceSensitivityTable: React.FC<PriceSensitivityProps> = ({
  kaufpreis,
  flaeche,
  mieteM2,
  onSelectKaufpreis,
}) => {
  const jahreskaltmiete = flaeche * mieteM2 * 12;
  const currentMieteMtl = flaeche * mieteM2;

  // Slider bounds based on the purchase price
  const sliderMin = Math.max(50000, Math.round((kaufpreis * 0.5) / 10000) * 10000);
  const sliderMax = Math.round((kaufpreis * 1.8) / 10000) * 10000;
  const sliderStep = 5000;

  // Determine step size dynamically based on the price magnitude for the table
  const step = kaufpreis < 500000 ? 5000 : kaufpreis < 1000000 ? 10000 : 25000;

  // Generate 15 rows centered around current kaufpreis for the table
  const priceRows = Array.from({ length: 15 }, (_, idx) => {
    const p = kaufpreis + (idx - 7) * step;
    const rendite = p > 0 ? (jahreskaltmiete / p) * 100 : 0;
    const faktor = jahreskaltmiete > 0 ? p / jahreskaltmiete : 0;
    const preisM2 = flaeche > 0 ? p / flaeche : 0;

    let rating: 'gut' | 'ok' | 'schlecht' = 'schlecht';
    if (rendite >= 8) rating = 'gut';
    else if (rendite >= 7) rating = 'ok';

    return {
      kaufpreis: p,
      rendite,
      faktor,
      preisM2,
      rating,
    };
  }).filter(r => r.kaufpreis > 0);

  // Generate smooth chart data points (e.g., 20 points from sliderMin to sliderMax)
  const chartData = Array.from({ length: 25 }, (_, idx) => {
    const p = sliderMin + ((sliderMax - sliderMin) / 24) * idx;
    const rendite = p > 0 ? (jahreskaltmiete / p) * 100 : 0;
    const faktor = jahreskaltmiete > 0 ? p / jahreskaltmiete : 0;
    return {
      kaufpreis: Math.round(p),
      KaufpreisLabel: `${Math.round(p / 1000)}k`,
      Rendite: parseFloat(rendite.toFixed(2)),
      Faktor: parseFloat(faktor.toFixed(2)),
    };
  });

  // Custom chart tooltip renderer
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-950/95 border border-slate-800 rounded-xl p-3 shadow-xl space-y-1 text-xs">
          <p className="font-bold text-white mb-1">Kaufpreis: {formatEuro(data.kaufpreis)}</p>
          <p className="text-emerald-400 font-semibold">Bruttorendite: {data.Rendite.toFixed(2).replace('.', ',')}%</p>
          <p className="text-indigo-400 font-semibold">Faktor: {data.Faktor.toFixed(2).replace('.', ',')}x</p>
          <p className="text-[10px] text-slate-500 mt-1 italic">Klick auf Slider/Zeile wählt diesen Preis</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card print-card rounded-2xl border border-slate-800 overflow-hidden space-y-5">
      
      {/* 1. Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-indigo-600/10 rounded-xl text-indigo-400 border border-indigo-500/20">
            <Scale className="w-4.5 h-4.5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Kaufpreis-Sensitivitätsanalyse</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Ermittle den optimalen Kaufpreis basierend auf deinen Renditezielen</p>
          </div>
        </div>
      </div>

      {/* 2. Top Summary row like the Excel header */}
      <div className="px-4.5 grid grid-cols-2 sm:grid-cols-5 gap-3.5 text-center text-xs py-1">
        <div className="bg-slate-950/40 p-2 rounded-xl border border-slate-900 flex flex-col justify-between">
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">WF Gesamt [m²]</span>
          <span className="font-extrabold text-slate-200 mt-0.5">
            {flaeche.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="bg-slate-950/40 p-2 rounded-xl border border-slate-900 flex flex-col justify-between">
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">KM [€/M]</span>
          <span className="font-extrabold text-slate-200 mt-0.5">{formatEuro(currentMieteMtl)}</span>
        </div>
        <div className="bg-slate-950/40 p-2 rounded-xl border border-slate-900 flex flex-col justify-between">
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Ø [€/m²]</span>
          <span className="font-extrabold text-indigo-400 mt-0.5">
            {mieteM2.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
          </span>
        </div>
        <div className="bg-slate-950/40 p-2 rounded-xl border border-slate-900 flex flex-col justify-between">
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">KM [€/a]</span>
          <span className="font-extrabold text-slate-200 mt-0.5">{formatEuro(jahreskaltmiete)}</span>
        </div>
        <div className="bg-slate-950/40 p-2 rounded-xl border border-slate-900 flex flex-col justify-between col-span-2 sm:col-span-1">
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Preis €/m² (Aktuell)</span>
          <span className="font-extrabold text-indigo-400 mt-0.5">
            {Math.round(flaeche > 0 ? kaufpreis / flaeche : 0).toLocaleString('de-DE')} €
          </span>
        </div>
      </div>

      {/* 3. Slider Interactivity & Grid Layout */}
      <div className="px-4.5 pb-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Slider and Visual Recharts Chart (7 Columns) */}
        <div className="lg:col-span-6 space-y-4 no-print">
          
          {/* Slider Card */}
          <div className="bg-slate-950/45 p-4.5 rounded-2xl border border-slate-900 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
                <Sliders className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>Kaufpreis-Schieberegler</span>
              </span>
              <div className="flex items-center space-x-1 bg-slate-950 border border-slate-850 rounded-xl px-2.5 py-1">
                <input
                  type="number"
                  value={kaufpreis || ''}
                  onChange={(e) => onSelectKaufpreis(Number(e.target.value))}
                  className="w-20 bg-transparent text-xs font-black text-indigo-400 focus:outline-none text-right"
                  style={{
                    appearance: 'textfield',
                    MozAppearance: 'textfield',
                    WebkitAppearance: 'none',
                  }}
                />
                <span className="text-xs font-black text-indigo-400">€</span>
              </div>
            </div>
            
            <input
              type="range"
              min={sliderMin}
              max={sliderMax}
              step={sliderStep}
              value={kaufpreis}
              onChange={(e) => onSelectKaufpreis(Number(e.target.value))}
              className="w-full h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none"
            />
            
            <div className="flex justify-between text-[9px] text-slate-500 font-semibold uppercase">
              <span>Min: {formatEuro(sliderMin)}</span>
              <span>Max: {formatEuro(sliderMax)}</span>
            </div>
          </div>

          {/* Recharts Yield Curve Chart */}
          <div className="bg-slate-950/45 p-4 rounded-2xl border border-slate-900 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Visualisierte Renditekurve</span>
            <div className="h-[210px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                  <XAxis 
                    type="number"
                    dataKey="kaufpreis" 
                    domain={[sliderMin, sliderMax]}
                    tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} 
                    stroke="#475569" 
                    fontSize={9} 
                  />
                  <YAxis 
                    yAxisId="left" 
                    domain={['auto', 'auto']} 
                    stroke="#10b981" 
                    fontSize={9} 
                    tickFormatter={(val) => `${val}%`}
                  />
                  <YAxis 
                    yAxisId="right" 
                    orientation="right" 
                    domain={['auto', 'auto']} 
                    stroke="#6366f1" 
                    fontSize={9} 
                    tickFormatter={(val) => `${val}x`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  
                  {/* Rendite Line (Green) */}
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="Rendite" 
                    stroke="#10b981" 
                    strokeWidth={2.5} 
                    dot={false}
                    name="Rendite (%)"
                  />
                  
                  {/* Faktor Line (Indigo) */}
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="Faktor" 
                    stroke="#6366f1" 
                    strokeWidth={1.5} 
                    strokeDasharray="4 4"
                    dot={false}
                    name="Faktor (x)"
                  />

                  {/* Active Price Reference Line */}
                  <ReferenceLine 
                    yAxisId="left"
                    x={kaufpreis} 
                    stroke="#ef4444" 
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                    label={{ value: 'Aktiv', fill: '#f87171', fontSize: 9, position: 'top' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center space-x-6 text-[9.5px] text-slate-500 font-semibold mt-1">
              <div className="flex items-center space-x-1">
                <span className="w-2.5 h-0.5 bg-emerald-500 inline-block" />
                <span>Bruttorendite (%)</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2.5 h-0.5 bg-indigo-500 border-dashed border-t inline-block" />
                <span>Kaufpreisfaktor (x)</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2.5 h-0.5 border-t border-red-500 border-dashed inline-block" />
                <span>Aktueller Preis</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Grid Table (5 Columns on Large, 12 on mobile) */}
        <div className="lg:col-span-6 overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse border border-slate-800/60">
            <thead>
              <tr className="border-b border-slate-800 text-slate-450 font-bold bg-slate-950/40 text-[10px]">
                <th className="py-1.5 px-2.5 border border-slate-800/60 text-right">Kaufpreis [€]</th>
                <th className="py-1.5 px-2.5 border border-slate-800/60 text-right">Rendite [%]</th>
                <th className="py-1.5 px-2.5 border border-slate-800/60 text-right">Faktor</th>
                <th className="py-1.5 px-2.5 border border-slate-800/60 text-right">Preis [€/m²]</th>
                <th className="py-1.5 px-2.5 border border-slate-800/60 text-center">Bewertung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {priceRows.map((row, idx) => {
                const isActive = Math.abs(row.kaufpreis - kaufpreis) < 1;
                
                let ratingText = 'Schlecht';
                let ratingClass = 'text-rose-455 bg-rose-500/10 border-rose-500/25';
                let rowClass = 'hover:bg-slate-900/15 cursor-pointer transition';
                
                if (row.rating === 'gut') {
                  ratingText = '↑ Gut';
                  ratingClass = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25';
                } else if (row.rating === 'ok') {
                  ratingText = '→ OK';
                  ratingClass = 'text-amber-400 bg-amber-500/10 border-amber-500/25';
                } else {
                  ratingText = '↓ Schlecht';
                }

                if (isActive) {
                  rowClass += ' bg-indigo-500/10 font-bold border-y border-indigo-500/40 text-white';
                }

                return (
                  <tr 
                    key={idx} 
                    className={rowClass}
                    onClick={() => onSelectKaufpreis(row.kaufpreis)}
                  >
                    {/* Kaufpreis */}
                    <td className="py-1.5 px-2.5 border border-slate-800/60 text-right font-semibold">
                      <div className="flex items-center justify-end space-x-1.5">
                        {isActive && (
                          <span className="text-[7.5px] uppercase tracking-wider font-extrabold text-indigo-400 bg-indigo-500/20 px-1 py-0.5 rounded border border-indigo-500/30 no-print">
                            Aktiv
                          </span>
                        )}
                        <span>{formatEuro(row.kaufpreis)}</span>
                      </div>
                    </td>
                    
                    {/* Rendite */}
                    <td className={`py-1.5 px-2.5 border border-slate-800/60 text-right font-extrabold ${
                      row.rating === 'gut' ? 'text-emerald-400' : row.rating === 'ok' ? 'text-amber-450' : 'text-rose-455'
                    }`}>
                      {row.rendite.toFixed(2).replace('.', ',')}%
                    </td>

                    {/* Kaufpreisfaktor */}
                    <td className="py-1.5 px-2.5 border border-slate-800/60 text-right font-medium text-slate-350">
                      {row.faktor.toFixed(2).replace('.', ',')}x
                    </td>

                    {/* Preis / m² */}
                    <td className="py-1.5 px-2.5 border border-slate-800/60 text-right font-medium text-slate-400">
                      {Math.round(row.preisM2).toLocaleString('de-DE')} €
                    </td>

                    {/* Rating / Bewertung */}
                    <td className="py-1.5 px-2.5 border border-slate-800/60 text-center">
                      <span className={`inline-block text-[9.5px] font-black uppercase px-2 py-0.5 rounded border ${ratingClass}`}>
                        {ratingText}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
