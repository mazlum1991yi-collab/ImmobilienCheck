'use client';

import React, { useRef, useState } from 'react';
import { Building2, FileSpreadsheet, Lock, Upload } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { PropertyInput, UploadedDocument } from '@/utils/types';
import { CLEAN_PROPERTY_INPUT } from '@/fixtures/helenenstrasse23';
import { extractModernisierungenFromText, extractTextFromPdf, parseTextLocally } from '@/utils/pdfParser';

interface UploadBarProps {
  isDemoActive: boolean;
  onSelectDemo: (which: 'ehrenfeld' | 'helenenstrasse') => void;
  onStartManual: () => void;
  onUploadComplete: (nextProperty: PropertyInput, nextDocs: UploadedDocument[]) => void;
  currentProperty: PropertyInput;
  currentDocs: UploadedDocument[];
}

function classifyFileName(name: string): UploadedDocument['detectedType'] {
  const n = name.toLowerCase();
  if (n.includes('grundbuch')) return 'LAND_REGISTER';
  if (n.includes('teilung')) return 'Teilungserklärung';
  if (n.includes('protokoll') || n.includes('weg')) return 'WEG-Protokolle';
  if (n.includes('energie') || n.includes('ausweis')) return 'ENERGY_CERTIFICATE';
  if (n.includes('mietvertrag') || n.includes('mieterliste') || n.includes('mietaufstellung')) return 'CURRENT_LEASE_CONTRACT';
  if (n.includes('baugenehmigung')) return 'BUILDING_PERMIT';
  if (n.includes('wohnfl')) return 'LIVING_AREA_CALCULATION';
  if (n.includes('expose') || n.includes('exposé')) return 'EXPOSE';
  if (n.includes('altlast')) return 'CONTAMINATED_SITE_INFORMATION';
  if (n.includes('baulast')) return 'BUILDING_ENCUMBRANCE_INFORMATION';
  if (n.includes('schornstein')) return 'CHIMNEY_SWEEP_CERTIFICATE';
  if (n.includes('abrechnung') || n.includes('hausgeld') || n.includes('wirtschaftsplan')) return 'OPERATING_COST_STATEMENT';
  return 'Sonstige';
}

