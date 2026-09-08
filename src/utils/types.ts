export interface RentalUnit {
  nr: number | string;
  typ?: string; // 'Wohnung' | 'Gewerbe' | 'Stellplatz'
  lage?: string; // 'EG links', '1. OG mitte', '2. OG rechts', etc.
  geschoss?: string; // 'EG', '1. OG', '2. OG', 'DG', etc.
  flaeche: number; // in m²
  istMiete: number; // € / mtl. (0 if vacant or Selbstnutzung)
  sollMiete?: number; // € / mtl.
  nebenkosten?: number; // € / mtl.
  m2Preis?: number; // € / m²
  warmmiete?: number; // € / mtl.
  mietbeginn?: string; // e.g. '01.03.2022' or 'Selbstnutzung' or '-'
  letzteErhoehung?: string;
  kaution?: string | number;
  status?: string; // 'vermietet' | 'leerstehend' | 'Selbstnutzung'
  kommentar?: string;
}

export interface PropertyInput {
  adresse: string;
  kaufpreis: number;
  sanierung: number;
  notar: number; // in %
  grunderwerb: number; // in %
  makler: number; // in %
  eigenkapital: number;
  zins: number; // in %
  tilgung: number; // in %
  flaeche: number; // m²
  nutzflaeche?: number; // m²
  baujahr: number;
  bodenrichtwert: number; // €/m²
  grundstuecksflaeche: number; // m²
  mieteM2: number; // €/m²
  steuersatz: number; // in %
  bewirtschaftung: number; // € p.a.
  mietspiegel: number; // €/m²
  kappungsgrenze: string; // "15" | "20"
  objektTyp: string;
  zustand: string;
  energietraeger: string;
  einrichtung: string;
  heizungsart: string;
  energiebedarf: number;
  wohneinheiten: number;
  bauweise: string;
  inventar: string;
  schmutzwasser?: number;
  niederschlagswasser?: number;
  grundsteuer?: number;
  abfallentsorgung?: number;
  heizung?: number;
  wasser?: number;
  strom?: number;
  versicherung?: number;

  // Rental unit breakdown
  einheitenListe?: RentalUnit[];
  istMieteMonatlich?: number;
  sollMieteMonatlich?: number;
  jahresmieteIst?: number;
  jahresmieteSoll?: number;
  energieausweisTyp?: 'Verbrauchsausweis' | 'Bedarfsausweis' | string;
  energieeffizienzklasse?: string;

  // New features
  vermietungsstatus?: string; // 'vermietet' | 'leerstehend' | 'teilvermietet'
  mietvertraege?: string; // details about leases
  denkmalschutz?: string; // 'kein' | 'Ensembleschutz' | 'Einzeldenkmal'
  sanierungsstand?: string; // 'saniert' | 'modernisiert' | 'teilsaniert' | 'sanierungsbedürftig'
  modernisierungshistorie?: string;
  sondertilgung?: number; // in % of loan p.a.
  zinsbindung?: number; // years
  anschlusszins?: number; // % p.a.
  holdingPeriod?: number; // exit year
  inflationRate?: number; // % p.a.
  valueAppreciationRate?: number; // % p.a.
  afaTyp?: 'linear' | 'degressive' | 'sonder';
  ekAnteilPercent?: number;
  wertZubehoer?: number; // kitchen, furniture etc.
  targetNettorendite?: number; // Target Netto-Rendite (%)
  targetDSCREnabled?: boolean;
  targetDSCR?: number;

  // Running costs
  hausgeld?: number;
  verwaltung?: number;
  nichtUmlagefaehig?: number;
  mietausfallwagnis?: number;
  sonstigeBetriebskosten?: number;
}

