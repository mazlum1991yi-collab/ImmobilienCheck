'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Bookmark, Check, Download, Printer } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BOCHUM_EHRENFELD_DOCS, BOCHUM_EHRENFELD_INPUT } from '@/fixtures/bochumEhrenfeld';
import { CLEAN_PROPERTY_INPUT, HELENENSTRASSE_DOCS, HELENENSTRASSE_INPUT } from '@/fixtures/helenenstrasse23';
import { analyzeDocuments } from '@/utils/documentAnalysis';
import { normalizeProperty } from '@/utils/propertyNormalization';
import { calculateProperty, formatEuro } from '@/utils/calculations';
import { calculateDueDiligence } from '@/utils/dueDiligence';
import { runDecisionEngine } from '@/utils/decisionEngine';
import { PropertyInput, RentalUnit, UploadedDocument } from '@/utils/types';
import { ScoreRing } from '@/components/ScoreRing';
import { UploadBar } from '@/components/analyse/UploadBar';
import { FinanceCharts } from '@/components/analyse/FinanceCharts';
import { RentUnitsTab } from '@/components/analyse/RentUnitsTab';
import { DueDiligenceTab } from '@/components/analyse/DueDiligenceTab';
import { ObjectChat } from '@/components/analyse/ObjectChat';

type AnalysisTab = 'overview' | 'finance' | 'rents' | 'dd' | 'chat';

function formatOrUnrecorded(val: number | undefined | null, unit = ''): string {
  if (val === undefined || val === null || !Number.isFinite(val) || val <= 0) {
    return 'nicht erfasst';
  }
  const formatted = Number.isInteger(val)
    ? val.toLocaleString('de-DE')
    : val.toLocaleString('de-DE', { maximumFractionDigits: 2 });
  return unit ? `${formatted} ${unit}` : formatted;
}

