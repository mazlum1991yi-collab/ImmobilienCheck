'use client';

import React, { useState, useRef } from 'react';
import { PropertyInput } from '../utils/calculations';
import { extractTextFromPdf, parseTextLocally, analyzeTextWithGemini } from '../utils/pdfParser';
import { useAuth } from '../context/AuthContext';
import { FileUp, Key, Settings, Loader2, Info } from 'lucide-react';

interface PropertyInputsProps {
  input: PropertyInput;
  onChange: (newInput: PropertyInput) => void;
  onSetDemo: () => void;
}

export const PropertyInputs: React.FC<PropertyInputsProps> = ({ input, onChange, onSetDemo }) => {
  const { geminiApiKey, saveApiKey, deleteApiKey } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(geminiApiKey);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (field: keyof PropertyInput, value: any) => {
    let parsedValue = value;
    const stringFields: (keyof PropertyInput)[] = [
      'adresse', 'kappungsgrenze', 'objektTyp', 'zustand', 'energietraeger', 
      'einrichtung', 'heizungsart', 'bauweise', 'inventar'
    ];
    if (!stringFields.includes(field)) {
      parsedValue = parseFloat(value) || 0;
    }
    onChange({
      ...input,
      [field]: parsedValue,
    });
  };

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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('Bitte lade eine gültige PDF-Datei hoch!');
      return;
    }

    setLoading(true);
    try {
      setLoadingStep('Text wird extrahiert... (PDF.js)');
      const text = await extractTextFromPdf(file);

      let extractedData: Partial<PropertyInput>;
      if (geminiApiKey) {
        setLoadingStep('KI-Analyse läuft... (Google Gemini)');
        try {
          extractedData = await analyzeTextWithGemini(geminiApiKey, text);
          alert('KI-Analyse erfolgreich! Kennzahlen wurden in das Formular eingetragen.');
        } catch (apiErr: any) {
          console.warn('API connection failed, falling back to local regex parsing:', apiErr);
          extractedData = parseTextLocally(text);
          alert(`Hinweis zur Verbindung:\nDa der Google API-Key nicht verifiziert werden konnte, wurden die PDF-Daten lokal in deinem Browser ausgewertet.`);
        }
      } else {
        setLoadingStep('Verarbeite lokal... (Regex Fallback)');
        await new Promise((resolve) => setTimeout(resolve, 800));
        extractedData = parseTextLocally(text);
        alert('Kein Gemini API-Key hinterlegt. Die PDF-Daten wurden lokal ausgewertet. Trage für präzisere Ergebnisse oben rechts einen Gemini-Schlüssel ein.');
      }

      const mergedInput: PropertyInput = {
        ...input,
        ...extractedData,
      } as PropertyInput;

      onChange(mergedInput);
    } catch (err: any) {
      console.error(err);
      alert('Fehler bei der Dokumentenanalyse:\n' + err.message);
    } finally {
      setLoading(false);
      setLoadingStep('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4.5">
      {/* 3-Column Equal Grid for buttons to prevent overflow */}
      <div className="flex flex-col gap-4 bg-slate-900/40 p-4.5 rounded-2xl border border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-indigo-600/10 rounded-xl border border-indigo-500/20 text-indigo-400 shrink-0">
            <FileUp className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">PDF-Exposé einlesen</h4>
            <p className="text-[10px] text-slate-500 mt-0.5">Kennzahlen per KI automatisch eintragen</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="bg-slate-850 hover:bg-slate-800 border border-slate-755 hover:border-slate-700 text-slate-300 hover:text-white transition duration-150 text-[10.5px] font-bold py-2 rounded-xl flex items-center justify-center space-x-1"
          >
            <Settings className="w-3.5 h-3.5 shrink-0" />
            <span>Settings</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".pdf"
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-xl text-[10.5px] transition duration-150 flex items-center justify-center space-x-1 shadow-md shadow-indigo-600/10"
          >
            <span>PDF laden</span>
          </button>

          <button
            onClick={onSetDemo}
            className="bg-slate-850 hover:bg-slate-800 border border-slate-755 hover:border-slate-700 text-slate-200 hover:text-white font-bold py-2 rounded-xl text-[10.5px] transition duration-150"
          >
            Muster laden
          </button>
        </div>
      </div>

      {/* Settings Modal Inline Block */}
      {showSettings && (
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-indigo-500/20 shadow-xl space-y-3">
          <div className="flex items-center space-x-2 text-indigo-400">
            <Key className="w-4 h-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Gemini-Einstellungen</h4>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Für echte KI-Analysen trage deinen Google AI Studio API-Key ein. Die Verarbeitung erfolgt vollständig clientseitig im Browser. Falls leer, nutzen wir einen Regex-Parser.
          </p>
          <form onSubmit={handleApiKeySave} className="flex gap-2">
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white font-mono"
            />
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-2 rounded-xl"
            >
              Speichern
            </button>
            {geminiApiKey && (
              <button
                type="button"
                onClick={handleApiKeyDelete}
                className="bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 text-xs font-semibold px-3 py-2 rounded-xl"
              >
                Löschen
              </button>
            )}
          </form>
        </div>
      )}

      {/* Inputs form reorganized in a 2-column grid layout for desktop balance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* 1. Objekt-Stammdaten - takes 2 columns width */}
        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-3.5 sm:col-span-2">
          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">1. Objekt-Stammdaten</h3>
          
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Adresse</label>
            <input
              type="text"
              value={input.adresse}
              onChange={(e) => handleInputChange('adresse', e.target.value)}
              className="w-full bg-slate-950/85 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
              placeholder="Karl-Friedrich-Straße 76a, 44809 Bochum"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Kaufpreis (€)</label>
              <input
                type="number"
                value={input.kaufpreis || ''}
                onChange={(e) => handleInputChange('kaufpreis', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Sanierung (€)</label>
              <input
                type="number"
                value={input.sanierung || ''}
                onChange={(e) => handleInputChange('sanierung', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Wohnfläche (m²)">Fläche (m²)</label>
              <input
                type="number"
                value={input.flaeche || ''}
                onChange={(e) => handleInputChange('flaeche', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Baujahr">Baujahr</label>
              <input
                type="number"
                value={input.baujahr || ''}
                onChange={(e) => handleInputChange('baujahr', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Mietspiegel (€/m²)">Mietspiegel</label>
              <input
                type="number"
                step="0.1"
                value={input.mietspiegel || ''}
                onChange={(e) => handleInputChange('mietspiegel', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
          </div>

          {/* New descriptive features drop-downs (MFH, Zustand, Energieträger, Einrichtung) */}
          <div className="border-t border-slate-850 pt-3.5 grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Objekttyp</label>
              <select
                value={input.objektTyp}
                onChange={(e) => handleInputChange('objektTyp', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
              >
                <option value="MFH">Mehrfamilienhaus (MFH)</option>
                <option value="ETW">Eigentumswohnung (ETW)</option>
                <option value="EFH">Einfamilienhaus (EFH)</option>
                <option value="DHH">Doppelhaushälfte (DHH)</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Zustand</label>
              <select
                value={input.zustand}
                onChange={(e) => handleInputChange('zustand', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
              >
                <option value="Erstbezug">Erstbezug</option>
                <option value="Saniert">Saniert</option>
                <option value="Gepflegt">Gepflegt</option>
                <option value="Modernisierungsbedürftig">Modernisierungsbedürftig</option>
                <option value="Sanierungsbedürftig">Sanierungsbedürftig</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Energieträger</label>
              <select
                value={input.energietraeger}
                onChange={(e) => handleInputChange('energietraeger', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
              >
                <option value="Gas">Gasheizung</option>
                <option value="Heizöl">Ölheizung</option>
                <option value="Fernwärme">Fernwärme</option>
                <option value="Wärmepumpe">Wärmepumpe</option>
                <option value="Pellet">Holzpellets</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Einrichtung</label>
              <select
                value={input.einrichtung}
                onChange={(e) => handleInputChange('einrichtung', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
              >
                <option value="Standard">Standard</option>
                <option value="Gehoben">Gehoben</option>
                <option value="Luxus">Luxus</option>
                <option value="Einfach">Einfach</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Heizungsart</label>
              <select
                value={input.heizungsart}
                onChange={(e) => handleInputChange('heizungsart', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
              >
                <option value="Zentralheizung">Zentralheizung</option>
                <option value="Etagenheizung">Etagenheizung</option>
                <option value="Fußbodenheizung">Fußbodenheizung</option>
                <option value="Einzelöfen">Einzelöfen</option>
                <option value="Fernwärme-Station">Fernwärme-Station</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Bauweise</label>
              <select
                value={input.bauweise}
                onChange={(e) => handleInputChange('bauweise', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
              >
                <option value="Massivbauweise">Massivbauweise</option>
                <option value="Leichtbauweise">Leichtbauweise</option>
                <option value="Fertigteilbauweise">Fertigteilbauweise</option>
                <option value="Fachwerkbauweise">Fachwerkbauweise</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Inventar</label>
              <select
                value={input.inventar}
                onChange={(e) => handleInputChange('inventar', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
              >
                <option value="Keines">Keines</option>
                <option value="Einbauküche (EBK)">Einbauküche (EBK)</option>
                <option value="Teilmöbliert">Teilmöbliert</option>
                <option value="Vollmöbliert">Vollmöbliert</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Wohneinheiten (WE)</label>
              <input
                type="number"
                value={input.wohneinheiten || ''}
                onChange={(e) => handleInputChange('wohneinheiten', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Energiebedarf (kWh/(m²a))</label>
              <input
                type="number"
                value={input.energiebedarf || ''}
                onChange={(e) => handleInputChange('energiebedarf', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
          </div>
        </div>

        {/* 2. Kaufnebenkosten - takes 1 column width */}
        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-3">
          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">2. Kaufnebenkosten (%)</h3>
          
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Notar / Gericht (%)">Notar (%)</label>
              <input
                type="number"
                step="0.01"
                value={input.notar || ''}
                onChange={(e) => handleInputChange('notar', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Grunderwerbsteuer (%)">Grunderw. (%)</label>
              <input
                type="number"
                step="0.01"
                value={input.grunderwerb || ''}
                onChange={(e) => handleInputChange('grunderwerb', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Maklerprovision (%)">Makler (%)</label>
              <input
                type="number"
                step="0.01"
                value={input.makler || ''}
                onChange={(e) => handleInputChange('makler', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
          </div>
        </div>

        {/* 3. Finanzierung - takes 1 column width */}
        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-3">
          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">3. Finanzierung</h3>
          
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Eigenkapital (€)">EK (€)</label>
              <input
                type="number"
                value={input.eigenkapital || ''}
                onChange={(e) => handleInputChange('eigenkapital', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Sollzins % p.a.">Zins (%)</label>
              <input
                type="number"
                step="0.01"
                value={input.zins || ''}
                onChange={(e) => handleInputChange('zins', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Tilgung % p.a.">Tilgung (%)</label>
              <input
                type="number"
                step="0.01"
                value={input.tilgung || ''}
                onChange={(e) => handleInputChange('tilgung', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
          </div>
          <p className="text-[9px] text-slate-500 leading-normal mt-2.5">
            * Hinweis: Nebenkosten werden standardmäßig aus Eigenleistung gezahlt. Das Darlehen finanziert nur Kaufpreis + Sanierung abzüglich Eigenkapital.
          </p>
        </div>

        {/* 4. Einnahmen & Bewirtschaftung - takes 1 column width */}
        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-3">
          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">4. Erträge & Bewirtschaftung</h3>
          
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Miete pro m² (€)">Miete / m² (€)</label>
              <input
                type="number"
                step="0.01"
                value={input.mieteM2 || ''}
                onChange={(e) => handleInputChange('mieteM2', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Persönlicher Steuersatz (%)">Steuersatz (%)</label>
              <input
                type="number"
                value={input.steuersatz || ''}
                onChange={(e) => handleInputChange('steuersatz', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Hausgeld / Bewirtschaftungskosten p.a. (€)">Hausgeld / Bewirt. p.a. (€)</label>
              <input
                type="number"
                value={input.bewirtschaftung || ''}
                onChange={(e) => handleInputChange('bewirtschaftung', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
          </div>
        </div>

        {/* 5. Kaufpreisaufteilung - takes 1 column width */}
        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-3">
          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">5. Kaufpreisaufteilung</h3>
          
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Grundstücksfläche (m²)">Grundstück (m²)</label>
              <input
                type="number"
                value={input.grundstuecksflaeche || ''}
                onChange={(e) => handleInputChange('grundstuecksflaeche', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Bodenrichtwert (€/m²)">Richtwert (€/m²)</label>
              <input
                type="number"
                value={input.bodenrichtwert || ''}
                onChange={(e) => handleInputChange('bodenrichtwert', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium text-center"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Drag & Drop Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
          <h3 className="text-lg font-bold text-white tracking-wide">{loadingStep}</h3>
          <p className="text-xs text-slate-400">Dieser Vorgang dauert in der Regel 2-5 Sekunden.</p>
        </div>
      )}
    </div>
  );
};