export interface UploadedDocument {
  id: string;
  filename: string;
  name: string; // for compatibility with existing code
  detectedType:
    | 'EXPOSE'
    | 'OPERATING_COST_STATEMENT'
    | 'ENERGY_COST_STATEMENT'
    | 'BUILDING_PERMIT'
    | 'ENERGY_CERTIFICATE'
    | 'APPROVED_PLANS'
    | 'LIVING_AREA_CALCULATION'
    | 'BUILDING_APPLICATION'
    | 'LAND_REGISTER'
    | 'BUILDING_INSURANCE'
    | 'CONTAMINATED_SITE_INFORMATION'
    | 'BUILDING_ENCUMBRANCE_INFORMATION'
    | 'DEVELOPMENT_CONTRIBUTION_INFORMATION'
    | 'CADASTRAL_MAP'
    | 'MUNICIPAL_PROPERTY_CHARGES'
    | 'BUILDING_FILE'
    | 'PROPERTY_TAX_NOTICE'
    | 'CHIMNEY_SWEEP_CERTIFICATE'
    | 'RENOVATION_INVOICE_ROOF'
    | 'EXTERNAL_WORKS_DOCUMENT'
    | 'CURRENT_LEASE_CONTRACT'
    | 'VACANCY_DOCUMENTATION'
    | 'Grundbuch' | 'Energieausweis' | 'Teilungserklärung' | 'Gemeinschaftsordnung' | 'Wirtschaftsplan' | 'WEG-Protokolle' | 'Mietvertrag' | 'Baugenehmigung' | 'Altlastenauskunft' | 'Baulastenauskunft' | 'Grundsteuerbescheid' | 'Schornsteinfegerbescheinigung' | 'Dachdeckerrechnung' | 'Garten-/Landschaftsbau-Rechnung' | 'Bauakte' | 'Wohngebäudeversicherung' | 'Heiz-/Nebenkostenabrechnung' | 'Grundrisse' | 'Wohnflächenberechnung' | 'Erschließungsbeiträge' | 'Flurkarte' | 'Grundbesitzabgaben' | 'Exposé' | 'Sonstige' | 'UNKNOWN';
  status: 'Analysiert' | 'Hinweis' | 'Risikobefund' | 'Kritischer Befund' | 'Teilweise analysiert';
  uploadedAt: string;
  analyzedAt: string;
  extractedFields: Record<string, any>;
  findings: string[];
  riskLevel: 'Hoch' | 'Mittel' | 'Gering';
  pages?: number;
  confidence: number;
  source: string;
  
  // Extended fields for V7.2
  summary?: string;
  keyFacts?: Array<{
    label: string;
    value: any;
    provenance?: SourceProvenance;
  }>;
  riskFindings?: string[];
  actionItems?: string[];
  sourcePages?: Array<number | string>;
  classificationConfidence?: number;
  classificationSource?: string;
  analysisStatus?: 'ANALYZED' | 'PARTIALLY_ANALYZED' | 'ANALYSIS_INCOMPLETE';
}

export type SourceType =
  | 'VERIFIED_DOCUMENT'
  | 'VERIFIED_EXTERNAL'
  | 'USER_INPUT'
  | 'MODEL_ASSUMPTION'
  | 'CALCULATION'
  | 'DATA_CONFLICT'
  | 'NOT_AVAILABLE'
  | 'DOCUMENT'
  | 'EXTERNAL_API'
  | 'MODEL';

export interface SourceProvenance<T = any> {
  value: T;
  sourceType: SourceType;
  sourceName: string;
  sourceDate?: string;
  sourcePage?: string | number;
  confidence: number;
  verified: boolean;
  extractedAt?: string;
  sourceKind?: 'DOCUMENT' | 'EXTERNAL' | 'USER_INPUT' | 'MODEL' | 'CALCULATION';
  verificationStatus?: 'VERIFIED' | 'UNVERIFIED' | 'PARTIALLY_VERIFIED' | 'CONFLICT' | 'NOT_AVAILABLE';
}

export interface PropertyFieldConflict {
  field: string;
  status: 'CONFLICT' | 'OK' | 'REQUIRES_REVIEW';
  selectedValue: any;
  alternatives: Array<{ value: any; source: string; sourceType: SourceType }>;
  requiresUserReview: boolean;
  type?: string;
  sources?: Array<{ source: string; value: any }>;
}

