'use client';

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, FileText, Info } from 'lucide-react';
import { DueDiligenceResult } from '@/utils/types';

interface DueDiligenceTabProps {
  dueDiligence: DueDiligenceResult;
  dealScore: number;
}

export function DueDiligenceTab({ dueDiligence, dealScore }: DueDiligenceTabProps) {
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});

  const toggleQuestion = (id: string) => {
    setCheckedQuestions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Clear Two-Score Explanation Banner */}
      <div className="editorial-card p-5 bg-[var(--accent-soft)]/50 border-[var(--accent)]/25 space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent)]">
          <Info className="w-4 h-4 shrink-0" />
          <span>Zwei getrennte Maßstäbe — auf einen Blick erklärt</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[var(--text)]">
          <p>
            <strong>• Deal-Score ({dealScore}/100):</strong> Bewertet die <em>wirtschaftliche Attraktivität</em> (Kaufpreis im Marktvergleich, monatliche Rate bzw. Cashflow, Rendite).
          </p>
          <p>
            <strong>• Unterlagen-Score ({dueDiligence.ddScore}/100):</strong> Misst ausschließlich <em>Vollständigkeit & formale Qualität</em> der vorgelegten Prüfunterlagen.
          </p>
        </div>
      </div>

      {/* Uploaded Documents */}
      <div className="editorial-card p-5 space-y-4">
        <h3 className="font-semibold text-base text-[var(--text)]">
          Geprüfte Unterlagen ({dueDiligence.uploadedDocsList.length})
        </h3>
        {dueDiligence.uploadedDocsList.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">
            Noch keine Unterlagen hochgeladen. Sie rechnen aktuell auf Basis Ihrer manuellen Eckdaten.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dueDiligence.uploadedDocsList.map((doc) => (
              <div
                key={doc.id}
                className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--text)] flex items-center gap-1.5 truncate">
                    <FileText className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                    <span className="truncate">{doc.filename}</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${
                      doc.riskLevel === 'Hoch'
                        ? 'bg-[var(--bad-soft)] text-[var(--bad)]'
                        : doc.riskLevel === 'Mittel'
                        ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                        : 'bg-[var(--ok-soft)] text-[var(--ok)]'
                    }`}
                  >
                    {doc.status}
                  </span>
                </div>
                {doc.findings.length > 0 && (
                  <ul className="space-y-1 text-[var(--muted)]">
                    {doc.findings.slice(0, 3).map((f, i) => (
                      <li key={i}>• {f}</li>
                    ))}
                  </ul>
                )}
                {doc.riskFindings && doc.riskFindings.length > 0 && (
                  <div className="p-2 rounded bg-[var(--bad-soft)] text-[var(--bad)] font-medium space-y-0.5">
                    {doc.riskFindings.map((rf, i) => (
                      <div key={i}>⚠ {rf}</div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Missing Documents (context-sensitive, e.g. heating-aware) */}
      <div className="editorial-card p-5 space-y-3">
        <h3 className="font-semibold text-base text-[var(--text)]">
          Fehlende oder noch zu prüfende Unterlagen ({dueDiligence.missingDocs.length})
        </h3>
        {dueDiligence.missingDocs.length === 0 ? (
          <p className="text-xs text-[var(--ok)] flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4" />
            Alle kritischen und wichtigen Unterlagen für diesen Objekttyp liegen vor.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border)] text-xs">
            {dueDiligence.missingDocs.map((m) => (
              <li key={m.id} className="py-2.5 flex items-start justify-between gap-3">
                <div>
                  <strong className="text-[var(--text)]">{m.name}</strong>
                  <p className="text-[var(--muted)] mt-0.5">{m.desc}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${
                    m.type === 'Kritisch'
                      ? 'bg-[var(--bad-soft)] text-[var(--bad)]'
                      : m.type === 'Wichtig'
                      ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                      : 'bg-[var(--bg-alt)] text-[var(--muted)]'
                  }`}
                >
                  {m.type}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Makler Questions Checklist */}
      <div className="editorial-card p-5 space-y-3">
        <h3 className="font-semibold text-base text-[var(--text)]">
          Fragenkatalog für Makler & Verwaltung ({dueDiligence.questions.length})
        </h3>
        {dueDiligence.questions.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">
            Keine offenen Rückfragen aus der Aktenlage abgeleitet.
          </p>
        ) : (
          <ul className="space-y-2.5 text-xs">
            {dueDiligence.questions.map((q) => {
              const checked = !!checkedQuestions[q.id];
              return (
                <li
                  key={q.id}
                  onClick={() => toggleQuestion(q.id)}
                  className={`p-3.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-3 ${
                    checked
                      ? 'border-[var(--ok)]/40 bg-[var(--ok-soft)]/30 opacity-75'
                      : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent)]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {}}
                    className="mt-0.5 accent-[var(--accent)]"
                  />
                  <div className="flex-1 space-y-1">
                    <div className={`font-semibold ${checked ? 'line-through text-[var(--muted)]' : 'text-[var(--text)]'}`}>
                      {q.text}
                    </div>
                    <div className="text-[var(--muted)] flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-[var(--warn)]" />
                        {q.grund}
                      </span>
                      <span>· Zuständig: {q.person}</span>
                      <span>· Kategorie: {q.kategorie}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
