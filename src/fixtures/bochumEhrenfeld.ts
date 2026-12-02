import { PropertyInput, UploadedDocument } from '../utils/types';

export const BOCHUM_EHRENFELD_INPUT: PropertyInput = {
  adresse: 'Ehrenfeldstraße 18, 44789 Bochum',
  kaufpreis: 289000,
  sanierung: 0,
  notar: 2.0,
  grunderwerb: 6.5,
  makler: 3.57,
  eigenkapital: 65000,
  zins: 3.85,
  tilgung: 2.0,
  flaeche: 72,
  nutzflaeche: 6.5,
  baujahr: 1994,
  bodenrichtwert: 410,
  grundstuecksflaeche: 0,
  mieteM2: 15.49,
  steuersatz: 42,
  bewirtschaftung: 0,
  mietspiegel: 15.49,
  kappungsgrenze: '15',
  objektTyp: 'ETW',
  zustand: 'Gepflegt',
  energietraeger: 'Gas',
  einrichtung: 'Standard',
  heizungsart: 'Zentralheizung',
  energiebedarf: 118.0,
  wohneinheiten: 1,
  bauweise: 'Massivbauweise',
  inventar: 'Keines',
  vermietungsstatus: 'vermietet',
  denkmalschutz: 'kein',
  sanierungsstand: 'teilsaniert',
  modernisierungshistorie: '2015: Heizung laut Exposé (zu prüfen: Baujahr Wärmeerzeuger 1994 im Energieausweis)\n2025: Beschluss Dach-Sonderumlage (TOP 4 WEG-Protokoll)',
  sondertilgung: 0,
  zinsbindung: 10,
  anschlusszins: 4.0,
  holdingPeriod: 10,
  inflationRate: 2.0,
  valueAppreciationRate: 2.5,
  afaTyp: 'linear',
  targetNettorendite: 4.0,
  targetDSCREnabled: true,
  targetDSCR: 1.20,
  hausgeld: 310,
  verwaltung: 32,
  nichtUmlagefaehig: 58,
  mietausfallwagnis: 2.0,
  sonstigeBetriebskosten: 35,
  energieausweisTyp: 'Bedarfsausweis',
  energieeffizienzklasse: 'D',
  istMieteMonatlich: 1115,
  sollMieteMonatlich: 1115,
  jahresmieteIst: 13380,
  jahresmieteSoll: 13380,
  einheitenListe: [
    {
      nr: 1,
      typ: 'Wohnung',
      lage: '2. OG links (3-Zimmer-Wohnung)',
      geschoss: '2. OG',
      flaeche: 72,
      istMiete: 1115,
      sollMiete: 1115,
      nebenkosten: 210,
      m2Preis: 15.49,
      warmmiete: 1325,
      mietbeginn: '01.05.2022',
      status: 'vermietet',
      kommentar: 'Fläche laut Exposé 72,0 m², Energieausweis nennt 68,4 m²'
    }
  ]
};

