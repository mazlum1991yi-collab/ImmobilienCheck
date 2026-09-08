import { PropertyInput, UploadedDocument } from '../utils/types';

export const CLEAN_PROPERTY_INPUT: PropertyInput = {
  adresse: '',
  kaufpreis: 0,
  sanierung: 0,
  notar: 2.0,
  grunderwerb: 6.5,
  makler: 3.57,
  eigenkapital: 50000,
  zins: 3.85,
  tilgung: 2.0,
  flaeche: 0,
  nutzflaeche: 0,
  baujahr: 0,
  bodenrichtwert: 0,
  grundstuecksflaeche: 0,
  mieteM2: 0,
  steuersatz: 42,
  bewirtschaftung: 0,
  mietspiegel: 11.50,
  kappungsgrenze: '15',
  objektTyp: 'MFH',
  zustand: 'Gepflegt',
  energietraeger: 'Fernwärme',
  einrichtung: 'Standard',
  heizungsart: 'Fernwärme',
  energiebedarf: 0,
  wohneinheiten: 1,
  bauweise: 'Massivbauweise',
  inventar: 'Keines',
  vermietungsstatus: 'vermietet',
  denkmalschutz: 'kein',
  sanierungsstand: 'teilsaniert',
  modernisierungshistorie: '',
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
  hausgeld: 0,
  verwaltung: 0,
  nichtUmlagefaehig: 0,
  mietausfallwagnis: 2.0,
  sonstigeBetriebskosten: 0,
};

export const HELENENSTRASSE_INPUT: PropertyInput = {
  adresse: 'Helenenstr. 23, 44793 Bochum',
  kaufpreis: 385000,
  sanierung: 30000, // gross budget (25210.08 net)
  notar: 2.0, // Model assumption
  grunderwerb: 6.5, // Verified NRW parameter
  makler: 3.98, // Verified broker fee
  eigenkapital: 50000,
  zins: 3.90, // Model assumption
  tilgung: 2.0, // Model assumption
  flaeche: 206.16, // Approved living area calculation
  nutzflaeche: 0,
  baujahr: 1956,
  bodenrichtwert: 220,
  grundstuecksflaeche: 128, // Ground register
  mieteM2: 11.50, // Modeled new rent (Model assumption)
  steuersatz: 42,
  bewirtschaftung: 0, // derived or overwritten
  mietspiegel: 11.50,
  kappungsgrenze: '15',
  objektTyp: 'MFH',
  zustand: 'Gepflegt',
  energietraeger: 'Gas',
  einrichtung: 'Standard',
  heizungsart: 'Etagenheizung',
  energiebedarf: 213.9,
  wohneinheiten: 4, // Operative basis
  bauweise: 'Massivbauweise',
  inventar: 'Keines',
  vermietungsstatus: 'leerstehend', // FULLY_VACANT
  denkmalschutz: 'kein',
  sanierungsstand: 'teilsaniert',
  modernisierungshistorie: '2013: Wärmeerzeuger EG\n2015: WS-Verglasung / dokumentierte Fenstermaßnahme\n2016: Dachsanierung und Dämmarbeiten\n2018: Wärmeerzeuger 2. OG\n2021: Wärmeerzeuger 1. OG',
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
  hausgeld: 0,
  verwaltung: 120, // 4 units * 30 €
  nichtUmlagefaehig: 164.93, // 206.16 * 0.8 €
  mietausfallwagnis: 2.0,
  sonstigeBetriebskosten: 103.08 // 206.16 * 0.5 €
};

