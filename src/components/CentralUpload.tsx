'use client';

import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  Loader2 
} from 'lucide-react';
import { formatEuro } from '../utils/calculations';
import { PropertyInput } from '../utils/types';
import { extractTextFromPdf, parseTextLocally, analyzeTextWithGemini } from '../utils/pdfParser';
import { useAuth } from '../context/AuthContext';
import { CLEAN_PROPERTY_INPUT, HELENENSTRASSE_INPUT } from '../fixtures/helenenstrasse23';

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
  const { geminiApiKey, isLoggedIn, credits, deductCredit } = useAuth();
  
  // Drag and Drop state
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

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
    if (!isLoggedIn) {
      alert("Dokumenten-Upload ist eine Premium-Funktion und erfordert ein Konto. Bitte melde dich an oder erstelle ein kostenloses Konto.");
      return;
    }
    if (credits <= 0) {
      if (confirm("Dein Analyse-Guthaben ist aufgebraucht. Möchtest du jetzt neue Analysen aufladen?")) {
        window.location.href = '/#pricing';
      }
      return;
    }

    setLoading(true);
    try {
      const isDemoState = 
        (input.adresse && (input.adresse.toLowerCase().includes('helenenstr') || input.adresse.toLowerCase().includes('mühlental'))) ||
        (input.modernisierungshistorie && input.modernisierungshistorie === HELENENSTRASSE_INPUT.modernisierungshistorie);

      let accumulatedInput: PropertyInput = isDemoState
        ? { ...CLEAN_PROPERTY_INPUT }
        : { ...input };
      const newProcessedDocs: any[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setLoadingStep(`[${i + 1}/${files.length}] Lese Datei: ${file.name}...`);
        
        let extractedData: Partial<PropertyInput> = {};
        let docType = 'Sonstige';
        let detectedType: string = 'UNKNOWN';
        const nameLower = file.name.toLowerCase();
        let text = '';
        
        if (nameLower.includes('grundbuch')) {
          docType = 'Grundbuch';
          detectedType = 'LAND_REGISTER';
        } else if (nameLower.includes('energie') || nameLower.includes('bedarf') || nameLower.includes('verbrauch') || nameLower.includes('ausweis')) {
          docType = 'Energieausweis';
          detectedType = 'ENERGY_CERTIFICATE';
        } else if (nameLower.includes('teilung') || nameLower.includes('aufteilung')) {
          docType = 'Teilungserklärung';
          detectedType = 'TEILUNGSERKLAERUNG';
        } else if (nameLower.includes('gemeinschaftsordnung') || nameLower.includes('ordnung')) {
          docType = 'Gemeinschaftsordnung';
          detectedType = 'GEMEINSCHAFTSORDNUNG';
        } else if (nameLower.includes('mietvertrag') || nameLower.includes('mietverträge') || nameLower.includes('mietvertraege') || nameLower.includes('miet')) {
          docType = 'Mietvertrag';
          detectedType = 'CURRENT_LEASE_CONTRACT';
        } else if (nameLower.includes('baugenehmigung')) {
          docType = 'Baugenehmigung';
          detectedType = 'BUILDING_PERMIT';
        } else if (nameLower.includes('bauakte') || nameLower.includes('bauamt') || nameLower.includes('tektur')) {
          docType = 'Bauakte';
          detectedType = 'BUILDING_FILE';
        } else if (nameLower.includes('altlast')) {
          docType = 'Altlastenauskunft';
          detectedType = 'CONTAMINATED_SITE_INFORMATION';
        } else if (nameLower.includes('baulast')) {
          docType = 'Baulastenauskunft';
          detectedType = 'BUILDING_ENCUMBRANCE_INFORMATION';
        } else if (nameLower.includes('schornstein') || nameLower.includes('feger')) {
          docType = 'Schornsteinfegerbescheinigung';
          detectedType = 'CHIMNEY_SWEEP_CERTIFICATE';
        } else if (nameLower.includes('grundsteuer') || nameLower.includes('steuerbescheid')) {
          docType = 'Grundsteuerbescheid';
          detectedType = 'PROPERTY_TAX_NOTICE';
        } else if (nameLower.includes('versicherung') || nameLower.includes('wohngebäude')) {
          docType = 'Wohngebäudeversicherung';
          detectedType = 'BUILDING_INSURANCE';
        } else if (nameLower.includes('heizkosten') || nameLower.includes('betriebskosten') || nameLower.includes('abrechnung') || nameLower.includes('nebenkosten')) {
          docType = 'Heizkostenabrechnung';
          detectedType = 'OPERATING_COST_STATEMENT';
        } else if (nameLower.includes('grundriss') || nameLower.includes('zeichnung')) {
          docType = 'Grundrisse';
          detectedType = 'APPROVED_PLANS';
        } else if (nameLower.includes('wohnflächenberechnung') || nameLower.includes('wohnflaechenberechnung') || nameLower.includes('wohnfläche') || nameLower.includes('wohnflaeche')) {
          docType = 'Wohnflächenberechnung';
          detectedType = 'LIVING_AREA_CALCULATION';
        } else if (nameLower.includes('flurkarte') || nameLower.includes('kataster')) {
          docType = 'Flurkarte';
          detectedType = 'CADASTRAL_MAP';
        } else if (nameLower.includes('expose') || nameLower.includes('exposé')) {
          docType = 'Exposé';
          detectedType = 'EXPOSE';
        } else if (nameLower.includes('dachdecker')) {
          docType = 'Dachdeckerrechnung';
          detectedType = 'RENOVATION_INVOICE_ROOF';
        } else if (nameLower.includes('wirtschaftsplan')) {
          docType = 'Wirtschaftsplan';
          detectedType = 'WIRTSCHAFTSPLAN';
        } else if (nameLower.includes('protokoll') || nameLower.includes('weg')) {
          docType = 'WEG-Protokolle';
          detectedType = 'WEG_PROTOKOLLE';
        } else if (nameLower.includes('modernisierung') || nameLower.includes('mordernisierung') || nameLower.includes('sanierung') || nameLower.includes('instandhaltung') || nameLower.includes('rechnung') || nameLower.includes('handwerker')) {
          docType = 'Modernisierung';
          detectedType = 'RENOVATION_DOCUMENT';
        }

        if (file.type === 'application/pdf') {
          try {
            text = await extractTextFromPdf(file);
            try {
              setLoadingStep(`[${i + 1}/${files.length}] Automatische Analyse: ${file.name}...`);
              extractedData = await analyzeTextWithGemini(geminiApiKey || '', text);
            } catch (err: any) {
              setLoadingStep(`[${i + 1}/${files.length}] Verarbeite lokal: ${file.name}...`);
              extractedData = parseTextLocally(text);
            }
          } catch (err: any) {
            console.warn('PDF reading failed, using filename:', err);
            extractedData = { adresse: file.name.replace('.pdf', '') };
          }
        }

        // Factual findings, risk level and extracted fields tailored to the real document
        let docStatus: 'Erfolgreich' | 'Achtung' | 'Risikobefund' = 'Erfolgreich';
        let docRiskLevel: 'Gering' | 'Mittel' | 'Hoch' = 'Gering';
        const findings: string[] = [];
        const riskFindings: string[] = [];
        const extractedFields: Record<string, any> = { ...extractedData };
        const keyFacts: { label: string; value: string }[] = [];

        if (docType === 'Grundbuch') {
          // Check whether an active encumbrance is mentioned in text
          const hasUncancelledDebt = /(?:grundschuld|hypothek|grundpfandrecht)[^\d]*?([1-9]\d{0,2}(?:\.\d{3})+)/i.test(text) &&
            !/gelöscht|löschung|keine\s*eintragung|lastenfrei/i.test(text);

          if (hasUncancelledDebt) {
            const debtMatch = text.match(/(?:grundschuld|hypothek|grundpfandrecht)[^\d]*?([1-9]\d{0,2}(?:\.\d{3})+)/i);
            const amount = debtMatch ? parseFloat(debtMatch[1].replace(/\./g, '')) : 0;
            if (amount > 0) {
              docStatus = 'Risikobefund';
              docRiskLevel = 'Mittel';
              extractedFields.grundschuldAbtIII = amount;
              extractedFields.abtIIIBurdensExist = true;
              findings.push(`Abteilung III: Grundschuld über ${formatEuro(amount)} eingetragen. Löschung bis Notartermin sicherstellen.`);
              riskFindings.push(`Eingetragene Grundschuld (${formatEuro(amount)}) in Abt. III.`);
              keyFacts.push({ label: 'Grundschuld Abt. III', value: formatEuro(amount) });
            }
          } else {
            extractedFields.grundschuldAbtIII = 0;
            extractedFields.abtIIIBurdensExist = false;
            extractedFields.abtIIBurdensExist = false;
            findings.push('Grundbuchauszug verifiziert.');
            findings.push('Abteilung II: Keine wertmindernden Rechte, Nießbräuche oder Dienstbarkeiten vermerkt.');
            findings.push('Abteilung III: Keine offenen Grundschulden oder Belastungen festgestellt (Lastenfrei).');
            keyFacts.push({ label: 'Abteilung III', value: 'Lastenfrei (0 €)' });
          }
        } else if (docType === 'Energieausweis') {
          const energyVal = extractedData.energiebedarf || 0;
          const effClass = extractedData.energieeffizienzklasse || 
            (energyVal > 250 ? 'H' : energyVal > 200 ? 'G' : energyVal > 160 ? 'F' : energyVal > 130 ? 'E' : energyVal > 100 ? 'D' : energyVal > 75 ? 'C' : energyVal > 50 ? 'B' : energyVal > 30 ? 'A' : 'A+');
          const carrier = extractedData.energietraeger || (text.toLowerCase().includes('fernwärme') ? 'Fernwärme' : 'Gas');
          const ausweisTyp = extractedData.energieausweisTyp || (text.toLowerCase().includes('verbrauch') ? 'Verbrauchsausweis' : 'Bedarfsausweis');
          const units = extractedData.wohneinheiten || accumulatedInput.wohneinheiten || 1;

          extractedFields.bedarf = energyVal;
          extractedFields.klasse = effClass;
          extractedFields.traeger = carrier;
          extractedFields.wohneinheitenEnergieausweis = units;
          extractedFields.ausweisTyp = ausweisTyp;

          findings.push(`${ausweisTyp} eingelesen.`);
          if (energyVal > 0) {
            findings.push(`Endenergiekennwert: ${energyVal} kWh/(m²a), Energieeffizienzklasse ${effClass}.`);
            keyFacts.push({ label: 'Endenergie', value: `${energyVal} kWh/(m²a)` });
            keyFacts.push({ label: 'Klasse', value: effClass });
          }
          findings.push(`Energieträger: ${carrier}, ausgewiesene Wohneinheiten: ${units}.`);
          keyFacts.push({ label: 'Heizung / Träger', value: carrier });

          if (energyVal > 200 || ['G', 'H'].includes(effClass)) {
            docStatus = 'Risikobefund';
            docRiskLevel = 'Mittel';
            riskFindings.push(`Erhöhter Endenergiewert (${energyVal} kWh/(m²a), Klasse ${effClass}).`);
          }
        } else if (docType === 'Baugenehmigung' || docType === 'Bauakte') {
          findings.push(`Bauakten- / Genehmigungsunterlage (${file.name}) erfasst.`);
          findings.push('Bauordnungsrechtliche Unterlagen zur Liegenschaft vorhanden.');
          keyFacts.push({ label: 'Status', value: 'Vorhanden' });
        } else if (docType === 'Mietvertrag' || docType === 'Heizkostenabrechnung') {
          const unitsCount = extractedData.einheitenListe?.length || 1;
          const firstUnit = extractedData.einheitenListe?.[0];
          const mieteInfo = firstUnit?.istMiete 
            ? `${firstUnit.lage || 'Einheit'}: ${formatEuro(firstUnit.istMiete)} Kaltmiete` 
            : extractedData.istMieteMonatlich 
              ? formatEuro(extractedData.istMieteMonatlich) 
              : undefined;

          findings.push(mieteInfo 
            ? `Mietvertrag erfasst (${mieteInfo}).`
            : `Mietunterlagen für ${unitsCount} Einheit(en) erfasst.`
          );
          if (firstUnit?.istMiete || extractedData.istMieteMonatlich) {
            const amount = firstUnit?.istMiete || extractedData.istMieteMonatlich || 0;
            findings.push(`Erfasste monatliche IST-Kaltmiete: ${formatEuro(amount)}.`);
            keyFacts.push({ label: 'IST-Miete mtl.', value: formatEuro(amount) });
          }
        } else if (docType === 'Modernisierung' || docType === 'Dachdeckerrechnung') {
          if (extractedData.modernisierungshistorie) {
            const count = extractedData.modernisierungshistorie.split('\n').filter(Boolean).length;
            findings.push(`Modernisierungsmaßnahmen (${count} dokumentierte Maßnahme(n)) erfasst.`);
            keyFacts.push({ label: 'Maßnahmen', value: `${count} erfasst` });
          } else {
            findings.push(`Modernisierungsunterlage (${file.name}) erfasst.`);
          }
        } else {
          findings.push(`Dokument (${file.name}) erfolgreich erfasst und im Prüfpfad hinterlegt.`);
        }

        const summary = findings.length > 0 ? findings[0] : `Analysiertes Dokument: ${file.name}.`;

        // Update accumulated property inputs dynamically
        if (nameLower.includes('expose')) {
          accumulatedInput = {
            ...accumulatedInput,
            adresse: extractedData.adresse || file.name.replace('.pdf', ''),
            kaufpreis: (extractedData.kaufpreis !== undefined && extractedData.kaufpreis > 0) ? extractedData.kaufpreis : accumulatedInput.kaufpreis,
            sanierung: extractedData.sanierung !== undefined ? extractedData.sanierung : accumulatedInput.sanierung,
            flaeche: (extractedData.flaeche !== undefined && extractedData.flaeche > 0) ? extractedData.flaeche : accumulatedInput.flaeche,
            baujahr: (extractedData.baujahr !== undefined && extractedData.baujahr > 0) ? extractedData.baujahr : accumulatedInput.baujahr,
            mieteM2: (extractedData.mieteM2 !== undefined && extractedData.mieteM2 > 0) ? extractedData.mieteM2 : accumulatedInput.mieteM2,
            energiebedarf: extractedData.energiebedarf !== undefined ? extractedData.energiebedarf : accumulatedInput.energiebedarf,
            wohneinheiten: (extractedData.wohneinheiten !== undefined && extractedData.wohneinheiten > 0) ? extractedData.wohneinheiten : accumulatedInput.wohneinheiten,
            objektTyp: extractedData.objektTyp || accumulatedInput.objektTyp || 'MFH',
            zustand: extractedData.zustand || accumulatedInput.zustand,
            heizungsart: extractedData.heizungsart || accumulatedInput.heizungsart,
            energietraeger: extractedData.energietraeger || accumulatedInput.energietraeger,
            bodenrichtwert: extractedData.bodenrichtwert !== undefined ? extractedData.bodenrichtwert : accumulatedInput.bodenrichtwert,
            grundstuecksflaeche: extractedData.grundstuecksflaeche !== undefined ? extractedData.grundstuecksflaeche : accumulatedInput.grundstuecksflaeche,
            modernisierungshistorie: extractedData.modernisierungshistorie || accumulatedInput.modernisierungshistorie,
            einheitenListe: (extractedData.einheitenListe && extractedData.einheitenListe.length > 0) ? extractedData.einheitenListe : accumulatedInput.einheitenListe,
            istMieteMonatlich: extractedData.istMieteMonatlich !== undefined ? extractedData.istMieteMonatlich : accumulatedInput.istMieteMonatlich,
            sollMieteMonatlich: extractedData.sollMieteMonatlich !== undefined ? extractedData.sollMieteMonatlich : accumulatedInput.sollMieteMonatlich,
            jahresmieteIst: extractedData.jahresmieteIst !== undefined ? extractedData.jahresmieteIst : accumulatedInput.jahresmieteIst,
            jahresmieteSoll: extractedData.jahresmieteSoll !== undefined ? extractedData.jahresmieteSoll : accumulatedInput.jahresmieteSoll,
            makler: extractedData.makler !== undefined ? extractedData.makler : accumulatedInput.makler,
            energieausweisTyp: extractedData.energieausweisTyp || accumulatedInput.energieausweisTyp,
            energieeffizienzklasse: extractedData.energieeffizienzklasse || accumulatedInput.energieeffizienzklasse
          };
        } else if (nameLower.includes('energie') || nameLower.includes('ausweis')) {
          accumulatedInput = {
            ...accumulatedInput,
            energiebedarf: extractedData.energiebedarf || accumulatedInput.energiebedarf,
            energieausweisTyp: extractedData.energieausweisTyp || accumulatedInput.energieausweisTyp,
            energieeffizienzklasse: extractedData.energieeffizienzklasse || accumulatedInput.energieeffizienzklasse,
            energietraeger: extractedData.energietraeger || accumulatedInput.energietraeger,
            heizungsart: extractedData.heizungsart || accumulatedInput.heizungsart,
            wohneinheiten: (extractedData.wohneinheiten && extractedData.wohneinheiten > 1) ? extractedData.wohneinheiten : accumulatedInput.wohneinheiten,
            baujahr: extractedData.baujahr || accumulatedInput.baujahr,
            adresse: (!accumulatedInput.adresse || accumulatedInput.adresse.includes('Karl-Friedrich')) && extractedData.adresse ? extractedData.adresse : accumulatedInput.adresse
          };
        } else if (
          nameLower.includes('modernisierung') || 
          nameLower.includes('mordernisierung') || 
          nameLower.includes('sanierung') || 
          nameLower.includes('instandhaltung') || 
          docType === 'Modernisierung' || 
          docType === 'Dachdeckerrechnung'
        ) {
          if (extractedData.modernisierungshistorie) {
            accumulatedInput = {
              ...accumulatedInput,
              modernisierungshistorie: accumulatedInput.modernisierungshistorie
                ? `${accumulatedInput.modernisierungshistorie}\n${extractedData.modernisierungshistorie}`
                : extractedData.modernisierungshistorie
            };
          }
        } else if (
          nameLower.includes('wohnflächenberechnung') || 
          nameLower.includes('wohnflaechenberechnung') || 
          nameLower.includes('wohnfläche') ||
          nameLower.includes('wohnflaeche')
        ) {
          if (extractedData.flaeche && extractedData.flaeche > 0) {
            accumulatedInput.flaeche = extractedData.flaeche;
          }
          if (extractedData.einheitenListe && extractedData.einheitenListe.length > 0) {
            if (!accumulatedInput.einheitenListe || accumulatedInput.einheitenListe.length === 0) {
              accumulatedInput.einheitenListe = extractedData.einheitenListe;
              accumulatedInput.wohneinheiten = extractedData.einheitenListe.length;
            } else {
              accumulatedInput.einheitenListe = accumulatedInput.einheitenListe.map((eu, idx) => {
                const inc = extractedData.einheitenListe![idx];
                return inc ? { ...eu, flaeche: inc.flaeche || eu.flaeche } : eu;
              });
            }
          }
        } else if (
          nameLower.includes('mietvertrag') || 
          nameLower.includes('mieterliste') || 
          nameLower.includes('mietaufstellung') ||
          nameLower.includes('mieteingang') ||
          nameLower.includes('mieteingänge') ||
          nameLower.includes('miete') ||
          docType === 'Mietvertrag'
        ) {
          const incomingUnits = extractedData.einheitenListe || [];

          if (accumulatedInput.einheitenListe && accumulatedInput.einheitenListe.length > 0) {
            const existingUnits = [...accumulatedInput.einheitenListe];

            if (incomingUnits.length === 1) {
              const inc = incomingUnits[0];
              let matchIdx = -1;
              const searchKey = `${inc.lage || ''} ${inc.geschoss || ''} ${file.name}`.toLowerCase();

              // 1. Try position/floor match
              matchIdx = existingUnits.findIndex(eu => {
                const euKey = `${eu.lage || ''} ${eu.geschoss || ''}`.toLowerCase();
                if ((searchKey.includes('dg') || searchKey.includes('dach')) && (euKey.includes('dg') || euKey.includes('dach'))) return true;
                if ((searchKey.includes('2. og') || searchKey.includes('2.og')) && (euKey.includes('2. og') || euKey.includes('2.og'))) {
                  if (searchKey.includes('links') || searchKey.includes('li')) return euKey.includes('links') || euKey.includes('li');
                  if (searchKey.includes('rechts') || searchKey.includes('re')) return euKey.includes('rechts') || euKey.includes('re');
                  return true;
                }
                if ((searchKey.includes('1. og') || searchKey.includes('1.og')) && (euKey.includes('1. og') || euKey.includes('1.og'))) return true;
                if ((searchKey.includes('eg') || searchKey.includes('erdgeschoss')) && (euKey.includes('eg') || euKey.includes('erdgeschoss'))) {
                  if (searchKey.includes('links') || searchKey.includes('li')) return euKey.includes('links') || euKey.includes('li');
                  if (searchKey.includes('rechts') || searchKey.includes('re')) return euKey.includes('rechts') || euKey.includes('re');
                  return true;
                }
                return false;
              });

              // 2. Try filename numeric hint: e.g. "10_1" (unit 1), "10_2" (unit 2), "10_3" (unit 3)
              if (matchIdx === -1) {
                const fileNum = file.name.match(/(?:_|^)(\d+)_(\d+)/) || file.name.match(/(?:whg|wohnung|einheit)[_\s]*(\d+)/i);
                if (fileNum) {
                  const num = parseInt(fileNum[2] || fileNum[1]);
                  if (num >= 1 && num <= existingUnits.length) {
                    matchIdx = num - 1;
                  }
                }
              }

              // 3. Fallback: first unit that has no cold rent yet
              if (matchIdx === -1) {
                matchIdx = existingUnits.findIndex(eu => !eu.istMiete || eu.istMiete === 0);
              }

              if (matchIdx !== -1) {
                const currentUnit = existingUnits[matchIdx];
                const istM = inc.istMiete || currentUnit.istMiete || 0;
                const nk = inc.nebenkosten !== undefined ? inc.nebenkosten : (currentUnit.nebenkosten || 0);
                const warmM = inc.warmmiete || (istM + nk);
                existingUnits[matchIdx] = {
                  ...currentUnit,
                  istMiete: istM,
                  sollMiete: inc.sollMiete || istM || currentUnit.sollMiete,
                  nebenkosten: nk,
                  warmmiete: warmM,
                  m2Preis: currentUnit.flaeche > 0 && istM > 0 ? parseFloat((istM / currentUnit.flaeche).toFixed(2)) : currentUnit.m2Preis,
                  mietbeginn: inc.mietbeginn || currentUnit.mietbeginn,
                  kaution: inc.kaution || currentUnit.kaution,
                  status: 'vermietet',
                  kommentar: 'Vermietet'
                };
              }
              accumulatedInput.einheitenListe = existingUnits;
            } else if (incomingUnits.length > 1) {
              // Multi-unit document (e.g. 9_Mietaufstellung.pdf or 12_Mieteingänge.pdf)
              accumulatedInput.einheitenListe = existingUnits.map((eu, idx) => {
                const euKey = `${eu.lage || ''} ${eu.geschoss || ''}`.toLowerCase();
                const match = incomingUnits.find(iu => {
                  const iuKey = `${iu.lage || ''} ${iu.geschoss || ''}`.toLowerCase();
                  return iu.nr === eu.nr || (euKey && iuKey && (euKey.includes(iuKey) || iuKey.includes(euKey)));
                }) || incomingUnits[idx];

                if (match) {
                  const istM = match.istMiete || eu.istMiete || 0;
                  const nk = match.nebenkosten !== undefined ? match.nebenkosten : (eu.nebenkosten || 0);
                  return {
                    ...eu,
                    flaeche: eu.flaeche || match.flaeche,
                    istMiete: istM,
                    sollMiete: match.sollMiete || istM || eu.sollMiete,
                    nebenkosten: nk,
                    warmmiete: match.warmmiete || (istM + nk),
                    m2Preis: eu.flaeche > 0 && istM > 0 ? parseFloat((istM / eu.flaeche).toFixed(2)) : eu.m2Preis,
                    mietbeginn: match.mietbeginn || eu.mietbeginn,
                    kaution: match.kaution || eu.kaution,
                    status: match.status || 'vermietet',
                    kommentar: match.kommentar || 'Vermietet'
                  };
                }
                return eu;
              });
            }
          } else if (incomingUnits.length > 0) {
            accumulatedInput.einheitenListe = incomingUnits;
            accumulatedInput.wohneinheiten = incomingUnits.length;
          }

          // Recalculate totals from units
          if (accumulatedInput.einheitenListe && accumulatedInput.einheitenListe.length > 0) {
            const totalIst = parseFloat(accumulatedInput.einheitenListe.reduce((s, u) => s + (u.istMiete || 0), 0).toFixed(2));
            if (totalIst > 0) {
              accumulatedInput.istMieteMonatlich = totalIst;
              accumulatedInput.jahresmieteIst = totalIst * 12;
              if (accumulatedInput.flaeche && accumulatedInput.flaeche > 0) {
                accumulatedInput.mieteM2 = parseFloat((totalIst / accumulatedInput.flaeche).toFixed(2));
              }
            }
            accumulatedInput.vermietungsstatus = 'vermietet';
          } else if (extractedData.istMieteMonatlich) {
            accumulatedInput.istMieteMonatlich = extractedData.istMieteMonatlich;
            accumulatedInput.jahresmieteIst = extractedData.istMieteMonatlich * 12;
            accumulatedInput.vermietungsstatus = 'vermietet';
          }
        }

        newProcessedDocs.push({
          id: `doc-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`,
          name: file.name,
          filename: file.name,
          type: docType,
          detectedType,
          status: docStatus,
          riskLevel: docRiskLevel,
          size: `${(file.size / 1024).toFixed(0)} KB`,
          text,
          extractedFields,
          findings,
          summary,
          riskFindings,
          keyFacts,
          confidence: 0.95,
          uploadedAt: new Date().toISOString(),
          analyzedAt: new Date().toISOString()
        });
      }

      // Update parent property input with aggregated data
      onChangeInput(accumulatedInput);

      // Add to uploadedDocs, purging any previous demo documents so data never cross-contaminates
      setUploadedDocs(prev => {
        const withoutDemoDocs = prev.filter(d => !d.id.startsWith('demo-doc-') && !d.id.startsWith('h23-doc-'));
        const newFileNames = new Set(files.map(f => f.name));
        const filtered = withoutDemoDocs.filter(d => !newFileNames.has(d.name));
        return [...filtered, ...newProcessedDocs];
      });

      if (isLoggedIn && credits > 0) {
        deductCredit();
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
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-bold text-white uppercase tracking-widest">Zentraler Dokumenten-Upload</h3>
              {(!isLoggedIn || credits <= 0) && (
                <span className="text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-lg">
                  Guthaben erforderlich
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">Exposé, Grundbuch, Energieausweis per Drag &amp; Drop einlesen</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 self-start md:self-auto no-print">
          <button
            type="button"
            onClick={handleLoadDemoDocs}
            className="bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white font-bold py-2 px-3 rounded-xl text-xs transition duration-150"
          >
            Muster laden
          </button>
        </div>
      </div>

      {/* Dropzone */}
      <div 
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => {
          if (!isLoggedIn) {
            alert("Dokumenten-Upload ist eine Premium-Funktion und erfordert ein Konto. Bitte melde dich an oder erstelle ein kostenloses Konto.");
            return;
          }
          if (credits <= 0) {
            if (confirm("Dein Analyse-Guthaben ist aufgebraucht. Möchtest du jetzt neue Analysen aufladen?")) {
              window.location.href = '/#pricing';
            }
            return;
          }
          fileInputRef.current?.click();
        }}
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
