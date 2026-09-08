'use client';

import React, { useState } from 'react';
import { PropertyInput } from '../utils/calculations';
import { ChevronDown, ChevronUp, Home, Percent } from 'lucide-react';

interface PropertyInputsProps {
  input: PropertyInput;
  onChange: (newInput: PropertyInput) => void;
  onSetDemo: () => void;
  onAddProperties?: (items: PropertyInput[]) => void;
  uploadedDocs: any[];
  setUploadedDocs: React.Dispatch<React.SetStateAction<any[]>>;
  marketRates?: { best: number; representative: number } | null;
}

export const PropertyInputs: React.FC<PropertyInputsProps> = ({ 
  input, 
  onChange, 
  onSetDemo, 
  onAddProperties,
  uploadedDocs,
  setUploadedDocs,
  marketRates
}) => {
  const [openSection, setOpenSection] = useState<number | null>(1);

  const toggleSection = (sectionId: number) => {
    setOpenSection(openSection === sectionId ? null : sectionId);
  };

  const handleInputChange = (field: keyof PropertyInput, value: any) => {
    let parsedValue = value;
    const stringFields: (keyof PropertyInput)[] = [
      'adresse', 'kappungsgrenze', 'objektTyp', 'zustand', 'energietraeger', 
      'einrichtung', 'heizungsart', 'bauweise', 'inventar', 'vermietungsstatus',
      'mietvertraege', 'denkmalschutz', 'sanierungsstand', 'modernisierungshistorie', 'afaTyp'
    ];
    if (!stringFields.includes(field)) {
      parsedValue = parseFloat(value) || 0;
    }

    // Auto-override standard land values and plot size for Helenenstraße
    let extraFields: Partial<PropertyInput> = {};
    if (field === 'adresse' && typeof value === 'string' && value.toLowerCase().includes('helenenstr')) {
      extraFields = {
        bodenrichtwert: 270,
        grundstuecksflaeche: 320
      };
    }

    // Objekttyp based wohneinheiten corrections
    if (field === 'objektTyp') {
      if (value === 'ETW' || value === 'EFH' || value === 'DHH') {
        extraFields.wohneinheiten = 1;
      } else if (value === 'ZFH') {
        extraFields.wohneinheiten = 2;
      } else if ((value === 'MFH' || value === 'MFH_AUFGETEILT' || value === 'WGH') && (input.wohneinheiten === undefined || input.wohneinheiten < 3)) {
        extraFields.wohneinheiten = 3;
      }
    }

    if (field === 'wohneinheiten') {
      const oType = input.objektTyp;
      if (oType === 'ETW' || oType === 'EFH' || oType === 'DHH') {
        parsedValue = 1;
      } else if (oType === 'ZFH') {
        parsedValue = 2;
      } else if (oType === 'MFH' || oType === 'MFH_AUFGETEILT' || oType === 'WGH') {
        if (parsedValue < 3) parsedValue = 3;
      }
    }

    onChange({
      ...input,
      [field]: parsedValue,
      ...extraFields
    });
  };

  return (
    <div className="space-y-4.5">

      {/* Collapsible Accordion Inputs */}
      <div className="space-y-3.5">
        
        {/* Section 1: Objekt-Stammdaten */}
        <div className="glass-card border border-slate-800/80 rounded-2xl overflow-hidden transition-all duration-300">
          <button
            type="button"
            onClick={() => toggleSection(1)}
            className="w-full flex items-center justify-between p-4 bg-slate-900/10 hover:bg-slate-900/30 transition text-left cursor-pointer"
          >
            <div className="flex items-center space-x-2.5">
              <div className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-400">
                <Home className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-200 uppercase tracking-widest">1. Objekt-Stammdaten &amp; Lage</span>
            </div>
            {openSection === 1 ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </button>
          
          {openSection === 1 && (
            <div className="p-4 border-t border-slate-900 space-y-4 animate-fadeIn">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Adresse</label>
                <input
                  type="text"
                  value={input.adresse}
                  onChange={(e) => handleInputChange('adresse', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition font-medium"
                  placeholder="Karl-Friedrich-Straße 76a, 44809 Bochum"
                />
              </div>

              <div className="grid grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Kaufpreis (€)">Kaufpreis (€)</label>
                  <input
                    type="number"
                    value={input.kaufpreis || ''}
                    onChange={(e) => handleInputChange('kaufpreis', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Sanierung (€)">Sanierung (€)</label>
                  <input
                    type="number"
                    value={input.sanierung || ''}
                    onChange={(e) => handleInputChange('sanierung', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Wert des beweglichen Zubehörs (z. B. Küche, Möbel)">Zubehör (€)</label>
                  <input
                    type="number"
                    value={input.wertZubehoer || 0}
                    onChange={(e) => handleInputChange('wertZubehoer', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center font-semibold"
                  />
                </div>
              </div>

              {/* Area fields including Nutzflaeche */}
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Wohnfläche (m²)">Wohnfl. (m²)</label>
                  <input
                    type="number"
                    value={input.flaeche || ''}
                    onChange={(e) => handleInputChange('flaeche', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Nutzfläche (m²)">Nutzfl. (m²)</label>
                  <input
                    type="number"
                    value={input.nutzflaeche || ''}
                    onChange={(e) => handleInputChange('nutzflaeche', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Baujahr</label>
                  <input
                    type="number"
                    value={input.baujahr || ''}
                    onChange={(e) => handleInputChange('baujahr', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Mietspiegel (€/m²)">Mietspiegel</label>
                  <input
                    type="number"
                    step="0.01"
                    value={input.mietspiegel || ''}
                    onChange={(e) => handleInputChange('mietspiegel', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                  />
                </div>
              </div>

              {/* Objekttyp and Zustand */}
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Objekttyp</label>
                  <select
                    value={input.objektTyp}
                    onChange={(e) => handleInputChange('objektTyp', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none"
                  >
                    <option value="ETW">Eigentumswohnung / WEG</option>
                    <option value="EFH">Einfamilienhaus</option>
                    <option value="DHH">Doppelhaushälfte</option>
                    <option value="ZFH">Zweifamilienhaus</option>
                    <option value="MFH">Mehrfamilienhaus (Alleineigentum)</option>
                    <option value="MFH_AUFGETEILT">aufgeteiltes Mehrfamilienhaus (WEG)</option>
                    <option value="WGH">Wohn- und Geschäftshaus</option>
                    <option value="GEW">Gewerbe</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Zustand</label>
                  <select
                    value={input.zustand}
                    onChange={(e) => handleInputChange('zustand', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none"
                  >
                    <option value="Erstbezug">Erstbezug</option>
                    <option value="Neuwertig">Neuwertig</option>
                    <option value="Gepflegt">Gepflegt</option>
                    <option value="Modernisierungsbedürftig">Modernisierungsbedürftig</option>
                    <option value="Sanierungsbedürftig">Sanierungsbedürftig</option>
                  </select>
                </div>
              </div>

              {/* New Fields: Status and Protections */}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[8.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">Vermietung</label>
                  <select
                    value={input.vermietungsstatus || 'vermietet'}
                    onChange={(e) => handleInputChange('vermietungsstatus', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-[11px] text-white focus:outline-none"
                  >
                    <option value="vermietet">Vermietet</option>
                    <option value="leerstehend">Leerstehend</option>
                    <option value="teilvermietet">Teilvermietet</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[8.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">Sanierungsstand</label>
                  <select
                    value={input.sanierungsstand || 'modernisiert'}
                    onChange={(e) => handleInputChange('sanierungsstand', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-[11px] text-white focus:outline-none"
                  >
                    <option value="saniert">Vollsaniert</option>
                    <option value="modernisiert">Modernisiert</option>
                    <option value="teilsaniert">Teilsaniert</option>
                    <option value="sanierungsbedürftig">Unrenoviert</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[8.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">Denkmal</label>
                  <select
                    value={input.denkmalschutz || 'kein'}
                    onChange={(e) => handleInputChange('denkmalschutz', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-[11px] text-white focus:outline-none"
                  >
                    <option value="kein">Kein Schutz</option>
                    <option value="Ensembleschutz">Ensembleschutz</option>
                    <option value="Einzeldenkmal">Einzeldenkmal</option>
                  </select>
                </div>
              </div>

              {/* Energy carrier and facilities */}
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Energieträger</label>
                  <select
                    value={input.energietraeger}
                    onChange={(e) => handleInputChange('energietraeger', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none"
                  >
                    <option value="Gas">Gas</option>
                    <option value="Öl">Öl</option>
                    <option value="Fernwärme">Fernwärme</option>
                    <option value="Strom / Wärmepumpe">Strom / Wärmepumpe</option>
                    <option value="Pellets">Pellets</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Einrichtung</label>
                  <select
                    value={input.einrichtung}
                    onChange={(e) => handleInputChange('einrichtung', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none"
                  >
                    <option value="Luxus">Luxus</option>
                    <option value="Gehoben">Gehoben</option>
                    <option value="Standard">Standard</option>
                    <option value="Einfach">Einfach</option>
                  </select>
                </div>
              </div>

              {/* Heating and construction details */}
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Heizungsart</label>
                  <select
                    value={input.heizungsart || 'Zentralheizung'}
                    onChange={(e) => handleInputChange('heizungsart', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none"
                  >
                    <option value="Zentralheizung">Zentralheizung</option>
                    <option value="Etagenheizung">Etagenheizung</option>
                    <option value="Fußbodenheizung">Fußbodenheizung</option>
                    <option value="Ofenheizung">Ofenheizung</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Bauweise</label>
                  <select
                    value={input.bauweise || 'Massivbauweise'}
                    onChange={(e) => handleInputChange('bauweise', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none"
                  >
                    <option value="Massivbauweise">Massivbauweise</option>
                    <option value="Fertighaus">Fertighaus</option>
                    <option value="Fachwerkhaus">Fachwerkhaus</option>
                    <option value="Holzhaus">Holzhaus</option>
                  </select>
                </div>
              </div>

              {/* Inventar and unit count */}
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Inventar</label>
                  <select
                    value={input.inventar || 'Keines'}
                    onChange={(e) => handleInputChange('inventar', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none"
                  >
                    <option value="Keines">Keines</option>
                    <option value="Einbauküche (EBK)">Einbauküche (EBK)</option>
                    <option value="Teilmöbliert">Teilmöbliert</option>
                    <option value="Vollmöbliert">Vollmöbliert</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Anzahl der Wohneinheiten (WE)">Wohneinheiten (WE)</label>
                  <input
                    type="number"
                    value={input.wohneinheiten || ''}
                    onChange={(e) => handleInputChange('wohneinheiten', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Energiebedarf (kWh/(m²a))">Energiebedarf</label>
                  <input
                    type="number"
                    value={input.energiebedarf || ''}
                    onChange={(e) => handleInputChange('energiebedarf', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none text-center"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Grundstücksfläche (m²)">Grundstück (m²)</label>
                  <input
                    type="number"
                    value={input.grundstuecksflaeche || ''}
                    onChange={(e) => handleInputChange('grundstuecksflaeche', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none text-center"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Bodenrichtwert (€/m²)">Bodenrichtwert</label>
                  <input
                    type="number"
                    value={input.bodenrichtwert || ''}
                    onChange={(e) => handleInputChange('bodenrichtwert', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none text-center"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Modernisierungshistorie</label>
                <textarea
                  value={input.modernisierungshistorie || ''}
                  onChange={(e) => handleInputChange('modernisierungshistorie', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-1.5 px-3 text-xs text-white focus:outline-none h-12 font-medium leading-relaxed resize-none"
                  placeholder="Z.B. 2018: Neue Heizung, 2021: Bäder renoviert"
                />
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Finanzen, Einnahmen & Kosten */}
        <div className="glass-card border border-slate-800/80 rounded-2xl overflow-hidden transition-all duration-300">
          <button
            type="button"
            onClick={() => toggleSection(2)}
            className="w-full flex items-center justify-between p-4 bg-slate-900/10 hover:bg-slate-900/30 transition text-left cursor-pointer"
          >
            <div className="flex items-center space-x-2.5">
              <div className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-400">
                <Percent className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-200 uppercase tracking-widest">2. Finanzen, Einnahmen &amp; Kosten</span>
            </div>
            {openSection === 2 ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </button>
          
          {openSection === 2 && (
            <div className="p-4 border-t border-slate-900 space-y-5 animate-fadeIn">
              {/* Subdivision 1: Kaufnebenkosten & Steuern */}
              <div className="space-y-2">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Kaufnebenkosten &amp; Steuern</span>
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Notar / Gericht (%)">Notar (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.notar || ''}
                      onChange={(e) => handleInputChange('notar', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Grunderwerbsteuer (%)">Grunderw. (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.grunderwerb || ''}
                      onChange={(e) => handleInputChange('grunderwerb', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Maklerprovision (%)">Makler (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.makler || ''}
                      onChange={(e) => handleInputChange('makler', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 mt-2">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Steuersatz (%)">Steuersatz (%)</label>
                    <input
                      type="number"
                      value={input.steuersatz || ''}
                      onChange={(e) => handleInputChange('steuersatz', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1.5 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Kappungsgrenze (%)">Kappungsgr. (%)</label>
                    <input
                      type="number"
                      value={input.kappungsgrenze || ''}
                      onChange={(e) => handleInputChange('kappungsgrenze', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1.5 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="AfA-Typ">AfA-Typ</label>
                    <select
                      value={input.afaTyp || 'linear'}
                      onChange={(e) => handleInputChange('afaTyp', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none"
                    >
                      <option value="linear">Linear (Std.)</option>
                      <option value="sonder">5% Sonder-AfA</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Ziel-Nettorendite (% p.a.)">Ziel-Rendite (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={input.targetNettorendite !== undefined ? input.targetNettorendite : 4.0}
                      onChange={(e) => handleInputChange('targetNettorendite', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-1.5 text-xs text-indigo-300 focus:outline-none text-center font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Subdivision 2: Finanzierung & Tilgung */}
              <div className="space-y-2 border-t border-slate-900 pt-3.5">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Finanzierung &amp; Tilgung</span>
                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Eigenkapital (€)">EK (€)</label>
                    <input
                      type="number"
                      value={input.eigenkapital || 0}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        const pct = input.kaufpreis > 0 ? (val / input.kaufpreis) * 100 : 0;
                        onChange({
                          ...input,
                          eigenkapital: val,
                          ekAnteilPercent: parseFloat(pct.toFixed(2))
                        });
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Eigenkapital-Anteil (% vom Kaufpreis, max 20%)">EK-Anteil (%)</label>
                    <input
                      type="number"
                      max="20"
                      min="0"
                      step="0.1"
                      value={input.ekAnteilPercent !== undefined ? input.ekAnteilPercent : (input.kaufpreis > 0 ? parseFloat(((input.eigenkapital / input.kaufpreis) * 100).toFixed(2)) : 10)}
                      onChange={(e) => {
                        let pct = parseFloat(e.target.value) || 0;
                        if (pct > 20) pct = 20;
                        if (pct < 0) pct = 0;
                        onChange({
                          ...input,
                          ekAnteilPercent: pct,
                          eigenkapital: Math.round(input.kaufpreis * (pct / 100))
                        });
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Sollzins % p.a.">Zins (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.zins || ''}
                      onChange={(e) => handleInputChange('zins', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Tilgung % p.a.">Tilgung (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.tilgung || ''}
                      onChange={(e) => handleInputChange('tilgung', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Sollzinsbindung (Jahre)">Zinsbindung</label>
                    <select
                      value={input.zinsbindung || 10}
                      onChange={(e) => handleInputChange('zinsbindung', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none"
                    >
                      <option value="5">5 Jahre</option>
                      <option value="10">10 Jahre</option>
                      <option value="15">15 Jahre</option>
                      <option value="20">20 Jahre</option>
                      <option value="30">30 Jahre</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Sondertilgung % p.a.">Sondertilgung (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={input.sondertilgung || 0}
                      onChange={(e) => handleInputChange('sondertilgung', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Anschlusszins % p.a.">Anschlussz. (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.anschlusszins || 4.0}
                      onChange={(e) => handleInputChange('anschlusszins', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                </div>

                {marketRates && (
                  <div className="flex justify-between items-center text-[9px] bg-indigo-950/10 border border-indigo-900/10 p-2.5 rounded-xl my-1.5 no-print">
                    <span className="text-slate-400 font-medium">Aktuelle Bauzinsen (Interhyp):</span>
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => handleInputChange('zins', marketRates.best)}
                        className="text-emerald-400 hover:text-emerald-350 font-bold bg-emerald-500/5 hover:bg-emerald-500/10 px-2 py-0.5 rounded transition"
                        title="Als Zins übernehmen"
                      >
                        Best: {marketRates.best.toFixed(2)}%
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInputChange('zins', marketRates.representative)}
                        className="text-indigo-400 hover:text-indigo-350 font-bold bg-indigo-500/5 hover:bg-indigo-500/10 px-2 py-0.5 rounded transition"
                        title="Als Zins übernehmen"
                      >
                        Ø: {marketRates.representative.toFixed(2)}%
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Subdivision 3: Einnahmen & Laufende Kosten (Vermieter) */}
              <div className="space-y-2 border-t border-slate-900 pt-3.5">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Einnahmen &amp; Laufende Kosten (Vermieter)</span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Ist-Miete pro m² (€)">Ist-Miete/m² (€)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.mieteM2 || ''}
                      onChange={(e) => handleInputChange('mieteM2', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none text-center font-bold text-indigo-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Hausgeld (€/mtl.)">Hausgeld (€/mtl.)</label>
                    <input
                      type="number"
                      value={input.hausgeld !== undefined ? input.hausgeld : Math.round(input.flaeche * 3.5)}
                      onChange={(e) => handleInputChange('hausgeld', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none text-center font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Verwaltung (€/mtl.)">Verwaltung (€)</label>
                    <input
                      type="number"
                      value={input.verwaltung !== undefined ? input.verwaltung : Math.round(input.wohneinheiten * 30)}
                      onChange={(e) => handleInputChange('verwaltung', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Nicht umlagefähiges Hausgeld (€/mtl.)">Nicht-umlegb. (€)</label>
                    <input
                      type="number"
                      value={input.nichtUmlagefaehig !== undefined ? input.nichtUmlagefaehig : Math.round(input.flaeche * 0.8)}
                      onChange={(e) => handleInputChange('nichtUmlagefaehig', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Mietausfallwagnis (%)">Mietausfall (%)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={input.mietausfallwagnis !== undefined ? input.mietausfallwagnis : 2.0}
                      onChange={(e) => handleInputChange('mietausfallwagnis', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-2 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Sonstige Betriebskosten (€/mtl.)">Sonstige Betriebskosten (€/mtl.)</label>
                    <input
                      type="number"
                      value={input.sonstigeBetriebskosten !== undefined ? input.sonstigeBetriebskosten : Math.round(input.flaeche * 0.5)}
                      onChange={(e) => handleInputChange('sonstigeBetriebskosten', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                </div>
              </div>

              {/* Subdivision 4: Warm-Nebenkosten (Eigennutzung) */}
              <div className="space-y-2 border-t border-slate-900 pt-3.5">
                <span className="text-[9px] font-bold text-rose-400 uppercase tracking-widest block">Warm-Nebenkosten (Eigennutzung)</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Schmutzwassergebühr (€ mtl.)">Schmutzwasser</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.schmutzwasser !== undefined ? input.schmutzwasser : 10.29}
                      onChange={(e) => handleInputChange('schmutzwasser', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Niederschlagswassergebühr (€ mtl.)">Niederschlag</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.niederschlagswasser !== undefined ? input.niederschlagswasser : 4.77}
                      onChange={(e) => handleInputChange('niederschlagswasser', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Grundsteuer (€ mtl.)">Grundsteuer</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.grundsteuer !== undefined ? input.grundsteuer : 105.08}
                      onChange={(e) => handleInputChange('grundsteuer', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Abfallentsorgung & Straßenreinigung (€ mtl.)">Abfall</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.abfallentsorgung !== undefined ? input.abfallentsorgung : 23.00}
                      onChange={(e) => handleInputChange('abfallentsorgung', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-2">
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Heizung (€ mtl.)">Heizung</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.heizung !== undefined ? input.heizung : 104.88}
                      onChange={(e) => handleInputChange('heizung', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Wasser (€ mtl.)">Wasser</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.wasser !== undefined ? input.wasser : 41.22}
                      onChange={(e) => handleInputChange('wasser', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Strom (€ mtl.)">Strom</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.strom !== undefined ? input.strom : 75.00}
                      onChange={(e) => handleInputChange('strom', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-1 truncate" title="Versicherung (€ mtl.)">Versicherung</label>
                    <input
                      type="number"
                      step="0.01"
                      value={input.versicherung !== undefined ? input.versicherung : 50.09}
                      onChange={(e) => handleInputChange('versicherung', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-1 text-xs text-white focus:outline-none text-center"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