export interface NormalizedProperty {
  adresse: SourceProvenance<string>;
  kaufpreis: SourceProvenance<number>;
  sanierung: SourceProvenance<number>;
  notar: SourceProvenance<number>;
  grunderwerb: SourceProvenance<number>;
  makler: SourceProvenance<number>;
  eigenkapital: SourceProvenance<number>;
  zins: SourceProvenance<number>;
  tilgung: SourceProvenance<number>;
  flaeche: SourceProvenance<number>;
  nutzflaeche: SourceProvenance<number>;
  baujahr: SourceProvenance<number>;
  bodenrichtwert: SourceProvenance<number>;
  grundstuecksflaeche: SourceProvenance<number>;
  mieteM2: SourceProvenance<number>;
  steuersatz: SourceProvenance<number>;
  bewirtschaftung: SourceProvenance<number>;
  mietspiegel: SourceProvenance<number>;
  kappungsgrenze: SourceProvenance<string>;
  objektTyp: SourceProvenance<string>;
  zustand: SourceProvenance<string>;
  energietraeger: SourceProvenance<string>;
  einrichtung: SourceProvenance<string>;
  heizungsart: SourceProvenance<string>;
  energiebedarf: SourceProvenance<number>;
  wohneinheiten: SourceProvenance<number>;
  bauweise: SourceProvenance<string>;
  inventar: SourceProvenance<string>;
  einheitenListe?: SourceProvenance<RentalUnit[]>;
  istMieteMonatlich?: SourceProvenance<number>;
  sollMieteMonatlich?: SourceProvenance<number>;
  energieausweisTyp?: SourceProvenance<string>;
  energieeffizienzklasse?: SourceProvenance<string>;
  
  vermietungsstatus: SourceProvenance<string>;
  denkmalschutz: SourceProvenance<string>;
  sanierungsstand: SourceProvenance<string>;
  modernisierungshistorie: SourceProvenance<string>;
  sondertilgung: SourceProvenance<number>;
  zinsbindung: SourceProvenance<number>;
  anschlusszins: SourceProvenance<number>;
  holdingPeriod: SourceProvenance<number>;
  inflationRate: SourceProvenance<number>;
  valueAppreciationRate: SourceProvenance<number>;
  afaTyp: SourceProvenance<string>;
  ekAnteilPercent: SourceProvenance<number>;
  wertZubehoer: SourceProvenance<number>;
  targetNettorendite: SourceProvenance<number>;
  targetDSCREnabled: SourceProvenance<boolean>;
  targetDSCR: SourceProvenance<number>;
  
  // running costs
  hausgeld: SourceProvenance<number>;
  verwaltung: SourceProvenance<number>;
  nichtUmlagefaehig: SourceProvenance<number>;
  mietausfallwagnis: SourceProvenance<number>;
  sonstigeBetriebskosten: SourceProvenance<number>;

  // WEG indicator derived
  isWEG: boolean;
  propertyStructure: 'etw' | 'mfh_alleineigentum' | 'mfh_weg' | 'efh' | 'dhh' | 'unklar';
  propertyStructureLabel: string;
  propertyOccupancyStatus: 'FULLY_VACANT' | 'PARTIALLY_RENTED' | 'FULLY_RENTED' | 'UNKNOWN';
  
  // Conflicts map
  conflicts: Record<string, PropertyFieldConflict>;
  warnings: string[];
}

export interface ValuationMethod {
  name: string;
  weight: number;
  value: number;
  usedData: string[];
  sourceName: string;
  assumptions: string[];
}

export interface MarketDataResult {
  marketValueEstimate: number;
  marketValueLow: number;
  marketValueHigh: number;
  marketValueConfidence: 'Gering' | 'Mittel' | 'Hoch';
  marketValueMethods: ValuationMethod[];
  marketValueSources: string[];
  provenance: Record<string, SourceProvenance>;
}

export interface CalculationResult {
  analysisId?: string;
  objektTyp?: string;
  vermietungsstatus?: string;
  dueDiligence?: any;
  kaufpreis: number;
  flaeche: number;
  wohneinheiten: number;
  steuersatz: number;
  recommendationText?: string;
  recommendationClass?: 'kaufen' | 'pruefen' | 'nicht_kaufen';
  fazit?: string;
  recommendation?: string;
  finalVoteCode?: string;
  finalVotumLabel?: string;
  finalVotum?: string;
  votumText?: string;
  votumSubText?: string;
  chancen: string[];
  risiken: string[];
  kernpunkte?: string[];
  ekAnteilPercent: number;
  wertZubehoer: number;
  zubehoerAfaPa: number;
  zubehoerAfaMtl: number;
  afaZubehoerTurboYear1: number;
  greStSavings: number;
  leverageEffect: 'positiv' | 'negativ' | 'neutral';
  leverageText: string;
  
