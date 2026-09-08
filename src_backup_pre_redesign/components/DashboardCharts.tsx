'use client';

import React, { useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, AreaChart, Area, LabelList } from 'recharts';
import { CalculationResult, formatEuro } from '../utils/calculations';
import { ChevronDown } from 'lucide-react';

interface ChartsProps {
  result: CalculationResult;
  kaufpreis: number;
  sanierung: number;
  zinsPercent: number;
  tilgungPercent: number;
  mieteM2: number;
}

export const DashboardCharts: React.FC<ChartsProps> = ({ result, kaufpreis, sanierung, zinsPercent, tilgungPercent, mieteM2 }) => {
  const [nebenkostenOpen, setNebenkostenOpen] = useState(false);
  // 1. Cost split data
  const costData = [
    { name: 'Kaufpreis', value: kaufpreis, color: '#6366f1' }, // indigo-500
    { name: 'Sanierung', value: sanierung, color: '#f59e0b' }, // amber-500
    { name: 'Nebenkosten', value: result.kaufnebenkosten, color: '#94a3b8' } // slate-400
  ].filter(item => item.value > 0);

  // 2. Cashflow waterfall data
  const cashflowData = [
    {
      name: 'Miete (+)',
      Betrag: result.mieteMonatlich,
      fill: 'url(#mieteGrad)'
    },
    {
      name: 'Bankrate (-)',
      Betrag: -result.rateMonatlich,
      fill: 'url(#bankrateGrad)'
    },
    {
      name: 'Netto-CF',
      Betrag: result.cashflowMonatlich,
      fill: result.cashflowMonatlich >= 0 ? 'url(#mieteGrad)' : 'url(#roseGrad)'
    }
  ];

  // 3. 30-Year Amortization Schedule data
  const getAmortizationData = () => {
    const data = [];
    let remainingDebt = result.darlehensSumme;
    const ratePa = result.rateMonatlich * 12;
    
    // Initial year 0
    data.push({
      year: 0,
      Restschuld: Math.round(remainingDebt),
      Getilgt: 0
    });

    for (let year = 1; year <= 30; year++) {
      if (remainingDebt <= 0) {
        data.push({
          year,
          Restschuld: 0,
          Getilgt: Math.round(result.darlehensSumme)
        });
        continue;
      }

      let interestPa = remainingDebt * (zinsPercent / 100);
      let principalPa = ratePa - interestPa;

      if (principalPa > remainingDebt) {
        principalPa = remainingDebt;
      }

      remainingDebt -= principalPa;
      
      data.push({
        year,
        Restschuld: Math.round(remainingDebt),
        Getilgt: Math.round(result.darlehensSumme - remainingDebt)
      });
    }
    return data;
  };

  const amortizationData = getAmortizationData();

  const renderCustomBarLabel = (props: any) => {
    const { x, y, width, height, value, index } = props;
    const isNegative = value < 0;

    if (index === 0) {
      // Miete (+)
      return (
        <g>
          {/* Total Miete ABOVE the bar */}
          <text 
            x={x + width / 2} 
            y={y - 8} 
            fill="#ffffff" 
            fontSize={10.5} 
            fontWeight="900" 
            textAnchor="middle"
          >
            {formatEuro(Math.round(value))}
          </text>
          {/* Average Miete / m² inside the bar */}
          <text 
            x={x + width / 2} 
            y={y + height / 2 - 4} 
            fill="#ffffff" 
            fontSize={8.5} 
            fontWeight="bold" 
            textAnchor="middle"
          >
            Miete / m²
          </text>
          <text 
            x={x + width / 2} 
            y={y + height / 2 + 7} 
            fill="#ffffff" 
            fontSize={9} 
            fontWeight="black" 
            textAnchor="middle"
          >
            Ø {mieteM2.toFixed(2).replace('.', ',')} €
          </text>
        </g>
      );
    }

    if (index === 1) {
      // Bankrate (-)
      const absHeight = Math.abs(height);
      const yTop = y + height; // height is negative, so yTop is the top edge (0-line)
      const ratioZins = result.zinsMonatlich / result.rateMonatlich;
      const heightZins = absHeight * ratioZins;
      const heightTilg = absHeight * (1 - ratioZins);
      
      return (
        <g>
          {/* Total rate ABOVE the bar */}
          <text 
            x={x + width / 2} 
            y={yTop - 8} 
            fill="#ffffff" 
            fontSize={10.5} 
            fontWeight="900" 
            textAnchor="middle"
          >
            {formatEuro(Math.round(result.rateMonatlich))}
          </text>

          {/* Zins value inside top half */}
          <text 
            x={x + width / 2} 
            y={yTop + heightZins / 2 - 3} 
            fill="#ffffff"
            fontSize={8.5} 
            textAnchor="middle"
          >
            <tspan fontWeight="bold">Zins: </tspan>
            <tspan fontWeight="black">{formatEuro(Math.round(result.zinsMonatlich))}</tspan>
          </text>
          <text 
            x={x + width / 2} 
            y={yTop + heightZins / 2 + 7.5} 
            fill="#ffffff" 
            fontSize={8} 
            fontWeight="bold" 
            textAnchor="middle"
          >
            {zinsPercent.toFixed(2).replace('.', ',')} %
          </text>

          {/* Separation line inside the bar */}
          <line 
            x1={x + 3} 
            y1={yTop + heightZins} 
            x2={x + width - 3} 
            y2={yTop + heightZins} 
            stroke="#ffffff" 
            strokeOpacity={0.25} 
            strokeWidth={1} 
            strokeDasharray="2 2"
          />

          {/* Tilgung value inside bottom half */}
          <text 
            x={x + width / 2} 
            y={yTop + heightZins + heightTilg / 2 - 3} 
            fill="#ffffff"
            fontSize={8.5} 
            textAnchor="middle"
          >
            <tspan fontWeight="bold">Tilgung: </tspan>
            <tspan fontWeight="black">{formatEuro(Math.round(result.tilgungMonatlich))}</tspan>
          </text>
          <text 
            x={x + width / 2} 
            y={yTop + heightZins + heightTilg / 2 + 7.5} 
            fill="#ffffff" 
            fontSize={8} 
            fontWeight="bold" 
            textAnchor="middle"
          >
            {tilgungPercent.toFixed(2).replace('.', ',')} %
          </text>
        </g>
      );
    }

    if (index === 2) {
      // Netto-CF
      const offset = isNegative ? height + 16 : -8;
      return (
        <text 
          x={x + width / 2} 
          y={y + offset} 
          fill="#ffffff" 
          fontSize={10.5} 
          fontWeight="900" 
          textAnchor="middle"
        >
          {isNegative ? '-' : '+'} {formatEuro(Math.round(Math.abs(value)))}
        </text>
      );
    }

    return null;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Donut chart for investment split */}
      <div className="glass-card rounded-2xl p-5 border border-slate-800 flex flex-col justify-between">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Kostenaufteilung</h3>
          <p className="text-[10px] text-slate-500">Zusammensetzung des Gesamt-Investments</p>
        </div>

        <div className="h-44 flex items-center justify-center my-3">
          {costData.length === 0 ? (
            <div className="text-xs text-slate-500 italic">Keine Daten eingegeben</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={costData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {costData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => formatEuro(value)} 
                  contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="space-y-2 text-xs">
          {costData.map((item, i) => {
            if (item.name === 'Nebenkosten') {
              return (
                <div key={i} className="flex flex-col">
                  <div className="flex items-center justify-between text-slate-350 w-full text-left">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span>Nebenkosten</span>
                    </div>
                    <span className="font-semibold text-white">{formatEuro(item.value)}</span>
                  </div>
                  
                  <div className="pl-4.5 pr-2 py-2 space-y-1.5 text-[11px] text-slate-400 bg-slate-950/40 rounded-xl border border-slate-900 mt-1.5 leading-normal">
                    <div className="flex justify-between">
                      <span>Notar / Gericht ({result.notarPercent}%):</span>
                      <span className="font-medium text-slate-200">{formatEuro(result.notarEuro)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Grunderwerbsteuer ({result.grunderwerbPercent}%):</span>
                      <span className="font-medium text-slate-200">{formatEuro(result.taxEuro)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Maklerprovision ({result.maklerPercent}%):</span>
                      <span className="font-medium text-slate-200">{formatEuro(result.agentEuro)}</span>
                    </div>
                  </div>
                </div>
              );
            }
            
            return (
              <div key={i} className="flex items-center justify-between text-slate-350">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </div>
                <span className="font-semibold text-white">{formatEuro(item.value)}</span>
              </div>
            );
          })}
          
          <div className="border-t border-slate-800 pt-2 flex items-center justify-between font-bold text-white">
            <span>Gesamt</span>
            <span>{formatEuro(result.gesamtinvest)}</span>
          </div>
        </div>
      </div>

      {/* Monthly Cashflow Waterfall / Bar chart */}
      <div className="glass-card rounded-2xl p-5 border border-slate-800 flex flex-col justify-between">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Monats-Liquidität</h3>
          <p className="text-[10px] text-slate-500">Gegenüberstellung von Einnahmen & Ausgaben</p>
        </div>

        <div className="h-48 my-3">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={cashflowData}
              margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="mieteGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34d399" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#059669" stopOpacity={0.9} />
                </linearGradient>
                <linearGradient id="bankrateGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#312e81" stopOpacity={0.95} />
                </linearGradient>
                <linearGradient id="roseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fb7185" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#e11d48" stopOpacity={0.9} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
              <Tooltip
                formatter={(value: any) => formatEuro(Math.abs(value))}
                contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                labelStyle={{ color: '#64748b', fontWeight: 'bold' }}
                itemStyle={{ color: '#fff' }}
              />
              <Bar dataKey="Betrag" radius={[4, 4, 4, 4]}>
                {cashflowData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
                <LabelList dataKey="Betrag" content={renderCustomBarLabel} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3.5">
          <div className="flex items-center justify-between bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80 text-xs">
            <span className="text-slate-400">Verbleibender Cashflow:</span>
            <span className={`font-black ${result.cashflowMonatlich >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {result.cashflowMonatlich >= 0 ? '+' : ''} {formatEuro(result.cashflowMonatlich)} / mtl.
            </span>
          </div>
          
          <div className="text-[10.5px] text-slate-500 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-900 space-y-2">
            <div className="font-bold text-slate-400 uppercase tracking-wider text-[8.5px]">Zusatz-Hinweis zu Rückstellungen & Hausgeld:</div>
            
            <div className="flex justify-between items-start text-xs">
              <div>
                <span className="font-semibold text-slate-350 block">Empfohlene Instandhaltungsrücklage:</span>
                <span className="text-[9.5px] text-slate-500 block">Formel: Wohnfläche ({result.flaeche} m²) × 1,25 € / m²</span>
              </div>
              <span className="font-bold text-slate-300 shrink-0">{formatEuro(Math.round(result.ruecklageMonatlich))} / mtl.</span>
            </div>

            <div className="flex justify-between items-start border-t border-slate-900 pt-2 text-xs">
              <div>
                <span className="font-semibold text-slate-350 block">Hausgeld / Bewirtschaftungskosten:</span>
                <span className="text-[9.5px] text-slate-500 block">Formel: Jahressumme ({formatEuro(result.bewirtschaftung)} p.a.) ÷ 12</span>
              </div>
              <span className="font-bold text-slate-300 shrink-0">{formatEuro(Math.round(result.bewirtschaftungMonatlich))} / mtl.</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
