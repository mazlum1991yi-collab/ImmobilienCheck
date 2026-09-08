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
  mode: 'capital' | 'owner';
  onSelectMetric?: (metricId: string) => void;
  isPrinting?: boolean;
}

export const DashboardCharts: React.FC<ChartsProps> = ({ 
  result, 
  kaufpreis, 
  sanierung, 
  zinsPercent, 
  tilgungPercent, 
  mieteM2,
  mode,
  onSelectMetric,
  isPrinting = false 
}) => {
  const [nebenkostenOpen, setNebenkostenOpen] = useState(false);
  // 1. Cost split data
  const costData = [
    { name: 'Kaufpreis', value: kaufpreis, color: '#6366f1' }, // indigo-500
    { name: 'Sanierung', value: sanierung, color: '#f59e0b' }, // amber-500
    { name: 'Nebenkosten', value: result.kaufnebenkosten, color: '#94a3b8' } // slate-400
  ].filter(item => item.value > 0);

  // 2. Cashflow waterfall data
  const cashflowData = mode === 'owner' ? [
    {
      name: 'Bankrate (-)',
      Betrag: result.rateMonatlich,
      fill: 'url(#bankrateGrad)'
    },
    {
      name: 'Nebenkosten (-)',
      Betrag: result.summeNebenkostenMtl,
      fill: 'url(#roseGrad)'
    },
    {
      name: 'Warmmiete (Fiktiv)',
      Betrag: result.fiktiveWarmmiete,
      fill: 'url(#indigoGrad)'
    }
  ] : [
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

    // Print text color (dark slate in print, white on screen)
    const textColor = isPrinting ? "#0f172a" : "#ffffff";

    if (mode === 'owner') {
      if (index === 0) {
        // Bankrate (Positive bar)
        const absHeight = Math.abs(height);
        const yTop = y; // y is the top edge
        const ratioZins = result.rateMonatlich > 0 ? result.zinsMonatlich / result.rateMonatlich : 0.5;
        const heightZins = absHeight * ratioZins;
        const heightTilg = absHeight * (1 - ratioZins);

        return (
          <g>
            {/* Total rate ABOVE the bar */}
            <text 
              x={x + width / 2} 
              y={y - 8} 
              fill={textColor} 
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
              fill={textColor}
              fontSize={8.5} 
              textAnchor="middle"
            >
              <tspan fontWeight="bold">Zins: </tspan>
              <tspan fontWeight="black">{formatEuro(Math.round(result.zinsMonatlich))}</tspan>
            </text>
            <text 
              x={x + width / 2} 
              y={yTop + heightZins / 2 + 7.5} 
              fill={textColor} 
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
              stroke={textColor} 
              strokeOpacity={0.25} 
              strokeWidth={1} 
              strokeDasharray="2 2"
            />

            {/* Tilgung value inside bottom half */}
            <text 
              x={x + width / 2} 
              y={yTop + heightZins + heightTilg / 2 - 3} 
              fill={textColor}
              fontSize={8.5} 
              textAnchor="middle"
            >
              <tspan fontWeight="bold">Tilgung: </tspan>
              <tspan fontWeight="black">{formatEuro(Math.round(result.tilgungMonatlich))}</tspan>
            </text>
            <text 
              x={x + width / 2} 
              y={yTop + heightZins + heightTilg / 2 + 7.5} 
              fill={textColor} 
              fontSize={8} 
              fontWeight="bold" 
              textAnchor="middle"
            >
              {tilgungPercent.toFixed(2).replace('.', ',')} %
            </text>
          </g>
        );
      }

      if (index === 1) {
        // Nebenkosten (Positive bar)
        return (
          <g>
            <text 
              x={x + width / 2} 
              y={y - 8} 
              fill={textColor} 
              fontSize={10.5} 
              fontWeight="900" 
              textAnchor="middle"
            >
              {formatEuro(Math.round(result.summeNebenkostenMtl))}
            </text>
            <text 
              x={x + width / 2} 
              y={y + height / 2 - 4} 
              fill={textColor} 
              fontSize={8.5} 
              fontWeight="bold" 
              textAnchor="middle"
            >
              Nebenkosten
            </text>
            <text 
              x={x + width / 2} 
              y={y + height / 2 + 7} 
              fill={textColor} 
              fontSize={8} 
              fontWeight="medium" 
              textAnchor="middle"
            >
              (mtl. Summe)
            </text>
          </g>
        );
      }

      if (index === 2) {
        // Warmmiete (Fiktiv) (Positive bar)
        return (
          <g>
            <text 
              x={x + width / 2} 
              y={y - 8} 
              fill={textColor} 
              fontSize={10.5} 
              fontWeight="900" 
              textAnchor="middle"
            >
              {formatEuro(Math.round(result.fiktiveWarmmiete))}
            </text>
            <text 
              x={x + width / 2} 
              y={y + height / 2 - 4} 
              fill={textColor} 
              fontSize={8.5} 
              fontWeight="black" 
              textAnchor="middle"
            >
              Warmmiete
            </text>
            <text 
              x={x + width / 2} 
              y={y + height / 2 + 7} 
              fill={textColor} 
              fontSize={8} 
              fontWeight="bold" 
              textAnchor="middle"
            >
              (Fiktiv)
            </text>
          </g>
        );
      }
    }

    // Capital mode (default)
    const isNegative = value < 0;

    if (index === 0) {
      // Miete (+)
      return (
        <g>
          {/* Total Miete ABOVE the bar */}
          <text 
            x={x + width / 2} 
            y={y - 8} 
            fill={textColor} 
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
            fill={textColor} 
            fontSize={8.5} 
            fontWeight="bold" 
            textAnchor="middle"
          >
            Miete / m²
          </text>
          <text 
            x={x + width / 2} 
            y={y + height / 2 + 7} 
            fill={textColor} 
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
      const ratioZins = result.rateMonatlich > 0 ? result.zinsMonatlich / result.rateMonatlich : 0.5;
      const heightZins = absHeight * ratioZins;
      const heightTilg = absHeight * (1 - ratioZins);
      
      return (
        <g>
          {/* Total rate ABOVE the bar */}
          <text 
            x={x + width / 2} 
            y={yTop - 8} 
            fill={textColor} 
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
            fill={textColor}
            fontSize={8.5} 
            textAnchor="middle"
          >
            <tspan fontWeight="bold">Zins: </tspan>
            <tspan fontWeight="black">{formatEuro(Math.round(result.zinsMonatlich))}</tspan>
          </text>
          <text 
            x={x + width / 2} 
            y={yTop + heightZins / 2 + 7.5} 
            fill={textColor} 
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
            stroke={textColor} 
            strokeOpacity={0.25} 
            strokeWidth={1} 
            strokeDasharray="2 2"
          />

          {/* Tilgung value inside bottom half */}
          <text 
            x={x + width / 2} 
            y={yTop + heightZins + heightTilg / 2 - 3} 
            fill={textColor}
            fontSize={8.5} 
            textAnchor="middle"
          >
            <tspan fontWeight="bold">Tilgung: </tspan>
            <tspan fontWeight="black">{formatEuro(Math.round(result.tilgungMonatlich))}</tspan>
          </text>
          <text 
            x={x + width / 2} 
            y={yTop + heightZins + heightTilg / 2 + 7.5} 
            fill={textColor} 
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
          fill={textColor} 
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

  const [activeChartTab, setActiveChartTab] = useState<'costs' | 'liquid' | 'waterfall'>('costs');

  return (
    <div className="col-span-1 md:col-span-2 space-y-4">
      {/* Sub-Tab Navigation für Diagramme */}
      <div className="flex bg-slate-950/60 p-1 rounded-xl border border-slate-900 max-w-md no-print">
        {[
          { id: 'costs', label: 'Kostenaufteilung' },
          { id: 'liquid', label: 'Monats-Liquidität' },
          { id: 'waterfall', label: 'Abzüge & Cashflow' }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveChartTab(tab.id as any)}
            className={`flex-1 text-center py-1.5 px-3 rounded-lg text-[10.5px] font-bold transition-all duration-150 ${
              activeChartTab === tab.id 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* 1. KOSTENAUFTEILUNG */}
        {(isPrinting || activeChartTab === 'costs') && (
          <div className="col-span-1 md:col-span-2 glass-card rounded-2xl p-5 border border-slate-800">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Kostenaufteilung</h3>
                <p className="text-[10px] text-slate-500">Zusammensetzung des Gesamt-Investments</p>
                
                <div className="h-48 flex items-center justify-center my-3">
                  {costData.length === 0 ? (
                    <div className="text-xs text-slate-500 italic">Keine Daten eingegeben</div>
                  ) : (
                    (() => {
                      const screenChart = (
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
                      );

                      const printChart = (
                        <PieChart width={320} height={180}>
                          <Pie
                            data={costData}
                            cx={160}
                            cy={90}
                            innerRadius={50}
                            outerRadius={70}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {costData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      );

                      return (
                        <>
                          <div className="w-full h-full no-print">
                            <ResponsiveContainer width="100%" height="100%">
                              {screenChart}
                            </ResponsiveContainer>
                          </div>
                          <div className="hidden print:flex justify-center w-full">
                            {printChart}
                          </div>
                        </>
                      );
                    })()
                  )}
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-4">
                <div className="space-y-2 text-xs">
                  {costData.map((item, i) => {
                    if (item.name === 'Nebenkosten') {
                      return (
                        <div key={i} className="flex flex-col">
                          <div className="flex items-center justify-between text-slate-300 w-full text-left">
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
                      <div key={i} className="flex items-center justify-between text-slate-300">
                        <div className="flex items-center space-x-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                          <span>{item.name}</span>
                        </div>
                        <span className="font-semibold text-white">{formatEuro(item.value)}</span>
                      </div>
                    );
                  })}
                  
                  <div className="border-t border-slate-800 pt-2 flex items-center justify-between font-bold text-white">
                    <span>Gesamtkapitalbedarf</span>
                    <span>{formatEuro(result.gesamtinvest)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. LIQUIDITÄTSVERGLEICH */}
        {(isPrinting || activeChartTab === 'liquid') && (
          <div className="col-span-1 md:col-span-2 glass-card rounded-2xl p-5 border border-slate-800">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Monats-Liquidität</h3>
                <p className="text-[10px] text-slate-500">Gegenüberstellung von Einnahmen &amp; Ausgaben</p>
                
                <div className="h-48 my-3">
                  {(() => {
                    const screenChart = (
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
                          <linearGradient id="indigoGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#818cf8" stopOpacity={0.9} />
                            <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.9} />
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
                    );

                    const printChart = (
                      <BarChart
                        width={320}
                        height={185}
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
                          <linearGradient id="indigoGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#818cf8" stopOpacity={0.9} />
                            <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.9} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="name" stroke="#0f172a" fontSize={10} tickLine={false} />
                        <YAxis stroke="#0f172a" fontSize={10} tickLine={false} />
                        <Bar dataKey="Betrag" radius={[4, 4, 4, 4]}>
                          {cashflowData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                          <LabelList dataKey="Betrag" content={renderCustomBarLabel} />
                        </Bar>
                      </BarChart>
                    );

                    return (
                      <>
                        <div className="w-full h-full no-print">
                          <ResponsiveContainer width="100%" height="100%">
                            {screenChart}
                          </ResponsiveContainer>
                        </div>
                        <div className="hidden print:flex justify-center w-full">
                          {printChart}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-4">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80 text-xs">
                    {mode === 'owner' ? (
                      <>
                        <span className="text-slate-400">Fiktive Warmmiete (mtl. Belastung):</span>
                        <span className="font-black text-indigo-400">
                          {formatEuro(result.fiktiveWarmmiete)} / mtl.
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-slate-400">Verbleibender Cashflow:</span>
                        <span className={`font-black ${result.cashflowMonatlich >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {result.cashflowMonatlich >= 0 ? '+' : ''} {formatEuro(result.cashflowMonatlich)} / mtl.
                        </span>
                      </>
                    )}
                  </div>
                  
                  <div 
                    onClick={() => onSelectMetric?.('hausgeld')}
                    className="text-[10.5px] text-slate-500 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-900 space-y-2 cursor-pointer hover:bg-slate-900/50 transition duration-150 group"
                  >
                    <div className="font-bold text-slate-400 uppercase tracking-wider text-[8.5px] flex items-center justify-between">
                      <span>Zusatz-Hinweis zu Rückstellungen &amp; Hausgeld:</span>
                      <span className="text-slate-600 group-hover:text-indigo-400 text-[10px] font-bold">ℹ Mehr Infos</span>
                    </div>
                    
                    <div className="flex justify-between items-start text-xs">
                      <div>
                        <span className="font-semibold text-slate-300 block">Empfohlene Instandhaltungsrücklage:</span>
                        <span className="text-[9.5px] text-slate-500 block">Formel: Wohnfläche ({result.flaeche} m²) × 1,25 € / m²</span>
                      </div>
                      <span className="font-bold text-slate-300 shrink-0">{formatEuro(Math.round(result.ruecklageMonatlich))} / mtl.</span>
                    </div>

                    <div className="flex justify-between items-start border-t border-slate-900 pt-2 text-xs">
                      <div>
                        <span className="font-semibold text-slate-300 block">Hausgeld / Bewirtschaftungskosten:</span>
                        <span className="text-[9.5px] text-slate-500 block">Formel: Jahressumme ({formatEuro(result.bewirtschaftung)} p.a.) ÷ 12</span>
                      </div>
                      <span className="font-bold text-slate-300 shrink-0">{formatEuro(Math.round(result.bewirtschaftungMonatlich))} / mtl.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. CASHFLOW-WASSERFALL */}
        {(isPrinting || activeChartTab === 'waterfall') && (
          <div className="col-span-1 md:col-span-2 glass-card rounded-2xl p-5 border border-slate-800 space-y-4">
            {mode === 'owner' ? (
              <>
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Eigenheim-Kostenentwicklung &amp; Warmmiete</h3>
                  <p className="text-[10px] text-slate-500">Schritt-für-Schritt Ermittlung der monatlichen Warmmiete / Belastung</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-850">
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-xs">1</div>
                      <div>
                        <span className="font-semibold text-slate-200 text-xs block">Bankrate (Zins &amp; Tilgung)</span>
                        <span className="text-[9.5px] text-slate-500 block">Zins ({zinsPercent.toFixed(2)}%) und Tilgung ({tilgungPercent.toFixed(2)}%) auf das Darlehen ({formatEuro(result.darlehensSumme)})</span>
                      </div>
                    </div>
                    <span className="font-black text-indigo-400 text-xs">{formatEuro(result.rateMonatlich)} / mtl.</span>
                  </div>

                  <div className="flex justify-center -my-1">
                    <span className="text-slate-700 text-xs">+</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-850">
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center font-bold text-xs">2</div>
                      <div>
                        <span className="font-semibold text-slate-200 text-xs block">Betriebs- &amp; Nebenkosten (Summe)</span>
                        <span className="text-[9.5px] text-slate-500 block">Gesamtsumme aller monatlichen Nebenkosten laut verbrauchsabhängiger Aufstellung</span>
                      </div>
                    </div>
                    <span className="font-black text-rose-400 text-xs">+{formatEuro(result.summeNebenkostenMtl)} / mtl.</span>
                  </div>

                  <div className="flex justify-center -my-1">
                    <span className="text-slate-700 text-xs">=</span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl border bg-indigo-500/10 border-indigo-500/20 text-indigo-400">
                    <div className="flex items-center space-x-3">
                      <div className="w-6.5 h-6.5 rounded-full flex items-center justify-center font-black text-xs bg-indigo-500/20 text-indigo-355">✓</div>
                      <div>
                        <span className="font-black text-xs block">Fiktive Warmmiete (Monatliche Belastung)</span>
                        <span className="text-[9.5px] opacity-75 block">Deine tatsächliche monatliche Belastung für das Wohnen im Eigenheim (Bankrate + Nebenkosten)</span>
                      </div>
                    </div>
                    <span className="font-black text-sm text-indigo-350">
                      {formatEuro(result.fiktiveWarmmiete)} / mtl.
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Cashflow-Entwicklung &amp; Abzüge</h3>
                  <p className="text-[10px] text-slate-500">Schritt-für-Schritt Ermittlung des Netto-Cashflows</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-850">
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs">1</div>
                      <div>
                        <span className="font-semibold text-slate-200 text-xs block">Brutto-Kaltmiete (Einnahme)</span>
                        <span className="text-[9.5px] text-slate-500 block">Gesamteinnahmen aus Vermietung</span>
                      </div>
                    </div>
                    <span className="font-black text-emerald-400 text-xs">+{formatEuro(result.mieteMonatlich)}</span>
                  </div>

                  <div className="flex justify-center -my-1">
                    <span className="text-slate-700 text-xs">↓</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-850">
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-xs">2</div>
                      <div>
                        <span className="font-semibold text-slate-200 text-xs block">Zins &amp; Tilgung (Bankrate)</span>
                        <span className="text-[9.5px] text-slate-500 block">Zins ({zinsPercent.toFixed(2)}%) und Tilgung ({tilgungPercent.toFixed(2)}%) auf das Darlehen ({formatEuro(result.darlehensSumme)})</span>
                      </div>
                    </div>
                    <span className="font-black text-indigo-400 text-xs">-{formatEuro(result.rateMonatlich)}</span>
                  </div>

                  <div className="flex justify-center -my-1">
                    <span className="text-slate-700 text-xs">↓</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-850">
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center font-bold text-xs">3</div>
                      <div>
                        <span className="font-semibold text-slate-200 text-xs block">Steuereffekt (Einkommensteuer)</span>
                        <span className="text-[9.5px] text-slate-500 block">
                          {result.steuereffektMonatlich < 0 
                            ? `Steuerliche Entlastung durch Werbungskosten / AfA` 
                            : `Zusätzliche Steuerlast durch Mieteinnahmen`
                          } (Grenzsteuersatz: {result.steuersatz}%)
                        </span>
                      </div>
                    </div>
                    <span className={`font-black text-xs ${result.steuereffektMonatlich < 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {result.steuereffektMonatlich < 0 ? '+' : '-'}{formatEuro(Math.abs(result.steuereffektMonatlich))}
                    </span>
                  </div>

                  <div className="flex justify-center -my-1">
                    <span className="text-slate-700 text-xs">↓</span>
                  </div>

                  <div className={`flex items-center justify-between p-3.5 rounded-xl border ${
                    result.cashflowNachSteuern >= 0 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                      : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                  }`}>
                    <div className="flex items-center space-x-3">
                      <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center font-black text-xs ${
                        result.cashflowNachSteuern >= 0 ? 'bg-emerald-500/20 text-emerald-355' : 'bg-rose-500/20 text-rose-355'
                      }`}>✓</div>
                      <div>
                        <span className="font-black text-xs block">Netto-Cashflow (Monats-Liquidität)</span>
                        <span className="text-[9.5px] opacity-75 block">Nach Abzug aller finanzierungs- und steuerrelevanten Kosten</span>
                      </div>
                    </div>
                    <span className="font-black text-sm">
                      {result.cashflowNachSteuern >= 0 ? '+' : ''} {formatEuro(result.cashflowNachSteuern)} / mtl.
                    </span>
                  </div>
                </div>
              </>
            )}

            <div className="bg-slate-950/45 p-3 rounded-xl border border-slate-900 text-[10.5px] text-slate-400 leading-relaxed">
              <span className="font-bold text-indigo-400 block mb-0.5">Finanzierungs-Hinweis:</span>
              Bei der Berechnung des Darlehens ({formatEuro(result.darlehensSumme)}) wird ausschließlich der Kaufpreis berücksichtigt bzw. nur das, was finanziert wird (Kaufpreis + Sanierung - Eigenkapital). Kaufnebenkosten ({formatEuro(result.kaufnebenkosten)}) werden standardmäßig komplett aus Eigenleistungen gezahlt.
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