  notarEuro: number;
  notarPercent: number;
  taxEuro: number;
  grunderwerbPercent: number;
  agentEuro: number;
  maklerPercent: number;
  kaufnebenkosten: number;
  kaufnebenkostenQuote: number;
  gesamtinvest: number;
  darlehensSumme: number;
  rateMonatlich: number;
  zinsMonatlich: number;
  tilgungMonatlich: number;
  
  // Cashflow items (explicitly itemized)
  kaltmieteMonatlich: number;
  jahreskaltmiete: number;
  istMieteMonatlich?: number;
  jahresmieteIst?: number;
  jahresmieteSoll?: number;
  einheitenListe?: RentalUnit[];
  energieausweisTyp?: string;
  energieeffizienzklasse?: string;
  effektiveMieteMonatlich: number;
  nichtUmlagefaehigeKostenMonatlich: number;
  verwaltungskostenMonatlich: number;
  instandhaltungsruecklageMonatlich: number;
  sonstigeVermieterkostenMonatlich: number;
  
  cashflowBeforeTax: number; // Cashflow vor Steuer (mtl)
  steuereffektMonatlich: number; // Steuereffekt (mtl)
  cashflowAfterTax: number; // Cashflow nach Steuer (mtl)
  ownerCostsMtl: number; // Operational landlord expenses (mtl)
  steuerersparnisSanierungEinmalig: number; // One-time Year 1 tax savings from immediately deductible sanierung
  
  // Legacy / Compatibility fields
  /** @deprecated use cashflowBeforeTax or cashflowAfterTax explicitly */
  cashflowMonatlich: number;
  mieteMonatlich: number;
  mieteM2: number;
  /** @deprecated use cashflowAfterTax instead */
  cashflowNachSteuern: number; 
  
  sanierung: number;
  fiktiveWarmmiete: number;
  eigenbelastungMonatlich: number;
  vermoegensaufbauTilgung: number;
  
  // Equity definitions
  eigenkapitalFinanzierung: number;
  kaufnebenkostenEigenmittel: number;
  sanierungEigenmittel: number;
  gesamtEigenkapitalbedarf: number; // total out of pocket cash

  // Returns
  bruttorendite: number;
  nettorendite: number;
  roi: number; // Return on Investment (Gesamtkapitalrendite)
  cashOnCash: number; // Cash-on-Cash Return on total cash
  roe: number; // Return on Equity on total cash
  kaufpreisfaktor: number;
  nettofaktor: number;
  dscr: number;
  ltv: number;
  ekRendite: number; // RoE compatibility
  tatsaechlicherWert: number;
  targetNettorendite: number;
  marketPriceDiffPercent: number;
  
  // Limits
  maxPreisYield?: number;
  maxPreisCashflow?: number;
  maxPreisDSCR?: number;
  maxKaufpreisYield?: number;
  maxKaufpreisCashflow?: number;
  maxKaufpreisDSCR?: number;
  wirtschaftlicherGrenzpreis: number;
  bindingLimit: 'Zielrendite' | 'Cashflow' | 'DSCR (Bank)' | 'Keine';
  bindingConstraint?: 'YIELD' | 'CASHFLOW' | 'DSCR' | 'MULTIPLE' | 'NONE';
  empfohlenerZielpreis?: number;
  empfohlenerZielpreisStatus: 'derived' | 'not_derivable';
  empfohlenerZielpreisMeldung: string;

  // V7.2 economic constraint details
  maxPriceYield: number;
  maxPriceCashflow: number;
  maxPriceDSCR: number;
  
