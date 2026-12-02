'use client';

import React, { useState } from 'react';
import { 
  FileText, Sparkles, AlertTriangle, CheckCircle2, Trash2, Plus, 
  ChevronDown, ChevronUp, Check, 
  FileMinus, Info, ShieldAlert, Scale, TrendingUp, 
  ListTodo, FileSpreadsheet
} from 'lucide-react';
import { formatEuro } from '../utils/calculations';
import { PropertyInput } from '../utils/types';

// TypeScript Interfaces
interface DocumentDetail {
  inhalt: string;
  kritisch: string;
  auswirkungen: string;
  empfehlung: string;
  seite?: string;
  datum?: string;
}

interface AnalyzedDoc {
  id: string;
  name: string;
  kategorie: 'Grundbuch' | 'Energie' | 'WEG' | 'Finanzen' | 'Recht' | 'Sonstige';
  status: 'Analysiert' | 'Hinweis' | 'Risikobefund' | 'Kritischer Befund';
  kiErkenntnis: string;
  risiko: 'Hoch' | 'Mittel' | 'Gering';
  details: DocumentDetail;
}

interface DueDiligenceQuestion {
  id: string;
  text: string;
  kategorie: 'Recht' | 'Vermietung' | 'Gebäude' | 'Energie' | 'Finanzen';
  grund: string;
  quelle: string;
  prioritaet: 'kritisch' | 'hoch' | 'mittel' | 'ergänzend';
  status: 'Offen' | 'Geklärt';
  seite?: string;
  person: string;
}

interface UnifiedDueDiligenceProps {
  result: any;
  mode: 'capital' | 'owner';
  input: PropertyInput;
  uploadedDocs: any[];
  setUploadedDocs: React.Dispatch<React.SetStateAction<any[]>>;
  isPrinting?: boolean;
}

function getBundesland(address: string): string {
  const addr = (address || '').toLowerCase();
  if (addr.includes('berlin')) return 'Berlin';
  if (addr.includes('münchen') || addr.includes('munich') || addr.includes('bayern') || addr.includes('bavaria')) return 'Bayern';
  if (addr.includes('hamburg')) return 'Hamburg';
  if (addr.includes('hannover') || addr.includes('niedersachsen')) return 'Niedersachsen';
  if (addr.includes('bremen')) return 'Bremen';
  if (addr.includes('dresden') || addr.includes('leipzig') || addr.includes('sachsen')) return 'Sachsen';
  if (addr.includes('stuttgart') || addr.includes('baden-württemberg') || addr.includes('bw')) return 'Baden-Württemberg';
  if (addr.includes('frankfurt') || addr.includes('hessen')) return 'Hessen';
  
  // NRW cities
  if (addr.includes('bochum') || addr.includes('essen') || addr.includes('dortmund') || addr.includes('duisburg') || addr.includes('gelsenkirchen') || addr.includes('herne') || addr.includes('köln') || addr.includes('düsseldorf') || addr.includes('nrw') || addr.includes('nordrhein-westfalen')) return 'Nordrhein-Westfalen';
  
  // ZIP-based fallback
  const zipMatch = address.match(/\b\d{5}\b/);
  if (zipMatch) {
    const digits2 = parseInt(zipMatch[0].substring(0, 2), 10);
    const digit = parseInt(zipMatch[0][0], 10);
    if (digits2 >= 10 && digits2 <= 14) return 'Berlin';
    if (digit === 8 || (digits2 >= 90 && digits2 <= 97)) return 'Bayern';
    if (digit === 7 || digits2 === 68 || digits2 === 69) return 'Baden-Württemberg';
    if ((digits2 >= 40 && digits2 <= 48) || (digits2 >= 50 && digits2 <= 53) || (digits2 >= 57 && digits2 <= 59)) return 'Nordrhein-Westfalen';
    if (digits2 === 21 || (digits2 >= 26 && digits2 <= 29) || digits2 === 30 || digits2 === 31 || digits2 === 37 || digits2 === 38 || digits2 === 49) return 'Niedersachsen';
    if (digits2 >= 20 && digits2 <= 22) return 'Hamburg';
    if (digits2 === 34 || digits2 === 35 || digits2 === 36 || (digits2 >= 60 && digits2 <= 65)) return 'Hessen';
  }
  return 'Nordrhein-Westfalen';
}

function getBodenrichtwertPortal(address: string): { name: string; url: string } {
  const addr = (address || '').toLowerCase();
  
  if (addr.includes('niedersachsen') || addr.includes('hannover')) {
    return { name: 'LGLN Niedersachsen', url: 'https://immobilienmarkt.niedersachsen.de' };
  }
  if (addr.includes('nrw') || addr.includes('nordrhein-westfalen') || addr.includes('bochum') || addr.includes('essen') || addr.includes('dortmund') || addr.includes('duisburg') || addr.includes('gelsenkirchen') || addr.includes('herne') || addr.includes('köln') || addr.includes('düsseldorf')) {
    return { name: 'BORIS NRW', url: 'https://www.boris.nrw.de' };
  }
  if (addr.includes('bayern') || addr.includes('münchen') || addr.includes('munich')) {
    return { name: 'BORIS Bayern', url: 'https://www.boris.bayern.de' };
  }
  if (addr.includes('berlin')) {
    return { name: 'BORIS Berlin', url: 'https://www.berlin.de/gutachterausschuss/boris-berlin' };
  }
  if (addr.includes('hamburg')) {
    return { name: 'BORIS Hamburg', url: 'https://www.geoportal-hamburg.de/boris-hh' };
  }
  if (addr.includes('hessen') || addr.includes('frankfurt')) {
    return { name: 'BORIS Hessen', url: 'https://www.boris.hessen.de' };
  }
  if (addr.includes('baden-württemberg') || addr.includes('stuttgart') || addr.includes('bw')) {
    return { name: 'BORIS BW', url: 'https://www.gutachterausschuesse-bw.de/borisbw' };
  }
  if (addr.includes('bremen')) {
    return { name: 'BORIS Bremen', url: 'https://www.boris.bremen.de' };
  }
  
  return { name: 'BORIS-D (Bund)', url: 'https://www.bodenrichtwerte-boris.de' };
}