export const BOCHUM_EHRENFELD_DOCS: UploadedDocument[] = [
  {
    id: 'be-doc-01',
    filename: 'Expose_Bochum_Ehrenfeld.pdf',
    name: 'Expose_Bochum_Ehrenfeld.pdf',
    detectedType: 'EXPOSE',
    status: 'Hinweis',
    uploadedAt: '2026-11-15T10:00:00Z',
    analyzedAt: '2026-11-15T10:02:00Z',
    extractedFields: {
      exposePreis: 289000,
      exposeFlaece: 72,
      exposeUnits: 1,
      exposeEnergie: 118,
      maklerProvision: 3.57
    },
    findings: [
      'Kaufpreis laut Exposé: 289.000 €.',
      'Wohnfläche ca. 72 m² (3 Zimmer, 2. OG links).',
      'Exposé bewirbt „Heizung modernisiert 2015“.'
    ],
    riskLevel: 'Mittel',
    pages: 6,
    confidence: 0.98,
    source: 'Expose_Bochum_Ehrenfeld.pdf',
    summary: 'Makler-Exposé zur 3-Zimmer-Eigentumswohnung in Bochum-Ehrenfeld.',
    keyFacts: [
      { label: 'Kaufpreis', value: 289000 },
      { label: 'Wohnfläche (Exposé)', value: '72,0 m²' },
      { label: 'Hausgeld', value: '310 €/mtl.' }
    ],
    riskFindings: [
      'Heizungsangabe („modernisiert 2015“) weicht vom Energieausweis ab (Baujahr Wärmeerzeuger 1994).'
    ],
    actionItems: [
      'Wohnflächenberechnung nach WoFlV und Wartungsbeleg zur Heizung 2015 anfordern.'
    ],
    sourcePages: ['1', '3', '6'],
    classificationConfidence: 1.0,
    classificationSource: 'FILENAME_AND_CONTENT',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'be-doc-02',
    filename: 'Energieausweis.pdf',
    name: 'Energieausweis.pdf',
    detectedType: 'ENERGY_CERTIFICATE',
    status: 'Risikobefund',
    uploadedAt: '2026-11-15T10:00:00Z',
    analyzedAt: '2026-11-15T10:02:00Z',
    extractedFields: {
      flaeche: 68.4,
      energiebedarf: 118,
      baujahrWaermeerzeuger: 1994,
      effizienzklasse: 'D'
    },
    findings: [
      'Bedarfsausweis: Endenergiebedarf 118 kWh/(m²a), Effizienzklasse D.',
      'Wohnfläche im Energieausweis: 68,4 m² (3,6 m² weniger als im Exposé).',
      'Baujahr Wärmeerzeuger laut Energieausweis: 1994 (Gas-Zentralheizung).'
    ],
    riskLevel: 'Mittel',
    pages: 4,
    confidence: 0.97,
    source: 'Energieausweis.pdf',
    summary: 'Energiebedarfsausweis mit abweichender Wohnfläche und älterem Heizungsbaujahr.',
    keyFacts: [
      { label: 'Klasse', value: 'D (118 kWh/(m²a))' },
      { label: 'Fläche', value: '68,4 m²' },
      { label: 'Heizung Baujahr', value: '1994' }
    ],
    riskFindings: [
      'Flächenwiderspruch: 3,6 m² Differenz zwischen Exposé (72 m²) und Energieausweis (68,4 m²).',
      'Heizungsalter (1994): Austauschpflicht nach § 72 GEG bzw. Modernisierungsrücklage prüfen.'
    ],
    actionItems: [
      'Brenner-/Kesseltypenschild prüfen und Preisnachlass wegen 3,6 m² Abweichung verhandeln.'
    ],
    sourcePages: ['1', '2'],
    classificationConfidence: 1.0,
    classificationSource: 'CONTENT_ANALYSIS',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'be-doc-03',
    filename: 'Grundbuchauszug.pdf',
    name: 'Grundbuchauszug.pdf',
    detectedType: 'LAND_REGISTER',
    status: 'Analysiert',
    uploadedAt: '2026-11-15T10:00:00Z',
    analyzedAt: '2026-11-15T10:02:00Z',
    extractedFields: {},
    findings: [
      'Wohnungsgrundbuchblatt für Miteigentumsanteil 84/1.000 geprüft.',
      'Keine eingetragenen Wohnrechte oder Nießbrauchrechte in Abteilung II.',
      'Abteilung III: Ablösefähige Grundschuld des Verkäufers.'
    ],
    riskLevel: 'Gering',
    pages: 5,
    confidence: 0.99,
    source: 'Grundbuchauszug.pdf',
    summary: 'Aktueller Grundbuchauszug ohne kritische Lasten in Abteilung II.',
    keyFacts: [
      { label: 'MEA', value: '84 / 1.000' },
      { label: 'Abt. II', value: 'Lastenfrei' }
    ],
    riskFindings: [],
    actionItems: ['Löschungsbewilligung für Verkäufer-Grundschuld über Notar sicherstellen.'],
    sourcePages: ['1', '3'],
    classificationConfidence: 1.0,
    classificationSource: 'CONTENT_ANALYSIS',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'be-doc-04',
    filename: 'Protokolle_2023-2025.pdf',
    name: 'Protokolle_2023-2025.pdf',
    detectedType: 'WEG-Protokolle',
    status: 'Kritischer Befund',
    uploadedAt: '2026-11-15T10:00:00Z',
    analyzedAt: '2026-11-15T10:02:00Z',
    extractedFields: {
      sonderumlage: true
    },
    findings: [
      'Eigentümerversammlungsprotokolle 2023–2025 vollständig erfasst.',
      'TOP 4 (2025): Die Eigentümer beschließen die Sanierung des Daches über eine Sonderumlage.'
    ],
    riskLevel: 'Hoch',
    pages: 18,
    confidence: 0.96,
    source: 'Protokolle_2023-2025.pdf',
    summary: 'WEG-Protokolle mit beschlossener Sonderumlage für das Dach.',
    keyFacts: [
      { label: 'TOP 4 (2025)', value: 'Dachsanierung beschlossen' },
      { label: 'Finanzierung', value: 'Sonderumlage' }
    ],
    riskFindings: [
      'Beschlossene Dach-Sonderumlage (TOP 4, S. 3) führt zu unmittelbarem zusätzlichem Kapitalbedarf.'
    ],
    actionItems: [
      'Hausverwaltung schriftlich nach der exakten Höhe der Sonderumlage für diese Wohnung (84/1.000 MEA) und der Fälligkeit fragen.'
    ],
    sourcePages: ['3', '14'],
    classificationConfidence: 1.0,
    classificationSource: 'CONTENT_ANALYSIS',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'be-doc-05',
    filename: 'Teilungserklaerung.pdf',
    name: 'Teilungserklaerung.pdf',
    detectedType: 'Teilungserklärung',
    status: 'Analysiert',
    uploadedAt: '2026-11-15T10:00:00Z',
    analyzedAt: '2026-11-15T10:02:00Z',
    extractedFields: {},
    findings: [
      'Sondereigentum an Wohnung Nr. 5 (2. OG links) nebst Kellerraum Nr. 5.',
      'Verteilungsschlüssel für Instandhaltung nach Miteigentumsanteilen (MEA).'
    ],
    riskLevel: 'Gering',
    pages: 22,
    confidence: 0.95,
    source: 'Teilungserklaerung.pdf',
    summary: 'Teilungserklärung inkl. Aufteilungsplan.',
    keyFacts: [
      { label: 'Einheit', value: 'WE Nr. 5 + Keller 5' },
      { label: 'Umlageschlüssel', value: 'Nach MEA' }
    ],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1', '8'],
    classificationConfidence: 1.0,
    classificationSource: 'CONTENT_ANALYSIS',
    analysisStatus: 'ANALYZED'
  }
];