  // V7.2 cashflow scenario splitting
  currentCashflowBeforeTax: number;
  currentCashflowAfterTax: number;
  stabilizedCashflowBeforeTax: number;
  stabilizedCashflowAfterTax: number;
  economicLimitScenario: 'CURRENT' | 'STABILIZED' | 'LEASE_UP';
  taxCalculationStatus: 'MODEL_BASED' | 'VERIFIED';
  renovationTaxTreatment?: 'UNVERIFIED' | 'VERIFIED' | 'IMMEDIATELY_DEDUCTIBLE' | 'CAPITALIZED';
  
  // V7.2 detailed rent categories
  officialBaseRent: number;
  officialRentAdjustments: number;
  officialComparativeRent: number;
  officialComparativeRentM2: number;
  marketAskingRent: number;
  modeledNewLettingRent: number;
  dscrTarget: number;
  dscrTargetSource: string;
  dscrTargetVerified: boolean;

  // Scenario
  verkaufspreis: number;
  restschuldExit: number;
  spekulationssteuer: number;
  nettoExitProfit: number;
  holdingsProfitTotal: number;
  scenarioStartBasis: 'PURCHASE_PRICE' | 'MARKET_VALUE';
  scenarioStartBasisLabel: string;
  
  // Depreciations
  bodenwert: number;
  gebaeudewert: number;
  anteiligeNebenkostenGebaeude: number;
  afaBemessungsgrundlage: number;
  afaQuote: number;
  afaPa: number;
  afaMonatlich: number;
  werbungskostenMonatlich: number;
  steuerlicherUeberschuss: number;
  
  // Tax details
  taxAssessmentStatus: string;
  taxAssumptions: string[];
  taxConditions: string[];
  taxConfidence: 'Gering' | 'Mittel' | 'Hoch';
  taxNeedsProfessionalReview: boolean;
  tax15PercentLimit: number;
  hasTaxTrap: boolean;
  isEnergyCritical: boolean;
  energyClass: string;
  
  // V7.2 tax fields
  taxAllocationStatus: 'VERIFIED_DOCUMENT' | 'MODEL_ASSUMPTION' | 'NOT_AVAILABLE';
  taxTrapStatus: 'PASS' | 'FAIL' | 'UNVERIFIED';
  modelBuildingAcquisitionCost: number;
  modelThreshold15Pct: number;
  modelQualifyingRenovationCostsNet: number;
  modelThresholdExceeded: boolean;
  qualifyingRenovationCostsStatus: 'VERIFIED' | 'MODEL_ASSUMPTION';
  marketRentSourceType: 'VERIFIED_DOCUMENT' | 'MODEL_ASSUMPTION';
  marketRentVerified: boolean;
  vacancyLegalStatusCheckRequired?: boolean;
  vacancyLegalStatus?: 'VERIFIED' | 'PARTIALLY_VERIFIED' | 'NOT_VERIFIED' | 'CONFLICT';

  // Rental potential
  existingTenantIncreasePotential: number;
  vacancyRentalPotential: number;
  totalIncomePotential: number;
  
  isWEG?: boolean;
  propertyStructure?: string;
  propertyStructureLabel?: string;

  // Legacy / Compatibility fields
  maxMieteKappung: number;
  zulaessigeSollMieteM2: number;
  sollMieteMonatlich: number;
  sollRendite: number;
  cashflowErhoehungsPotenzial: number;
  
  // Land values
  propertyLandArea: number;
  landGuidelineValuePerSqm: number;
  guidelineLandValue: number;
  taxLandShare: number;
  taxBuildingShare: number;
  taxAllocationMethod: string;
  taxAllocationSource: string;
  taxAllocationVerified: boolean;

  // 15% rule
  buildingAcquisitionCostFor15Pct: number;
  threshold15Pct: number;
  threshold15PctSource: string;
  threshold15PctCalculation: string;
  threshold15PctVerified: boolean;

  // Price sensitivity
  priceSensitivity?: any; // PriceSensitivityResult (defined dynamically)

  // exit values projection array
  loanYearlyState: any[];
  yearlyCashflows: number[];
  npv: number;
  irr: number;
  amortisationsdauer: number | string;
  