export const HELENENSTRASSE_DOCS: UploadedDocument[] = [
  {
    id: 'h23-doc-01',
    filename: '01_Expose.pdf',
    name: '01_Expose.pdf',
    detectedType: 'EXPOSE',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {
      exposePreis: 385000,
      exposeFlaece: 206.16,
      exposeUnits: 4,
      exposeEnergie: 213.9,
      maklerProvision: 3.98,
      occupancy: 'FULLY_VACANT'
    },
    findings: [
      'Angebotspreis beträgt 385.000 €.',
      'Käuferprovision beträgt 3,98 % inkl. gesetzlicher MwSt.',
      'Vollständiger Leerstand des Objekts wird explizit angegeben ("Aktuell steht das gesamte Objekt leer").',
      'Grundstücksgröße wird mit ca. 128 m² beziffert.',
      'Energieklasse G und Endenergiebedarf 213,9 kWh/(m²a) sind aufgeführt.'
    ],
    riskLevel: 'Gering',
    pages: 12,
    confidence: 1.0,
    source: '01_Expose.pdf',
    summary: 'Offizielles Verkaufsexposé des Maklers für die Helenenstraße 23, Bochum.',
    keyFacts: [
      { label: 'Kaufpreis', value: 385000 },
      { label: 'Einheiten', value: 4 },
      { label: 'Mietstatus', value: 'Leerstehend' }
    ],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1', '3', '7'],
    classificationConfidence: 1.0,
    classificationSource: 'FILENAME_AND_CONTENT',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-02',
    filename: '02_Abrechnung Heizung Strom.pdf',
    name: '02_Abrechnung Heizung Strom.pdf',
    detectedType: 'ENERGY_COST_STATEMENT',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {},
    findings: [
      'Verbrauchsabrechnung Heizung & Strom liegt vor.',
      'Heizungsausgaben und Abrechnungsmodus für Leerstandszeiten erfasst.'
    ],
    riskLevel: 'Gering',
    pages: 4,
    confidence: 0.95,
    source: '02_Abrechnung Heizung Strom.pdf',
    summary: 'Verbrauchsabrechnung für Heizung und Strom der Wohneinheiten.',
    keyFacts: [],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1-4'],
    classificationConfidence: 0.95,
    classificationSource: 'FILENAME_MATCH',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-03',
    filename: '03_Baugenehmigung.pdf',
    name: '03_Baugenehmigung.pdf',
    detectedType: 'BUILDING_PERMIT',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {
      wohneinheitenGenehmigt: 4,
      baujahrGenehmigung: 1956
    },
    findings: [
      'Genehmigung von 1956 für die Errichtung des Mehrfamilienhauses mit 4 Wohneinheiten.',
      'Bauordnungsrechtliche Legalität aller 4 Wohnungen bestätigt.'
    ],
    riskLevel: 'Gering',
    pages: 3,
    confidence: 1.0,
    source: '03_Baugenehmigung.pdf',
    summary: 'Amtliche Baugenehmigungsurkunde aus dem Jahr 1956 für die Errichtung des Objekts.',
    keyFacts: [
      { label: 'Genehmigte Einheiten', value: 4 },
      { label: 'Genehmigungsjahr', value: 1956 }
    ],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1'],
    classificationConfidence: 1.0,
    classificationSource: 'CONTENT_ANALYSIS',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-04',
    filename: '04_energieausweis_K.pdf',
    name: '04_energieausweis_K.pdf',
    detectedType: 'ENERGY_CERTIFICATE',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {
      bedarf: 213.9,
      klasse: 'G',
      wohneinheitenEnergieausweis: 3
    },
    findings: [
      'Bedarfsorientierter Energieausweis von 2026 liegt vor.',
      'Endenergiebedarf beträgt 213,9 kWh/(m²a), was Klasse G entspricht.',
      'HINWEIS: Im Ausweis sind nur 3 Wohngebäude-Einheiten eingetragen (Abweichung zum Exposé und Baugenehmigung!).'
    ],
    riskLevel: 'Mittel',
    pages: 5,
    confidence: 1.0,
    source: '04_energieausweis_K.pdf',
    summary: 'Bedarfsorientierter Energieausweis zur Feststellung des energetischen Kennwerts.',
    keyFacts: [
      { label: 'Endenergiebedarf', value: 213.9 },
      { label: 'Energieeffizienzklasse', value: 'G' },
      { label: 'Gelistete Wohnungen im Energieausweis', value: 3 }
    ],
    riskFindings: [
      'Diskrepanz bei den Wohneinheiten: 3 laut Energieausweis vs. 4 laut Exposé/Baugenehmigung.',
      'Erhöhter Energiebedarf Klasse G (GEG-Nachrüstpflichten bei Dämmung ungedämmter Leitungen prüfen).'
    ],
    actionItems: [
      'Klarstellung der abweichenden Wohnungsanzahl vor dem Kauf.',
      'Energieberater zur Überprüfung von Pflichtmaßnahmen hinzuziehen.'
    ],
    sourcePages: ['2', '3'],
    classificationConfidence: 1.0,
    classificationSource: 'CONTENT_ANALYSIS',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-05',
    filename: '05_Grundrisse_Ansichten_Schnitte.pdf',
    name: '05_Grundrisse_Ansichten_Schnitte.pdf',
    detectedType: 'APPROVED_PLANS',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {},
    findings: [
      'Genehmigte Grundrisse, Ansichten und Schnitte für alle 4 Geschosse liegen vor.',
      'Räumliche Aufteilung entspricht der tatsächlichen Nutzung.'
    ],
    riskLevel: 'Gering',
    pages: 8,
    confidence: 0.95,
    source: '05_Grundrisse_Ansichten_Schnitte.pdf',
    summary: 'Architektenpläne und amtlich gestempelte Bauzeichnungen.',
    keyFacts: [],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1-8'],
    classificationConfidence: 0.95,
    classificationSource: 'FILENAME_MATCH',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-06',
    filename: '06_Wohnflaechenberechnung_Bauantrag_DG.pdf',
    name: '06_Wohnflaechenberechnung_Bauantrag_DG.pdf',
    detectedType: 'LIVING_AREA_CALCULATION',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {
      flaecheEG: 55.92,
      flaeche1OG: 55.92,
      flaeche2OG: 55.92,
      flaecheDG: 38.40,
      flaecheGesamt: 206.16
    },
    findings: [
      'Genehmigte Wohnflächenberechnung weist exakt 206,16 m² Gesamtfläche auf.',
      'Aufschlüsselung: EG 55,92 m², 1.OG 55,92 m², 2.OG 55,92 m², Dachgeschoss 38,40 m².'
    ],
    riskLevel: 'Gering',
    pages: 4,
    confidence: 1.0,
    source: '06_Wohnflaechenberechnung_Bauantrag_DG.pdf',
    summary: 'Genehmigter Bauantrag für das Dachgeschoss inklusive detaillierter Wohnflächenberechnung.',
    keyFacts: [
      { label: 'Gesamtfläche laut Berechnung', value: 206.16 },
      { label: 'Dachgeschossfläche', value: 38.40 }
    ],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['2'],
    classificationConfidence: 1.0,
    classificationSource: 'CONTENT_ANALYSIS',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-07',
    filename: '07_grundbuchblatt-432.pdf',
    name: '07_grundbuchblatt-432.pdf',
    detectedType: 'LAND_REGISTER',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {
      flur: 'Flur 23',
      flurstueck: 'Flurstück 114',
      grundstuecksflaecheGrundbuch: 128,
      abtIIBurdensExist: false,
      abtIIIBurdensExist: true,
      grundschuldAbtIII: 70000
    },
    findings: [
      'Grundbuchblatt 432 verifiziert.',
      'Flurstück 114 der Flur 23 weist eine amtliche Größe von 1 a 28 m² = 128 m² auf.',
      'Abteilung II: Alle früheren Vormerkungen sind gelöscht, keine aktuellen Lasten vorhanden.',
      'Abteilung III: Grundschuld über 70.000 € in Abteilung III im vorliegenden Grundbuchauszug eingetragen. Eine Löschung ist in den vorliegenden Unterlagen nicht erkennbar. Lastenfreistellung im Rahmen des Verkaufs notariell prüfen.'
    ],
    riskLevel: 'Mittel',
    pages: 4,
    confidence: 1.0,
    source: '07_grundbuchblatt-432.pdf',
    summary: 'Grundbuchauszug von Bochum, Blatt 432.',
    keyFacts: [
      { label: 'Grundstücksgröße', value: 128 },
      { label: 'Flurstück', value: '114' },
      { label: 'Grundschuld Abt. III', value: 70000 }
    ],
    riskFindings: [
      'Grundschuld über 70.000 € in Abteilung III im vorliegenden Grundbuchauszug eingetragen. Eine Löschung ist in den vorliegenden Unterlagen nicht erkennbar. Lastenfreistellung im Rahmen des Verkaufs notariell prüfen.'
    ],
    actionItems: [
      'Lastenfreistellung und Löschung der Grundschuld über 70.000 € im Kaufvertrag notariell absichern.'
    ],
    sourcePages: ['Bestandsverzeichnis', 'Abt. II', 'Abt. III'],
    classificationConfidence: 1.0,
    classificationSource: 'CONTENT_ANALYSIS',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-08',
    filename: '08_Wohngebaeudeversicherung.pdf',
    name: '08_Wohngebaeudeversicherung.pdf',
    detectedType: 'BUILDING_INSURANCE',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {},
    findings: [
      'Versicherungsschein zur Wohngebäudeversicherung vorhanden.',
      'Elementarschadenversicherung inklusive (wichtig für die Region).'
    ],
    riskLevel: 'Gering',
    pages: 3,
    confidence: 0.95,
    source: '08_Wohngebaeudeversicherung.pdf',
    summary: 'Versicherungsschein der Wohngebäudeversicherung.',
    keyFacts: [],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1-3'],
    classificationConfidence: 0.95,
    classificationSource: 'FILENAME_MATCH',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-09',
    filename: '09_altlastenkatasterauskunft.pdf',
    name: '09_altlastenkatasterauskunft.pdf',
    detectedType: 'CONTAMINATED_SITE_INFORMATION',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {
      altlastenRegisterEntry: false,
      miningArea: true
    },
    findings: [
      'Katasterauskunft vom Umweltamt Bochum vom 15.05.2026 liegt vor.',
      'Befund: Keine Altlastenverdachtsflächen auf dem Grundstück registriert (UNREMARKABLE).',
      'WICHTIGER HINWEIS: Grundstück befindet sich in einem bergbaulich beeinflussten Gebiet (Bergbauhinweis beachten).'
    ],
    riskLevel: 'Gering',
    pages: 2,
    confidence: 1.0,
    source: '09_altlastenkatasterauskunft.pdf',
    summary: 'Schriftliche Auskunft aus dem Altlastenverdachtsregister der Stadt Bochum.',
    keyFacts: [
      { label: 'Altlastenkataster', value: 'Keine Eintragung' },
      { label: 'Bergbaugebiet', value: 'Ja' }
    ],
    riskFindings: [
      'Hinweis auf bergbauliche Einflüsse. Es sind jedoch keine konkreten Gebäudeschäden, Schieflagen oder Bodensenkungen dokumentiert.'
    ],
    actionItems: [
      'Beim Besichtigungstermin stichprobenartig auf Setzungsrisse prüfen, da die Immobilie im Ruhrgebiet (Bochum) liegt.'
    ],
    sourcePages: ['1', '2'],
    classificationConfidence: 1.0,
    classificationSource: 'CONTENT_ANALYSIS',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-10',
    filename: '10_baulastenabfrage-telefonisch.pdf',
    name: '10_baulastenabfrage-telefonisch.pdf',
    detectedType: 'BUILDING_ENCUMBRANCE_INFORMATION',
    status: 'Teilweise analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {
      baulastenExist: false
    },
    findings: [
      'Telefonische Auskunft des Bauordnungsamtes Bochum liegt schriftlich fixiert vor.',
      'Ergebnis: Es sind keine Baulasten im Baulastenverzeichnis eingetragen (UNREMARKABLE).'
    ],
    riskLevel: 'Gering',
    pages: 1,
    confidence: 0.95,
    source: '10_baulastenabfrage-telefonisch.pdf',
    summary: 'Gedächtnisprotokoll der telefonischen Baulastenabfrage beim Bauordnungsamt.',
    keyFacts: [
      { label: 'Eingetragene Baulasten', value: 'Keine' }
    ],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1'],
    classificationConfidence: 0.95,
    classificationSource: 'FILENAME_AND_CONTENT',
    analysisStatus: 'PARTIALLY_ANALYZED'
  },
  {
    id: 'h23-doc-11',
    filename: '11_Erschliessungsbeitraeg.pdf',
    name: '11_Erschliessungsbeitraeg.pdf',
    detectedType: 'DEVELOPMENT_CONTRIBUTION_INFORMATION',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {
      erschliessungsbeitraegeAusstehend: false,
      strassenbaubeitragAusstehend: false
    },
    findings: [
      'Schreiben der Stadt Bochum bezüglich Erschließungsbeiträgen verifiziert.',
      'Erschließungsbeiträge nach BauGB fallen für die vorhandenen Straßenanlagen nicht mehr an.',
      'Straßenbaubeiträge nach KAG NRW fallen derzeit ebenfalls nicht an (UNREMARKABLE).'
    ],
    riskLevel: 'Gering',
    pages: 2,
    confidence: 1.0,
    source: '11_Erschliessungsbeitraeg.pdf',
    summary: 'Amtliche Bescheinigung über Beitragsfreiheit bezüglich Erschließung und Straßenbau.',
    keyFacts: [
      { label: 'Erschließungsbeiträge', value: 'Frei' },
      { label: 'Straßenbaubeiträge', value: 'Keine' }
    ],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1'],
    classificationConfidence: 1.0,
    classificationSource: 'CONTENT_ANALYSIS',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-12',
    filename: '12_Flurkarte.pdf',
    name: '12_Flurkarte.pdf',
    detectedType: 'CADASTRAL_MAP',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {},
    findings: [
      'Amtlicher Katasterkartenauszug (Flurkarte) liegt vor.',
      'Flurstück 114 grenzt ordnungsgemäß an öffentliche Verkehrsflächen.'
    ],
    riskLevel: 'Gering',
    pages: 1,
    confidence: 0.95,
    source: '12_Flurkarte.pdf',
    summary: 'Liegenschaftskarte (Flurkarte) mit Flurstücksabgrenzung.',
    keyFacts: [],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1'],
    classificationConfidence: 0.95,
    classificationSource: 'FILENAME_MATCH',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-13',
    filename: '13_Grundbesitzabgaben.pdf',
    name: '13_Grundbesitzabgaben.pdf',
    detectedType: 'MUNICIPAL_PROPERTY_CHARGES',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {},
    findings: [
      'Bescheid über städtische Grundbesitzabgaben eingesehen.',
      'Laufende Kosten für Abfall, Abwasser, Straßenreinigung erfasst.'
    ],
    riskLevel: 'Gering',
    pages: 2,
    confidence: 0.95,
    source: '13_Grundbesitzabgaben.pdf',
    summary: 'Städtischer Bescheid über Gebühren und Abgaben.',
    keyFacts: [],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1'],
    classificationConfidence: 0.95,
    classificationSource: 'FILENAME_MATCH',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-14',
    filename: '14_Bauakte.pdf',
    name: '14_Bauakte.pdf',
    detectedType: 'BUILDING_FILE',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {},
    findings: [
      'Auszug aus der historischen Bauakte vorhanden.',
      'Dokumentiert die bauliche Historie des Objekts seit 1956.'
    ],
    riskLevel: 'Gering',
    pages: 15,
    confidence: 0.90,
    source: '14_Bauakte.pdf',
    summary: 'Umfangreiche Auszüge aus der amtlich archivierten Bauakte der Immobilie.',
    keyFacts: [],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1-15'],
    classificationConfidence: 0.90,
    classificationSource: 'FILENAME_MATCH',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-15',
    filename: '15_Grundsteuerbescheid 2026.pdf',
    name: '15_Grundsteuerbescheid 2026.pdf',
    detectedType: 'PROPERTY_TAX_NOTICE',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {
      grundsteuerJahresBetrag: 468.11
    },
    findings: [
      'Offizieller Grundsteuerbescheid für das Kalenderjahr 2026 liegt vor.',
      'Die zu zahlende Grundsteuer beträgt exakt 468,11 € pro Jahr.'
    ],
    riskLevel: 'Gering',
    pages: 2,
    confidence: 1.0,
    source: '15_Grundsteuerbescheid 2026.pdf',
    summary: 'Grundsteuerbescheid der Stadt Bochum für das Jahr 2026.',
    keyFacts: [
      { label: 'Grundsteuer (p.a.)', value: 468.11 }
    ],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1'],
    classificationConfidence: 1.0,
    classificationSource: 'CONTENT_ANALYSIS',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-16',
    filename: '16_Bescheinigung Schornsteinfeger.pdf',
    name: '16_Bescheinigung Schornsteinfeger.pdf',
    detectedType: 'CHIMNEY_SWEEP_CERTIFICATE',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {
      anlagenBaujahre: {
        EG: 2013,
        '1OG': 2021,
        '2OG': 2018
      }
    },
    findings: [
      'Feuerstättenbescheinigung und Abgasmessprotokolle vom 30.06.2026 liegen vor.',
      'EG: Wärmeerzeuger Brötje (WSC 20 C), Baujahr 2013.',
      '1. OG: Wärmeerzeuger Vaillant (VCW DE 194/4-5), Baujahr 2021.',
      '2. OG: Wärmeerzeuger Vaillant (VCW 194/4-5), Baujahr 2018.',
      'Ergebnis: Es wurden bei der letzten Überprüfung keinerlei technische Mängel festgestellt.'
    ],
    riskLevel: 'Gering',
    pages: 2,
    confidence: 1.0,
    source: '16_Bescheinigung Schornsteinfeger.pdf',
    summary: 'Prüfungsbescheinigung des Bezirksschornsteinfegermeisters.',
    keyFacts: [
      { label: 'Heizung EG (Brötje)', value: 2013 },
      { label: 'Heizung 1. OG (Vaillant)', value: 2021 },
      { label: 'Heizung 2. OG (Vaillant)', value: 2018 }
    ],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1', '2'],
    classificationConfidence: 1.0,
    classificationSource: 'CONTENT_ANALYSIS',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-17',
    filename: '17_Rechnung Dachdeckerarbeiten.pdf',
    name: '17_Rechnung Dachdeckerarbeiten.pdf',
    detectedType: 'RENOVATION_INVOICE_ROOF',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {
      renovationYearRoof: 2016
    },
    findings: [
      'Rechnung eines Dachdecker-Meisterbetriebs aus dem Jahr 2016 liegt vor.',
      'Maßnahmen: Vollständige Dachsanierung einschließlich Wärmedämmung nach EnEV verifiziert.'
    ],
    riskLevel: 'Gering',
    pages: 3,
    confidence: 1.0,
    source: '17_Rechnung Dachdeckerarbeiten.pdf',
    summary: 'Rechnungsbeleg über durchgeführte Dachdecker- und Spenglerarbeiten.',
    keyFacts: [
      { label: 'Dachmodernisierung', value: 2016 }
    ],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1'],
    classificationConfidence: 1.0,
    classificationSource: 'CONTENT_ANALYSIS',
    analysisStatus: 'ANALYZED'
  },
  {
    id: 'h23-doc-18',
    filename: '18_Garten_Landschaftsbau.pdf',
    name: '18_Garten_Landschaftsbau.pdf',
    detectedType: 'EXTERNAL_WORKS_DOCUMENT',
    status: 'Analysiert',
    uploadedAt: '2026-08-11T12:00:00Z',
    analyzedAt: '2026-08-11T12:05:00Z',
    extractedFields: {},
    findings: [
      'Rechnungsbeleg über gärtnerische Gestaltungsarbeiten vorliegend.'
    ],
    riskLevel: 'Gering',
    pages: 2,
    confidence: 0.95,
    source: '18_Garten_Landschaftsbau.pdf',
    summary: 'Kostenbeleg über Arbeiten an den Außenanlagen.',
    keyFacts: [],
    riskFindings: [],
    actionItems: [],
    sourcePages: ['1'],
    classificationConfidence: 0.95,
    classificationSource: 'FILENAME_MATCH',
    analysisStatus: 'ANALYZED'
  }
];