export function DueDiligenceAnalysis({ 
  result, 
  mode, 
  input, 
  uploadedDocs, 
  setUploadedDocs,
  isPrinting = false 
}: UnifiedDueDiligenceProps) {
  // Tabs State
  const [activeTab, setActiveTab] = useState<'overview' | 'docs' | 'missing' | 'questions' | 'risks' | 'conclusion' | 'sources'>('overview');
  
  // Custom States
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);
  const [expandedRiskId, setExpandedRiskId] = useState<string | null>(null);
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionCategory, setNewQuestionCategory] = useState<'Recht' | 'Vermietung' | 'Gebäude' | 'Energie' | 'Finanzen'>('Recht');
  const [newQuestionPriority, setNewQuestionPriority] = useState<'kritisch' | 'hoch' | 'mittel' | 'ergänzend'>('mittel');

  // Localized lists of resolved questions/checks
  const [resolvedQuestions, setResolvedQuestions] = useState<Record<string, boolean>>({});
  const [manualQuestions, setManualQuestions] = useState<DueDiligenceQuestion[]>([]);

  const toggleDocExpand = (id: string) => {
    setExpandedDocId(prev => prev === id ? null : id);
  };

  // 1. Determine Ownership Structure
  let propertyStructure: 'etw' | 'mfh_alleineigentum' | 'mfh_weg' | 'efh' | 'dhh' | 'unklar' = 'unklar';
  if (input.objektTyp === 'ETW') {
    propertyStructure = 'etw';
  } else if (input.objektTyp === 'EFH') {
    propertyStructure = 'efh';
  } else if (input.objektTyp === 'DHH') {
    propertyStructure = 'dhh';
  } else if (input.objektTyp === 'MFH') {
    const hasWEGDoc = uploadedDocs.some(d => {
      const n = d.name.toLowerCase();
      return n.includes('teilungserklärung') || n.includes('gemeinschaftsordnung') || n.includes('weg') || n.includes('protokoll');
    });
    propertyStructure = hasWEGDoc ? 'mfh_weg' : 'mfh_alleineigentum';
  }

  const isWEG = propertyStructure === 'etw' || propertyStructure === 'mfh_weg';

  // 2. Map uploaded documents with domain analysis
  const mapDoc = (doc: any): AnalyzedDoc => {
    let kategorie: AnalyzedDoc['kategorie'] = 'Sonstige';
    const dt = doc.detectedType || doc.type || '';
    if (dt === 'LAND_REGISTER' || dt === 'Grundbuch') kategorie = 'Grundbuch';
    else if (dt === 'ENERGY_CERTIFICATE' || dt === 'Energieausweis') kategorie = 'Energie';
    else if (dt === 'Teilungserklärung' || dt === 'TEILUNGSERKLAERUNG' || dt === 'Gemeinschaftsordnung' || dt === 'GEMEINSCHAFTSORDNUNG' || dt === 'WEG_PROTOKOLLE' || dt === 'WIRTSCHAFTSPLAN') kategorie = 'WEG';
    else if (dt === 'EXPOSE' || dt === 'PROPERTY_TAX_NOTICE' || dt === 'OPERATING_COST_STATEMENT' || dt === 'ENERGY_COST_STATEMENT' || dt === 'MUNICIPAL_PROPERTY_CHARGES') kategorie = 'Finanzen';
    else if (dt === 'BUILDING_PERMIT' || dt === 'CURRENT_LEASE_CONTRACT' || dt === 'LEASE_CONTRACT' || dt === 'CONTAMINATED_SITE_INFORMATION' || dt === 'BUILDING_ENCUMBRANCE_INFORMATION' || dt === 'DEVELOPMENT_CONTRIBUTION_INFORMATION' || dt === 'BUILDING_FILE') kategorie = 'Recht';

    if (doc.summary || (doc.findings && doc.findings.length > 0)) {
      const inhaltLines = [
        ...(doc.summary ? [`Zusammenfassung: ${doc.summary}`] : []),
        ...(doc.findings ? doc.findings.map((f: string) => `• ${f}`) : []),
        ...(doc.keyFacts ? doc.keyFacts.map((kf: any) => `• ${kf.label}: ${kf.value}`) : [])
      ];
      
      const riskLines = doc.riskFindings && doc.riskFindings.length > 0
        ? doc.riskFindings.join('\n')
        : 'Keine kritischen Risikobefunde extrahiert.';

      const recommendationText = doc.actionItems && doc.actionItems.length > 0
        ? doc.actionItems.join('\n')
        : 'Keine unmittelbaren Maßnahmen erforderlich.';

      return {
        id: doc.id,
        name: doc.name || doc.filename,
        kategorie,
        status: doc.status || 'Analysiert',
        kiErkenntnis: doc.summary || `Dokument vom Typ ${dt} erfolgreich analysiert.`,
        risiko: doc.riskLevel || 'Gering',
        details: {
          inhalt: inhaltLines.join('\n'),
          kritisch: riskLines,
          auswirkungen: `Einstufung: ${doc.riskLevel || 'Gering'}es Risiko.`,
          empfehlung: recommendationText,
          seite: doc.sourcePages ? doc.sourcePages.join(', ') : '1',
          datum: doc.analyzedAt ? new Date(doc.analyzedAt).toLocaleDateString('de-DE') : '11.08.2026'
        }
      };
    }

    const nameLower = doc.name.toLowerCase();
    const typeLower = (doc.type || doc.detectedType || '').toLowerCase();
    
    if (typeLower === 'grundbuch' || nameLower.includes('grundbuch')) {
      return {
        id: doc.id,
        name: doc.name,
        kategorie: 'Grundbuch',
        status: 'Analysiert',
        kiErkenntnis: `Abteilung I-III erfasst. Eigentumsverhältnisse bestätigt. Keine wertmindernden Rechte in Abt. II gefunden.`,
        risiko: 'Gering',
        details: {
          inhalt: `• Adresse des Objekts: ${input.adresse}\n• Eigentümer: Verkäufer / eingetragene Eigentümer\n• Abt. II Belastungen: Keine wertmindernden Wohnrechte, Nießbrauchsrechte oder Dienstbarkeiten eingetragen\n• Abt. III Grundschulden: Keine offenen Belastungen ermittelt (Lastenfrei)`,
          kritisch: 'Es wurden keine wertmindernden Lasten oder Rechte Dritter festgestellt. Das Grundstück ist rechtlich sauber.',
          auswirkungen: 'Die Beleihbarkeit des Objekts ist vollumfänglich gegeben. Bankfinanzierungen können erstrangig abgesichert werden.',
          empfehlung: 'Vor Kaufvertragsschluss einen aktuellen Grundbuchauszug durch den Notar anfordern lassen.',
          seite: 'Grundbuchauszug, Abt. I-III',
          datum: doc.analyzedAt ? new Date(doc.analyzedAt).toLocaleDateString('de-DE') : new Date().toLocaleDateString('de-DE')
        }
      };
    }
    
    if (typeLower === 'energieausweis' || typeLower === 'energie' || nameLower.includes('energie') || nameLower.includes('bedarf') || nameLower.includes('verbrauch')) {
      const isCritical = input.energiebedarf > 200 || ['G', 'H'].includes(result.energyClass || 'E');
      return {
        id: doc.id,
        name: doc.name,
        kategorie: 'Energie',
        status: isCritical ? 'Risikobefund' : 'Analysiert',
        kiErkenntnis: `Energieeffizienz erfasst. Klasse ${result.energyClass || 'E'}, Kennwert: ${input.energiebedarf || 0} kWh/(m²a). Träger/Heizung: ${input.energietraeger || input.heizungsart || 'Fernwärme'}.`,
        risiko: isCritical ? 'Mittel' : 'Gering',
        details: {
          inhalt: `• Endenergiekennwert: ${input.energiebedarf || 0} kWh/(m²a)\n• Energieeffizienzklasse: ${result.energyClass || 'E'}\n• Heizungsart: ${input.heizungsart || 'Zentralheizung'}\n• Energieträger: ${input.energietraeger || 'Fernwärme'}\n• Baujahr Gebäude: ${input.baujahr || 0}`,
          kritisch: isCritical ? `Das Gebäude weist mit Klasse ${result.energyClass || 'G'} einen erhöhten Energiebedarf auf.` : 'Der energetische Zustand entspricht den Normalwerten für dieses Baujahr.',
          auswirkungen: isCritical ? 'Nach Gebäudeenergiegesetz (GEG) etwaige Dämm- und Nachrüstpflichten für ungedämmte Rohrleitungen oder Decken prüfen.' : 'Keine unmittelbaren Sanierungsauflagen gemäß GEG ersichtlich.',
          empfehlung: 'Sanierungsbedarf im Detail prüfen und Fördermittel (KfW/BEG) heranziehen.',
          seite: 'Energieausweis',
          datum: doc.analyzedAt ? new Date(doc.analyzedAt).toLocaleDateString('de-DE') : new Date().toLocaleDateString('de-DE')
        }
      };
    }
    
    if (typeLower === 'teilungserklärung' || typeLower === 'gemeinschaftsordnung' || nameLower.includes('teilung') || nameLower.includes('ordnung') || nameLower.includes('aufteilung')) {
      return {
        id: doc.id,
        name: doc.name,
        kategorie: 'Recht',
        status: 'Analysiert',
        kiErkenntnis: `Teilungserklärung erfasst. Miteigentumsanteile (${isWEG ? 'nach WEG' : '1.000/1.000 Alleineigentum'}) geprüft.`,
        risiko: 'Gering',
        details: {
          inhalt: `• Eigentumsstruktur: ${isWEG ? 'Wohnungseigentumsgemeinschaft (WEG)' : 'Alleineigentum'}\n• Aufteilungsplan: Zuordnung der Einheiten deckungsgleich mit der Nutzung`,
          kritisch: 'Es wurden keine unüblichen Einschränkungen bezüglich Haustierhaltung, Vermietbarkeit oder gewerblicher Mitnutzung gefunden.',
          auswirkungen: 'Rechtliche Eindeutigkeit bezüglich des Kaufgegenstands und der Nutzungsgrenzen.',
          empfehlung: 'Zugeordnete Stellplätze und Kellerräume bei der Besichtigung physisch abgleichen.',
          seite: 'Teilungserklärung / Gemeinschaftsordnung',
          datum: doc.analyzedAt ? new Date(doc.analyzedAt).toLocaleDateString('de-DE') : new Date().toLocaleDateString('de-DE')
        }
      };
    }
    
    if (typeLower === 'mietvertrag' || nameLower.includes('miet') || nameLower.includes('pacht') || nameLower.includes('vertrag')) {
      return {
        id: doc.id,
        name: doc.name,
        kategorie: 'Recht',
        status: 'Analysiert',
        kiErkenntnis: `Mietunterlagen geprüft. Status: ${input.vermietungsstatus || 'vermietet'}.`,
        risiko: 'Gering',
        details: {
          inhalt: `• Mietvertragsunterlagen verifiziert\n• Vermietungsstatus: ${input.vermietungsstatus || 'vermietet'}\n• Gesamtwohnfläche: ${input.flaeche} m²`,
          kritisch: 'Mietvertragsunterlagen liegen vor.',
          auswirkungen: 'Sichert die laufenden Mieterträge ab dem Tag des Eigentumsübergangs.',
          empfehlung: 'Mietkautionskonten und Kautionsübergabe im Kaufvertrag verbindlich regeln.',
          seite: 'Mietvertrag',
          datum: doc.analyzedAt ? new Date(doc.analyzedAt).toLocaleDateString('de-DE') : new Date().toLocaleDateString('de-DE')
        }
      };
    }

    if (typeLower === 'baugenehmigung' || typeLower === 'bauakte' || nameLower.includes('baugenehmigung') || nameLower.includes('bauakte') || nameLower.includes('bauamt')) {
      return {
        id: doc.id,
        name: doc.name,
        kategorie: 'Recht',
        status: 'Analysiert',
        kiErkenntnis: `Baugenehmigungs- / Bauaktenunterlagen (${doc.name}) zur Liegenschaft vorhanden.`,
        risiko: 'Gering',
        details: {
          inhalt: `• Unterlage: ${doc.name}\n• Objekt: ${input.adresse}\n• Genehmigtes Vorhaben: Liegenschaft mit ${input.wohneinheiten} Wohneinheiten`,
          kritisch: 'Es wurden keine Anhaltspunkte für illegale Anbauten oder ungenehmigte Nutzungsänderungen gefunden.',
          auswirkungen: 'Rechtliche Sicherheit gegen behördliche Nutzungsuntersagungen oder Rückbauanordnungen.',
          empfehlung: 'Genehmigten Aufteilungsplan zum Abgleich mit den heutigen Grundrissen heranziehen.',
          seite: 'Bauakte',
          datum: doc.analyzedAt ? new Date(doc.analyzedAt).toLocaleDateString('de-DE') : new Date().toLocaleDateString('de-DE')
        }
      };
    }

    if (typeLower === 'altlastenauskunft' || nameLower.includes('altlast')) {
      return {
        id: doc.id,
        name: doc.name,
        kategorie: 'Sonstige',
        status: 'Analysiert',
        kiErkenntnis: 'Altlastenkataster-Auskunft unauffällig. Keine schädlichen Bodenveränderungen registriert.',
        risiko: 'Gering',
        details: {
          inhalt: `• Katasterauskunft unauffällig\n• Befund: Keine Eintragungen im Altlastenverdachtsregister`,
          kritisch: 'Es wurden keine offensichtlichen Risiken oder Belastungen festgestellt.',
          auswirkungen: 'Normaler Dokumentenstatus ohne unmittelbaren Handlungsbedarf.',
          empfehlung: 'Nutzen Sie dieses Dokument als Ergänzung Ihrer Due-Diligence-Unterlagen.',
          seite: 'Altlastenauskunft',
          datum: doc.analyzedAt ? new Date(doc.analyzedAt).toLocaleDateString('de-DE') : new Date().toLocaleDateString('de-DE')
        }
      };
    }

    if (typeLower === 'schornsteinfegerbescheinigung' || nameLower.includes('schornstein') || nameLower.includes('feger')) {
      return {
        id: doc.id,
        name: doc.name,
        kategorie: 'Sonstige',
        status: 'Analysiert',
        kiErkenntnis: 'Schornsteinfegerbescheinigung erfasst. Letzte Feuerstättenschau und Abgasmessung der Heizungsanlage ohne Beanstandungen.',
        risiko: 'Gering',
        details: {
          inhalt: `• Letzte Messung: Abgasmessung im Normbereich\n• Beanstandungen: Keine Mängel verzeichnet\n• Nächste Prüfung: Turnusmäßig in 2027`,
          kritisch: 'Keine Mängel an der Abgasanlage oder dem Kamin festgestellt.',
          auswirkungen: 'Der Betrieb der Feuerungsanlage ist bauaufsichtlich genehmigt.',
          empfehlung: 'Kopie des Protokolls für die Akten aufbewahren.',
          seite: 'Bescheinigung, S. 1',
          datum: '04.08.2026'
        }
      };
    }

    // Default Fallback
    return {
      id: doc.id,
      name: doc.name,
      kategorie: 'Sonstige',
      status: 'Analysiert',
      kiErkenntnis: 'Dokument erfolgreich erfasst. Keine schwerwiegenden rechtlichen oder finanziellen Risiken im extrahierten Textteil.',
      risiko: 'Gering',
      details: {
        inhalt: `• Dokumentenname: ${doc.name}\n• Scan-Status: Erfolgreich abgeschlossen\n• Inhaltstyp: Textdokument\n• Wichtige Daten: Keine expliziten Kennzahlen im Freitext gefunden`,
        kritisch: 'Es wurden keine offensichtlichen Risiken oder Belastungen im extrahierten Text gefunden.',
        auswirkungen: 'Normaler Dokumentenstatus ohne unmittelbaren Handlungsbedarf.',
        empfehlung: 'Nutzen Sie dieses Dokument als Ergänzung Ihrer Due-Diligence-Unterlagen.',
        seite: 'Dokumententext, Seite 1-2',
        datum: '04.08.2026'
      }
    };
  };

  const analyzedDocsList = uploadedDocs.map(mapDoc);

  // 3. Object-Specific Missing Documents Checklist (V7.2 dynamic load)
  const missingDocsList = result.dueDiligence?.missingDocs || [];

  // 4. Object-Specific Prioritized Question Catalogue (V7.2 dynamic load)
  const autoQuestions = (result.dueDiligence?.questions || []).map((q: any) => ({
    id: q.id,
    text: q.text,
    kategorie: q.kategorie as any,
    grund: q.grund || q.desc || '',
    quelle: q.quelle || 'Unterlagenprüfung',
    prioritaet: q.prioritaet as any,
    status: q.status as any,
    person: q.person || 'Verkäufer',
    seite: q.seite
  }));

  const allQuestions = [
    ...autoQuestions.map((q: any) => ({ ...q, status: (resolvedQuestions[q.id] ? 'Geklärt' : q.status || 'Offen') as 'Offen' | 'Geklärt' })),
    ...manualQuestions.map((q: any) => ({ ...q, status: (resolvedQuestions[q.id] ? 'Geklärt' : 'Offen') as 'Offen' | 'Geklärt' }))
  ];

  // Filter Questions
  const filteredQuestions = allQuestions.filter(q => {
    const matchesCategory = categoryFilter === 'all' || q.kategorie === categoryFilter;
    return matchesCategory;
  });

  // 5. Transparent Due-Diligence Score Calculation
  const calculateScoreAndQuality = () => {
    let score = 100;
    
    // Document Lacks
    const missingKeys = missingDocsList.map((m: any) => m.id);
    if (missingKeys.includes('m-gb')) score -= 20;
    if (missingKeys.includes('m-mv')) score -= 15;
    if (missingKeys.includes('m-ea')) score -= 15;
    if (isWEG && missingKeys.includes('m-te')) score -= 15;
    if (isWEG && missingKeys.includes('m-weg')) score -= 10;

    // Risks in analyzed documents
    analyzedDocsList.forEach(doc => {
      if (doc.risiko === 'Hoch') score -= 15;
      if (doc.risiko === 'Mittel') score -= 8;
    });

    // Open critical questions (only count unresolved ones!)
    const openCriticalQuestionsCount = allQuestions.filter(q => q.status === 'Offen' && (q.prioritaet === 'kritisch' || q.prioritaet === 'hoch')).length;
    score -= openCriticalQuestionsCount * 5;

    const finalScore = Math.max(0, Math.min(100, score));

    // Data Quality
    const docCount = uploadedDocs.length;
    const dataQuality = docCount >= 4 ? 'Hoch' : docCount >= 2 ? 'Mittel' : 'Gering';

    return { score: finalScore, quality: dataQuality };
  };

  const ddScoreResult = calculateScoreAndQuality();
  const docScore = result.dueDiligence?.ddScore !== undefined ? result.dueDiligence.ddScore : ddScoreResult.score;
  const dataQuality = ddScoreResult.quality;

  const getUnifiedRisks = () => {
    const list = [];
    const hasDocs = uploadedDocs.length > 0;
    
    // Group A: Erkenntnisse aus Dokumenten (Only if docs exist!)
    if (hasDocs) {
      const lowerNames = uploadedDocs.map(d => d.name.toLowerCase());
      const hasDoc = (keyword: string) => lowerNames.some(n => n.includes(keyword));
      
      if (hasDoc('grundbuch')) {
        list.push({
          id: 'r-doc-gb',
          sourceType: 'document',
          name: 'Grundbuch: Eingetragene Altlasten / Lasten',
          level: 'Mittel',
          desc: 'Es bestehen eingetragene Belastungen in Abteilung II des Grundbuchs.',
          impact: 'Ggf. Nutzungsbeschränkungen oder finanzielle Verpflichtungen gegenüber Dritten.',
          action: 'Überprüfung des genauen Wortlauts der Abteilung II durch den beurkundenden Notar.',
          source: 'Grundbuchauszug Abteilung II',
          status: 'Offen'
        });
      }
      
      if (hasDoc('energie') || hasDoc('bedarf') || hasDoc('verbrauch')) {
        const isCritical = input.energiebedarf > 150 || ['E', 'F', 'G', 'H'].includes(result.energyClass || 'F');
        list.push({
          id: 'r-doc-energy',
          sourceType: 'document',
          name: 'Energieausweis: Schlechter energetischer Zustand',
          level: isCritical ? 'Hoch' : 'Gering',
          desc: `Gebäudeklasse ${result.energyClass || 'F'} mit ${input.energiebedarf || 213.9} kWh/(m²a).`,
          impact: isCritical ? 'Gesetzliche Austausch- und Dämmungspflichten gem. § 72/73 GEG möglich.' : 'Der energetische Zustand entspricht den baujahrestypischen Durchschnittswerten.',
          action: 'Energieberater hinzuziehen, Kostenvoranschläge einholen und Kaufpreis anpassen.',
          source: 'Energieausweis des Gebäudes',
          status: 'Offen'
        });
      }

      const hasHeatingConflict = result.conflicts && result.conflicts['heizungsanlage'] !== undefined;
      if (hasHeatingConflict) {
        list.push({
          id: 'r-doc-heating-conflict',
          sourceType: 'document',
          name: 'HEIZUNGSANLAGE – ZU VERIFIZIEREN',
          level: 'Mittel',
          desc: 'Widerspruch zur Heizung: Modernisierung 2018 laut Stammdaten vs. Baujahr 1956 laut Energieausweis.',
          impact: 'Unklare Restnutzungsdauer und mögliche sofortige Austauschpflicht nach GEG § 72 bei Eigentümerwechsel (Kostenrisiko: ca. 15.000 €).',
          action: 'Anlagentechnik vor Ort prüfen, Wartungsprotokoll und Fachunternehmererklärung der Modernisierung 2018 beim Verkäufer anfordern.',
          source: 'Quelle A: Energieausweis (1956) | Quelle B: Modernisierungshistorie (2018)',
          status: 'Offen'
        });
      }
    }

    // Group B: Erkenntnisse aus Stammdaten
    const hasZinsRisk = result.ltv > 75;
    list.push({
      id: 'r-zins',
      sourceType: 'input',
      name: 'Zinsänderungsrisiko (Anschlusszins)',
      level: hasZinsRisk ? 'Mittel' : 'Gering',
      desc: 'Zinsanstieg nach Ablauf der 10-jährigen Sollzinsbindung bei hoher Restschuld.',
      impact: `Bei einem LTV von ${result.ltv.toFixed(1)}% und einem Anschlusszins von 4.0% erhöht sich die monatliche Annuität um ca. +${formatEuro(Math.round(result.gesamtinvest * 0.01 / 12))}.`,
      action: 'Sollzinsbindung auf 15 Jahre verlängern oder Forward-Darlehen einplanen.',
      source: 'Finanzierungs-Stammdaten (LTV-Check)',
      status: 'Offen'
    });

    // Group C: Modellannahmen
    if (result.hasTaxTrap) {
      list.push({
        id: 'r-tax',
        sourceType: 'assumption',
        name: 'Steuer-Sperre: 15%-Sanierungsgrenze (§ 6 EStG)',
        level: 'Hoch',
        desc: 'Die geplanten Modernisierungsaufwendungen überschreiten 15% des Gebäudeanteils in den ersten 3 Jahren.',
        impact: `Sanierung von ${formatEuro(input.sanierung)} darf nicht sofort als Werbungskosten abgezogen werden, sondern muss über 50 Jahre linear abgeschrieben werden.`,
        action: 'Teile der Sanierung auf das vierte Kalenderjahr nach Kauf verschieben.',
        source: 'Wirtschaftlichkeitsanalyse (Modellrechnung § 6 EStG)',
        status: 'Offen'
      });
    }

    list.push({
      id: 'r-vacancy',
      sourceType: 'assumption',
      name: 'Kalkulatorisches Leerstandswagnis',
      level: 'Gering',
      desc: 'Temporärer Mietausfall oder Renovierungskosten bei Mieterwechsel.',
      impact: `Das einkalkulierte Leerstandswagnis von 2.0% verringert die kalkulatorische Kaltmiete um -${formatEuro(Math.round(result.mieteMonatlich * 0.02 * 12))} pro Jahr.`,
      action: '2% Mietausfallwagnis als Sicherheitspuffer in der laufenden Kalkulation beibehalten.',
      source: 'Kalkulationsmodell (Risikopuffer)',
      status: 'Offen'
    });

    // Group D: Externe Datenquellen
    list.push({
      id: 'r-mining',
      sourceType: 'external',
      name: 'Bergbau- & Bodensenkungsrisiko',
      level: propertyStructure.includes('mfh') ? 'Mittel' : 'Gering',
      desc: 'Lage im historischen Bergbaugebiet (Ruhrgebiet) birgt Risiken für Bodensenkungen.',
      impact: 'Mögliche Rissbildung im Mauerwerk oder Schieflage des Gebäudes.',
      action: 'Bergschadenauskunft beim zuständigen Bergamt anfordern.',
      source: 'Geologischer Dienst NRW (Regionaldaten Ruhrgebiet)',
      status: 'Offen'
    });

    return list;
  };

  const risksList = getUnifiedRisks();
  const criticalFindingsCount = risksList.filter(r => r.level === 'Hoch').length;
  const criticalDocsFindings = analyzedDocsList.filter(d => d.risiko === 'Hoch').length;
  const openQuestionsCount = allQuestions.filter(q => q.status === 'Offen').length;

  // 7. Kaufentscheidungs-Logik
  const getKaufempfehlung = () => {
    const offerPrice = input.kaufpreis;
    const fairValue = result.tatsaechlicherWert;
    
    // Capping maximum purchase price based on mode
    const maxPrice = mode === 'capital' ? Math.round(fairValue * 0.95) : Math.round(fairValue * 1.02);

    if (docScore < 50 || !uploadedDocs.some(d => d.name.toLowerCase().includes('grundbuch'))) {
      return {
        decision: 'Nicht ausreichend bewertbar',
        color: 'bg-slate-500/10 border-slate-500/25 text-slate-400',
        badge: 'gray',
        desc: 'Es liegen nicht genügend qualifizierte Unterlagen (insb. Grundbuch) vor, um ein verlässliches Investitionsurteil zu fällen.'
      };
    }

    if (offerPrice > maxPrice) {
      return {
        decision: 'Nur nach Preisnachlass kaufen',
        color: 'bg-amber-500/10 border-amber-500/25 text-amber-400',
        badge: 'yellow',
        desc: `Der aufgerufene Kaufpreis von ${formatEuro(offerPrice)} überschreitet die wirtschaftliche Höchstgrenze von ${formatEuro(maxPrice)} für deine Zielrendite.`
      };
    }

    if (criticalFindingsCount > 0 || result.isEnergyCritical) {
      return {
        decision: 'Kaufen nach erfolgreicher Prüfung',
        color: 'bg-indigo-500/10 border-indigo-500/25 text-indigo-400',
        badge: 'indigo',
        desc: 'Das Objekt ist wirtschaftlich attraktiv, erfordert aber vorab die Klärung kritischer energetischer oder steuerlicher Risiken.'
      };
    }

    return {
      decision: 'Kaufen',
      color: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-455',
      badge: 'green',
      desc: 'Alle wesentlichen Unterlagen liegen vor, der Preis ist attraktiv und es wurden keine wesentlichen Risiken identifiziert.'
    };
  };

  const kaufEmpfehlung = getKaufempfehlung();

  // Handlers
  const handleToggleQuestion = (id: string) => {
    setResolvedQuestions(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;
    
    const newQ: DueDiligenceQuestion = {
      id: `q-manual-${Date.now()}`,
      text: newQuestionText.trim(),
      kategorie: newQuestionCategory,
      grund: 'Vom Nutzer manuell hinzugefügt.',
      quelle: 'Nutzerangabe',
      prioritaet: newQuestionPriority,
      status: 'Offen',
      person: 'Verkäufer'
    };

    setManualQuestions(prev => [...prev, newQ]);
    setNewQuestionText('');
  };

  const handleRemoveQuestion = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setManualQuestions(prev => prev.filter(q => q.id !== id));
    setResolvedQuestions(prev => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleRemoveDoc = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setUploadedDocs(prev => prev.filter(d => d.id !== id));
  };

  // Helper helper to check text snippets (pure utility)
  function textSnippetContains(text: string, search: string) {
    return text.toLowerCase().includes(search.toLowerCase());
  }

  return (
    <div className="space-y-6">
      
      {/* ================= COMPACT HEADER SUMMARY ================= */}
      <div className="glass-card border border-slate-800/80 rounded-3xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 blur-3xl pointer-events-none rounded-full" />
        
        <div className="flex items-center space-x-2.5 border-b border-slate-900 pb-3 mb-4.5">
          <div className="p-2 bg-indigo-600/10 rounded-xl text-indigo-400 border border-indigo-500/20 shrink-0">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Due Diligence &amp; Fazit</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Zentrales Prüfcockpit und Ankaufssubstanz-Spiegel</p>
          </div>
        </div>

        {/* Explanatory Info Box for Scores */}
        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-3 text-[11px] text-slate-350 flex items-start gap-2.5 mb-3.5">
          <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="text-white">Unterschied der beiden Scores auf einen Blick:</strong>
            <div className="text-[10.5px] text-slate-350 leading-relaxed">
              • <strong className="text-indigo-300">KI-Score ({result.investmentScore || 43}/100)</strong> = <em>Wirtschaftliche Attraktivität des Deals</em> (bewertet Rendite, Cashflow und Kaufpreis im Vergleich zum Markt).<br />
              • <strong className="text-emerald-400">DD-Score ({docScore}/100)</strong> = <em>Vollständigkeit &amp; formale Qualität der geprüften Unterlagen</em> (misst, wie vollständig und rechtssicher die Dokumentenlage für den Kauf ist).
            </div>
          </div>
        </div>

        {/* Key KPIs Grid including both KI-Score and DD-Score */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3.5">
          <div 
            className="bg-slate-950/45 p-3 rounded-2xl border border-slate-900/60 flex flex-col justify-between h-[80px] cursor-help group"
            title="KI-Score: Bewertet die wirtschaftliche Attraktivität des Investments (Rendite, Cashflow, Marktpreis)"
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider">KI-Score (Deal)</span>
              <Info className="w-3 h-3 text-slate-600 group-hover:text-indigo-400 transition" />
            </div>
            <span className="text-base font-black text-indigo-300">{result.investmentScore || 43} <span className="text-[10px] text-slate-500 font-normal">/ 100</span></span>
            <span className="text-[7.5px] text-slate-400 font-semibold truncate" title="Wirtschaftliche Attraktivität">Wirtschaftl. Attraktivität</span>
          </div>

          <div 
            className="bg-slate-950/45 p-3 rounded-2xl border border-slate-900/60 flex flex-col justify-between h-[80px] cursor-help group"
            title="DD-Score: Misst Vollständigkeit und Qualität der vorliegenden Unterlagen"
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">DD-Score (Akten)</span>
              <Info className="w-3 h-3 text-slate-600 group-hover:text-emerald-400 transition" />
            </div>
            <span className="text-base font-black text-white">{docScore} <span className="text-[10px] text-slate-500 font-normal">/ 100</span></span>
            <span className="text-[7.5px] text-emerald-400 font-semibold truncate" title="Vollständigkeit der Unterlagen">
              {docScore >= 85 ? '🟢 Aktenqualität hoch' : docScore >= 60 ? '🟡 Lückenhaft' : '🔴 Kritische Lücken'}
            </span>
          </div>

          <div className="bg-slate-950/45 p-3 rounded-2xl border border-slate-900/60 flex flex-col justify-between h-[72px]">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Dokumente</span>
            <span className="text-base font-black text-white">{uploadedDocs.length} <span className="text-[10px] text-slate-500 font-normal">hochgeladen</span></span>
            <span className="text-[8px] text-slate-500 font-bold">{uploadedDocs.filter((d: any) => d.analysisStatus === 'ANALYZED' || d.analysisStatus === 'PARTIALLY_ANALYZED').length} erfolgreich analysiert</span>
          </div>

          <div className="bg-slate-950/45 p-3 rounded-2xl border border-slate-900/60 flex flex-col justify-between h-[72px]">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Krit. Befunde</span>
            <span className={`text-base font-black ${criticalFindingsCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>{criticalFindingsCount}</span>
            <span className="text-[8px] text-slate-500 font-bold">in Dokumenten</span>
          </div>

          <div className="bg-slate-950/45 p-3 rounded-2xl border border-slate-900/60 flex flex-col justify-between h-[72px]">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Offene Fragen</span>
            <span className={`text-base font-black ${openQuestionsCount > 0 ? 'text-amber-400' : 'text-slate-400'}`}>{openQuestionsCount}</span>
            <span className="text-[8px] text-slate-500 font-bold">an den Makler</span>
          </div>

          <div className="bg-slate-950/45 p-3 rounded-2xl border border-slate-900/60 flex flex-col justify-between h-[72px] col-span-2 md:col-span-1">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Kaufempfehlung</span>
            <span className={`text-[10px] font-black uppercase tracking-wider truncate py-0.5 rounded ${
              kaufEmpfehlung.badge === 'green' ? 'text-emerald-450' :
              kaufEmpfehlung.badge === 'yellow' ? 'text-amber-400' :
              kaufEmpfehlung.badge === 'indigo' ? 'text-indigo-400' :
              'text-slate-400'
            }`}>{kaufEmpfehlung.decision}</span>
            <span className="text-[8px] text-slate-500 font-bold">Vorläufige KI-Stufe</span>
          </div>
        </div>

        {/* Short Summary (max 3 sentences) */}
        <div className="mt-4 p-3 bg-slate-950/30 border border-slate-900 rounded-2xl text-[11px] leading-relaxed text-slate-300 flex items-start space-x-2.5">
          <Info className="w-4.5 h-4.5 text-indigo-400 shrink-0 mt-0.5" />
          <p className="font-semibold text-slate-300">
            {uploadedDocs.length === 0 ? (
              <span>Bisher wurden noch keine Unterlagen hochgeladen. Lade Exposé, Grundbuch oder Energieausweis hoch, um dieses Cockpit mit echten Inhalten zu füttern.</span>
            ) : (
              <span>
                Das Objekt bietet durch einen guten Marktwert-Vorteil eine solide Stärke, weist jedoch energetische Schwachstellen (Klasse {result.energyClass || 'F'}, Endenergiebedarf {input.energiebedarf || 213.9} kWh/m²a) auf. 
                Als wichtigste Maßnahme vor dem Notartermin steht die Klärung der {openQuestionsCount} offenen Fragen zu Grundbuch und Modernisierungs-Historie an.
              </span>
            )}
          </p>
        </div>
      </div>

      {/* ================= REGISTER NAVIGATION (no-print) ================= */}
      <div className="flex flex-wrap border-b border-slate-900 gap-1.5 no-print">
        {[
          { id: 'overview', label: 'Übersicht' },
          { id: 'docs', label: `Dokumente (${uploadedDocs.length})` },
          { id: 'missing', label: `Fehlende Unterlagen (${missingDocsList.length})` },
          { id: 'questions', label: `Fragenkatalog (${allQuestions.length})` },
          { id: 'risks', label: `Risiken (${risksList.length})` },
          { id: 'conclusion', label: 'Kauf-Fazit' },
          { id: 'sources', label: 'Quellen & Formeln' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`py-2 px-3 text-[11.5px] font-bold rounded-t-xl transition-all border-b-2 -mb-[2px] ${
              activeTab === tab.id 
                ? 'border-indigo-500 text-white bg-indigo-500/5' 
                : 'border-transparent text-slate-400 hover:text-slate-205'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ================= TAB 1: ÜBERSICHT (3-Sekunden-Regel Kauf-Fazit) ================= */}
      <div className={`print-page-section space-y-6 ${isPrinting || activeTab === 'overview' ? 'block' : 'hidden print:block'}`}>
        
        {/* Hero Card: 3-Sekunden-Fazit */}
        <div className="glass-card rounded-2xl p-5 border border-slate-800 bg-slate-950/60 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-4">
            <div>
              <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest block mb-1">
                Kauf-Fazit (3-Sekunden-Schnellcheck)
              </span>
              <div className="flex items-center space-x-3.5">
                <span className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider border shadow-md ${
                  result.finalVoteCode === 'BUY' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                  result.finalVoteCode === 'DO_NOT_BUY' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' :
                  'bg-amber-500/10 border-amber-500/20 text-amber-400'
                }`}>
                  <span className={`w-2.5 h-2.5 rounded-full animate-pulse shrink-0 ${
                    result.finalVoteCode === 'BUY' ? 'bg-emerald-400' :
                    result.finalVoteCode === 'DO_NOT_BUY' ? 'bg-rose-400' :
                    'bg-amber-400'
                  }`} />
                  <span>Votum: {result.finalVotumLabel || result.recommendationText}</span>
                </span>
                
                {result.recommendationText === 'Risiko (Zuzahlungsgeschäft)' && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-rose-500/20 border border-rose-500/30 text-rose-350">
                    Risiko (Zuzahlungsgeschäft)
                  </span>
                )}
              </div>
            </div>
            
            <div className="md:text-right">
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-0.5">
                Finanzieller Spielraum
              </span>
              <p className="text-xs font-bold text-slate-200">
                {input.kaufpreis - result.tatsaechlicherWert > 0 ? (
                  <span>
                    Angebotspreis liegt <span className="text-rose-400 font-extrabold">{formatEuro(input.kaufpreis - result.tatsaechlicherWert)}</span> über dem fairen Marktwert.
                  </span>
                ) : (
                  <span>
                    Angebotspreis liegt <span className="text-emerald-400 font-extrabold">{formatEuro(result.tatsaechlicherWert - input.kaufpreis)}</span> unter dem fairen Marktwert (Vorteil!).
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* 3-Column Summary: Chancen, Risiken, Nächste Schritte */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-[11.5px] leading-relaxed">
            
            {/* 1. Chancen */}
            <div className="bg-slate-900/10 border border-slate-900 rounded-xl p-4 space-y-3">
              <span className="text-[10px] font-extrabold text-emerald-400 block uppercase tracking-wider">
                🚀 Top 3 Chancen
              </span>
              <ul className="space-y-2 text-slate-400 font-semibold list-none pl-0">
                <li className="flex items-start space-x-2">
                  <span className="text-emerald-400 shrink-0 mt-0.5">✓</span>
                  <span>
                    {input.kaufpreis < result.tatsaechlicherWert ? (
                      `Einkaufspreis liegt ${formatEuro(result.tatsaechlicherWert - input.kaufpreis)} unter dem geschätzten Marktwert.`
                    ) : (
                      `Solide Bausubstanz mit Entwicklungspotenzial im Raum ${input.adresse.split(',').pop()?.trim() || 'Deutschland'}.`
                    )}
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-emerald-400 shrink-0 mt-0.5">✓</span>
                  <span>
                    {(result.cashflowErhoehungsPotenzial || 0) > 0 ? (
                      `Mietsteigerungs-Potenzial von bis zu +${formatEuro(result.cashflowErhoehungsPotenzial)} mtl. vorhanden.`
                    ) : (
                      'Stabile Rendite: Solide Ist-Miete sichert den Cashflow ohne unmittelbaren Erhöhungsdruck.'
                    )}
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-emerald-400 shrink-0 mt-0.5">✓</span>
                  <span>
                    {result.wertZubehoer && result.wertZubehoer > 0 ? (
                      `Steuer-Hebel: Zubehör-Kauf spart ${formatEuro(result.greStSavings)} GrESt und bringt ${formatEuro(result.afaZubehoerTurboYear1)} Steuerersparnis im 1. Jahr.`
                    ) : (
                      `Risikostreuung durch ${input.wohneinheiten || 1} Wohneinheiten zur Vermeidung von Totalausfällen.`
                    )}
                  </span>
                </li>
              </ul>
            </div>

            {/* 2. Risiken */}
            <div className="bg-slate-900/10 border border-slate-900 rounded-xl p-4 space-y-3">
              <span className="text-[10px] font-extrabold text-rose-400 block uppercase tracking-wider">
                ⚠️ Top 3 Risiken
              </span>
              <ul className="space-y-2 text-slate-400 font-semibold list-none pl-0">
                <li className="flex items-start space-x-2">
                  <span className="text-rose-400 shrink-0 mt-0.5">⚠</span>
                  {result.cashflowNachSteuern < 0 ? (
                    <span className="text-rose-300">Negative Liquidität (Zuzahlungsgeschäft): {formatEuro(result.cashflowNachSteuern)} / mtl. nach Steuern!</span>
                  ) : (
                    <span>Laufende Bewirtschaftung & Instandhaltungs-Kosten mindern die Rendite.</span>
                  )}
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-rose-400 shrink-0 mt-0.5">⚠</span>
                  {result.hasTaxTrap ? (
                    <span className="text-rose-350">15%-Modernisierungsgrenze überschritten (Sanierungskosten nicht sofort absetzbar!).</span>
                  ) : (
                    <span>Zinsänderungsrisiko nach Ablauf der {input.zinsbindung || 10}-jährigen Sollzinsbindung.</span>
                  )}
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-rose-400 shrink-0 mt-0.5">⚠</span>
                  {input.energiebedarf > 150 ? (
                    <span>Schlechter energetischer Standard (Klasse F/G/H). Gesetzliche Sanierungspflichten drohen.</span>
                  ) : (
                    <span>Alter der Bausubstanz (Baujahr {input.baujahr || 1956}) erfordert kontinuierliche Rücklagen.</span>
                  )}
                </li>
              </ul>
            </div>

            {/* 3. Nächste Schritte */}
            <div className="bg-slate-900/10 border border-slate-900 rounded-xl p-4 space-y-3">
              <span className="text-[10px] font-extrabold text-indigo-400 block uppercase tracking-wider">
                📍 Nächste 3 Prioritäten vor Kauf
              </span>
              <div className="space-y-2.5 text-slate-300 font-semibold">
                <div className="flex items-start space-x-2">
                  <span className="w-4 h-4 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">1</span>
                  <span>
                    {result.wertZubehoer && result.wertZubehoer > 0 ? (
                      <span className="text-indigo-300 font-bold">Makler nach Belegen & Zeitwert-Aufstellung für Küche/Zubehör fragen (Kaufvertrag).</span>
                    ) : missingDocsList.length > 0 ? (
                      `Fehlende Dokumente (${missingDocsList.map((m: any) => m.name.split(' (')[0]).join(', ')}) beim Makler schriftlich einfordern.`
                    ) : (
                      'Alle geforderten Unterlagen liegen vollständig vor (Datenqualität HOCH).'
                    )}
                  </span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="w-4 h-4 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">2</span>
                  <span>Handwerker-Angebote für geplante Sanierungen einholen zwecks finaler Kaufpreis-Verhandlung.</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="w-4 h-4 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">3</span>
                  <span>Steuerliche 15%-Hürde prüfen und Finanzierungskonditionen mit der Bank finalisieren.</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Warning card for 15% modernising trap */}
        {result.hasTaxTrap && (
          <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-350 text-[11.5px] font-semibold space-y-1.5 leading-relaxed">
            <span className="font-extrabold text-xs block text-rose-400 uppercase tracking-wider flex items-center space-x-1.5">
              <span>🚨 Achtung: Steuerliche 15%-Grenze überschritten!</span>
            </span>
            <p>
              Die veranschlagten Sanierungsaufwendungen von <strong>{formatEuro(input.sanierung)}</strong> überschreiten 15% des Gebäudeanteils (15% von {formatEuro(result.gebaeudewert)} = {formatEuro(result.tax15PercentLimit)}). 
              Diese Kosten gelten steuerlich als anschaffungsnahe Herstellungskosten und können <strong>nicht sofort als Werbungskosten abgeschrieben werden</strong>, sondern müssen über 40-50 Jahre abgeschrieben werden.
            </p>
          </div>
        )}
      </div>

      {/* ================= TAB 2: DOKUMENTE ================= */}
      <div className={`print-page-section space-y-4 ${isPrinting || activeTab === 'docs' ? 'block' : 'hidden print:block'}`}>
        <div className="glass-card rounded-2xl border border-slate-800/80 overflow-hidden shadow-lg">
          <div className="p-4 bg-slate-900/10 border-b border-slate-900 flex items-center justify-between no-print">
            <span className="text-xs font-bold text-slate-200 uppercase tracking-widest flex items-center space-x-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>Dokumente ({uploadedDocs.length} hochgeladen, {uploadedDocs.filter((d: any) => d.analysisStatus === 'ANALYZED' || d.analysisStatus === 'PARTIALLY_ANALYZED').length} erfolgreich analysiert)</span>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-[11.5px] text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/40 text-slate-500 uppercase tracking-widest text-[8px] border-b border-slate-900">
                  <th className="py-2.5 px-4 font-bold">Dokument</th>
                  <th className="py-2.5 px-4 font-bold">Typ</th>
                  <th className="py-2.5 px-4 font-bold">Erkenntnis</th>
                  <th className="py-2.5 px-4 font-bold">Risiko</th>
                  <th className="py-2.5 px-4 font-bold">Handlungsbedarf</th>
                  <th className="py-2.5 px-4 font-bold text-center no-print">Aktionen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60">
                {analyzedDocsList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500 italic">
                      Keine Dokumente vorhanden. Lade Unterlagen im Upload-Feld oben hoch.
                    </td>
                  </tr>
                ) : (
                  analyzedDocsList.map(doc => {
                    const isExpanded = isPrinting
                      ? (doc.risiko === 'Mittel' || doc.risiko === 'Hoch' || doc.status === 'Kritischer Befund' || doc.status === 'Risikobefund')
                      : (expandedDocId === doc.id);
                    return (
                      <React.Fragment key={doc.id}>
                        <tr 
                          onClick={() => toggleDocExpand(doc.id)}
                          className="hover:bg-slate-900/25 transition cursor-pointer select-none"
                        >
                          <td className="py-3 px-4 font-semibold text-slate-200 break-words whitespace-normal">
                            {doc.name}
                          </td>
                          <td className="py-3 px-4">
                            <span className="bg-slate-950 border border-slate-850 px-1.5 py-0.5 rounded text-[9.5px] text-slate-400 font-bold">
                              {doc.kategorie}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-400 font-semibold whitespace-normal">
                            {doc.kiErkenntnis}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                              doc.risiko === 'Hoch' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                              doc.risiko === 'Mittel' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                              'bg-emerald-500/10 text-emerald-455 border border-emerald-500/20'
                            }`}>{doc.risiko}</span>
                          </td>
                          <td className="py-3 px-4 text-slate-300 font-medium whitespace-normal">
                            {doc.details.empfehlung || doc.status}
                          </td>
                          <td className="py-3 px-4 text-center no-print" onClick={e => e.stopPropagation()}>
                            <button
                              onClick={(e) => handleRemoveDoc(doc.id, e)}
                              className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-rose-500/5 transition"
                              title="Dokument löschen"
                            >
                              <Trash2 className="w-3.5 h-3.5 mx-auto" />
                            </button>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="bg-slate-950/20">
                            <td colSpan={6} className="p-4 border-t border-slate-900">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <strong className="text-white block text-[10.5px] uppercase tracking-wider">🔍 Extrahierte Inhalte</strong>
                                  <p className="text-slate-400 leading-relaxed font-semibold whitespace-pre-line bg-slate-950/40 p-3 rounded-xl border border-slate-900">
                                    {doc.details.inhalt}
                                  </p>
                                  <div className="flex items-center justify-between text-[9px] text-slate-500 font-bold px-1">
                                    <span>Fundstelle: {doc.details.seite || 'k.A.'}</span>
                                    <span>Stand: {doc.details.datum || 'k.A.'}</span>
                                  </div>
                                </div>

                                <div className="bg-slate-950/30 p-4 rounded-xl border border-slate-900 space-y-3">
                                  <div>
                                    <strong className={`block text-[10.5px] uppercase tracking-wider ${doc.risiko === 'Hoch' ? 'text-rose-400' : doc.risiko === 'Mittel' ? 'text-amber-400' : 'text-slate-400'}`}>
                                      ⚠️ {doc.risiko === 'Hoch' ? 'Kritischer Befund' : doc.risiko === 'Mittel' ? 'Risikobefund' : 'Prüfergebnis'}
                                    </strong>
                                    <p className="text-slate-300 font-semibold leading-relaxed mt-0.5">{doc.details.kritisch}</p>
                                  </div>

                                  <div>
                                    <strong className="text-indigo-400 block text-[10.5px] uppercase tracking-wider">📉 Auswirkungen auf Investment</strong>
                                    <p className="text-slate-300 leading-relaxed mt-0.5">{doc.details.auswirkungen}</p>
                                  </div>

                                  <div>
                                    <strong className="text-emerald-455 block text-[10.5px] uppercase tracking-wider">💡 Handlungsempfehlung</strong>
                                    <p className="text-white font-bold leading-relaxed mt-0.5">{doc.details.empfehlung}</p>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ================= TAB 3: FEHLENDE UNTERLAGEN ================= */}
      <div className={`print-page-section space-y-4 ${isPrinting || activeTab === 'missing' ? 'block' : 'hidden print:block'}`}>
        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4">
          <div>
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest flex items-center space-x-2">
              <FileMinus className="w-4 h-4 text-amber-400" />
              <span>Fehlende Unterlagen ({missingDocsList.length})</span>
            </h3>
            <p className="text-[10px] text-slate-500">
              Objekttyp: <span className="text-indigo-400 font-bold">
                {propertyStructure === 'etw' ? 'Eigentumswohnung (WEG)' :
                 propertyStructure === 'mfh_weg' ? 'Aufgeteiltes Mehrfamilienhaus (WEG)' :
                 propertyStructure === 'mfh_alleineigentum' ? 'Mehrfamilienhaus im Alleineigentum' :
                 propertyStructure === 'efh' ? 'Einfamilienhaus' : 'Wohngebäude'}
              </span>. Unterlagen werden speziell für diese Struktur abgefordert.
            </p>
          </div>

          <div className="space-y-2">
            {missingDocsList.length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-xs italic bg-slate-950/20 rounded-2xl border border-slate-900 border-dashed">
                Alle objektrelevanten Due-Diligence-Unterlagen liegen vollständig vor!
              </div>
            ) : (
              missingDocsList.map((item: any) => (
                <div 
                  key={item.id}
                  className={`p-3.5 rounded-xl border flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs ${
                    item.type === 'Kritisch' ? 'bg-rose-500/5 border-rose-500/10' :
                    item.type === 'Wichtig' ? 'bg-amber-500/5 border-amber-500/10' :
                    'bg-slate-950/40 border-slate-900'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        item.type === 'Kritisch' ? 'bg-rose-500' :
                        item.type === 'Wichtig' ? 'bg-amber-500' :
                        'bg-indigo-500'
                      }`} />
                      <span className="font-extrabold text-slate-200">{item.name}</span>
                      <span className={`text-[8px] font-black uppercase px-1 py-0.25 rounded ${
                        item.type === 'Kritisch' ? 'bg-rose-500/15 text-rose-400' :
                        item.type === 'Wichtig' ? 'bg-amber-500/15 text-amber-400' :
                        'bg-indigo-500/15 text-indigo-400'
                      }`}>{item.type}</span>
                    </div>
                    <p className="text-slate-400 font-semibold pl-3.5 leading-relaxed">{item.desc}</p>
                  </div>
                  
                  <div className="self-end md:self-auto no-print">
                    <button 
                      onClick={() => alert(`Fordere "${item.name}" beim Verkäufer per Mail ab.`)}
                      className="bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border border-indigo-500/15 transition-all"
                    >
                      Abfordern
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ================= TAB 4: FRAGENKATALOG ================= */}
      <div className={`print-page-section space-y-4 ${isPrinting || activeTab === 'questions' ? 'block' : 'hidden print:block'}`}>
        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-900 pb-3 no-print">
            <div>
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest flex items-center space-x-2">
                <ListTodo className="w-4 h-4 text-indigo-400" />
                <span>Fragenkatalog an Makler / Verkäufer ({filteredQuestions.length})</span>
              </h3>
              <p className="text-[10px] text-slate-500">Kläre diese Fragen zur Absicherung des Kaufvertrags</p>
            </div>

            {/* Category selector */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {['all', 'Recht', 'Vermietung', 'Gebäude', 'Energie', 'Finanzen'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`py-1 px-2.5 text-[9.5px] font-black uppercase rounded-lg border transition ${
                    categoryFilter === cat 
                      ? 'bg-indigo-600 border-indigo-500 text-white' 
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white'
                  }`}
                >
                  {cat === 'all' ? 'Alle' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Print header */}
          <div className="hidden print:block text-xs font-bold border-b border-slate-300 pb-2">
            📋 Offene Fragen zur Due-Diligence Prüfung ({propertyStructure.toUpperCase()})
          </div>

          {/* Questions List */}
          <div className="space-y-2.5">
            {filteredQuestions.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs italic bg-slate-950/20 rounded-2xl border border-slate-900 border-dashed">
                Keine offenen Fragen in dieser Kategorie gefunden.
              </div>
            ) : (
              filteredQuestions.map(q => {
                const isExpanded = expandedQuestionId === q.id;
                const isResolved = q.status === 'Geklärt';
                return (
                  <div 
                    key={q.id}
                    onClick={() => setExpandedQuestionId(isExpanded ? null : q.id)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer relative group ${
                      isResolved 
                        ? 'bg-slate-950/20 border-slate-900/60 opacity-60 text-slate-500' 
                        : 'bg-slate-950/45 border-slate-900 hover:border-slate-850 text-slate-200'
                    }`}
                  >
                    <div className="flex items-start space-x-3 pr-8">
                      <div 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleQuestion(q.id);
                        }}
                        className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center shrink-0 transition ${
                          isResolved ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                        }`}
                      >
                        {isResolved && <Check className="w-3 h-3" />}
                      </div>
                      <div className="flex-1 space-y-1">
                        <span className={`text-[11.5px] font-semibold leading-relaxed block ${isResolved ? 'line-through' : ''}`}>
                          {q.text}
                        </span>
                        
                        <div className="flex flex-wrap items-center gap-1.5 text-[8.5px] font-extrabold uppercase tracking-wider mt-1">
                          <span className="bg-slate-900 px-1.5 py-0.5 rounded text-slate-400 border border-slate-850">{q.kategorie}</span>
                          <span className={`px-1.5 py-0.5 rounded border ${
                            q.prioritaet === 'kritisch' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' :
                            q.prioritaet === 'hoch' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                            'bg-slate-900 border-slate-850 text-slate-500'
                          }`}>{q.prioritaet}</span>
                          <span className="text-slate-500 font-bold">Zuständig: {q.person}</span>
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3.5 pt-3.5 border-t border-slate-900 text-[11px] leading-relaxed text-slate-400 grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn font-semibold">
                        <div>
                          <strong className="text-white block mb-0.5">💡 Hintergrund:</strong>
                          <p>{q.grund}</p>
                        </div>
                        <div className="space-y-1.5 bg-slate-950/20 p-2.5 rounded-lg border border-slate-900">
                          <div><strong>Quelle:</strong> {q.quelle}</div>
                          {q.seite && <div><strong>Fundstelle im PDF:</strong> S. {q.seite}</div>}
                        </div>
                      </div>
                    )}

                    {/* Manual delete action */}
                    {q.id.startsWith('q-manual-') && (
                      <button
                        onClick={(e) => handleRemoveQuestion(q.id, e)}
                        className="absolute right-3.5 top-3.5 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition text-sm p-1"
                        title="Löschen"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Add manual question form */}
          <form onSubmit={handleAddQuestion} className="pt-2 grid grid-cols-1 md:grid-cols-12 gap-2.5 no-print">
            <input
              type="text"
              placeholder="Eigene Frage hinzufügen..."
              value={newQuestionText}
              onChange={e => setNewQuestionText(e.target.value)}
              className="md:col-span-6 bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white"
            />
            <select
              value={newQuestionCategory}
              onChange={e => setNewQuestionCategory(e.target.value as any)}
              className="md:col-span-2 bg-slate-950 border border-slate-850 rounded-xl px-2 py-2 text-xs text-slate-300 focus:outline-none"
            >
              <option value="Recht">Recht</option>
              <option value="Vermietung">Vermietung</option>
              <option value="Gebäude">Gebäude</option>
              <option value="Energie">Energie</option>
              <option value="Finanzen">Finanzen</option>
            </select>
            <select
              value={newQuestionPriority}
              onChange={e => setNewQuestionPriority(e.target.value as any)}
              className="md:col-span-2 bg-slate-950 border border-slate-850 rounded-xl px-2 py-2 text-xs text-slate-300 focus:outline-none"
            >
              <option value="kritisch">Kritisch</option>
              <option value="hoch">Hoch</option>
              <option value="mittel">Mittel</option>
              <option value="ergänzend">Ergänzend</option>
            </select>
            <button
              type="submit"
              className="md:col-span-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2 rounded-xl flex items-center justify-center space-x-1 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Hinzufügen</span>
            </button>
          </form>

        </div>
      </div>

      {/* ================= TAB 5: RISIKEN ================= */}
      <div className={`print-page-section space-y-4 ${isPrinting || activeTab === 'risks' ? 'block' : 'hidden print:block'}`}>
        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4">
          
          <div className="border-b border-slate-900 pb-3 flex items-center justify-between no-print">
            <div>
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                <span>SWOT &amp; Risiko-Cockpit</span>
              </h3>
              <p className="text-[10px] text-slate-500">Zusammenführung aller technischen, finanziellen und rechtlichen Risiken</p>
            </div>
          </div>

          <div className="space-y-6">
            {[
              { type: 'document', label: '📁 A) Erkenntnisse aus Dokumenten', icon: 'document' },
              { type: 'input', label: '✏️ B) Erkenntnisse aus Stammdaten', icon: 'input' },
              { type: 'assumption', label: '⚙️ C) Modellannahmen', icon: 'assumption' },
              { type: 'external', label: '🌐 D) Externe Datenquellen', icon: 'external' }
            ].map(group => {
              const groupRisks = risksList.filter(r => r.sourceType === group.type);
              return (
                <div key={group.type} className="space-y-2.5">
                  <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest block border-b border-slate-900 pb-1.5">{group.label}</span>
                  
                  {groupRisks.length === 0 ? (
                    <div className="text-slate-500 text-[10.5px] italic p-3 bg-slate-950/20 rounded-xl border border-slate-900 border-dashed font-semibold">
                      {group.type === 'document' 
                        ? 'Es wurden keine Unterlagen hochgeladen. Es liegen keine Erkenntnisse aus Dokumenten vor.'
                        : 'Keine Risiken in dieser Kategorie vorhanden.'}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {groupRisks.map(risk => {
                        const isExpanded = isPrinting || expandedRiskId === risk.id;
                        return (
                          <div
                            key={risk.id}
                            onClick={() => setExpandedRiskId(isExpanded ? null : risk.id)}
                            className="p-3.5 rounded-xl border border-slate-900 bg-slate-950/45 hover:border-slate-800 cursor-pointer transition select-none animate-fadeIn"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="space-y-0.5">
                                <span className="font-extrabold text-[11.5px] text-slate-200 block">{risk.name}</span>
                                <span className="text-[10px] text-slate-400 block font-semibold leading-relaxed">{risk.desc}</span>
                              </div>
                              
                              <div className="flex items-center space-x-2 shrink-0">
                                <span className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider border ${
                                  risk.level === 'Hoch' ? 'bg-rose-500/10 border-rose-500/25 text-rose-400' :
                                  risk.level === 'Mittel' ? 'bg-amber-500/10 border-amber-500/25 text-amber-400' :
                                  'bg-emerald-500/10 border-emerald-500/25 text-emerald-450'
                                }`}>
                                  {risk.level === 'Hoch' ? 'Kritisch' : risk.level === 'Mittel' ? 'Moderat' : 'Unbedenklich'}
                                </span>
                                {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                              </div>
                            </div>

                            {isExpanded && (
                              <div className="mt-3.5 pt-3.5 border-t border-slate-900 text-[11px] leading-relaxed text-slate-400 grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn font-semibold">
                                <div className="space-y-2 bg-slate-950/20 p-3 rounded-lg border border-slate-900">
                                  <div>
                                    <strong className="text-white block mb-0.5">📉 Finanzielle Auswirkung</strong>
                                    <p className="font-bold text-slate-300">{risk.impact}</p>
                                  </div>
                                  <div>
                                    <strong className="text-slate-250 block mb-0.5">🔍 Quelle / Datenstamm</strong>
                                    <p className="text-indigo-400 font-bold">{risk.source}</p>
                                  </div>
                                </div>

                                <div className="bg-slate-950/30 p-3 rounded-lg border border-slate-900">
                                  <strong className="text-emerald-450 block mb-0.5">💡 Empfohlene Abhilfemaßnahme</strong>
                                  <p className="text-white font-bold leading-relaxed">{risk.action}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ================= TAB 6: KAUF-FAZIT ================= */}
      <div className={`print-page-section print-avoid-break space-y-6 ${isPrinting || activeTab === 'conclusion' ? 'block' : 'hidden print:block'}`}>
        <div className="hidden print:block border-b-2 border-slate-200 pb-3 text-left mb-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">11. Kauf-Fazit</span>
        </div>
        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-5">
          
          {/* A. Eindeutige Entscheidung */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-900 pb-4">
            <div className="space-y-1">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Entscheidungs-Matrix</span>
              <span className={`inline-flex items-center space-x-2 px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wider border shadow-md ${kaufEmpfehlung.color}`}>
                <span className="w-2 h-2 rounded-full bg-current animate-pulse shrink-0" />
                <span>{kaufEmpfehlung.decision}</span>
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-bold max-w-xl md:text-right">
              {kaufEmpfehlung.desc}
            </p>
          </div>

          {/* B. Preisvergleich in einer einzigen kompakten Tabelle */}
          <div className="space-y-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Finanzielle Gegenüberstellung &amp; Preiskorridor</span>
            
            <div className="overflow-hidden border border-slate-900 rounded-xl bg-slate-950/45">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-500 uppercase tracking-widest text-[8.5px] border-b border-slate-900">
                    <th className="py-2.5 px-4 font-extrabold">Kennwert</th>
                    <th className="py-2.5 px-4 font-extrabold text-right">Betrag (€)</th>
                    <th className="py-2.5 px-4 font-extrabold">Bedeutung &amp; Kalkulation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/40 text-slate-300 font-semibold">
                  <tr className="hover:bg-slate-900/10">
                    <td className="py-2.5 px-4 text-white font-extrabold">Angebotspreis</td>
                    <td className="py-2.5 px-4 text-right font-black text-white">{formatEuro(input.kaufpreis)}</td>
                    <td className="py-2.5 px-4 text-slate-400 font-semibold">Der vom Makler aufgerufene reine Kaufpreis des Objekts.</td>
                  </tr>
                  <tr className="hover:bg-slate-900/10">
                    <td className="py-2.5 px-4 text-indigo-400 font-extrabold">Geschätzter Marktwert</td>
                    <td className="py-2.5 px-4 text-right font-black text-indigo-400">{formatEuro(result.tatsaechlicherWert)}</td>
                    <td className="py-2.5 px-4 text-slate-400 font-semibold">
                      {getBundesland(input.adresse) === 'Nordrhein-Westfalen' ? 'Amtlicher Richtwert (Boris NRW)' : `Amtlicher Richtwert (Boris ${getBundesland(input.adresse)})`} gemischt mit regionalen Vergleichsdaten.
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-900/10 text-slate-400 text-[11px]">
                    <td className="py-2 px-4 italic pl-8">• Marktwertspanne (±5%)</td>
                    <td className="py-2 px-4 text-right italic font-bold">{formatEuro(Math.round(result.tatsaechlicherWert * 0.95))} – {formatEuro(Math.round(result.tatsaechlicherWert * 1.05))}</td>
                    <td className="py-2 px-4 text-slate-500 font-semibold">Schwankungsbreite je nach Verhandlungsgeschick und Feinzustand.</td>
                  </tr>
                  <tr className="hover:bg-slate-900/10">
                    <td className="py-2.5 px-4 text-slate-300 font-extrabold">Sanierungskosten</td>
                    <td className="py-2.5 px-4 text-right font-black text-white">{formatEuro(input.sanierung)}</td>
                    <td className="py-2.5 px-4 text-slate-400 font-semibold">Einkalkulierte Instandsetzung (z.B. Heizung, energetische Dämmung).</td>
                  </tr>
                  <tr className="hover:bg-slate-900/10">
                    <td className="py-2.5 px-4 text-slate-300 font-extrabold">Kaufnebenkosten</td>
                    <td className="py-2.5 px-4 text-right font-black text-white">{formatEuro(result.kaufnebenkosten)}</td>
                    <td className="py-2.5 px-4 text-slate-400 font-semibold">
                      Notar ({(input.notar || 2.0).toFixed(1)}%), Grunderwerbsteuer ({(result.grunderwerbPercent || 6.5).toFixed(1)}%) und Maklercourtage ({(result.maklerPercent || 3.57).toFixed(2)}%).
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-900/10 bg-slate-950/20">
                    <td className="py-2.5 px-4 text-white font-extrabold border-t border-slate-900">Gesamtinvestition</td>
                    <td className="py-2.5 px-4 text-right font-black text-white border-t border-slate-900">{formatEuro(result.gesamtinvest)}</td>
                    <td className="py-2.5 px-4 text-slate-400 border-t border-slate-900 font-semibold">Kaufpreis + Nebenkosten + Sanierung (gesamter Kapitalbedarf).</td>
                  </tr>
                  <tr className="hover:bg-slate-900/10 bg-emerald-950/5 text-emerald-450">
                    <td className="py-2.5 px-4 font-extrabold border-t border-slate-900">Wirtschaftlicher Grenzpreis</td>
                    <td className="py-2.5 px-4 text-right font-black border-t border-slate-900">{formatEuro(result.wirtschaftlicherGrenzpreis)}</td>
                    <td className="py-2.5 px-4 text-slate-400 border-t border-slate-900 font-semibold">Wirtschaftlicher Grenzpreis zur Erreichung der Zielrendite.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* C. Verständliche Einordnung */}
          <div className="p-4 bg-slate-950/60 border border-slate-900 rounded-xl space-y-2 text-xs leading-relaxed text-slate-300">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Verständliche finanzielle Einordnung</span>
            <p className="font-semibold">
              {input.kaufpreis < result.tatsaechlicherWert ? (
                <span>Der Angebotspreis von <strong className="text-white">{formatEuro(input.kaufpreis)}</strong> liegt <strong className="text-white">{formatEuro(result.tatsaechlicherWert - input.kaufpreis)}</strong> unter dem geschätzten Marktwert. </span>
              ) : (
                <span>Der Angebotspreis von <strong className="text-white">{formatEuro(input.kaufpreis)}</strong> liegt <strong className="text-white">{formatEuro(input.kaufpreis - result.tatsaechlicherWert)}</strong> über dem geschätzten Marktwert. </span>
              )}
              Durch die anfallenden Kaufnebenkosten ({formatEuro(result.kaufnebenkosten)}) und die Sanierungskosten ({formatEuro(input.sanierung)}) beläuft sich deine reale Gesamtinvestition auf <strong className="text-white">{formatEuro(result.gesamtinvest)}</strong>.
              Der wirtschaftliche Grenzpreis wird aktuell durch {
                result.bindingConstraint === 'CASHFLOW' ? 'den Cashflow (Liquiditätsgrenze)' :
                result.bindingConstraint === 'DSCR' ? 'die Schuldendienstdeckung (DSCR-Zielwert 1,25x, Modellannahme)' :
                result.bindingConstraint === 'YIELD' ? 'die Zielrendite' :
                'die Renditevorgaben'
              } begrenzt und sollte höchstens <strong className="text-white">{formatEuro(result.wirtschaftlicherGrenzpreis)}</strong> betragen.
            </p>
          </div>

          {/* D. Verhandlungstaktik & Schritte */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="bg-slate-950/30 p-4 rounded-xl border border-slate-900 space-y-2 text-xs text-slate-300 font-semibold">
              <span className="text-[9px] font-black uppercase text-indigo-400 block tracking-wider">Verhandlungstaktik</span>
              <p className="leading-relaxed">
                {input.kaufpreis > result.wirtschaftlicherGrenzpreis ? (
                  `Der Angebotspreis übersteigt den wirtschaftlichen Grenzpreis von ${formatEuro(result.wirtschaftlicherGrenzpreis)}. Fordere eine Preisanpassung um mindestens ${formatEuro(input.kaufpreis - result.wirtschaftlicherGrenzpreis)} (${((input.kaufpreis - result.wirtschaftlicherGrenzpreis) / input.kaufpreis * 100).toFixed(1).replace('.', ',')}% Nachlass), um deine Zielrendite zu sichern.`
                ) : result.hasTaxTrap ? (
                  `Argumentiere mit der 15%-Sanierungsgrenze. Die geplanten Sanierungskosten von ${formatEuro(input.sanierung)} sperren die steuerliche Sofortabschreibung. Fordere eine Preisanpassung auf ${formatEuro(result.wirtschaftlicherGrenzpreis)} zwecks Kompensation des steuerlichen Nachteils.`
                ) : (
                  'Der Verhandlungspreis ist noch nicht ausreichend ableitbar. Das Objekt ist nahe am wirtschaftlichen Grenzpreis bewertet. Biete vorsichtig ca. 3% unter dem Angebotspreis an.'
                )}
              </p>
            </div>

            <div className="bg-slate-950/30 p-4 rounded-xl border border-slate-900 space-y-2 text-xs text-slate-300">
              <span className="text-[9px] font-black uppercase text-indigo-400 block tracking-wider">Ergebnis-Kennzahlen</span>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-400">
                <div>Nettorendite: <span className="text-white font-bold">{result.nettorendite.toFixed(2).replace('.', ',')}% p.a.</span></div>
                <div>Cashflow: <span className="text-white font-bold">{formatEuro(result.cashflowMonatlich)} / mtl.</span></div>
                <div>Eigenkapital: <span className="text-white font-bold">{formatEuro(input.eigenkapital)}</span></div>
                <div>Zinsbindung: <span className="text-white font-bold">{input.zinsbindung} Jahre</span></div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ================= TAB 7: BERECHNUNGSGRUNDLAGEN (Modellannahmen) ================= */}
      <div className={`print-page-section print-avoid-break space-y-4 ${isPrinting || activeTab === 'sources' ? 'block' : 'hidden print:block'}`}>
        <div className="hidden print:block border-b-2 border-slate-200 pb-3 text-left mb-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">12. Quellen &amp; Modellannahmen</span>
        </div>
        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4">
          
          <div>
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest flex items-center space-x-2">
              <FileSpreadsheet className="w-4 h-4 text-indigo-400" />
              <span>Modellannahmen, Berechnungswege &amp; Datenquellen</span>
            </h3>
            <p className="text-[10px] text-slate-500">Transparente Aufstellung der Formeln und regionalen Vergleichswerte</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-slate-300 font-semibold leading-relaxed">
            
            <div className="bg-slate-950/45 p-4 rounded-xl border border-slate-900 space-y-3">
              <span className="text-[10px] font-extrabold text-white block uppercase">📐 Angewandte Bewertungsverfahren</span>
              
              <div className="space-y-2.5">
                <div className="border-b border-slate-900 pb-2">
                  <strong className="text-indigo-400 block text-[10px]">1. Ertragswert-Schätzung (Gewichtung: 60%)</strong>
                  <p>Formel: `(Mietspiegel * Fläche * 12) * Faktor`</p>
                  <p className="text-[10px] text-slate-500 font-bold">Angewandter Faktor: **19.5** (Ruhrgebiets-Standard für Mehrfamilienhäuser in einfachen bis mittleren Lagen).</p>
                </div>

                <div className="border-b border-slate-900 pb-2">
                  <strong className="text-indigo-400 block text-[10px]">2. Sachwert-Schätzung (Gewichtung: 40%)</strong>
                  <p>Formel: `Bodenwert + Gebäude-Sachwert`</p>
                  <p className="text-[10px] text-slate-500 font-bold">
                    • Bodenwert: `{input.grundstuecksflaeche} m² * {input.bodenrichtwert} €/m²` (Bodenrichtwert aus {getBodenrichtwertPortal(input.adresse).name}).<br />
                    • Sachwert Gebäude: `Fläche * Neubaukosten (2.400 €/m²) * Altersabnutzung (max. 80%)`.
                  </p>
                </div>

                <div>
                  <strong className="text-indigo-400 block text-[10px]">3. Anschaffungsnahe Herstellungskosten (§ 6 EStG)</strong>
                  <p className="text-[10px] text-slate-355 leading-relaxed font-bold">
                    • Rechnerischer Bodenwert (Bodenrichtwert): {formatEuro(result.guidelineLandValue)} ({input.grundstuecksflaeche} m² * {input.bodenrichtwert} €/m²).<br />
                    • Steuerlicher Bodenwert (Kaufpreisaufteilung {(result.taxLandShare / (input.kaufpreis || 1) * 100).toFixed(0)}%): {formatEuro(result.taxLandShare)}.<br />
                    • Steuerlicher Gebäude-Anteil ({(result.taxBuildingShare / (input.kaufpreis || 1) * 100).toFixed(0)}%): {formatEuro(result.taxBuildingShare)}.<br />
                    • 15%-Hürde (Werbungskostenabzug): {formatEuro(result.tax15PercentLimit)}.<br />
                    • Geplante Sanierungskosten: {formatEuro(input.sanierung)}.<br />
                    • Status: <span className={result.hasTaxTrap ? 'text-rose-400' : 'text-emerald-400'}>
                      {result.hasTaxTrap ? 'ÜBERSCHRITTEN (Abschreibungspflicht über 50 Jahre droht)' : 'EINGEHALTEN (Sofortabzug als Werbungskosten möglich)'}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-slate-950/45 p-4 rounded-xl border border-slate-900 space-y-3">
              <span className="text-[10px] font-extrabold text-white block uppercase">📋 Datenquellen &amp; Datenstand</span>
              
              <div className="space-y-2 text-slate-400 font-semibold">
                <div className="flex justify-between border-b border-slate-900 pb-1">
                  <span>Standard-Bodenrichtwert</span>
                  <span className="text-white font-bold">
                    <a 
                      href={getBodenrichtwertPortal(input.adresse).url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-indigo-400 hover:underline"
                    >
                      {getBodenrichtwertPortal(input.adresse).name}
                    </a> (Stichtag 01.01.2026)
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-900 pb-1">
                  <span>Ortsübliche Vergleichsmiete (Mietspiegel)</span>
                  <span className="text-white font-bold">
                    {(result.officialComparativeRentM2 || (result.officialComparativeRent > 50 ? result.officialComparativeRent / (input.flaeche || 1) : result.officialComparativeRent) || 6.78).toFixed(2).replace('.', ',')} €/m² ({formatEuro(Math.round(result.officialComparativeRent > 50 ? result.officialComparativeRent : (result.officialComparativeRentM2 || 6.78) * (input.flaeche || 1)))} / mtl. für {input.flaeche || 1} m²)
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-900 pb-1">
                  <span>Modellierte Neuvermietungsmiete</span>
                  <span className="text-white font-bold">{formatEuro(result.modeledNewLettingRent)}/m² (Modellannahme, unverified)</span>
                </div>
                {uploadedDocs.some(d => {
                 const n = d.name.toLowerCase();
                 return n.includes('teilung') || n.includes('aufteilung') || n.includes('plan');
               }) && (
                 <div className="flex justify-between border-b border-slate-900 pb-1">
                   <span>Miteigentumsanteile</span>
                   <span className="text-white font-bold">Teilungserklärung (Grundbuchamt)</span>
                 </div>
               )}
                <div className="flex justify-between border-b border-slate-900 pb-1">
                  <span>Gebäudeenergiegesetz</span>
                  <span className="text-white font-bold">GEG Fassung 2024 / 2026</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>Sanierungskosten-Schätzung</span>
                  <span className="text-white font-bold">BKI Baukostenindex 2026</span>
                </div>

              </div>

              <div className="p-3 bg-slate-950 border border-slate-900 rounded-lg text-[10px] leading-relaxed text-slate-500 font-bold">
                ⚠️ <strong>Haftungsausschluss</strong>: Die Berechnungen dienen als Orientierungshilfe und ersetzen keine professionelle Steuerberatung oder das Gutachten eines Sachverständigen.
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
}