function AnalyseContent() {
  const searchParams = useSearchParams();
  const { user, isLoggedIn, saveReport, openAuthModal } = useAuth();

  const [mode, setMode] = useState<'owner' | 'capital'>('owner');
  const [property, setProperty] = useState<PropertyInput>(BOCHUM_EHRENFELD_INPUT);
  const [docs, setDocs] = useState<UploadedDocument[]>(BOCHUM_EHRENFELD_DOCS);
  const [isDemoActive, setIsDemoActive] = useState(true);
  const [activeTab, setActiveTab] = useState<AnalysisTab>('overview');
  const [savedToast, setSavedToast] = useState('');

  // Sync URL query params on load
  useEffect(() => {
    const qMode = searchParams.get('mode');
    if (qMode === 'capital' || qMode === 'owner') {
      setMode(qMode);
    }

    const qDemo = searchParams.get('demo');
    const qPrice = Number(searchParams.get('price'));
    const qReportId = searchParams.get('report');

    if (qReportId && user?.reports) {
      const found = user.reports.find((r) => r.id === qReportId);
      if (found) {
        setProperty(found.property);
        setDocs(found.documents);
        setMode(found.mode);
        setIsDemoActive(false);
        return;
      }
    }

    if (qDemo === 'helenenstrasse') {
      setProperty(
        qPrice > 0 ? { ...HELENENSTRASSE_INPUT, kaufpreis: qPrice } : HELENENSTRASSE_INPUT
      );
      setDocs(HELENENSTRASSE_DOCS);
      setIsDemoActive(true);
      if (!qMode) setMode('capital');
    } else if (qDemo === 'ehrenfeld') {
      setProperty(
        qPrice > 0 ? { ...BOCHUM_EHRENFELD_INPUT, kaufpreis: qPrice } : BOCHUM_EHRENFELD_INPUT
      );
      setDocs(BOCHUM_EHRENFELD_DOCS);
      setIsDemoActive(true);
    } else if (qPrice > 0) {
      setProperty((prev) => ({ ...prev, kaufpreis: qPrice }));
    }
  }, [searchParams, user?.reports]);

  // Run full analytical pipeline
  const { normalized, calculations, dueDiligence, decision } = useMemo(() => {
    const analyzedDocs = analyzeDocuments(docs, property);
    const norm = normalizeProperty(property, analyzedDocs);
    const calc = calculateProperty(norm, mode, analyzedDocs);
    const dd = calculateDueDiligence(norm, analyzedDocs);
    const dec = runDecisionEngine(norm, calc, dd, mode);
    return {
      normalized: norm,
      calculations: calc,
      dueDiligence: dd,
      decision: dec,
    };
  }, [property, docs, mode]);

  const handleSelectDemo = (which: 'ehrenfeld' | 'helenenstrasse') => {
    if (which === 'helenenstrasse') {
      setProperty(HELENENSTRASSE_INPUT);
      setDocs(HELENENSTRASSE_DOCS);
      setMode('capital');
    } else {
      setProperty(BOCHUM_EHRENFELD_INPUT);
      setDocs(BOCHUM_EHRENFELD_DOCS);
    }
    setIsDemoActive(true);
  };

  const handleStartManual = () => {
    setProperty({
      ...CLEAN_PROPERTY_INPUT,
      adresse: 'Neues Objekt (manuell)',
      kaufpreis: 250000,
      flaeche: 75,
      baujahr: 1995,
      mieteM2: 10.5,
      mietspiegel: 11.0,
      wohneinheiten: 1,
      objektTyp: mode === 'owner' ? 'ETW' : 'MFH',
    });
    setDocs([]);
    setIsDemoActive(false);
  };

  const handleUploadComplete = (nextProp: PropertyInput, nextDocs: UploadedDocument[]) => {
    setProperty(nextProp);
    setDocs(nextDocs);
    setIsDemoActive(false);
    setActiveTab('dd');
  };

  const handleSaveReport = () => {
    if (!isLoggedIn) {
      openAuthModal('register');
      return;
    }
    const dealScore =
      calculations.investmentScore ??
      Math.max(15, Math.min(95, Math.round(60 + calculations.nettorendite * 4)));
    saveReport({
      title: property.adresse || 'Unbenanntes Objekt',
      mode,
      dealScore,
      recommendation: decision.finalVotum,
      property,
      documents: docs,
    });
    setSavedToast('Bericht für 12 Monate im Konto gespeichert.');
    setTimeout(() => setSavedToast(''), 4000);
  };

  const handleExportCsv = () => {
    const lines = [
      'ImmoKenner Analyse-Export',
      `Objekt;${property.adresse || 'Unbekannt'}`,
      `Perspektive;${mode === 'owner' ? 'Für Ihr Zuhause (Eigennutzung)' : 'Für Anleger (Kapitalanlage)'}`,
      `Kaufpreis;${property.kaufpreis}`,
      `Gesamtinvestition;${Math.round(calculations.gesamtinvest)}`,
      `Kaufnebenkosten;${Math.round(calculations.kaufnebenkosten)}`,
      `Monatliche Rate;${calculations.rateMonatlich.toFixed(2).replace('.', ',')}`,
      `Bruttorendite %;${calculations.bruttorendite.toFixed(2).replace('.', ',')}`,
      `Nettorendite %;${calculations.nettorendite.toFixed(2).replace('.', ',')}`,
      `Cashflow vor Steuer mtl;${calculations.cashflowBeforeTax.toFixed(2).replace('.', ',')}`,
      `Cashflow nach Steuer mtl;${calculations.cashflowAfterTax.toFixed(2).replace('.', ',')}`,
      `DSCR;${calculations.dscr.toFixed(2).replace('.', ',')}`,
      `Zielpreis;${calculations.wirtschaftlicherGrenzpreis}`,
      '',
      'Tilgungsplan (Jahr;Restschuld;Zinsen;Tilgung)',
      ...(calculations.loanYearlyState || []).map(
        (y: { year: number; debt: number; zins: number; tilgung: number }) =>
          `${y.year};${Math.round(y.debt)};${Math.round(y.zins)};${Math.round(y.tilgung)}`
      ),
    ];

    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `immokenner-${(property.adresse || 'analyse').replace(/[^a-z0-9]/gi, '_').toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpdateUnits = (nextUnits: RentalUnit[]) => {
    const totalIst = nextUnits.reduce((s, u) => s + (u.istMiete || 0), 0);
    const totalSoll = nextUnits.reduce((s, u) => s + (u.sollMiete || u.istMiete || 0), 0);
    const totalArea = nextUnits.reduce((s, u) => s + (u.flaeche || 0), 0);
    setProperty((prev) => ({
      ...prev,
      einheitenListe: nextUnits,
      wohneinheiten: nextUnits.length,
      flaeche: totalArea > 0 ? totalArea : prev.flaeche,
      istMieteMonatlich: totalIst,
      sollMieteMonatlich: totalSoll,
      jahresmieteIst: totalIst * 12,
      jahresmieteSoll: totalSoll * 12,
      mieteM2: totalArea > 0 && totalIst > 0 ? Number((totalIst / totalArea).toFixed(2)) : prev.mieteM2,
      vermietungsstatus: totalIst > 0 ? 'vermietet' : 'leerstehend',
    }));
  };

  const updateField = <K extends keyof PropertyInput>(key: K, val: PropertyInput[K]) => {
    setProperty((prev) => ({ ...prev, [key]: val }));
  };

  // Derived UI values
  const dealScore =
    calculations.investmentScore ??
    Math.max(18, Math.min(95, Math.round(55 + (calculations.nettorendite - 3) * 10)));
  const locationScore = property.adresse.toLowerCase().includes('bochum') ? 100 : 82;
  const comparableRent = Math.round((property.flaeche || 0) * (property.mietspiegel || 11.5));
  const ownMonthlyCost = Math.round(
    (calculations.rateMonatlich || 0) + (property.nichtUmlagefaehig || 58) + (calculations.ruecklageMonatlich || 0)
  );
  const isVacant = property.vermietungsstatus === 'leerstehend';
  const targetPrice =
    calculations.wirtschaftlicherGrenzpreis > 0
      ? calculations.wirtschaftlicherGrenzpreis
      : Math.round((property.kaufpreis || 250000) * 0.85);

  const voteColors =
    decision.recommendationClass === 'kaufen'
      ? 'bg-[var(--ok-soft)] text-[var(--ok)] border-[var(--ok)]/30'
      : decision.recommendationClass === 'pruefen'
      ? 'bg-[var(--warn-soft)] text-[var(--warn)] border-[var(--warn)]/30'
      : 'bg-[var(--bad-soft)] text-[var(--bad)] border-[var(--bad)]/30';

  const conflictList = Object.entries(normalized.conflicts || {}).filter(
    ([, c]) => c.status === 'CONFLICT'
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Perspective Switch & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            ImmoKenner Analyse-Studio
          </span>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[var(--text)]">
            {property.adresse || 'Immobilienprüfung'}
          </h1>
        </div>

        {/* Mode Switch */}
        <div className="inline-flex p-1 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] self-start">
          <button
            type="button"
            onClick={() => setMode('owner')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'owner'
                ? 'bg-[var(--card)] text-[var(--text)] shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            Für Ihr Zuhause (Eigennutzung)
          </button>
          <button
            type="button"
            onClick={() => setMode('capital')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'capital'
                ? 'bg-[var(--card)] text-[var(--text)] shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            Für Anleger (Kapitalanlage)
          </button>
        </div>
      </div>

      {/* Upload / Demo Bar */}
      <UploadBar
        isDemoActive={isDemoActive}
        onSelectDemo={handleSelectDemo}
        onStartManual={handleStartManual}
        onUploadComplete={handleUploadComplete}
        currentProperty={property}
        currentDocs={docs}
      />

      {/* Conflict Alert Banner (if detected by normalization engine) */}
      {conflictList.length > 0 && (
        <div className="p-4 rounded-xl border border-[var(--bad)]/30 bg-[var(--bad-soft)] text-xs space-y-1">
          <strong className="text-[var(--bad)] font-semibold block">
            Widersprüche zwischen Eingabe und Unterlagen erkannt:
          </strong>
          <ul className="space-y-0.5 text-[var(--text)]">
            {conflictList.map(([field, c]) => (
              <li key={field}>
                • Feld <strong>{field}</strong>: {c.alternatives.map((a) => `${a.source}: ${a.value}`).join(' vs. ')}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Decision Header Card */}
      <div className="editorial-card-elevated p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${voteColors}`}>
              {decision.finalVotum}
            </span>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[var(--text)]">
              {decision.votumText || decision.recommendationText}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              {decision.fazit} Verhandlungs-Richtpreis:{' '}
              <strong className="font-num text-[var(--text)]">{formatEuro(targetPrice)}</strong>{' '}
              (Angebot: {formatEuro(property.kaufpreis)}).
            </p>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <ScoreRing value={dealScore} label="Deal-Score" sublabel="Wirtschaftlichkeit" size={64} />
            <ScoreRing value={dueDiligence.ddScore} label="Unterlagen" sublabel="Aktenqualität" size={64} />
            <ScoreRing value={locationScore} label="Lage-Score" sublabel="Alltag & Umfeld" size={64} tone="ok" />
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border)] no-print">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-ghost px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Bericht als PDF drucken
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="btn-ghost px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Zahlen als Excel/CSV
            </button>
            <button
              type="button"
              onClick={handleSaveReport}
              className="btn-primary px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" />
              Im Konto speichern
            </button>
          </div>
          {savedToast && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ok)]">
              <Check className="w-3.5 h-3.5" />
              {savedToast}
            </span>
          )}
        </div>
      </div>

      {/* 5 Tabs Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-3 no-print">
        {(
          [
            ['overview', 'Übersicht & Eingaben'],
            ['finance', 'Finanzen & Steuern'],
            ['rents', 'Mietaufstellung'],
            ['dd', `Unterlagen & Widersprüche (${docs.length})`],
            ['chat', 'Frag dein Objekt'],
          ] as Array<[AnalysisTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === id
                ? 'bg-[var(--accent)] text-white dark:text-[#0F1419]'
                : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & INPUTS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Mode-Specific KPI Cards */}
          {mode === 'owner' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="editorial-card p-4 space-y-1">
                <span className="text-xs text-[var(--muted)]">Wohnkosten im Monat</span>
                <div className="font-num text-2xl font-bold text-[var(--text)]">{formatEuro(ownMonthlyCost)}</div>
                <p className="text-xs text-[var(--muted)]">
                  Bankrate {formatEuro(calculations.rateMonatlich)} + laufende Kosten
                </p>
              </div>
              <div className="editorial-card p-4 space-y-1">
                <span className="text-xs text-[var(--muted)]">Vergleichbare Miete</span>
                <div className="font-num text-2xl font-bold text-[var(--text)]">{formatEuro(comparableRent)}</div>
                <p className="text-xs text-[var(--muted)]">
                  {ownMonthlyCost <= comparableRent
                    ? `Günstiger als Miete um ${formatEuro(comparableRent - ownMonthlyCost)}/mtl.`
                    : `${formatEuro(ownMonthlyCost - comparableRent)}/mtl. über Miete`}
                </p>
              </div>
              <div className="editorial-card p-4 space-y-1">
                <span className="text-xs text-[var(--muted)]">Gesamtinvestition inkl. Nebenkosten</span>
                <div className="font-num text-2xl font-bold text-[var(--text)]">
                  {formatEuro(calculations.gesamtinvest)}
                </div>
                <p className="text-xs text-[var(--muted)]">
                  Kaufnebenkosten: {formatEuro(calculations.kaufnebenkosten)}
                </p>
              </div>
              <div className="editorial-card p-4 space-y-1">
                <span className="text-xs text-[var(--muted)]">Restschuld nach {property.holdingPeriod || 10} Jahren</span>
                <div className="font-num text-2xl font-bold text-[var(--text)]">
                  {formatEuro(calculations.restschuldExit)}
                </div>
                <p className="text-xs text-[var(--muted)]">
                  Tilgungsanteil heute: {formatEuro(calculations.tilgungMonatlich)}/mtl.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="editorial-card p-4 space-y-1">
                <span className="text-xs text-[var(--muted)]">Cashflow nach Steuer</span>
                <div
                  className={`font-num text-2xl font-bold ${
                    calculations.cashflowAfterTax >= 0 ? 'text-[var(--ok)]' : 'text-[var(--bad)]'
                  }`}
                >
                  {calculations.cashflowAfterTax >= 0 ? '+' : ''}
                  {formatEuro(calculations.cashflowAfterTax)} / mtl.
                </div>
                <p className="text-xs text-[var(--muted)]">
                  {isVacant
                    ? `Bei Vollvermietung · Ist bei Leerstand: ${formatEuro(calculations.currentCashflowAfterTax)}/mtl.`
                    : `Vor Steuer: ${formatEuro(calculations.cashflowBeforeTax)} / mtl.`}
                </p>
              </div>
              <div className="editorial-card p-4 space-y-1">
                <span className="text-xs text-[var(--muted)]">Netto- / Bruttorendite</span>
                <div className="font-num text-2xl font-bold text-[var(--text)]">
                  {calculations.nettorendite.toFixed(2).replace('.', ',')} %
                </div>
                <p className="text-xs text-[var(--muted)]">
                  Brutto: {calculations.bruttorendite.toFixed(2).replace('.', ',')} % · Faktor{' '}
                  {calculations.kaufpreisfaktor.toFixed(1).replace('.', ',')}x
                </p>
              </div>
              <div className="editorial-card p-4 space-y-1">
                <span className="text-xs text-[var(--muted)]">DSCR (Bank-Deckung)</span>
                <div
                  className={`font-num text-2xl font-bold ${
                    calculations.dscr >= 1.2 ? 'text-[var(--ok)]' : 'text-[var(--warn)]'
                  }`}
                >
                  {calculations.dscr.toFixed(2).replace('.', ',')}x
                </div>
                <p className="text-xs text-[var(--muted)]">
                  LTV (Beleihung): {calculations.ltv.toFixed(1).replace('.', ',')} %
                </p>
              </div>
              <div className="editorial-card p-4 space-y-1">
                <span className="text-xs text-[var(--muted)]">Tragfähiger Zielpreis</span>
                <div className="font-num text-2xl font-bold text-[var(--accent)]">
                  {formatEuro(targetPrice)}
                </div>
                <p className="text-xs text-[var(--muted)]">Begrenzt durch: {calculations.bindingLimit}</p>
              </div>
            </div>
          )}

          {/* Live Edit Form + Steckbrief */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 editorial-card p-5 space-y-4">
              <h3 className="font-semibold text-base text-[var(--text)]">Eckdaten live anpassen</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="sm:col-span-2 block space-y-1">
                  <span className="text-[var(--muted)] font-medium">Adresse</span>
                  <input
                    type="text"
                    value={property.adresse}
                    onChange={(e) => updateField('adresse', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[var(--muted)] font-medium">Kaufpreis (€)</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={property.kaufpreis}
                    onChange={(e) => updateField('kaufpreis', Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] font-num text-sm"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[var(--muted)] font-medium">Wohnfläche (m²)</span>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={property.flaeche}
                    onChange={(e) => updateField('flaeche', Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] font-num text-sm"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[var(--muted)] font-medium">Eigenkapital (€)</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={property.eigenkapital}
                    onChange={(e) => updateField('eigenkapital', Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] font-num text-sm"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[var(--muted)] font-medium">Sanierungskosten (€)</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={property.sanierung}
                    onChange={(e) => updateField('sanierung', Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] font-num text-sm"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[var(--muted)] font-medium">Sollzins (% p.a.)</span>
                  <input
                    type="number"
                    min={0}
                    step={0.05}
                    value={property.zins}
                    onChange={(e) => updateField('zins', Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] font-num text-sm"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[var(--muted)] font-medium">Tilgung (% p.a.)</span>
                  <input
                    type="number"
                    min={0}
                    step={0.1}
                    value={property.tilgung}
                    onChange={(e) => updateField('tilgung', Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] font-num text-sm"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[var(--muted)] font-medium">Miete / Vergleichsmiete (€/m²)</span>
                  <input
                    type="number"
                    min={0}
                    step={0.25}
                    value={property.mieteM2}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      updateField('mieteM2', val);
                      updateField('mietspiegel', val);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] font-num text-sm"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[var(--muted)] font-medium">Heizungsart</span>
                  <select
                    value={property.heizungsart}
                    onChange={(e) => updateField('heizungsart', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                  >
                    <option value="Zentralheizung">Zentralheizung</option>
                    <option value="Etagenheizung">Etagenheizung</option>
                    <option value="Fernwärme">Fernwärme</option>
                    <option value="Wärmepumpe">Wärmepumpe</option>
                  </select>
                </label>
              </div>
            </div>

            {/* Clean Steckbrief with "nicht erfasst" instead of "0 m²" */}
            <div className="lg:col-span-5 editorial-card p-5 space-y-4">
              <h3 className="font-semibold text-base text-[var(--text)]">Objekt-Steckbrief</h3>
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                  <dt className="text-[var(--muted)]">Objekttyp</dt>
                  <dd className="font-semibold text-[var(--text)] mt-0.5">
                    {property.objektTyp || 'nicht erfasst'}
                  </dd>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                  <dt className="text-[var(--muted)]">Wohnfläche</dt>
                  <dd className="font-num font-semibold text-[var(--text)] mt-0.5">
                    {formatOrUnrecorded(property.flaeche, 'm²')}
                  </dd>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                  <dt className="text-[var(--muted)]">Nutzfläche</dt>
                  <dd className="font-num font-semibold text-[var(--text)] mt-0.5">
                    {formatOrUnrecorded(property.nutzflaeche, 'm²')}
                  </dd>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                  <dt className="text-[var(--muted)]">Baujahr</dt>
                  <dd className="font-num font-semibold text-[var(--text)] mt-0.5">
                    {formatOrUnrecorded(property.baujahr)}
                  </dd>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                  <dt className="text-[var(--muted)]">Energiebedarf</dt>
                  <dd className="font-num font-semibold text-[var(--text)] mt-0.5">
                    {formatOrUnrecorded(property.energiebedarf, 'kWh/(m²a)')}
                  </dd>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                  <dt className="text-[var(--muted)]">Grundstücksgröße</dt>
                  <dd className="font-num font-semibold text-[var(--text)] mt-0.5">
                    {formatOrUnrecorded(property.grundstuecksflaeche, 'm²')}
                  </dd>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                  <dt className="text-[var(--muted)]">Bodenrichtwert</dt>
                  <dd className="font-num font-semibold text-[var(--text)] mt-0.5">
                    {formatOrUnrecorded(property.bodenrichtwert, '€/m²')}
                  </dd>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                  <dt className="text-[var(--muted)]">Heizung / Träger</dt>
                  <dd className="font-semibold text-[var(--text)] mt-0.5">
                    {property.heizungsart || 'nicht erfasst'} ({property.energietraeger || '—'})
                  </dd>
                </div>
              </dl>

              {property.modernisierungshistorie && (
                <div className="pt-2 border-t border-[var(--border)] space-y-1.5 text-xs">
                  <span className="font-semibold text-[var(--muted)] block">Modernisierungshistorie</span>
                  <p className="whitespace-pre-line text-[var(--text)] leading-relaxed">
                    {property.modernisierungshistorie}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FINANCE & TAX */}
      {activeTab === 'finance' && (
        <FinanceCharts property={property} calculations={calculations} mode={mode} />
      )}

      {/* TAB 3: RENT UNITS */}
      {activeTab === 'rents' && (
        <RentUnitsTab property={property} calculations={calculations} onChangeUnits={handleUpdateUnits} />
      )}

      {/* TAB 4: DUE DILIGENCE */}
      {activeTab === 'dd' && <DueDiligenceTab dueDiligence={dueDiligence} dealScore={dealScore} />}

      {/* TAB 5: OBJECT CHAT */}
      {activeTab === 'chat' && (
        <ObjectChat mode={mode} property={property} calculations={calculations} documents={docs} />
      )}
    </div>
  );
}

export default function AnalysePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-sm text-[var(--muted)]">
          Analyse-Studio wird geladen …
        </div>
      }
    >
      <AnalyseContent />
    </Suspense>
  );
}
