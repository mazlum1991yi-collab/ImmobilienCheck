'use client';

import React from 'react';
import { CalculationResult, formatEuro } from '../utils/calculations';
import { Sparkles, AlertTriangle, CheckCircle2, XCircle, Scale } from 'lucide-react';

interface RiskAnalysisProps {
  result: CalculationResult;
  mode: 'capital' | 'owner';
}

// 1. Opportunities & Risks Grid Component (to be placed in Right Column)
export const RiskAnalysis: React.FC<RiskAnalysisProps> = ({ result }) => {
  return (
    <div className="space-y-6">
      {/* Opportunities vs. Risks grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Chancen */}
        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-emerald-400">
            <CheckCircle2 className="w-4.5 h-4.5 shrink-0" />
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-200">Chancen & Potenziale</h4>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-300">
            {result.chancen.map((c, i) => (
              <li key={i} className="flex items-start space-x-2.5 leading-relaxed">
                <span className="text-emerald-500 text-[10px] mt-0.5">✔</span>
                <span dangerouslySetInnerHTML={{ __html: c.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              </li>
            ))}
          </ul>
        </div>

        {/* Risiken */}
        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-rose-400">
            <XCircle className="w-4.5 h-4.5 shrink-0" />
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-200">Risikofaktoren</h4>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-300">
            {result.risiken.map((r, i) => (
              <li key={i} className="flex items-start space-x-2.5 leading-relaxed">
                <span className="text-rose-500 text-[10px] mt-0.5">✘</span>
                <span dangerouslySetInnerHTML={{ __html: r.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

// 2. Final Conclusion / KI-Kaufbewertung Component (to be placed at the very bottom)
export const KIEvaluationConclusion: React.FC<RiskAnalysisProps> = ({ result, mode }) => {
  const diffEuro = result.tatsaechlicherWert - result.gesamtinvest;
  const diffPercent = result.gesamtinvest > 0 ? (diffEuro / result.gesamtinvest) * 100 : 0;
  const isUndervalued = diffEuro > 0;

  return (
    <div className="space-y-6">
      {/* Energy warning banner (placed inside the final conclusion for visibility if critical) */}
      {result.isEnergyCritical && (
        <div className="no-print bg-amber-950/20 border border-amber-500/30 rounded-2xl p-5 flex items-start space-x-4 shadow-lg">
          <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400 shrink-0 border border-amber-500/20">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-amber-400">Achtung: Energieklasse & Sanierungsbedarf</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Dieses Objekt ist mit der geschätzten Energieklasse **{result.energyClass}** unzureichend gedämmt und es wurden kaum Sanierungsmittel veranschlagt.
              Gemäß Gebäudeenergiegesetz (GEG) drohen nach Kauf gesetzliche Pflichten zur Dämmung der obersten Geschossdecke, Rohrleitungen oder zum Austausch veralteter Heizungen innerhalb von 2 Jahren.
            </p>
          </div>
        </div>
      )}

      {/* Main KI Kaufbewertung Card */}
      <div className="glass-card print-card rounded-2xl p-5 border border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-indigo-600/10 rounded-xl text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">KI-Kaufbewertung</h3>
              <p className="text-[10px] text-slate-500">Kombinierte Markt-, Ertrags- und Substanzwert-Analyse</p>
            </div>
          </div>

          <span className={`self-start sm:self-auto text-[10px] font-black tracking-widest uppercase px-3 py-1.5 rounded-lg border shadow-sm ${
            result.recommendation === 'JA' 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
          }`}>
            Kaufempfehlung: {result.recommendation}
          </span>
        </div>

        {/* Dynamic KI Richtwert / Real Market Value Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-b border-slate-850 py-4.5 my-2">
          
          <div 
            className="flex flex-col justify-between p-3.5 bg-slate-950/50 rounded-xl border border-slate-900 cursor-help"
            title="Berechnung:&#10;Gewichtetes Mittel aus:&#10;- Ertragswert (60%): Basierend auf Mietspiegel und lokalem Vervielfältiger (19,5x)&#10;- Substanzwert/Sachwert (40%): Neubaukosten abzüglich linearer Altersabschreibung (1,25% p.a.) plus Bodenwert (Fläche * Richtwert)"
          >
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Tatsächlicher Gebäudewert</span>
            <span className="text-xl font-black text-indigo-400 tracking-tight mt-1">{formatEuro(result.tatsaechlicherWert)}</span>
            <span className="text-[9px] text-slate-400 mt-1">KI-Schätzwert (Mischwert)</span>
          </div>

          <div className="flex flex-col justify-between p-3.5 bg-slate-950/50 rounded-xl border border-slate-900">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Gesamt-Investitionskosten</span>
            <span className="text-xl font-black text-white tracking-tight mt-1">{formatEuro(result.gesamtinvest)}</span>
            <span className="text-[9px] text-slate-400 mt-1">Kaufpreis + Sanierung + Nebenkosten</span>
          </div>

          <div className="md:col-span-1">
            <div className={`h-full flex flex-col justify-center p-3.5 rounded-xl border text-xs leading-normal ${
              isUndervalued 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-450' 
                : 'bg-rose-500/10 border-rose-500/20 text-rose-455'
            }`}>
              <div className="font-bold flex items-center space-x-1">
                <span>{isUndervalued ? '💰 Schnäppchen-Deal' : '⚠️ Preisaufschlag'}</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-300">
                {isUndervalued 
                  ? `Der reale Marktwert liegt um ${formatEuro(diffEuro)} (+${diffPercent.toFixed(1).replace('.', ',')}%) über deinen Gesamtinvestitionskosten.`
                  : `Der reale Marktwert liegt um ${formatEuro(Math.abs(diffEuro))} (-${Math.abs(diffPercent).toFixed(1).replace('.', ',')}%) unter deinen Gesamtinvestitionskosten.`
                }
              </p>
            </div>
          </div>
        </div>

        {/* KI Fazit Text Block */}
        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-4 rounded-xl border border-slate-900 font-medium">
          {result.fazit}
        </p>

        {/* Wichtigste Erkenntnisse */}
        <div className="space-y-3.5 pt-1">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Wichtigste Erkenntnisse:</h4>
          <ul className="space-y-2.5 text-xs text-slate-350">
            {result.kernpunkte.map((kp, i) => (
              <li key={i} className="flex items-start space-x-2 leading-relaxed">
                <span className="shrink-0 mt-0.5">•</span>
                <span dangerouslySetInnerHTML={{ __html: kp.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