  // Compatibility fields
  hausgeldMonatlich: number;
  verwaltungMonatlich: number;
  bewirtschaftung: number;
  bewirtschaftungMonatlich: number;
  nichtUmlagefaehigMonatlich: number;
  mietausfallwagnisMonatlich: number;
  sonstigeBetriebskostenMonatlich: number;
  gesamtBetriebskostenMonatlich: number;
  ruecklageMonatlich: number;
  summeNebenkostenMtl: number;
  investmentScore: number | null;
  investmentScoreStatus: 'CALCULATED' | 'NOT_EVALUABLE' | 'BLOCKED_BY_DUE_DILIGENCE';
  scoreCategories: {
    liquiditaet: number;
    rendite: number;
    risiko: number;
    standort: number;
    finanzierung: number;
  };
}

export interface DueDiligenceResult {
  ddScore: number;
  requiredDocs: Array<{ id: string; name: string; type: 'Kritisch' | 'Wichtig' | 'Ergänzend'; desc: string; weight: number }>;
  missingDocs: Array<{ id: string; name: string; type: 'Kritisch' | 'Wichtig' | 'Ergänzend'; desc: string }>;
  uploadedDocsList: UploadedDocument[];
  questions: Array<{
    id: string;
    text: string;
    kategorie: 'Recht' | 'Vermietung' | 'Gebäude' | 'Energie' | 'Finanzen';
    grund: string;
    quelle: string;
    prioritaet: 'kritisch' | 'hoch' | 'mittel' | 'ergänzend';
    status: 'Offen' | 'Geklärt';
    person: string;
  }>;
  blockingIssues: string[];
}

export interface DecisionResult {
  economicsRating: 'attraktiv' | 'akzeptabel' | 'kritisch';
  ddStatus: 'ausreichend_geprueft' | 'pruefung_offen' | 'nicht_ausreichend_bewertbar';
  finalVoteCode: 'BUY' | 'BUY_CONDITIONAL' | 'REVIEW_REQUIRED' | 'PRICE_RENEGOTIATION_REQUIRED' | 'DO_NOT_BUY';
  finalVotumLabel: string;
  finalVotum: 'Kaufen' | 'Kaufen unter Bedingungen' | 'Nur nach Preisnachlass kaufen' | 'Prüfung vor Kauf erforderlich' | 'Nicht kaufen';
  votumText: string;
  votumSubText: string;
  recommendationClass: 'kaufen' | 'pruefen' | 'nicht_kaufen';
  recommendationText: string;
  fazit: string;
  voteReasons: string[];
}

export interface ValidationStatus {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface AnalysisResult {
  normalizedProperty: NormalizedProperty;
  documentAnalysis: UploadedDocument[];
  marketData: MarketDataResult;
  calculations: CalculationResult;
  dueDiligence: DueDiligenceResult;
  decision: DecisionResult;
  provenance: Record<string, SourceProvenance>;
  validationStatus: ValidationStatus;
}

export interface ReportViewModel {
  analysisId: string;
  adresse: string;
  kaufpreis: number;
  flaeche: number;
  nutzflaeche: number;
  baujahr: number;
  wohneinheiten: number;
  objektTyp: string;
  isWEG: boolean;
  propertyStructureLabel: string;
  
  // financials
  gesamtinvest: number;
  modellwert: number;
  marktwertspanneLow: number;
  marktwertspanneHigh: number;
  wirtschaftlicherGrenzpreis: number;
  bindingLimit: string;
  empfohlenerZielpreis?: number;
  empfohlenerZielpreisStatus: string;
  empfohlenerZielpreisMeldung: string;
  
  // Land values
  propertyLandArea: number;
  landGuidelineValuePerSqm: number;
  guidelineLandValue: number;
  taxLandShare: number;
  taxBuildingShare: number;
  taxAllocationMethod: string;
  taxAllocationSource: string;
  taxAllocationVerified: boolean;

  // 15% rule
  buildingAcquisitionCostFor15Pct: number;
  threshold15Pct: number;
  threshold15PctSource: string;
  threshold15PctCalculation: string;
  threshold15PctVerified: boolean;

  // Price sensitivity
  priceSensitivity: any;

