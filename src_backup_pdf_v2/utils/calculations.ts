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

  // New features
  vermietungsstatus?: string; // 'vermietet' | 'leerstehend' | 'teilvermietet'
  mietvertraege?: string; // details about leases
  denkmalschutz?: string; // 'kein' | 'Ensembleschutz' | 'Einzeldenkmal'
  sanierungsstand?: string; // 'saniert' | 'modernisiert' | 'teilsaniert' | 'sanierungsbedürftig'
  modernisierungshistorie?: string;
  sondertilgung?: number; // in % of loan p.a.
  zinsbindung?: number; // years (5, 10, 15, 20, 30)
  anschlusszins?: number; // % p.a.
  holdingPeriod?: number; // exit year (5, 10, 15, 20, 30)
  inflationRate?: number; // % p.a.
  valueAppreciationRate?: number; // % p.a.
  afaTyp?: 'linear' | 'degressive' | 'sonder'; // AfA option
  ekAnteilPercent?: number; // Eigenkapital-Anteil in % des Kaufpreises (max 20%)
  wertZubehoer?: number; // Wert des beweglichen Zubehörs (Küche, Möbel)
  targetNettorendite?: number; // Target Netto-Rendite (%)

  // Running costs
  hausgeld?: number; // €/mtl.
  verwaltung?: number; // €/mtl.
  nichtUmlagefaehig?: number; // €/mtl.
  mietausfallwagnis?: number; // % of cold rent
  sonstigeBetriebskosten?: number; // €/mtl.
}

export interface CalculationResult {
  ekAnteilPercent?: number;
  wertZubehoer?: number;
  zubehoerAfaPa?: number;
  zubehoerAfaMtl?: number;
  afaZubehoerTurboYear1?: number;
  greStSavings?: number;
  leverageEffect?: 'positiv' | 'negativ' | 'neutral';
  leverageText?: string;
  notarEuro: number;
  notarPercent: number;
  taxEuro: number;
  grunderwerbPercent: number;
  agentEuro: number;
  maklerPercent: number;
  kaufnebenkosten: number;
  tatsaechlicherWert: number;
  kaufnebenkostenQuote: number;
  gesamtinvest: number;
  darlehensSumme: number;
  rateMonatlich: number;
  zinsMonatlich: number;
  tilgungMonatlich: number;
  summeNebenkostenMtl: number;
  mieteMonatlich: number;
  kaufpreis: number;
  flaeche: number;
  bewirtschaftung: number;
  jahreskaltmiete: number;
  ruecklageMonatlich: number;
  bewirtschaftungMonatlich: number;
  bruttorendite: number;
  nettorendite: number;
  kaufpreisfaktor: number;
  nettofaktor: number;
  bodenwert: number;
  gebaeudewert: number;
  anteiligeNebenkostenGebaeude: number;
  afaBemessungsgrundlage: number;
  afaQuote: number;
  afaPa: number;
  afaMonatlich: number;
  werbungskostenMonatlich: number;
  steuerlicherUeberschuss: number;
  steuereffektMonatlich: number;
  cashflowMonatlich: number;
  cashflowNachSteuern: number;
  sanierung: number;
  
  // Owner occupied specific
  fiktiveWarmmiete: number;
  eigenbelastungMonatlich: number;
  vermoegensaufbauTilgung: number;

  // Rental Potential
  maxMieteKappung: number;
  zulaessigeSollMieteM2: number;
  sollMieteMonatlich: number;
  sollRendite: number;
  cashflowErhoehungsPotenzial: number;

  // Risk and Evaluation
  geschätzerMarktwert: number;
  marketPriceDiffPercent: number;
  tax15PercentLimit: number;
  hasTaxTrap: boolean;
  isEnergyCritical: boolean;
  energyClass: string;
  recommendation: 'JA' | 'EINGESCHRÄNKT' | 'NEIN';
  fazit: string;
  kernpunkte: string[];
  chancen: string[];
  risiken: string[];
  investmentScore: number;
  recommendationClass: 'kaufen' | 'pruefen' | 'nicht_kaufen';
  recommendationText: string;
  propertyStructure: string;
  propertyStructureLabel: string;
  isWEG: boolean;
  maxKaufpreisYield: number;
  empfohlenerZielpreis: number;
  targetNettorendite: number;
  dscr: number;
  ltv: number;
  ekRendite: number;
  steuersatz: number;
  scoreCategories: {
    liquiditaet: number;
    rendite: number;
    risiko: number;
    standort: number;
    finanzierung: number;
  };

  // Expanded financial analysis
  roi: number; // Return on Investment (Gesamtkapitalrendite)
  cashOnCash: number; // Cash-on-Cash Return
  roe: number; // Return on Equity (Eigenkapitalrendite inkl. Tilgung)
  cashflowVorFinanzierung: number;
  interestCoverageRatio: number; // Zinsdeckungsgrad
  npv: number; // Net Present Value (Kapitalwert)
  irr: number; // Internal Rate of Return (interner Zinsfuss)
  amortisationsdauer: number; // Payback Period in years

