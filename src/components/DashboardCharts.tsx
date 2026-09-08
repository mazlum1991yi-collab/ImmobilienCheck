'use client';

import React, { useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, AreaChart, Area, LabelList } from 'recharts';
import { formatEuro } from '../utils/calculations';
import { CalculationResult } from '../utils/types';
import { ChevronDown, Info } from 'lucide-react';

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
      name: 'Vermieter-Kosten (-)',
      Betrag: -result.ownerCostsMtl,
      fill: 'url(#roseGrad)'
    },
    {
      name: 'CF vor Steuer',
      Betrag: result.cashflowBeforeTax,
      fill: result.cashflowBeforeTax >= 0 ? 'url(#mieteGrad)' : 'url(#roseGrad)'
    },
    {
      name: 'Steuereffekt',
      Betrag: result.steuereffektMonatlich,
      fill: result.steuereffektMonatlich >= 0 ? 'url(#mieteGrad)' : 'url(#roseGrad)'
    },
    {
      name: 'CF nach Steuer',
      Betrag: result.cashflowAfterTax,
      fill: result.cashflowAfterTax >= 0 ? 'url(#mieteGrad)' : 'url(#roseGrad)'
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
      // Vermieter-Kosten (-)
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
          -{formatEuro(Math.round(Math.abs(value)))}
        </text>
      );
    }

    if (index === 3) {
      // CF vor Steuer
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
          {value >= 0 ? '+' : ''}{formatEuro(Math.round(value))}
        </text>
      );
    }

    if (index === 4) {
      // Steuereffekt (+/-)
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
          {value >= 0 ? '+' : ''}{formatEuro(Math.round(value))}
        </text>
      );
    }

    if (index === 5) {
      // CF nach Steuer (Netto-CF)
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
          {value >= 0 ? '+' : ''}{formatEuro(Math.round(value))}
        </text>
      );
    }

    return null;
  };

  const [activeChartTab, setActiveChartTab] = useState<'costs' | 'waterfall'>('costs');
  const [openSteps, setOpenSteps] = useState<Record<number, boolean>>({
    1: false,
    2: false,
    3: false,
    4: false,
    5: false
  });

  const toggleStep = (step: number) => {
    setOpenSteps(prev => ({ ...prev, [step]: !prev[step] }));
  };

  return (
    <div className="col-span-1 md:col-span-2 space-y-4">
      {/* Sub-Tab Navigation für Diagramme */}
      <div className="flex bg-slate-950/60 p-1 rounded-xl border border-slate-900 max-w-md no-print">
        {[
          { id: 'costs', label: 'Kostenaufteilung' },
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
                            label={({ name, value }) => `${name}: ${formatEuro(value)}`}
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
                            label={({ name, value }) => `${name}: ${formatEuro(value)}`}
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
                           <div className="print-chart-container">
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
                          <div className="flex items-center justify-between w-full text-left" style={{ color: item.color }}>
                            <div className="flex items-center space-x-2">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                              <span>Nebenkosten</span>
                            </div>
                            <span className="font-bold">{formatEuro(item.value)}</span>
                          </div>
                          
                          <div className="pl-4.5 pr-2 py-2 space-y-1.5 text-[11px] bg-slate-950/40 rounded-xl border mt-1.5 leading-normal" style={{ color: `${item.color}cc`, borderColor: `${item.color}30` }}>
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
                      <div key={i} className="flex items-center justify-between" style={{ color: item.color }}>
                        <div className="flex items-center space-x-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                          <span>{item.name}</span>
                        </div>
                        <span className="font-bold">{formatEuro(item.value)}</span>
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
                  <p className="text-[10px] text-slate-500">Schritt-für-Schritt Ermittlung des Netto-Cashflows (Klicken zum Aufklappen &amp; Formel einsehen)</p>
                </div>

                <div className="space-y-3">
                  
                  {/* Step 1: Brutto-Kaltmiete */}
                  <div className="bg-slate-900/40 rounded-xl border border-slate-850 overflow-hidden transition-all duration-200">
                    <div 
                      onClick={() => toggleStep(1)}
                      className="flex items-center justify-between p-3 cursor-pointer hover:bg-slate-900/60 transition select-none"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">1</div>
                        <div>
                          <span className="font-semibold text-slate-200 text-xs block">Brutto-Kaltmiete (Einnahme)</span>
                          <span className="text-[9.5px] text-slate-500 block">Gesamteinnahmen aus der Vermietung der Wohnflächen</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="font-black text-emerald-400 text-xs">+{formatEuro(result.mieteMonatlich)}</span>
                        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 shrink-0 ${openSteps[1] ? 'rotate-180 text-indigo-400' : ''}`} />
                      </div>
                    </div>

                    {openSteps[1] && (
                      <div className="p-3 bg-slate-950/65 border-t border-slate-900/80 text-xs text-slate-300 space-y-2.5">
                        <div className="grid grid-cols-2 gap-y-1.5 text-[11px]">
                          <div className="text-slate-450">Wohnfläche:</div>
                          <div className="text-right font-bold text-white">{result.flaeche.toLocaleString('de-DE')} m²</div>

                          <div className="text-slate-450">Angesetzter Mietpreis pro m²:</div>
                          <div className="text-right font-bold text-white">{result.mieteM2.toLocaleString('de-DE', { minimumFractionDigits: 2 })} € / m²</div>

                          <div className="text-slate-450">Weitere vermietbare Flächen / sonstige Miete:</div>
                          <div className="text-right font-bold text-slate-500">0 € / mtl.</div>
                        </div>

                        <div className="border-t border-slate-900/80 pt-2 text-[10.5px]">
                          <span className="text-slate-500 block font-semibold mb-1">Berechnungsformel:</span>
                          <code className="text-indigo-400 block font-mono bg-slate-900/35 p-1.5 rounded border border-slate-900 leading-relaxed font-bold">
                            Wohnfläche ({result.flaeche.toLocaleString('de-DE')} m²) × m²-Preis ({result.mieteM2.toLocaleString('de-DE', { minimumFractionDigits: 2 })} €) = monatliche Kaltmiete
                          </code>
                        </div>

                        <div className="border-t border-slate-900/80 pt-2 grid grid-cols-2 gap-y-1.5 text-[11px] font-bold">
                          <div className="text-slate-400">Daraus resultierende monatliche Kaltmiete:</div>
                          <div className="text-right text-emerald-400">+{formatEuro(result.mieteMonatlich)} / mtl.</div>

                          <div className="text-slate-400">Daraus resultierende jährliche Kaltmiete:</div>
                          <div className="text-right text-emerald-400">+{formatEuro(result.mieteMonatlich * 12)} / p.a.</div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-center -my-1.5">
                    <span className="text-slate-700 text-xs">↓</span>
                  </div>

                  {/* Step 2: Zins & Tilgung */}
                  <div className="bg-slate-900/40 rounded-xl border border-slate-850 overflow-hidden transition-all duration-200">
                    <div 
                      onClick={() => toggleStep(2)}
                      className="flex items-center justify-between p-3 cursor-pointer hover:bg-slate-900/60 transition select-none"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-6 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">2</div>
                        <div>
                          <span className="font-semibold text-slate-200 text-xs block">Zins &amp; Tilgung (Bankrate)</span>
                          <span className="text-[9.5px] text-slate-500 block">Zins- und Tilgungsleistungen auf das Darlehen ({formatEuro(result.darlehensSumme)})</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="font-black text-indigo-400 text-xs">-{formatEuro(result.rateMonatlich)}</span>
                        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 shrink-0 ${openSteps[2] ? 'rotate-180 text-indigo-400' : ''}`} />
                      </div>
                    </div>

                    {openSteps[2] && (
                      <div className="p-3 bg-slate-950/65 border-t border-slate-900/80 text-xs text-slate-300 space-y-2.5">
                        <div className="grid grid-cols-2 gap-y-1.5 text-[11px]">
                          <div className="text-slate-450">Darlehensbetrag:</div>
                          <div className="text-right font-bold text-white">{formatEuro(result.darlehensSumme)}</div>

                          <div className="text-slate-450">Zinssatz p.a.:</div>
                          <div className="text-right font-bold text-white">{zinsPercent.toFixed(2)} %</div>

                          <div className="text-slate-450">Anfänglicher Tilgungssatz p.a.:</div>
                          <div className="text-right font-bold text-white">{tilgungPercent.toFixed(2)} %</div>
                        </div>

                        <div className="border-t border-slate-900/80 pt-2 text-[10.5px] space-y-2 font-semibold">
                          <div>
                            <span className="text-slate-500 block font-semibold mb-1">Formel monatlicher Zinsbetrag:</span>
                            <code className="text-indigo-400 block font-mono bg-slate-900/35 p-1.5 rounded border border-slate-900 leading-normal">
                              (Darlehen {formatEuro(result.darlehensSumme)} × Zins {zinsPercent.toFixed(2)}%) ÷ 12 = {formatEuro(result.zinsMonatlich)} / mtl.
                            </code>
                          </div>
                          <div>
                            <span className="text-slate-500 block font-semibold mb-1">Formel monatlicher Tilgungsbetrag:</span>
                            <code className="text-indigo-400 block font-mono bg-slate-900/35 p-1.5 rounded border border-slate-900 leading-normal">
                              (Darlehen {formatEuro(result.darlehensSumme)} × Tilgung {tilgungPercent.toFixed(2)}%) ÷ 12 = {formatEuro(result.tilgungMonatlich)} / mtl.
                            </code>
                          </div>
                        </div>

                        <div className="border-t border-slate-900/80 pt-2 grid grid-cols-3 gap-x-2 text-[11px] text-slate-450 font-bold">
                          <div></div>
                          <div className="text-right text-[9.5px] text-slate-500 uppercase tracking-wider">Monatlich</div>
                          <div className="text-right text-[9.5px] text-slate-500 uppercase tracking-wider">Jährlich</div>

                          <div className="font-semibold text-slate-300">Zinsbetrag:</div>
                          <div className="text-right text-white font-mono">{formatEuro(result.zinsMonatlich)}</div>
                          <div className="text-right text-white font-mono">{formatEuro(result.zinsMonatlich * 12)}</div>

                          <div className="font-semibold text-slate-300">Tilgungsbetrag:</div>
                          <div className="text-right text-white font-mono">{formatEuro(result.tilgungMonatlich)}</div>
                          <div className="text-right text-white font-mono">{formatEuro(result.tilgungMonatlich * 12)}</div>

                          <div className="font-black text-indigo-400 pt-1.5 mt-1 border-t border-slate-900/50">Gesamtbelastung (Bankrate):</div>
                          <div className="text-right text-indigo-300 font-bold pt-1.5 mt-1 border-t border-slate-900/50 font-mono">-{formatEuro(result.rateMonatlich)}</div>
                          <div className="text-right text-indigo-300 font-bold pt-1.5 mt-1 border-t border-slate-900/50 font-mono">-{formatEuro(result.rateMonatlich * 12)}</div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-center -my-1.5">
                    <span className="text-slate-700 text-xs">↓</span>
                  </div>

                  {/* Step 3: Vermieter-Kosten */}
                  <div className="bg-slate-900/40 rounded-xl border border-slate-850 overflow-hidden transition-all duration-200">
                    <div 
                      onClick={() => toggleStep(3)}
                      className="flex items-center justify-between p-3 cursor-pointer hover:bg-slate-900/60 transition select-none"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-6 rounded-full bg-rose-500/10 text-rose-455 flex items-center justify-center font-bold text-xs shrink-0">3</div>
                        <div>
                          <span className="font-semibold text-slate-200 text-xs block">Vermieter-Kosten (Bewirtschaftung &amp; Rücklage)</span>
                          <span className="text-[9.5px] text-slate-500 block">Nicht umlagefähige Betriebskosten, Instandhaltungsrücklagen und Verwaltungskosten</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="font-black text-rose-450 text-xs">-{formatEuro(result.ownerCostsMtl)}</span>
                        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 shrink-0 ${openSteps[3] ? 'rotate-180 text-indigo-400' : ''}`} />
                      </div>
                    </div>

                    {openSteps[3] && (
                      <div className="p-3 bg-slate-950/65 border-t border-slate-900/80 text-xs text-slate-300 space-y-2.5">
                        <div className="grid grid-cols-3 gap-x-2 text-[11px] text-slate-450 font-bold">
                          <div></div>
                          <div className="text-right text-[9.5px] text-slate-500 uppercase tracking-wider">Monatlich</div>
                          <div className="text-right text-[9.5px] text-slate-500 uppercase tracking-wider">Jährlich</div>

                          <div className="font-semibold text-slate-300">Verwaltungskosten:</div>
                          <div className="text-right text-white font-mono">{formatEuro(result.verwaltungMonatlich || result.verwaltungskostenMonatlich || 0)}</div>
                          <div className="text-right text-white font-mono">{formatEuro((result.verwaltungMonatlich || result.verwaltungskostenMonatlich || 0) * 12)}</div>

                          <div className="font-semibold text-slate-300">Instandhaltungsrücklage:</div>
                          <div className="text-right text-white font-mono">{formatEuro(result.ruecklageMonatlich || result.instandhaltungsruecklageMonatlich || 0)}</div>
                          <div className="text-right text-white font-mono">{formatEuro((result.ruecklageMonatlich || result.instandhaltungsruecklageMonatlich || 0) * 12)}</div>

                          <div className="font-semibold text-slate-300">Nicht umlagefähige Betriebskosten:</div>
                          <div className="text-right text-white font-mono">{formatEuro(result.nichtUmlagefaehigMonatlich || result.nichtUmlagefaehigeKostenMonatlich || 0)}</div>
                          <div className="text-right text-white font-mono">{formatEuro((result.nichtUmlagefaehigMonatlich || result.nichtUmlagefaehigeKostenMonatlich || 0) * 12)}</div>

                          <div className="font-semibold text-slate-300">Sonstige Bewirtschaftung (Hausgeld u.a.):</div>
                          <div className="text-right text-white font-mono">{formatEuro(result.sonstigeBetriebskostenMonatlich || result.sonstigeVermieterkostenMonatlich || 0)}</div>
                          <div className="text-right text-white font-mono">{formatEuro((result.sonstigeBetriebskostenMonatlich || result.sonstigeVermieterkostenMonatlich || 0) * 12)}</div>

                          <div className="font-semibold text-slate-300">Mietausfallwagnis:</div>
                          <div className="text-right text-white font-mono">{formatEuro(result.mietausfallwagnisMonatlich || 0)}</div>
                          <div className="text-right text-white font-mono">{formatEuro((result.mietausfallwagnisMonatlich || 0) * 12)}</div>

                          <div className="font-black text-rose-400 pt-1.5 mt-1 border-t border-slate-900/50">Gesamte Vermieter-Kosten:</div>
                          <div className="text-right text-rose-300 font-bold pt-1.5 mt-1 border-t border-slate-900/50 font-mono">-{formatEuro(result.ownerCostsMtl)}</div>
                          <div className="text-right text-rose-300 font-bold pt-1.5 mt-1 border-t border-slate-900/50 font-mono">-{formatEuro(result.ownerCostsMtl * 12)}</div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-center -my-1.5">
                    <span className="text-slate-700 text-xs">↓</span>
                  </div>

                  {/* Step 4: Monats-Cashflow */}
                  <div className="bg-slate-900/40 rounded-xl border border-slate-850 overflow-hidden transition-all duration-200">
                    <div 
                      onClick={() => toggleStep(4)}
                      className="flex items-center justify-between p-3 cursor-pointer hover:bg-slate-900/60 transition select-none"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-6 rounded-full bg-slate-800 text-slate-350 flex items-center justify-center font-bold text-xs shrink-0">4</div>
                        <div>
                          <span className="font-semibold text-slate-200 text-xs block">Monats-Cashflow (Vor Steuer)</span>
                          <span className="text-[9.5px] text-slate-500 block">Operativer Überschuss der Immobilie vor Berücksichtigung der Einkommensteuer</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`font-black text-xs ${result.cashflowBeforeTax >= 0 ? 'text-emerald-450' : 'text-rose-455'}`}>
                          {result.cashflowBeforeTax >= 0 ? '+' : ''}{formatEuro(result.cashflowBeforeTax)}
                        </span>
                        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 shrink-0 ${openSteps[4] ? 'rotate-180 text-indigo-400' : ''}`} />
                      </div>
                    </div>

                    {openSteps[4] && (
                      <div className="p-3 bg-slate-950/65 border-t border-slate-900/80 text-xs text-slate-300 space-y-2.5">
                        <div className="grid grid-cols-2 gap-y-1.5 text-[11px] font-bold">
                          <div className="text-slate-450 font-medium">Kaltmiete (+) :</div>
                          <div className="text-right text-emerald-400">+{formatEuro(result.mieteMonatlich)} / mtl.</div>

                          <div className="text-slate-450 font-medium">Bankrate (−) :</div>
                          <div className="text-right text-indigo-455">-{formatEuro(result.rateMonatlich)} / mtl.</div>

                          <div className="text-slate-450 font-medium">Vermieter-Kosten (−) :</div>
                          <div className="text-right text-rose-455">-{formatEuro(result.ownerCostsMtl)} / mtl.</div>
                        </div>

                        <div className="border-t border-slate-900/80 pt-2 text-[10.5px]">
                          <span className="text-slate-500 block font-semibold mb-1">Berechnungsformel:</span>
                          <code className="text-indigo-400 block font-mono bg-slate-900/35 p-1.5 rounded border border-slate-900 leading-normal font-bold">
                            Kaltmiete ({formatEuro(result.mieteMonatlich)}) − Bankrate ({formatEuro(result.rateMonatlich)}) − Vermieter-Kosten ({formatEuro(result.ownerCostsMtl)}) = Cashflow vor Steuer
                          </code>
                        </div>

                        <div className="border-t border-slate-900/80 pt-2 grid grid-cols-2 gap-y-1.5 text-[11px] font-bold">
                          <div className="text-slate-400">Monatlicher Cashflow vor Steuer:</div>
                          <div className={`text-right ${result.cashflowBeforeTax >= 0 ? 'text-emerald-450' : 'text-rose-455'}`}>
                            {result.cashflowBeforeTax >= 0 ? '+' : ''}{formatEuro(result.cashflowBeforeTax)} / mtl.
                          </div>

                          <div className="text-slate-400">Jährlicher Cashflow vor Steuer:</div>
                          <div className={`text-right ${result.cashflowBeforeTax >= 0 ? 'text-emerald-450' : 'text-rose-455'}`}>
                            {result.cashflowBeforeTax >= 0 ? '+' : ''}{formatEuro(result.cashflowBeforeTax * 12)} / p.a.
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-center -my-1.5">
                    <span className="text-slate-700 text-xs">↓</span>
                  </div>

                  {/* Step 5: Steuereffekt */}
                  <div className="bg-slate-900/40 rounded-xl border border-slate-850 overflow-hidden transition-all duration-200">
                    <div 
                      onClick={() => toggleStep(5)}
                      className="flex items-center justify-between p-3 cursor-pointer hover:bg-slate-900/60 transition select-none"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-6 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center font-bold text-xs shrink-0">5</div>
                        <div>
                          <span className="font-semibold text-slate-200 text-xs block">Steuereffekt (Einkommensteuer)</span>
                          <span className="text-[9.5px] text-slate-500 block">
                            {result.steuereffektMonatlich < 0 
                              ? `Steuerliche Mehrbelastung durch Einkünfte aus Vermietung` 
                              : `Steuerliche Entlastung durch Werbungskosten / AfA`
                            } (Grenzsteuersatz: {result.steuersatz}%)
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`font-black text-xs ${result.steuereffektMonatlich < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {result.steuereffektMonatlich < 0 ? '-' : '+'}{formatEuro(Math.abs(result.steuereffektMonatlich))}
                        </span>
                        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 shrink-0 ${openSteps[5] ? 'rotate-180 text-indigo-400' : ''}`} />
                      </div>
                    </div>

                    {openSteps[5] && (
                      <div className="p-3 bg-slate-950/65 border-t border-slate-900/80 text-xs text-slate-300 space-y-2.5">
                        <div className="grid grid-cols-3 gap-x-2 text-[11px] text-slate-450 font-bold">
                          <div></div>
                          <div className="text-right text-[9.5px] text-slate-500 uppercase tracking-wider">Monatlich</div>
                          <div className="text-right text-[9.5px] text-slate-500 uppercase tracking-wider">Jährlich</div>

                          <div className="font-semibold text-slate-300">Steuerpflichtige Kaltmiete (+):</div>
                          <div className="text-right text-white font-mono">{formatEuro(result.mieteMonatlich)}</div>
                          <div className="text-right text-white font-mono">{formatEuro(result.mieteMonatlich * 12)}</div>

                          <div className="font-semibold text-slate-300 pl-3">− Abzugsfähiger Zinsanteil:</div>
                          <div className="text-right text-indigo-400 font-mono">-{formatEuro(result.zinsMonatlich)}</div>
                          <div className="text-right text-indigo-400 font-mono">-{formatEuro(result.zinsMonatlich * 12)}</div>

                          <div className="font-semibold text-slate-300 pl-3">− Gebäudeabschreibung / AfA:</div>
                          <div className="text-right text-indigo-400 font-mono">-{formatEuro(result.afaMonatlich + (result.zubehoerAfaMtl || 0))}</div>
                          <div className="text-right text-indigo-400 font-mono">-{formatEuro(result.afaPa + (result.zubehoerAfaPa || 0))}</div>

                          <div className="font-semibold text-slate-300 pl-3">− Verwaltungskosten:</div>
                          <div className="text-right text-indigo-400 font-mono">-{formatEuro(result.verwaltungskostenMonatlich)}</div>
                          <div className="text-right text-indigo-400 font-mono">-{formatEuro(result.verwaltungskostenMonatlich * 12)}</div>

                          <div className="font-semibold text-slate-300 pl-3">− Nicht umlagefähige Betriebskosten:</div>
                          <div className="text-right text-indigo-400 font-mono">-{formatEuro(result.nichtUmlagefaehigeKostenMonatlich)}</div>
                          <div className="text-right text-indigo-400 font-mono">-{formatEuro(result.nichtUmlagefaehigeKostenMonatlich * 12)}</div>

                          <div className="font-semibold text-slate-300 pl-3">− Sonstige Bewirtschaftung / Hausgeld:</div>
                          <div className="text-right text-indigo-400 font-mono">-{formatEuro(result.sonstigeVermieterkostenMonatlich)}</div>
                          <div className="text-right text-indigo-400 font-mono">-{formatEuro(result.sonstigeVermieterkostenMonatlich * 12)}</div>

                          <div className="font-black text-slate-200 pt-1.5 mt-1 border-t border-slate-900/50">Steuerliche Bemessungsgrundlage:</div>
                          <div className="text-right text-slate-300 font-bold pt-1.5 mt-1 border-t border-slate-900/50 font-mono">{formatEuro(result.steuerlicherUeberschuss)}</div>
                          <div className="text-right text-slate-300 font-bold pt-1.5 mt-1 border-t border-slate-900/50 font-mono">{formatEuro(result.steuerlicherUeberschuss * 12)}</div>
                        </div>

                        {/* Explanation regarding non-deductible items */}
                        <div className="p-2.5 bg-slate-900/50 rounded-lg border border-slate-850 text-[10px] text-slate-400 leading-relaxed space-y-1">
                          <div className="flex items-center space-x-1.5 text-indigo-400 font-bold">
                            <Info className="w-3.5 h-3.5 shrink-0" />
                            <span>Steuerlicher Hinweis zu nicht enthaltenen Kosten:</span>
                          </div>
                          <p>
                            <strong>Tilgung</strong> (reine Vermögensbildung / Kapitalrückzahlung), <strong>Instandhaltungsrücklage</strong> (steuerlich erst bei tatsächlicher Verausgabung / Handwerkerrechnung ansetzbar) sowie das <strong>kalkulatorische Mietausfallwagnis</strong> (kein realer Zahlungsabfluss) sind keine sofort abzugsfähigen Werbungskosten und daher bewusst nicht in der steuerlichen Bemessungsgrundlage enthalten.
                          </p>
                        </div>

                        <div className="border-t border-slate-900/80 pt-2 text-[11px] space-y-1 font-semibold">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Persönlicher Grenzsteuersatz:</span>
                            <span className="font-bold text-white">{result.steuersatz} %</span>
                          </div>
                          
                          <div className="pt-2 text-[10.5px]">
                            <span className="text-slate-500 block font-semibold mb-1">Berechnungsformel:</span>
                            <code className="text-indigo-400 block font-mono bg-slate-900/35 p-1.5 rounded border border-slate-900 leading-normal">
                              −(Bemessungsgrundlage × Grenzsteuersatz {result.steuersatz}%) = Steuereffekt
                            </code>
                          </div>
                        </div>

                        <div className="border-t border-slate-900/80 pt-2 grid grid-cols-2 gap-y-1.5 text-[11px] font-bold">
                          <div className="text-slate-400 font-semibold">Steuerlicher Effekt (Monatlich):</div>
                          <div className={`text-right ${result.steuereffektMonatlich < 0 ? 'text-rose-400' : 'text-emerald-450'}`}>
                            {result.steuereffektMonatlich < 0 ? 'Mehrbelastung: -' : 'Steuerersparnis: +'}{formatEuro(Math.abs(result.steuereffektMonatlich))} / mtl.
                          </div>

                          <div className="text-slate-400 font-semibold">Steuerlicher Effekt (Jährlich):</div>
                          <div className={`text-right ${result.steuereffektMonatlich < 0 ? 'text-rose-400' : 'text-emerald-450'}`}>
                            {result.steuereffektMonatlich < 0 ? 'Mehrbelastung: -' : 'Steuerersparnis: +'}{formatEuro(Math.abs(result.steuereffektMonatlich * 12))} / p.a.
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-center -my-1.5">
                    <span className="text-slate-700 text-xs">↓</span>
                  </div>

                  {/* Laufender Cashflow (Nach Steuer) - Concluding box */}
                  <div className={`flex items-center justify-between p-3.5 rounded-xl border ${
                    result.cashflowAfterTax >= 0 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                      : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                  }`}>
                    <div className="flex items-center space-x-3">
                      <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                        result.cashflowAfterTax >= 0 ? 'bg-emerald-500/20 text-emerald-355' : 'bg-rose-500/20 text-rose-355'
                      }`}>✓</div>
                      <div>
                        <span className="font-black text-xs block">Laufender Cashflow (Nach Steuer)</span>
                        <span className="text-[9.5px] opacity-75 block">Nach Abzug aller finanzierungs-, betriebs- und steuerrelevanten Kosten</span>
                      </div>
                    </div>
                    <span className="font-black text-sm">
                      {result.cashflowAfterTax >= 0 ? '+' : ''} {formatEuro(result.cashflowAfterTax)} / mtl.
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