  // Cashflow items
  kaltmieteMonatlich: number;
  effektiveMieteMonatlich: number;
  nichtUmlagefaehigeKostenMonatlich: number;
  verwaltungskostenMonatlich: number;
  instandhaltungsruecklageMonatlich: number;
  sonstigeVermieterkostenMonatlich: number;
  cashflowBeforeTax: number;
  steuereffektMonatlich: number;
  cashflowAfterTax: number;
  rateMonatlich: number;
  
  // returns
  bruttorendite: number;
  nettorendite: number;
  roi: number;
  roe: number;
  cashOnCash: number;
  dscr: number;
  ltv: number;
  
  // equity
  eigenkapitalFinanzierung: number;
  kaufnebenkostenEigenmittel: number;
  sanierungEigenmittel: number;
  gesamtEigenkapitalbedarf: number;

  // DD & Decision
  ddScore: number;
  economicsRating: string;
  ddStatusLabel: string;
  finalVoteCode: string;
  finalVotumLabel: string;
  votumSubText: string;
  fazit: string;
  chancen: string[];
  risiken: string[];
  voteReasons: string[];
  blockingIssues: string[];
  
  missingDocs: Array<{ name: string; type: string; desc: string }>;
  questions: Array<{ text: string; kategorie: string; prioritaet: string; person: string }>;
  
  // tax details
  afaQuote: number;
  afaPa: number;
  greStSavings: number;
  afaZubehoerTurboYear1: number;
  wertZubehoer: number;
  hasTaxTrap: boolean;
  tax15PercentLimit: number;
  taxNeedsProfessionalReview: boolean;
  energyClass: string;
  isEnergyCritical: boolean;
  
  // V7.2 fields
  taxAllocationStatus: 'VERIFIED_DOCUMENT' | 'MODEL_ASSUMPTION' | 'NOT_AVAILABLE';
  taxTrapStatus: 'PASS' | 'FAIL' | 'UNVERIFIED';
  modelBuildingAcquisitionCost: number;
  modelThreshold15Pct: number;
  modelQualifyingRenovationCostsNet: number;
  modelThresholdExceeded: boolean;
  qualifyingRenovationCostsStatus: 'VERIFIED' | 'MODEL_ASSUMPTION';
  marketRentSourceType: 'VERIFIED_DOCUMENT' | 'MODEL_ASSUMPTION';
  marketRentVerified: boolean;
  vacancyLegalStatusCheckRequired?: boolean;
  vacancyLegalStatus?: 'VERIFIED' | 'PARTIALLY_VERIFIED' | 'NOT_VERIFIED' | 'CONFLICT';
  
  // rental potential
  existingTenantIncreasePotential: number;
  vacancyRentalPotential: number;
  totalIncomePotential: number;

  // scenarios
  verkaufspreis: number;
  restschuldExit: number;
  spekulationssteuer: number;
  nettoExitProfit: number;
  scenarioStartBasisLabel: string;
  
  // scores
  investmentScore: number | null;
  investmentScoreStatus: string;
  
  provenanceWarnings: string[];
  conflicts: string[];

  // V7.2 economic limit details
  maxPriceYield: number;
  maxPriceCashflow: number;
  maxPriceDSCR: number;
  bindingConstraint?: 'YIELD' | 'CASHFLOW' | 'DSCR' | 'MULTIPLE' | 'NONE';

  // V7.2 cashflow scenario splitting
  currentCashflowBeforeTax: number;
  currentCashflowAfterTax: number;
  stabilizedCashflowBeforeTax: number;
  stabilizedCashflowAfterTax: number;
  economicLimitScenario: 'CURRENT' | 'STABILIZED' | 'LEASE_UP';
  taxCalculationStatus: 'MODEL_BASED' | 'VERIFIED';
  renovationTaxTreatment?: 'UNVERIFIED' | 'VERIFIED' | 'IMMEDIATELY_DEDUCTIBLE' | 'CAPITALIZED';

  // V7.2 detailed rent categories
  officialBaseRent: number;
  officialRentAdjustments: number;
  officialComparativeRent: number;
  officialComparativeRentM2: number;
  marketAskingRent: number;
  modeledNewLettingRent: number;
  dscrTarget: number;
  dscrTargetSource: string;
  dscrTargetVerified: boolean;
}