  // Expanded running costs
  hausgeldMonatlich: number;
  verwaltungMonatlich: number;
  nichtUmlagefaehigMonatlich: number;
  mietausfallwagnisMonatlich: number;
  sonstigeBetriebskostenMonatlich: number;
  gesamtBetriebskostenMonatlich: number;

  // Exit Scenario
  verkaufspreis: number;
  restschuldExit: number;
  spekulationssteuer: number;
  nettoExitProfit: number;
  holdingsProfitTotal: number;
  analysisId?: string;
}

export function formatEuro(val: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0
  }).format(val);
}

export function formatPercent(val: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(val / 100);
}

// Numerical solver for Internal Rate of Return (IRR)
function calculateIRR(initialEquity: number, cashflows: number[]): number {
  let low = -0.99;
  let high = 2.0;
  let precision = 1e-6;
  let maxIteration = 100;

  const npvAt = (r: number) => {
    let sum = -initialEquity;
    for (let t = 0; t < cashflows.length; t++) {
      sum += cashflows[t] / Math.pow(1 + r, t + 1);
    }
    return sum;
  };

  // Check endpoints
  if (npvAt(low) * npvAt(high) > 0) {
    if (npvAt(low) > 0) return low * 100;
    if (npvAt(high) < 0) return -100.0;
  }

  for (let i = 0; i < maxIteration; i++) {
    let mid = (low + high) / 2;
    let npvVal = npvAt(mid);
    if (Math.abs(npvVal) < precision) {
      return mid * 100;
    }
    if (npvVal > 0) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return ((low + high) / 2) * 100;
}

export function calculateProperty(input: PropertyInput, mode: 'capital' | 'owner'): CalculationResult {
  const {
    kaufpreis,
    sanierung,
    notar,
    grunderwerb,
    makler,
    eigenkapital,
    zins,
    tilgung,
    flaeche,
    baujahr,
    bodenrichtwert,
    grundstuecksflaeche,
    mieteM2,
    steuersatz,
    bewirtschaftung,
    mietspiegel,
    kappungsgrenze
  } = input;

  let propertyStructure = 'unklar';
  let propertyStructureLabel = 'Eigentumsstruktur noch nicht ausreichend geklärt';
  let isWEG = false;

  if (input.objektTyp === 'ETW') {
    propertyStructure = 'etw';
    propertyStructureLabel = 'Eigentumswohnung / WEG';
    isWEG = true;
  } else if (input.objektTyp === 'EFH') {
    propertyStructure = 'efh';
    propertyStructureLabel = 'Einfamilienhaus';
  } else if (input.objektTyp === 'DHH') {
    propertyStructure = 'dhh';
    propertyStructureLabel = 'Doppelhaushälfte';
  } else if (input.objektTyp === 'ZFH') {
    propertyStructure = 'zfh';
    propertyStructureLabel = 'Zweifamilienhaus';
  } else if (input.objektTyp === 'MFH') {
    propertyStructure = 'mfh_alleineigentum';
    propertyStructureLabel = 'Mehrfamilienhaus im Alleineigentum';
  } else if (input.objektTyp === 'MFH_AUFGETEILT') {
    propertyStructure = 'mfh_weg';
    propertyStructureLabel = 'aufgeteiltes Mehrfamilienhaus (WEG)';
    isWEG = true;
  } else if (input.objektTyp === 'WGH') {
    propertyStructure = 'wgh';
    propertyStructureLabel = 'Wohn- und Geschäftshaus';
  } else if (input.objektTyp === 'GEW') {
    propertyStructure = 'gew';
    propertyStructureLabel = 'Gewerbe';
  } else {
    propertyStructure = 'unklar';
    propertyStructureLabel = 'Eigentumsstruktur noch nicht ausreichend geklärt';
  }

  // Correct units count based on propertyStructure
  let finalWohneinheiten = input.wohneinheiten || 1;
  if (propertyStructure === 'etw' || propertyStructure === 'efh' || propertyStructure === 'dhh') {
    finalWohneinheiten = 1;
  } else if (propertyStructure === 'zfh') {
    finalWohneinheiten = 2;
  } else if ((propertyStructure === 'mfh_alleineigentum' || propertyStructure === 'mfh_weg' || propertyStructure === 'wgh') && finalWohneinheiten < 3) {
    finalWohneinheiten = 3;
  }

  // Running costs fallbacks
  const inputHausgeld = input.hausgeld !== undefined ? input.hausgeld : (flaeche * 3.5);
  const inputVerwaltung = input.verwaltung !== undefined ? input.verwaltung : (finalWohneinheiten * 30);
  const inputNichtUmlagefaehig = input.nichtUmlagefaehig !== undefined ? input.nichtUmlagefaehig : (flaeche * 0.8);
  const inputMietausfallwagnisRate = input.mietausfallwagnis !== undefined ? input.mietausfallwagnis : 2; // default 2%
  const inputSonstigeBetriebskosten = input.sonstigeBetriebskosten !== undefined ? input.sonstigeBetriebskosten : (flaeche * 0.5);
  const bewirtschaftungMonatlich = (bewirtschaftung || 0) / 12;

  const mieteMonatlich = flaeche * mieteM2;
  const mietausfallwagnisMonatlich = mieteMonatlich * (inputMietausfallwagnisRate / 100);
  const ruecklageMonatlich = flaeche * 1.25;

  const totalRunningCostsMtl = inputHausgeld + inputVerwaltung + inputNichtUmlagefaehig + mietausfallwagnisMonatlich + inputSonstigeBetriebskosten + ruecklageMonatlich;

  // Non-allocable costs p.a. (costs that private landlord has to pay out of pocket, not rechargeable to tenants)
  const ownerCostsMtl = inputVerwaltung + inputNichtUmlagefaehig + mietausfallwagnisMonatlich + ruecklageMonatlich;
  const ownerCostsPa = ownerCostsMtl * 12;

  // Zubehör & Grunderwerbsteuer
  const wertZubehoer = input.wertZubehoer || 0;
  const greStSavings = wertZubehoer * (grunderwerb / 100);
  const greStBase = Math.max(0, kaufpreis - wertZubehoer);

  // Kaufnebenkosten
  const notarEuro = kaufpreis * (notar / 100);
  const taxEuro = greStBase * (grunderwerb / 100);
  const agentEuro = kaufpreis * (makler / 100);
  const kaufnebenkosten = notarEuro + taxEuro + agentEuro;
  const kaufnebenkostenQuote = kaufpreis > 0 ? (kaufnebenkosten / kaufpreis) * 100 : 0;
  const gesamtinvest = kaufpreis + sanierung + kaufnebenkosten;

  // Financing (loan covers purchase price + renovations minus equity)
  const darlehensSumme = Math.max(0, kaufpreis + sanierung - eigenkapital);
  const ratePaPercent = zins + tilgung;
  const ratePa = darlehensSumme * (ratePaPercent / 100);
  const rateMonatlich = ratePa / 12;
  const zinsMonatlich = (darlehensSumme * (zins / 100)) / 12;
  const tilgungMonatlich = (darlehensSumme * (tilgung / 100)) / 12;

  const jahreskaltmiete = mieteMonatlich * 12;
  const reinertragPa = Math.max(0, jahreskaltmiete - ownerCostsPa);

  // Capital metrics
  const bruttorendite = kaufpreis > 0 ? (jahreskaltmiete / kaufpreis) * 100 : 0;
  const nettorendite = gesamtinvest > 0 ? (reinertragPa / gesamtinvest) * 100 : 0;
  const kaufpreisfaktor = jahreskaltmiete > 0 ? kaufpreis / jahreskaltmiete : 0;
  const nettofaktor = reinertragPa > 0 ? gesamtinvest / reinertragPa : 0;

  // ROI (Gesamtkapitalrendite)
  const roi = gesamtinvest > 0 ? ((reinertragPa + (darlehensSumme * (zins / 100))) / gesamtinvest) * 100 : 0;

  // Purchase Price Split for AfA (building ratio is 65% of net purchase price, 35% land value)
  const netKaufpreis = Math.max(0, kaufpreis - wertZubehoer);
  const gebaeudewert = netKaufpreis * 0.65;
  const bodenwert = netKaufpreis * 0.35;
  const anteiligeNebenkostenGebaeude = netKaufpreis > 0 ? kaufnebenkosten * (gebaeudewert / netKaufpreis) : 0;
  const afaBemessungsgrundlage = gebaeudewert + anteiligeNebenkostenGebaeude + sanierung;

  // AfA Quote selection based on building age
  let afaQuote = 2.0;
  if (baujahr < 1900) {
    afaQuote = 3.0; // Altbau vor 1900
  } else if (baujahr < 1925) {
    afaQuote = 2.5; // Altbau vor 1925
  }
  
  if (input.afaTyp === 'sonder') {
    afaQuote = 5.0; // Sonder-AfA
  }
  const afaPa = afaBemessungsgrundlage * (afaQuote / 100);
  const afaMonatlich = afaPa / 12;

  // Zubehör AfA (linear over 10 years)
  const zubehoerAfaPa = wertZubehoer * 0.10;
  const zubehoerAfaMtl = zubehoerAfaPa / 12;
  const additionalDepreciation = zubehoerAfaPa - (wertZubehoer * 0.65 * (afaQuote / 100));
  const afaZubehoerTurboYear1 = Math.max(0, additionalDepreciation) * (steuersatz / 100);

  // Taxes (Werbungskosten)
  // 15% Modernisierungsgrenze (§ 6 EStG)
  const tax15PercentLimit = gebaeudewert * 0.15;
  const hasTaxTrap = sanierung > tax15PercentLimit;

  // If inside the 15% limit, sanierung is fully deductible as advertising cost over 3 years (often modeled as immediately in year 1)
  const isImmediatelyDeductible = sanierung > 0 && !hasTaxTrap;

  // Include Zubehör depreciation in tax deduction
  const werbungskostenMonatlich = zinsMonatlich + ownerCostsMtl + afaMonatlich + zubehoerAfaMtl + (isImmediatelyDeductible ? (sanierung / 12) : 0);
  const steuerlicherUeberschuss = mieteMonatlich - werbungskostenMonatlich;
  const steuereffektMonatlich = steuerlicherUeberschuss * (steuersatz / 100);

  // Cashflow for investment
  const cashflowMonatlich = mieteMonatlich - rateMonatlich - ownerCostsMtl;
  const cashflowNachSteuern = cashflowMonatlich - steuereffektMonatlich;
  const cashflowVorFinanzierung = mieteMonatlich - ownerCostsMtl;

  // Owner occupied
  const schmutzwasserMtl = input.schmutzwasser !== undefined ? input.schmutzwasser : 10.29;
  const niederschlagswasserMtl = input.niederschlagswasser !== undefined ? input.niederschlagswasser : 4.77;
  const grundsteuerMtl = input.grundsteuer !== undefined ? input.grundsteuer : 105.08;
  const abfallentsorgungMtl = input.abfallentsorgung !== undefined ? input.abfallentsorgung : 23.00;
  const heizungMtl = input.heizung !== undefined ? input.heizung : 104.88;
  const wasserMtl = input.wasser !== undefined ? input.wasser : 41.22;
  const stromMtl = input.strom !== undefined ? input.strom : 75.00;
  const versicherungMtl = input.versicherung !== undefined ? input.versicherung : 50.09;

  const summeNebenkostenMtl = schmutzwasserMtl + niederschlagswasserMtl + grundsteuerMtl + abfallentsorgungMtl + heizungMtl + wasserMtl + stromMtl + versicherungMtl;

  const fiktiveWarmmiete = rateMonatlich + summeNebenkostenMtl;
  const eigenbelastungMonatlich = rateMonatlich + summeNebenkostenMtl + ruecklageMonatlich - mieteMonatlich;
  const vermoegensaufbauTilgung = tilgungMonatlich;

  // Rental potential
  const kappungsgrenzePercent = parseFloat(kappungsgrenze) || 15;
  const maxMieteKappung = mieteM2 * (1 + kappungsgrenzePercent / 100);
  const zulaessigeSollMieteM2 = Math.min(mietspiegel, maxMieteKappung);
  const sollMieteMonatlich = flaeche * zulaessigeSollMieteM2;
  const sollRendite = kaufpreis > 0 ? ((sollMieteMonatlich * 12) / kaufpreis) * 100 : 0;
  const cashflowErhoehungsPotenzial = Math.max(0, sollMieteMonatlich - mieteMonatlich);

  // Market estimation - Rounded to avoid false precision
  const rawGeschätzerMarktwert = (mietspiegel * flaeche * 12) * 19.5;
  const geschätzerMarktwert = Math.round(rawGeschätzerMarktwert / 1000) * 1000;
  const marketPriceDiffPercent = geschätzerMarktwert > 0 ? ((geschätzerMarktwert - kaufpreis) / geschätzerMarktwert) * 100 : 0;

  // Real Property Value estimation - Rounded to avoid false precision
  const bodenwertCalc = grundstuecksflaeche * bodenrichtwert;
  const neubaukostenM2 = 2400;
  const alter = Math.max(0, 2026 - baujahr);
  const abnutzungPercent = Math.min(0.80, alter * 0.0125);
  const gebaeudeSachwert = (flaeche * neubaukostenM2) * (1 - abnutzungPercent);
  const sachwert = Math.round((gebaeudeSachwert + bodenwertCalc) / 1000) * 1000;
  const tatsaechlicherWert = Math.round(((geschätzerMarktwert * 0.6) + (sachwert * 0.4)) / 1000) * 1000;

  // Cautious goal-oriented calculations
  const targetNettorendite = input.targetNettorendite !== undefined ? input.targetNettorendite : 4.0;
  const maxGesamtinvestTarget = targetNettorendite > 0 ? (reinertragPa / (targetNettorendite / 100)) : 0;
  const nebenkostenQuoteFrac = (notar + grunderwerb + makler) / 100;
  const maxKaufpreisYield = Math.max(0, Math.round(((maxGesamtinvestTarget - sanierung) / (1 + nebenkostenQuoteFrac)) / 1000) * 1000);
  const empfohlenerZielpreis = Math.round(Math.min(tatsaechlicherWert, maxKaufpreisYield) / 1000) * 1000;

  // Energy Class Check
  const currentYear = 2026;
  const age = currentYear - baujahr;
  let energyClass = 'F';
  if (age < 5) energyClass = 'A+';
  else if (age < 12) energyClass = 'A';
  else if (age < 20) energyClass = 'B';
  else if (age < 30) energyClass = 'C';
  else if (age < 40) energyClass = 'D';
  else if (age < 50) energyClass = 'E';
  
  const isEnergyCritical = (energyClass === 'F' || energyClass === 'G' || energyClass === 'H') && sanierung < (kaufpreis * 0.10);

  // Zins & Tilgung parameters
  const ltv = kaufpreis > 0 ? (darlehensSumme / kaufpreis) * 100 : 0;
  const dscr = rateMonatlich > 0 ? reinertragPa / (rateMonatlich * 12) : 0;
  const interestCoverageRatio = zinsMonatlich > 0 ? (mieteMonatlich - ownerCostsMtl) / zinsMonatlich : 0;

  const jahresCashflowNachSteuern = cashflowNachSteuern * 12;
  const cashOnCash = eigenkapital > 0 ? (jahresCashflowNachSteuern / eigenkapital) * 100 : 0;
  const roe = eigenkapital > 0 ? ((cashflowNachSteuern + tilgungMonatlich) * 12 / eigenkapital) * 100 : 0;
  const ekRendite = roe;

  // Scenario Holding and Exit Simulation
  const holdingPeriod = input.holdingPeriod || 10;
  const inflationRate = input.inflationRate !== undefined ? input.inflationRate : 2.0;
  const appreciationRate = input.valueAppreciationRate !== undefined ? input.valueAppreciationRate : 2.5;
  const sondertilgungRate = input.sondertilgung !== undefined ? input.sondertilgung : 0; // % of loan p.a.
  const zinsbindung = input.zinsbindung || 10;
  const anschlusszins = input.anschlusszins !== undefined ? input.anschlusszins : 4.0;

  // Simulate loan year-by-year
  let currentDebt = darlehensSumme;
  let loanYearlyState = [];
  const fixedAnnuity = rateMonatlich * 12;

  for (let year = 1; year <= holdingPeriod; year++) {
    const currentZinsRate = year <= zinsbindung ? zins : anschlusszins;
    const zinsExpense = currentDebt * (currentZinsRate / 100);
    let principalPay = fixedAnnuity - zinsExpense;

    if (principalPay > currentDebt) {
      principalPay = currentDebt;
    }
    currentDebt -= principalPay;

    // Sondertilgung
    const sondertilgungAmount = Math.min(darlehensSumme * (sondertilgungRate / 100), currentDebt);
    currentDebt -= sondertilgungAmount;

    loanYearlyState.push({
      year,
      debt: currentDebt,
      zins: zinsExpense,
      tilgung: principalPay + sondertilgungAmount
    });
  }

  const restschuldExit = currentDebt;
  const verkaufspreis = kaufpreis * Math.pow(1 + appreciationRate / 100, holdingPeriod);

  // Speculation Tax Calculation (Deutschland: Steuerfrei nach 10 Jahren)
  let spekulationssteuer = 0;
  if (holdingPeriod < 10) {
    const costBasis = kaufpreis + kaufnebenkosten + sanierung;
    // Claimed linear AfA reduces the tax cost basis, thereby increasing the taxable gain
    const totalClaimedAfa = afaPa * holdingPeriod;
    const taxableGain = verkaufspreis - costBasis + totalClaimedAfa;
    spekulationssteuer = Math.max(0, taxableGain * (steuersatz / 100));
  }

  const initialEquityProvided = gesamtinvest - darlehensSumme;
  const nettoExitProfit = verkaufspreis - restschuldExit - spekulationssteuer - initialEquityProvided;

  // Simulate dynamic yearly cashflows for IRR/NPV calculations
  let yearlyCashflows = [];
  let cumCashflow = 0;
  let paybackYear = -1;

  for (let t = 1; t <= holdingPeriod; t++) {
    const rentT = jahreskaltmiete * Math.pow(1 + inflationRate / 100, t - 1);
    const costsT = ownerCostsPa * Math.pow(1 + inflationRate / 100, t - 1);
    
    const yearZins = loanYearlyState[t - 1]?.zins || 0;
    const yearTilg = loanYearlyState[t - 1]?.tilgung || 0;
    const bankPayment = yearZins + yearTilg;

    const afaT = afaPa;
    const renovationDeduction = (t === 1 && isImmediatelyDeductible) ? sanierung : 0;
    const taxableIncomeT = rentT - costsT - yearZins - afaT - renovationDeduction;
    const taxT = taxableIncomeT * (steuersatz / 100);

    const cashflowT = rentT - costsT - bankPayment - taxT;
    yearlyCashflows.push(cashflowT);
    cumCashflow += cashflowT;

    if (paybackYear === -1 && (cumCashflow + (kaufpreis * Math.pow(1 + appreciationRate / 100, t) - (loanYearlyState[t-1]?.debt || 0)) - initialEquityProvided) > 0) {
      paybackYear = t;
    }
  }

  // NPV calculation at 4% discount rate
  const discountRate = 0.04;
  let npvSum = -initialEquityProvided;
  for (let t = 0; t < holdingPeriod; t++) {
    const flow = t === holdingPeriod - 1 
      ? yearlyCashflows[t] + (verkaufspreis - restschuldExit - spekulationssteuer)
      : yearlyCashflows[t];
    npvSum += flow / Math.pow(1 + discountRate, t + 1);
  }
  const npv = npvSum;

  // IRR Calculation
  const irrCashflows = [...yearlyCashflows];
  irrCashflows[holdingPeriod - 1] += (verkaufspreis - restschuldExit - spekulationssteuer);
  const irr = calculateIRR(initialEquityProvided, irrCashflows);

  // Payback duration fallback
  const amortisationsdauer = paybackYear !== -1 ? paybackYear : holdingPeriod + 1;
  const holdingsProfitTotal = cumCashflow + (verkaufspreis - restschuldExit - spekulationssteuer);

  // Recommendation engine
  let recommendation: 'JA' | 'EINGESCHRÄNKT' | 'NEIN' = 'JA';
  let fazit = '';
  const kernpunkte: string[] = [];
  const chancen: string[] = [];
  const risiken: string[] = [];

  if (mode === 'capital') {
    if (bruttorendite >= 8.5 && cashflowNachSteuern >= -50 && !hasTaxTrap) {
      recommendation = 'JA';
      fazit = 'Dieses Objekt stellt ein exzellentes Investment dar. Die Rendite ist extrem stark und der Kaufpreis liegt weit unter dem Marktwert.';
    } else if (sanierung > 100000 || hasTaxTrap || cashflowNachSteuern < -100) {
      recommendation = 'EINGESCHRÄNKT';
      fazit = 'Kaufempfehlung mit Einschränkungen. Trotz sehr guter theoretischer Rendite bergen die hohen Sanierungskosten oder der negative Cashflow erhöhte finanzielle Risiken.';
    } else {
      recommendation = 'JA';
      fazit = 'Solides Investment. Das Verhältnis von Kaufpreis zu Marktwert ist sehr attraktiv und der Hebel stützt den Vermögensaufbau.';
    }

    const preisVorteil = Math.max(0, tatsaechlicherWert - kaufpreis);
    if (preisVorteil > 0) {
      kernpunkte.push(`🏷️ **Marktpreis-Vorteil:** Der Angebotspreis von ${formatEuro(kaufpreis)} liegt ${formatEuro(preisVorteil)} unter dem tatsächlichen Marktwert von ${formatEuro(tatsaechlicherWert)}.`);
    } else {
      kernpunkte.push(`🏷️ **Marktpreis-Aufschlag:** Der Angebotspreis von ${formatEuro(kaufpreis)} liegt ${formatEuro(kaufpreis - tatsaechlicherWert)} über dem tatsächlichen Marktwert von ${formatEuro(tatsaechlicherWert)}.`);
    }
    kernpunkte.push(cashflowNachSteuern >= 0
      ? `💰 **Cashflow-Plus:** Du erzielst ab Tag 1 ein passives Plus von +${formatEuro(cashflowNachSteuern)} mtl. (nach Steuern).`
      : `⚠️ **Eigenbeitrag nötig:** Du musst monatlich ${formatEuro(Math.abs(cashflowNachSteuern))} zuschießen (nach Steuern).`);
    kernpunkte.push(hasTaxTrap
      ? `🛑 **Steuer-Sperre:** Die Sanierung übersteigt die 15%-Gebäudegrenze. Kein Sofortabzug möglich.`
      : `💸 **Steuersparer:** Die Sanierungskosten von ${formatEuro(sanierung)} sind voll steuerlich als Werbungskosten absetzbar.`);
    kernpunkte.push(bruttorendite >= 5.5
      ? `📈 **Rendite-Hebel:** Sehr gute Rendite von ${bruttorendite.toFixed(2).replace('.', ',')}% stützt die Tilgung.`
      : `📉 **Rendite-Warnung:** Geringe Bruttorendite schlägt das aktuelle Zinsniveau kaum.`);

    if (hasTaxTrap) risiken.push(`**Steuer-Falle:** Sanierungskosten müssen über 50 Jahre linear abgeschrieben werden (§ 6 EStG).`);
    if (isEnergyCritical) risiken.push(`**Energie-Risiko:** Geringe Dämmung (Klasse ${energyClass}) bei niedrigem Sanierungsbudget. GEG-Modernisierungspflicht droht.`);
    if (darlehensSumme > kaufpreis * 0.90) risiken.push(`**Hoher Hebel:** Geringes Eigenkapital erhöht das Zinsänderungsrisiko bei Anschlussfinanzierung.`);
    if (bruttorendite < 4.0) risiken.push(`**Renditeschwäche:** Die Bruttorendite (${bruttorendite.toFixed(2).replace('.', ',')}% p.a.) schlägt die Inflationsrate kaum.`);
    risiken.push(`**Leerstandsrisiko:** Standardmäßig 2% Fluktuations-Leerstand einrechnen.`);

    if (!hasTaxTrap && sanierung > 0) chancen.push(`**Steuerspar-Hebel:** Sofortige steuerliche Absetzbarkeit der Sanierung von ${formatEuro(sanierung)}.`);
    if (bruttorendite >= 6.0) chancen.push(`**Cashflow-Maschine:** Hohe Rendite sorgt für echten Überschuss nach Abzug aller Bankraten.`);
    if (eigenkapital >= kaufpreis * 0.20) chancen.push(`**Gute Bonität:** Über 20% Eigenkapital sichern dir erstklassige Zinskonditionen bei der Bank.`);
    chancen.push(`**Lagepotenzial:** Solide Nachfrage sichert langfristige Vermietbarkeit.`);

  } else {
    // Owner-occupied mode
    if (eigenbelastungMonatlich <= 100) {
      recommendation = 'JA';
      fazit = 'Wirtschaftlich hochgradig attraktiv! Das Wohnen im Eigenheim ist kaum teurer (oder sogar günstiger) als deine bisherige Miete.';
    } else if (eigenbelastungMonatlich > 500) {
      recommendation = 'EINGESCHRÄNKT';
      fazit = 'Die monatliche finanzielle Belastung ist hoch. Prüfe genau, ob dein Haushaltsbudget diese Belastung dauerhaft tragen kann.';
    } else {
      recommendation = 'JA';
      fazit = 'Gute Alternative zur Miete. Die monatliche Belastung ist moderat, während du parallel echten Vermögensaufbau (Tilgung) betreibst.';
    }

    kernpunkte.push(`🏠 **Miet-Freiheit:** Du sparst monatlich ${formatEuro(flaeche * mieteM2)} Kaltmiete.`);
    kernpunkte.push(eigenbelastungMonatlich <= 0
      ? `💵 **Finanz-Gewinn:** Das Eigenheim ist monatlich günstiger als deine Miete.`
      : `💳 **Eigenbelastung:** Deine monatliche Mehrbelastung im Vergleich zur Miete liegt bei ${formatEuro(eigenbelastungMonatlich)}.`);
    kernpunkte.push(`🐷 **Sparstrumpf:** Durch die monatliche Tilgung von ${formatEuro(tilgungMonatlich)} baust du Vermögen im Eigenheim auf.`);
    kernpunkte.push(sanierung > 0
      ? `🔧 **Modernisierung:** ${formatEuro(sanierung)} Sanierung hebt den Wohnstandard nachhaltig.`
      : `✅ **Einzugsbereit:** Keine unmittelbaren Modernisierungskosten veranschlagt.`);

    if (isEnergyCritical) risiken.push(`**Sanierungsstau:** Hohes Gebäudealter (Klasse ${energyClass}) erfordert womöglich bald hohe thermische Sanierungsmaßnahmen.`);
    if (darlehensSumme > kaufpreis * 0.95) risiken.push(`**Finanzierungsrisiko:** Fast 100% Finanzierung führt zu hohen monatlichen Raten und Zinsrisiko.`);
    risiken.push(`**Instandhaltungsrisiko:** Eigenbesitzer trägt sämtliche Reparaturkosten vollumfänglich.`);

    chancen.push(`**Mietfreiheit:** Du investierst in deine eigene Tasche statt in deine Vermieter.`);
    if (eigenkapital >= kaufpreis * 0.20) chancen.push(`**Gute Konditionen:** Genügend Eigenkapital drückt den Sollzins.`);
    chancen.push(`**Wertsteigerung:** Langfristig partizipierst du an der Wertsteigerung der Immobilie.`);
  }

  // Score Categories calculation
  let scoreLiquiditaet = 3;
  if (cashflowMonatlich >= 300) scoreLiquiditaet = 5;
  else if (cashflowMonatlich >= 100) scoreLiquiditaet = 4;
  else if (cashflowMonatlich >= 0) scoreLiquiditaet = 3;
  else if (cashflowMonatlich >= -150) scoreLiquiditaet = 2;
  else scoreLiquiditaet = 1;

  let scoreRendite = 3;
  if (nettorendite >= 6) scoreRendite = 5;
  else if (nettorendite >= 4.5) scoreRendite = 4;
  else if (nettorendite >= 3.5) scoreRendite = 3;
  else if (nettorendite >= 2.5) scoreRendite = 2;
  else scoreRendite = 1;

  let riskPoints = 0;
  if (hasTaxTrap) riskPoints += 1.5;
  if (isEnergyCritical) riskPoints += 1.5;
  if (darlehensSumme > kaufpreis * 0.90) riskPoints += 1;
  if (bruttorendite < 4.5) riskPoints += 1;
  let scoreRisiko = Math.max(1, Math.min(5, Math.round(5 - riskPoints)));

  let scoreStandort = 3;
  if (bodenrichtwert >= 300) scoreStandort = 5;
  else if (bodenrichtwert >= 200) scoreStandort = 4;
  else if (bodenrichtwert >= 100) scoreStandort = 3;
  else if (bodenrichtwert >= 50) scoreStandort = 2;
  else scoreStandort = 1;

  let scoreFinanzierung = 3;
  if (zins <= 3.2) scoreFinanzierung = 5;
  else if (zins <= 3.9) scoreFinanzierung = 4;
  else if (zins <= 4.5) scoreFinanzierung = 3;
  else if (zins <= 5.2) scoreFinanzierung = 2;
  else scoreFinanzierung = 1;

  const subScoreLiq = scoreLiquiditaet * 20;
  const subScoreRen = scoreRendite * 20;
  const subScoreRis = scoreRisiko * 20;
  const subScoreLoc = scoreStandort * 20;
  const subScoreFin = scoreFinanzierung * 20;
  
  let investmentScore = Math.round(
    subScoreLiq * 0.25 + 
    subScoreRen * 0.25 + 
    subScoreLoc * 0.15 + 
    subScoreFin * 0.20 + 
    subScoreRis * 0.15
  );

  let recommendationClass: 'kaufen' | 'pruefen' | 'nicht_kaufen' = 'pruefen';
  let recommendationText = 'PRÜFEN';
  if (investmentScore >= 80) {
    recommendationClass = 'kaufen';
    recommendationText = mode === 'capital' ? 'KAUFEN (Top Rendite)' : 'KAUFEN (Sehr gute Alternative)';
  } else if (investmentScore >= 50) {
    recommendationClass = 'pruefen';
    recommendationText = 'PRÜFEN (Solide Kennzahlen)';
  } else {
    recommendationClass = 'nicht_kaufen';
    recommendationText = 'NICHT KAUFEN (Hohes Risiko)';
  }

  // Override scoring & recommendation if it's a capital investment and has negative net cashflow (Zuzahlungsgeschäft)
  if (mode === 'capital' && cashflowNachSteuern < 0) {
    investmentScore = Math.min(50, investmentScore);
    recommendationClass = 'nicht_kaufen';
    recommendationText = 'Risiko (Zuzahlungsgeschäft)';
  }

  // Leverage effect calculation
  const leverageEffect = roi > zins ? 'positiv' : roi < zins ? 'negativ' : 'neutral';
  const leverageText = leverageEffect === 'positiv'
    ? 'Positiver Hebeleffekt: Da die Gesamtkapitalrendite (ROI) über dem Fremdkapitalzins liegt, steigert der Fremdkapitaleinsatz deine Eigenkapitalrendite (ROE).'
    : leverageEffect === 'negativ'
    ? 'Negativer Hebeleffekt: Da die Gesamtkapitalrendite (ROI) unter dem Fremdkapitalzins liegt, drückt der Fremdkapitaleinsatz deine Eigenkapitalrendite (ROE) nach unten (Zins-Negativhebel).'
    : 'Neutraler Hebeleffekt: Die Gesamtkapitalrendite entspricht dem Fremdkapitalzins.';

  // Generate a mock or stable analysisId based on address/kaufpreis
  const addressHash = input.adresse ? input.adresse.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) : 1234;
  const analysisId = `IC-2026-${(addressHash + kaufpreis) % 9000 + 1000}`;

  return {
    analysisId,
    ekAnteilPercent: input.ekAnteilPercent !== undefined ? input.ekAnteilPercent : (kaufpreis > 0 ? (eigenkapital / kaufpreis) * 100 : 10),
    wertZubehoer,
    zubehoerAfaPa,
    zubehoerAfaMtl,
    afaZubehoerTurboYear1,
    greStSavings,
    leverageEffect,
    leverageText,
    notarEuro,
    notarPercent: notar,
    taxEuro,
    grunderwerbPercent: grunderwerb,
    agentEuro,
    maklerPercent: makler,
    kaufnebenkosten,
    kaufnebenkostenQuote,
    gesamtinvest,
    darlehensSumme,
    rateMonatlich,
    zinsMonatlich,
    tilgungMonatlich,
    summeNebenkostenMtl,
    mieteMonatlich,
    flaeche,
    bewirtschaftung,
    jahreskaltmiete,
    ruecklageMonatlich,
    bewirtschaftungMonatlich,
    bruttorendite,
    nettorendite,
    kaufpreisfaktor,
    nettofaktor,
    bodenwert,
    gebaeudewert,
    anteiligeNebenkostenGebaeude,
    afaBemessungsgrundlage,
    afaQuote,
    afaPa,
    afaMonatlich,
    werbungskostenMonatlich,
    steuerlicherUeberschuss,
    steuereffektMonatlich,
    cashflowMonatlich,
    cashflowNachSteuern,
    sanierung,
    fiktiveWarmmiete,
    eigenbelastungMonatlich,
    vermoegensaufbauTilgung,
    maxMieteKappung,
    zulaessigeSollMieteM2,
    sollMieteMonatlich,
    sollRendite,
    cashflowErhoehungsPotenzial,
    geschätzerMarktwert,
    tatsaechlicherWert,
    propertyStructure,
    propertyStructureLabel,
    isWEG,
    maxKaufpreisYield,
    empfohlenerZielpreis,
    targetNettorendite,
    marketPriceDiffPercent,
    tax15PercentLimit,
    hasTaxTrap,
    isEnergyCritical,
    energyClass,
    recommendation,
    fazit,
    kernpunkte,
    chancen,
    risiken,
    investmentScore,
    recommendationClass,
    recommendationText,
    dscr,
    ltv,
    ekRendite,
    steuersatz,
    scoreCategories: {
      liquiditaet: scoreLiquiditaet,
      rendite: scoreRendite,
      risiko: scoreRisiko,
      standort: scoreStandort,
      finanzierung: scoreFinanzierung
    },

    // Expanded financial properties
    roi,
    cashOnCash,
    roe,
    cashflowVorFinanzierung,
    interestCoverageRatio,
    npv,
    irr,
    amortisationsdauer,

    // Expanded running costs
    hausgeldMonatlich: inputHausgeld,
    verwaltungMonatlich: inputVerwaltung,
    nichtUmlagefaehigMonatlich: inputNichtUmlagefaehig,
    mietausfallwagnisMonatlich,
    sonstigeBetriebskostenMonatlich: inputSonstigeBetriebskosten,
    gesamtBetriebskostenMonatlich: totalRunningCostsMtl,

    // exit valuations
    verkaufspreis,
    restschuldExit,
    spekulationssteuer,
    nettoExitProfit,
    holdingsProfitTotal,
    kaufpreis: input.kaufpreis
  };
}