export function UploadBar({
  isDemoActive,
  onSelectDemo,
  onStartManual,
  onUploadComplete,
  currentProperty,
  currentDocs,
}: UploadBarProps) {
  const { isLoggedIn, credits, deductCredit, openAuthModal, openCheckout } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [errorText, setErrorText] = useState('');

  const canUpload = isLoggedIn && credits > 0;

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorText('');

    if (!isLoggedIn) {
      openAuthModal('register');
      return;
    }
    if (credits <= 0) {
      openCheckout('zuhause');
      return;
    }

    const fileArr = Array.from(files).slice(0, 50);
    const consumed = deductCredit();
    if (!consumed) {
      setErrorText('Bitte zuerst eine Analyse in Ihrem Konto freischalten.');
      return;
    }

    setBusy(true);
    try {
      // Strict clean reset if transitioning from a demo object or empty state
      let merged: PropertyInput = isDemoActive
        ? { ...CLEAN_PROPERTY_INPUT }
        : { ...currentProperty };
      const parsedDocs: UploadedDocument[] = isDemoActive ? [] : [...currentDocs];

      for (let i = 0; i < fileArr.length; i++) {
        const file = fileArr[i];
        setStatusText(`[${i + 1}/${fileArr.length}] Lese ${file.name} …`);

        let rawText = '';
        if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
          try {
            rawText = await extractTextFromPdf(file);
          } catch {
            rawText = '';
          }
        } else {
          try {
            rawText = await file.text();
          } catch {
            rawText = '';
          }
        }

        let extracted: Partial<PropertyInput> = {};
        if (rawText.trim()) {
          try {
            const res = await fetch('/api/analyze-document', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: rawText }),
            });
            if (res.ok) {
              const json = await res.json();
              if (json.success && json.data) {
                extracted = json.data;
              }
            }
          } catch {
            // fallback to local parser below
          }

          if (Object.keys(extracted).length === 0) {
            extracted = parseTextLocally(rawText);
          }
          if (!extracted.modernisierungshistorie) {
            const mods = extractModernisierungenFromText(rawText);
            if (mods) extracted.modernisierungshistorie = mods;
          }
        }

        // Merge meaningful non-empty extracted fields
        if (extracted.adresse) merged.adresse = extracted.adresse;
        if (extracted.kaufpreis && extracted.kaufpreis > 0) merged.kaufpreis = extracted.kaufpreis;
        if (extracted.flaeche && extracted.flaeche > 0) merged.flaeche = extracted.flaeche;
        if (extracted.baujahr && extracted.baujahr > 1800) merged.baujahr = extracted.baujahr;
        if (extracted.wohneinheiten && extracted.wohneinheiten > 0) merged.wohneinheiten = extracted.wohneinheiten;
        if (extracted.energiebedarf && extracted.energiebedarf > 0) merged.energiebedarf = extracted.energiebedarf;
        if (extracted.energietraeger) merged.energietraeger = extracted.energietraeger;
        if (extracted.heizungsart) merged.heizungsart = extracted.heizungsart;
        if (extracted.objektTyp) merged.objektTyp = extracted.objektTyp;
        if (extracted.vermietungsstatus) merged.vermietungsstatus = extracted.vermietungsstatus;
        if (extracted.istMieteMonatlich && extracted.istMieteMonatlich > 0) {
          merged.istMieteMonatlich = extracted.istMieteMonatlich;
          merged.jahresmieteIst = extracted.istMieteMonatlich * 12;
        }
        if (extracted.einheitenListe && extracted.einheitenListe.length > 0) {
          merged.einheitenListe = [
            ...(merged.einheitenListe || []),
            ...extracted.einheitenListe,
          ];
          merged.vermietungsstatus = 'vermietet';
        }
        if (extracted.modernisierungshistorie) {
          merged.modernisierungshistorie = merged.modernisierungshistorie
            ? `${merged.modernisierungshistorie}\n${extracted.modernisierungshistorie}`
            : extracted.modernisierungshistorie;
        }

        const detectedType = classifyFileName(file.name);
        parsedDocs.push({
          id: `up-${Date.now()}-${i}`,
          filename: file.name,
          name: file.name,
          detectedType,
          status: 'Analysiert',
          uploadedAt: new Date().toISOString(),
          analyzedAt: new Date().toISOString(),
          extractedFields: extracted as Record<string, unknown>,
          findings: [
            `Dokument "${file.name}" erfolgreich eingelesen (${detectedType}).`,
          ],
          riskLevel: 'Gering',
          confidence: 0.9,
          source: file.name,
          riskFindings: [],
          actionItems: [],
        });
      }

      if (!merged.adresse) {
        merged.adresse = fileArr[0].name.replace(/\.[^.]+$/, '');
      }

      onUploadComplete(merged, parsedDocs);
      setStatusText(`${fileArr.length} Dokument(e) erfolgreich verarbeitet.`);
    } catch (err: unknown) {
      setErrorText(err instanceof Error ? err.message : 'Upload fehlgeschlagen.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="editorial-card p-4 sm:p-5 space-y-4 no-print">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[var(--text)]">Objekt & Unterlagen laden</h2>
          <p className="text-xs text-[var(--muted)]">
            Beispiele und manuelle Eingabe sind 100 % kostenlos. Für eigene PDF-Analysen (bis zu 50 Dateien) nutzen Sie Ihre Konto-Analysen.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSelectDemo('ehrenfeld')}
            className="btn-ghost px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5 text-[var(--accent)]" />
            Beispiel: Bochum ETW (72 m²)
          </button>
          <button
            type="button"
            onClick={() => onSelectDemo('helenenstrasse')}
            className="btn-ghost px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5 text-[var(--accent)]" />
            Beispiel: MFH (18 Dokumente)
          </button>
          <button
            type="button"
            onClick={onStartManual}
            className="btn-ghost px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--ok)]" />
            Leeres Objekt (manuell)
          </button>
        </div>
      </div>

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--bg)] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,application/pdf,.txt"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
            {canUpload ? <Upload className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--text)]">
              {canUpload
                ? 'Exposé, Grundbuch, Energieausweis, Protokolle oder Mietverträge hochladen'
                : 'Dokumenten-Upload erfordert Konto & Analyse-Guthaben'}
            </p>
            <p className="text-xs text-[var(--muted)]">
              {busy
                ? statusText
                : canUpload
                ? `Bis zu 50 PDFs per Drag & Drop oder Klick · Verfügbar: ${credits} Analyse(n)`
                : !isLoggedIn
                ? 'Melden Sie sich an oder nutzen Sie kostenlos unsere Beispielobjekte & manuelle Eingabe.'
                : 'Aktuell 0 Analysen verfügbar. Paket im Bereich Preise freischalten oder manuell rechnen.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canUpload ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary px-4 py-2 text-xs cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Analysiere …' : 'PDFs auswählen'}
            </button>
          ) : !isLoggedIn ? (
            <button
              type="button"
              onClick={() => openAuthModal('register')}
              className="btn-primary px-4 py-2 text-xs cursor-pointer"
            >
              Kostenlos registrieren
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openCheckout('zuhause')}
              className="btn-primary px-4 py-2 text-xs cursor-pointer"
            >
              Analyse freischalten
            </button>
          )}
        </div>
      </div>

      {errorText && (
        <p className="text-xs font-medium text-[var(--bad)] bg-[var(--bad-soft)] px-3 py-2 rounded-lg">
          {errorText}
        </p>
      )}
    </div>
  );
}
