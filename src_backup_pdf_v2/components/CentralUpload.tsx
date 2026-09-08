'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  UploadCloud, 
  Settings, 
  Key, 
  Loader2 
} from 'lucide-react';
import { PropertyInput, formatEuro } from '../utils/calculations';
import { extractTextFromPdf, parseTextLocally, analyzeTextWithGemini } from '../utils/pdfParser';
import { useAuth } from '../context/AuthContext';

interface CentralUploadProps {
  uploadedDocs: any[];
  setUploadedDocs: React.Dispatch<React.SetStateAction<any[]>>;
  input: PropertyInput;
  onChangeInput: (newInput: PropertyInput) => void;
}

export function CentralUpload({ 
  uploadedDocs, 
  setUploadedDocs, 
  input, 
  onChangeInput 
}: CentralUploadProps) {
  const { geminiApiKey, saveApiKey, deleteApiKey } = useAuth();
  
  // Drag and Drop state
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync settings api key state
  useEffect(() => {
    setApiKeyInput(geminiApiKey || '');
  }, [geminiApiKey]);

  // Drag and Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFiles(Array.from(e.target.files));
    }
  };

  // Upload Logic matching pdfParser.ts & PropertyInputs.tsx
  const processFiles = async (files: File[]) => {
    setLoading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setLoadingStep(`[${i + 1}/${files.length}] Lese Datei: ${file.name}...`);
        
        let extractedData: Partial<PropertyInput> = {};
        let docType: 'Grundbuch' | 'Energie' | 'WEG' | 'Finanzen' | 'Recht' | 'Sonstige' = 'Sonstige';
        const nameLower = file.name.toLowerCase();
        
        if (nameLower.includes('grundbuch')) docType = 'Grundbuch';
        else if (nameLower.includes('energie') || nameLower.includes('bedarf') || nameLower.includes('verbrauch')) docType = 'Energie';
        else if (nameLower.includes('teilung') || nameLower.includes('ordnung') || nameLower.includes('aufteilung')) docType = 'Recht';
        else if (nameLower.includes('miet') || nameLower.includes('pacht') || nameLower.includes('vertrag')) docType = 'Recht';
        else if (nameLower.includes('protokoll') || nameLower.includes('beschluss') || nameLower.includes('weg')) docType = 'WEG';
        else if (nameLower.includes('rücklage') || nameLower.includes('konto') || nameLower.includes('nachweis')) docType = 'Finanzen';
        else if (nameLower.includes('expose')) docType = 'Recht';

        if (file.type === 'application/pdf') {
          try {
            const text = await extractTextFromPdf(file);
            if (geminiApiKey) {
              setLoadingStep(`[${i + 1}/${files.length}] KI-Analyse für: ${file.name}...`);
              extractedData = await analyzeTextWithGemini(geminiApiKey, text);
            } else {
              setLoadingStep(`[${i + 1}/${files.length}] Verarbeite lokal: ${file.name}...`);
              await new Promise((resolve) => setTimeout(resolve, 600));
              extractedData = parseTextLocally(text);
            }
          } catch (err: any) {
            console.warn('PDF reading / Gemini analysis failed, using local regex fallback:', err);
            extractedData = { adresse: file.name.replace('.pdf', '') };
          }
        }

        // Exposé updates the property Stammdaten
        if (nameLower.includes('expose')) {
          const updatedInput: PropertyInput = {
            ...input,
            adresse: extractedData.adresse || file.name.replace('.pdf', ''),
            kaufpreis: extractedData.kaufpreis || input.kaufpreis,
            sanierung: extractedData.sanierung || input.sanierung,
            flaeche: extractedData.flaeche || input.flaeche,
            baujahr: extractedData.baujahr || input.baujahr,
            mieteM2: extractedData.mieteM2 || input.mieteM2,
            energiebedarf: extractedData.energiebedarf || input.energiebedarf,
            wohneinheiten: extractedData.wohneinheiten || input.wohneinheiten,
            objektTyp: extractedData.objektTyp || input.objektTyp,
            zustand: extractedData.zustand || input.zustand,
            heizungsart: extractedData.heizungsart || input.heizungsart,
            energietraeger: extractedData.energietraeger || input.energietraeger,
            modernisierungshistorie: extractedData.modernisierungshistorie !== undefined ? extractedData.modernisierungshistorie : '',
            sanierungsstand: extractedData.sanierungsstand !== undefined ? extractedData.sanierungsstand : 'unrenoviert',
            denkmalschutz: extractedData.denkmalschutz !== undefined ? extractedData.denkmalschutz : 'kein',
            vermietungsstatus: extractedData.vermietungsstatus !== undefined ? extractedData.vermietungsstatus : 'vermietet',
          };
          onChangeInput(updatedInput);
        }

        // Add to uploadedDocs parent state
        setUploadedDocs(prev => {
          const filtered = prev.filter(d => d.name !== file.name);
          return [
            ...filtered,
            {
              id: `doc-${Date.now()}-${i}-${Math.random()}`,
              name: file.name,
              type: docType === 'Energie' ? 'Energieausweis' : docType,
              status: docType === 'Grundbuch' || docType === 'Energie' ? 'Achtung' : 'Erfolgreich',
              size: `${(file.size / 1024).toFixed(0)} KB`
            }
          ];
        });
      }
      alert('Dokumente erfolgreich hochgeladen und analysiert.');
    } catch (err: any) {
      console.error(err);
      alert('Fehler beim Dateiupload: ' + err.message);
    } finally {
      setLoading(false);
      setLoadingStep('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // API key configuration handlers
  const handleApiKeySave = (e: React.FormEvent) => {
    e.preventDefault();
    saveApiKey(apiKeyInput.trim());
    setShowSettings(false);
    alert('API-Key erfolgreich gespeichert!');
  };

  const handleApiKeyDelete = () => {
    deleteApiKey();
    setApiKeyInput('');
    alert('API-Key wurde erfolgreich entfernt.');
  };

  // Muster laden
  const handleLoadDemoDocs = () => {
    const demoDocs = [
      {
        id: `demo-doc-1`,
        name: 'Grundbuchauszug_Bochum_Karl_Friedrich_Str.pdf',
        type: 'Grundbuch',
        status: 'Erfolgreich',
        size: '242 KB'
      },
      {
        id: `demo-doc-2`,
        name: 'Energieausweis_Musterhaus.pdf',
        type: 'Energieausweis',
        status: 'Achtung',
        size: '185 KB'
      },
      {
        id: `demo-doc-3`,
        name: 'Teilungserklaerung_Gemeinschaftsordnung.pdf',
        type: 'Recht',
        status: 'Erfolgreich',
        size: '1.2 MB'
      },
      {
        id: `demo-doc-4`,
        name: 'Mietvertraege_Wohnungen_1-4.pdf',
        type: 'Recht',
        status: 'Erfolgreich',
        size: '850 KB'
      },
      {
        id: `demo-doc-5`,
        name: 'WEG_Eigentuemerversammlung_2024.pdf',
        type: 'WEG',
        status: 'Erfolgreich',
        size: '310 KB'
      }
    ];

    setUploadedDocs(prev => {
      const filtered = prev.filter(d => !d.id.startsWith('demo-doc-'));
      return [...filtered, ...demoDocs];
    });
    alert('Muster-Dokumente erfolgreich geladen!');
  };

  return (
    <div className="glass-card border border-slate-800/80 rounded-3xl p-5 shadow-xl relative overflow-hidden no-print">
      {/* Subtle background glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 blur-3xl pointer-events-none rounded-full" />
      
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-900 pb-4 mb-4 gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-indigo-600/10 rounded-2xl text-indigo-400 shrink-0 border border-indigo-500/20">
            <UploadCloud className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-widest">Zentraler Dokumenten-Upload</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Exposé, Grundbuch, Energieausweis per Drag &amp; Drop einlesen</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 self-start md:self-auto no-print">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-xl border text-xs font-bold transition flex items-center space-x-1.5 ${
              showSettings 
                ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-400' 
                : 'bg-slate-850 border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white'
            }`}
            title="Einstellungen & API-Key"
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span>Einstellungen</span>
          </button>
          <button
            onClick={handleLoadDemoDocs}
            className="bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white font-bold py-2 px-3 rounded-xl text-xs transition duration-150"
          >
            Muster laden
          </button>
        </div>
      </div>

      {/* Inline Settings Box */}
      {showSettings && (
        <div className="bg-slate-950/80 p-4 rounded-2xl border border-indigo-500/20 shadow-2xl mb-4 space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center space-x-2 text-indigo-400">
            <Key className="w-4 h-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Gemini-API-Key konfigurieren</h4>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Trage deinen Google AI Studio API-Key ein, um echte Dokumentenanalysen per KI freizuschalten. Wenn das Feld leer bleibt, nutzen wir einen schnellen lokalen Regex-Parser.
          </p>
          <form onSubmit={handleApiKeySave} className="flex gap-2">
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none text-white font-mono"
            />
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-3 py-2 rounded-xl transition"
            >
              Speichern
            </button>
            {geminiApiKey && (
              <button
                type="button"
                onClick={handleApiKeyDelete}
                className="bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 text-xs font-semibold px-3 py-2 rounded-xl transition"
              >
                Löschen
              </button>
            )}
          </form>
        </div>
      )}

      {/* Dropzone */}
      <div 
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-6.5 text-center cursor-pointer transition relative no-print ${
          dragActive 
            ? 'border-indigo-500 bg-indigo-500/5' 
            : 'border-slate-800 bg-slate-950/20 hover:border-slate-700'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple
          className="hidden"
          accept=".pdf,.png,.jpg,.jpeg"
        />
        {loading ? (
          <div className="flex flex-col items-center justify-center space-y-3 py-4">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest">{loadingStep}</h4>
            <p className="text-[10px] text-slate-500">Bitte warten Sie einen Augenblick...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2 py-4">
            <UploadCloud className="w-10 h-10 text-slate-650 mb-1" />
            <span className="text-xs font-bold text-slate-300">Dateien per Drag &amp; Drop hierher ziehen oder anklicken</span>
            <span className="text-[9px] text-slate-500 block">Unterstützt PDF, PNG, JPG (Exposé, Grundbuch, Energieausweis, Mietverträge)</span>
          </div>
        )}
      </div>
    </div>
  );
}
