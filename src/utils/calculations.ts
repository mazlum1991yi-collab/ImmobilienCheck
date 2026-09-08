import { PropertyInput, NormalizedProperty, CalculationResult, MarketDataResult } from './types';
import { analyzeDocuments } from './documentAnalysis';
import { normalizeProperty } from './propertyNormalization';
import { getMarketData } from './marketData';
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

export function formatCurrencyDE(val: number, showCents = true): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: showCents ? 2 : 0,
    maximumFractionDigits: showCents ? 2 : 0
  }).format(val);
}

export function formatPercentDE(val: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(val / 100);
}

export function formatNumberDE(val: number, fractionDigits = 0): string {
  return new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits
  }).format(val);
}

export function formatAreaDE(val: number): string {
  return formatNumberDE(val, 0) + ' m²';
}

export function formatEnergyDE(val: number): string {
  return formatNumberDE(val, 1) + ' kWh/(m²a)';
}

// Internal pure calculations function
function runCalculationsInternal(
  normalized: NormalizedProperty,
  market: MarketDataResult,
  mode: 'capital' | 'owner'
): CalculationResult {
  const kaufpreis = normalized.kaufpreis.value;
  const sanierung = normalized.sanierung.value;
  const notar = normalized.notar.value;
  const grunderwerb = normalized.grunderwerb.value;
  const makler = normalized.makler.value;
  const eigenkapital = normalized.eigenkapital.value;
  const zins = normalized.zins.value;
  const tilgung = normalized.tilgung.value;
  const flaeche = normalized.flaeche.value;
  const baujahr = normalized.baujahr.value;
  const steuersatz = normalized.steuersatz.value;
  const kappungsgrenze = normalized.kappungsgrenze.value;
  const mieteM2 = normalized.mieteM2.value;
  const mietspiegel = market.provenance.mietspiegel.value;
  
  const explicitIstMiete = normalized.istMieteMonatlich?.value;
  const explicitSollMiete = normalized.sollMieteMonatlich?.value;
  const unitList = normalized.einheitenListe?.value;
  
  // Calculate total Ist and Soll rents accurately
  let calculatedIstMiete = explicitIstMiete;
  let calculatedSollMiete = explicitSollMiete;

  if (unitList && unitList.length > 0) {
    calculatedIstMiete = unitList.reduce((sum, u) => sum + (u.istMiete || 0), 0);
    calculatedSollMiete = unitList.reduce((sum, u) => sum + (u.sollMiete || u.istMiete || 0), 0);
  }

  let kaltmieteMonatlich = 0;
  if (calculatedIstMiete !== undefined && calculatedIstMiete > 0) {
    kaltmieteMonatlich = calculatedIstMiete;
  } else if (mieteM2 > 0) {
    kaltmieteMonatlich = flaeche * mieteM2;
  } else if (normalized.vermietungsstatus.value === 'leerstehend') {
    kaltmieteMonatlich = flaeche * (normalized.mietspiegel.value || mietspiegel || 11.50);
  } else {
    kaltmieteMonatlich = flaeche * (mieteM2 || normalized.mietspiegel.value || mietspiegel || 11.50);
  }

  const activeMieteM2 = flaeche > 0 ? parseFloat((kaltmieteMonatlich / flaeche).toFixed(2)) : mieteM2;
  const bodenrichtwert = market.provenance.bodenrichtwert.value;
  const grundstuecksflaeche = normalized.grundstuecksflaeche.value;
  
  const finalWohneinheiten = normalized.wohneinheiten.value;
  const isWEG = normalized.isWEG;
  const propertyStructure = normalized.propertyStructure;
  const propertyStructureLabel = normalized.propertyStructureLabel;

  // Running costs
  const inputHausgeld = normalized.hausgeld.value || (flaeche * 3.5);
  const inputVerwaltung = normalized.verwaltung.value || (finalWohneinheiten * 30);
  const inputNichtUmlagefaehig = normalized.nichtUmlagefaehig.value || (flaeche * 0.8);
  const inputMietausfallwagnisRate = normalized.mietausfallwagnis.value || 2; 
  const inputSonstigeBetriebskosten = normalized.sonstigeBetriebskosten.value || (flaeche * 0.5);

  const mietausfallwagnisMonatlich = kaltmieteMonatlich * (inputMietausfallwagnisRate / 100);
  const effektiveMieteMonatlich = kaltmieteMonatlich - mietausfallwagnisMonatlich;
  const ruecklageMonatlich = flaeche * 1.25;

  const totalRunningCostsMtl = inputHausgeld + inputVerwaltung + inputNichtUmlagefaehig + mietausfallwagnisMonatlich + inputSonstigeBetriebskosten + ruecklageMonatlich;
  const ownerCostsMtl = inputVerwaltung + inputNichtUmlagefaehig + mietausfallwagnisMonatlich + ruecklageMonatlich + inputSonstigeBetriebskosten;
  const ownerCostsPa = ownerCostsMtl * 12;

  // Zubehör & Tax savings
  const wertZubehoer = normalized.wertZubehoer.value;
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

  const jahreskaltmiete = kaltmieteMonatlich * 12;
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
  const afaBemessungsgrundlage = gebaeudewert + anteiligeNebenkostenGebaeude;

  // Land values
  const propertyLandArea = grundstuecksflaeche;
  const landGuidelineValuePerSqm = bodenrichtwert;
  const guidelineLandValue = propertyLandArea * landGuidelineValuePerSqm;
  const taxLandShare = bodenwert;
  const taxBuildingShare = gebaeudewert;
  const taxAllocationMethod = 'MODEL_ASSUMPTION_35_65';
  const taxAllocationSource = 'Modellannahme Kaufpreisaufteilung – 35 % Grund und Boden';
  const taxAllocationVerified = false;
  const taxAllocationStatus = 'MODEL_ASSUMPTION';

  // 15% rule (net comparison for threshold)
  const buildingAcquisitionCostFor15Pct = gebaeudewert;
  const threshold15Pct = gebaeudewert * 0.15;
  const threshold15PctSource = 'Modellannahme Kaufpreisaufteilung';
  const threshold15PctCalculation = '15 % des steuerlichen Gebäudeanteils';
  const threshold15PctVerified = false;

  const modelBuildingAcquisitionCost = gebaeudewert;
  const modelThreshold15Pct = threshold15Pct;
  const modelQualifyingRenovationCostsNet = sanierung / 1.19; // 30.000 / 1.19 approx 25210.08 €
  const modelThresholdExceeded = modelQualifyingRenovationCostsNet > modelThreshold15Pct;
  const taxTrapStatus = 'UNVERIFIED';
  const qualifyingRenovationCostsStatus = 'MODEL_ASSUMPTION';
  const marketRentSourceType = 'MODEL_ASSUMPTION';
  const marketRentVerified = false;

  // AfA Quote selection based on building age
  let afaQuote = 2.0;
  if (baujahr < 1900) {
    afaQuote = 3.0; // Altbau vor 1900
  } else if (baujahr < 1925) {
    afaQuote = 2.5; // Altbau vor 1925
  }
  
  if (normalized.afaTyp.value === 'sonder') {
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
  const tax15PercentLimit = threshold15Pct;
  const hasTaxTrap = modelThresholdExceeded;
  const isImmediatelyDeductible = sanierung > 0 && !hasTaxTrap;

  // Stable ongoing advertising costs (excl. one-time Year 1 sanierung deduction)
  // Legally correct: Instandhaltungsrücklage (reserve accumulation) and Mietausfallwagnis are NOT tax-deductible when paid
  const werbungskostenBetriebskostenMonatlich = inputVerwaltung + inputNichtUmlagefaehig + inputSonstigeBetriebskosten;
  const werbungskostenMonatlich = zinsMonatlich + afaMonatlich + zubehoerAfaMtl + werbungskostenBetriebskostenMonatlich;
  const steuerlicherUeberschuss = kaltmieteMonatlich - werbungskostenMonatlich;
  // taxEffectSigned: negative is tax liability (additional expense), positive is tax saving (inflow)
  const steuereffektMonatlich = -steuerlicherUeberschuss * (steuersatz / 100);

  // One-time Year 1 tax savings from immediate sanierung deduction
  const steuerersparnisSanierungEinmalig = isImmediatelyDeductible ? sanierung * (steuersatz / 100) : 0;

  // Cashflow for investment (stable ongoing)
  const cashflowBeforeTax = kaltmieteMonatlich - rateMonatlich - ownerCostsMtl;
  const cashflowAfterTax = cashflowBeforeTax + steuereffektMonatlich;
  const cashflowVorFinanzierung = kaltmieteMonatlich - ownerCostsMtl;

  // Owner occupied costs
  const schmutzwasserMtl = 10.29;
  const niederschlagswasserMtl = 4.77;
  const grundsteuerMtl = 105.08;
  const abfallentsorgungMtl = 23.00;
  const heizungMtl = 104.88;
  const wasserMtl = 41.22;
  const stromMtl = 75.00;
  const versicherungMtl = 50.09;
  const summeNebenkostenMtl = schmutzwasserMtl + niederschlagswasserMtl + grundsteuerMtl + abfallentsorgungMtl + heizungMtl + wasserMtl + stromMtl + versicherungMtl;

  const fiktiveWarmmiete = rateMonatlich + summeNebenkostenMtl;
  const eigenbelastungMonatlich = rateMonatlich + summeNebenkostenMtl + ruecklageMonatlich - kaltmieteMonatlich;
  const vermoegensaufbauTilgung = tilgungMonatlich;

  // Rental potential (Bestandsmiete vs Vacancy re-rentals)
  const kappungsgrenzePercent = parseFloat(kappungsgrenze) || 15;
  const maxMieteKappung = activeMieteM2 * (1 + kappungsgrenzePercent / 100);
  const zulaessigeSollMieteM2 = Math.min(mietspiegel, maxMieteKappung);
  
  // Distinguish potentials:
  const isVermieter = normalized.vermietungsstatus.value !== 'leerstehend';
  let existingTenantIncreasePotential = 0;
  let vacancyRentalPotential = 0;

  if (isVermieter) {
    existingTenantIncreasePotential = Math.max(0, (zulaessigeSollMieteM2 - activeMieteM2) * flaeche);
  } else {
    vacancyRentalPotential = Math.max(0, mietspiegel * flaeche);
  }
  const totalIncomePotential = existingTenantIncreasePotential + vacancyRentalPotential;

  // For compatibility
  const sollMieteMonatlich = flaeche * zulaessigeSollMieteM2;
  const sollRendite = kaufpreis > 0 ? ((sollMieteMonatlich * 12) / kaufpreis) * 100 : 0;
  const cashflowErhoehungsPotenzial = Math.max(0, sollMieteMonatlich - kaltmieteMonatlich);

  // Valuation references
  const geschätzerMarktwert = market.marketValueEstimate;
  const marketPriceDiffPercent = geschätzerMarktwert > 0 ? ((geschätzerMarktwert - kaufpreis) / geschätzerMarktwert) * 100 : 0;

  // LTV & DSCR
  const ltv = kaufpreis > 0 ? (darlehensSumme / kaufpreis) * 100 : 0;
  const debtServicePa = ratePa;
  const dscr = debtServicePa > 0 ? (reinertragPa / debtServicePa) : 99.0;

  // Equity details (Out of pocket cash)
  const eigenkapitalFinanzierung = eigenkapital;
  const kaufnebenkostenEigenmittel = kaufnebenkosten;
  const sanierungEigenmittel = 0; // renovating is funded in mortgage
  const gesamtEigenkapitalbedarf = eigenkapitalFinanzierung + kaufnebenkostenEigenmittel;

  const cashOnCash = gesamtEigenkapitalbedarf > 0 ? ((cashflowAfterTax * 12) / gesamtEigenkapitalbedarf) * 100 : 0;
  const roe = gesamtEigenkapitalbedarf > 0 ? (((cashflowAfterTax * 12) + vermoegensaufbauTilgung * 12) / gesamtEigenkapitalbedarf) * 100 : 0;

  // Energy Class
  let energyClass = 'F';
  const endenergy = normalized.energiebedarf.value;
  if (endenergy > 0) {
    if (endenergy < 30) energyClass = 'A+';
    else if (endenergy < 50) energyClass = 'A';
    else if (endenergy < 75) energyClass = 'B';
    else if (endenergy < 100) energyClass = 'C';
    else if (endenergy < 130) energyClass = 'D';
    else if (endenergy < 160) energyClass = 'E';
    else if (endenergy < 200) energyClass = 'F';
    else if (endenergy < 250) energyClass = 'G';
    else energyClass = 'H';
  } else {
    const age = 2026 - baujahr;
    if (age < 5) energyClass = 'A+';
    else if (age < 12) energyClass = 'A';
    else if (age < 20) energyClass = 'B';
    else if (age < 30) energyClass = 'C';
    else if (age < 45) energyClass = 'D';
    else if (age < 60) energyClass = 'E';
    else if (age < 80) energyClass = 'F';
    else if (age < 100) energyClass = 'G';
    else energyClass = 'H';
  }
  
  const isEnergyCritical = ['E', 'F', 'G', 'H'].includes(energyClass);

  // ExposeExit Scenario after holding Period
  const holdingPeriod = normalized.holdingPeriod.value;
  const inflationRate = normalized.inflationRate.value;
  const appreciationRate = normalized.valueAppreciationRate.value;
  const sondertilgungRate = normalized.sondertilgung.value;
  const zinsbindung = normalized.zinsbindung.value;
  const anschlusszins = normalized.anschlusszins.value;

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

  let spekulationssteuer = 0;
  if (holdingPeriod < 10) {
    const costBasis = kaufpreis + kaufnebenkosten + sanierung;
    const totalClaimedAfa = afaPa * holdingPeriod;
    const taxableGain = verkaufspreis - costBasis + totalClaimedAfa;
    spekulationssteuer = Math.max(0, taxableGain * (steuersatz / 100));
  }

  const initialEquityProvided = gesamtinvest - darlehensSumme;
  const nettoExitProfit = verkaufspreis - restschuldExit - spekulationssteuer - initialEquityProvided;

  let yearlyCashflows: number[] = [];
  let cumCashflow = 0;
  let paybackYear = -1;

  for (let t = 1; t <= holdingPeriod; t++) {
    const rentT = jahreskaltmiete * Math.pow(1 + inflationRate / 100, t - 1);
    const costsT = ownerCostsPa * Math.pow(1 + inflationRate / 100, t - 1);
    
    // Deductible operational costs for tax simulation (excl. reserve additions and vacancy risk)
    const deductibleCostsPa = (inputVerwaltung + inputNichtUmlagefaehig + inputSonstigeBetriebskosten) * 12;
    const deductibleCostsT = deductibleCostsPa * Math.pow(1 + inflationRate / 100, t - 1);

    const yearZins = loanYearlyState[t - 1]?.zins || 0;
    const yearTilg = loanYearlyState[t - 1]?.tilgung || 0;
    const bankPayment = yearZins + yearTilg;

    const afaT = afaPa;
    const renovationDeduction = (t === 1 && isImmediatelyDeductible) ? sanierung : 0;
    const taxableIncomeT = rentT - deductibleCostsT - yearZins - afaT - renovationDeduction;
    const taxT = taxableIncomeT * (steuersatz / 100);

    const cashflowT = rentT - costsT - bankPayment - taxT;
    yearlyCashflows.push(cashflowT);
    cumCashflow += cashflowT;

    if (paybackYear === -1 && (cumCashflow + (kaufpreis * Math.pow(1 + appreciationRate / 100, t) - (loanYearlyState[t-1]?.debt || 0)) - initialEquityProvided) > 0) {
      paybackYear = t;
    }
  }

  const holdingsProfitTotal = cumCashflow + (verkaufspreis - restschuldExit - spekulationssteuer);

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
  
  const calculateIRR = (initialEquity: number, cashflows: number[]): number => {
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
  };
  const irr = calculateIRR(initialEquityProvided, irrCashflows);
  const amortisationsdauer = paybackYear !== -1 ? paybackYear : 'Nicht im Zeitraum';

  // Return full CalculationResult
  return {
    ekAnteilPercent: normalized.ekAnteilPercent.value,
    wertZubehoer,
    zubehoerAfaPa,
    zubehoerAfaMtl,
    afaZubehoerTurboYear1,
    greStSavings,
    leverageEffect: roi > zins ? 'positiv' : roi < zins ? 'negativ' : 'neutral',
    leverageText: '', // Will populate outside
    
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
    
    kaltmieteMonatlich,
    jahreskaltmiete: kaltmieteMonatlich * 12,
    istMieteMonatlich: calculatedIstMiete !== undefined ? calculatedIstMiete : kaltmieteMonatlich,
    sollMieteMonatlich: calculatedSollMiete !== undefined ? calculatedSollMiete : (flaeche * (normalized.mietspiegel.value || mietspiegel || 11.50)),
    jahresmieteIst: (calculatedIstMiete !== undefined ? calculatedIstMiete : kaltmieteMonatlich) * 12,
    jahresmieteSoll: (calculatedSollMiete !== undefined ? calculatedSollMiete : (flaeche * (normalized.mietspiegel.value || mietspiegel || 11.50))) * 12,
    einheitenListe: unitList,
    energieausweisTyp: normalized.energieausweisTyp?.value,
    energieeffizienzklasse: normalized.energieeffizienzklasse?.value,
    effektiveMieteMonatlich,
    nichtUmlagefaehigeKostenMonatlich: inputNichtUmlagefaehig,
    verwaltungskostenMonatlich: inputVerwaltung,
    instandhaltungsruecklageMonatlich: ruecklageMonatlich,
    sonstigeVermieterkostenMonatlich: inputSonstigeBetriebskosten,
    
    cashflowBeforeTax,
    steuereffektMonatlich,
    cashflowAfterTax,
    ownerCostsMtl,
    steuerersparnisSanierungEinmalig,
    
    /** @deprecated use cashflowBeforeTax or cashflowAfterTax explicitly */
    cashflowMonatlich: cashflowAfterTax,
    /** @deprecated use cashflowAfterTax instead */
    cashflowNachSteuern: cashflowAfterTax,
    
    sanierung,
    fiktiveWarmmiete,
    eigenbelastungMonatlich,
    vermoegensaufbauTilgung,
    
    eigenkapitalFinanzierung,
    kaufnebenkostenEigenmittel,
    sanierungEigenmittel,
    gesamtEigenkapitalbedarf,

    bruttorendite,
    nettorendite,
    roi,
    cashOnCash,
    roe,
    kaufpreisfaktor,
    nettofaktor,
    dscr,
    ltv,
    ekRendite: roe,
    
    wirtschaftlicherGrenzpreis: 0, // Set outside
    bindingLimit: 'Keine', // Set outside
    empfohlenerZielpreisStatus: 'not_derivable', // Set outside
    empfohlenerZielpreisMeldung: '', // Set outside

    verkaufspreis,
    restschuldExit,
    spekulationssteuer,
    nettoExitProfit,
    holdingsProfitTotal,
    scenarioStartBasis: 'PURCHASE_PRICE',
    scenarioStartBasisLabel: 'Prognose ab tatsächlichem Kaufpreis',
    
    bodenwert,
    gebaeudewert,
    anteiligeNebenkostenGebaeude,
    afaBemessungsgrundlage,
    afaQuote,
    afaPa,
    afaMonatlich,
    werbungskostenMonatlich,
    steuerlicherUeberschuss,
    
    taxAssessmentStatus: hasTaxTrap ? 'Anschaffungsnahe Herstellungskosten (§ 6 EStG)' : 'Sofortabzug der Sanierung möglich',
    taxAssumptions: [
      `Abschreibungssatz Gebäude: ${afaQuote}% (Baujahr ${baujahr})`,
      'Lineare Gebäude-AfA bemisst sich auf 65% Gebäudeanteil zuzüglich anteiliger Kaufnebenkosten'
    ],
    taxConditions: [
      'Erreichte Sanierungskosten müssen unter 15% des Gebäudewerts innerhalb der ersten 3 Jahre bleiben.'
    ],
    taxConfidence: 'Mittel',
    taxNeedsProfessionalReview: true,
    tax15PercentLimit,
    hasTaxTrap,
    isEnergyCritical,
    energyClass,

    existingTenantIncreasePotential,
    vacancyRentalPotential,
    totalIncomePotential,
    
    maxMieteKappung,
    zulaessigeSollMieteM2,
    sollRendite,
    cashflowErhoehungsPotenzial,
    
    loanYearlyState,
    yearlyCashflows,
    npv,
    irr,
    amortisationsdauer,
    hausgeldMonatlich: inputHausgeld,
    verwaltungMonatlich: inputVerwaltung,
    bewirtschaftung: normalized.bewirtschaftung.value || 2000,
    bewirtschaftungMonatlich: (normalized.bewirtschaftung.value || 2000) / 12,
    nichtUmlagefaehigMonatlich: inputNichtUmlagefaehig,
    mietausfallwagnisMonatlich,
    sonstigeBetriebskostenMonatlich: inputSonstigeBetriebskosten,
    gesamtBetriebskostenMonatlich: totalRunningCostsMtl,
    ruecklageMonatlich,
    summeNebenkostenMtl,
    kaufpreis,
    flaeche,
    wohneinheiten: finalWohneinheiten,
    objektTyp: normalized.objektTyp.value,
    vermietungsstatus: normalized.vermietungsstatus.value,
    steuersatz,
    mieteMonatlich: kaltmieteMonatlich,
    mieteM2: activeMieteM2,
    tatsaechlicherWert: market.marketValueEstimate,
    marketPriceDiffPercent,
    targetNettorendite: normalized.targetNettorendite.value,
    
    recommendation: 'JA',
    fazit: '',
    kernpunkte: [],
    chancen: [],
    risiken: [],
    investmentScore: null,
    investmentScoreStatus: 'NOT_EVALUABLE',
    recommendationClass: 'pruefen',
    recommendationText: 'PRÜFEN',
    propertyStructure,
    propertyStructureLabel,
    isWEG,
    scoreCategories: {
      liquiditaet: 3,
      rendite: 3,
      risiko: 3,
      standort: 3,
      finanzierung: 3
    },
    
    // Land values
    propertyLandArea,
    landGuidelineValuePerSqm,
    guidelineLandValue,
    taxLandShare,
    taxBuildingShare,
    taxAllocationMethod,
    taxAllocationSource,
    taxAllocationVerified,
    taxAllocationStatus,

    // 15% rule
    buildingAcquisitionCostFor15Pct,
    threshold15Pct,
    threshold15PctSource,
    threshold15PctCalculation,
    threshold15PctVerified,
    
    // V7.2 fields
    taxTrapStatus,
    modelBuildingAcquisitionCost,
    modelThreshold15Pct,
    modelQualifyingRenovationCostsNet,
    modelThresholdExceeded,
    qualifyingRenovationCostsStatus,
    marketRentSourceType,
    marketRentVerified,
    maxPriceYield: 0,
    maxPriceCashflow: 0,
    maxPriceDSCR: 0,
    bindingConstraint: 'NONE',
    currentCashflowBeforeTax: 0,
    currentCashflowAfterTax: 0,
    stabilizedCashflowBeforeTax: 0,
    stabilizedCashflowAfterTax: 0,
    economicLimitScenario: 'STABILIZED',
    taxCalculationStatus: 'MODEL_BASED',
    renovationTaxTreatment: 'UNVERIFIED',
    officialBaseRent: 0,
    officialRentAdjustments: 0,
    officialComparativeRent: 0,
    officialComparativeRentM2: 0,
    marketAskingRent: 0,
    modeledNewLettingRent: 0,
    dscrTarget: 1.25,
    dscrTargetSource: 'MODEL_ASSUMPTION',
    dscrTargetVerified: false
  };
}

// Numerical search solver for price constraints
export function solveForPrice(
  targetMetric: 'cashflow' | 'dscr' | 'yield',
  targetVal: number,
  normalized: NormalizedProperty,
  market: MarketDataResult,
  mode: 'capital' | 'owner'
): { status: 'SUCCESS' | 'NO_SOLUTION'; value?: number } {
  const getMetric = (K: number): number => {
    const res = calculateFinancialsForPurchasePrice(normalized, market, K, mode);
    if (targetMetric === 'cashflow') return res.cashflowAfterTax;
    if (targetMetric === 'dscr') return res.dscr;
    if (targetMetric === 'yield') return res.nettorendite;
    return 0;
  };

  const low = 10000;
  const high = 10000000;
  const valLow = getMetric(low);
  const valHigh = getMetric(high);

  // For cashflow, yield, and dscr, metrics strictly decrease as purchase price K increases.
  // Check that targetVal falls inside search bounds.
  if (valLow < targetVal || valHigh > targetVal) {
    return { status: 'NO_SOLUTION', value: undefined };
  }

  let l = low;
  let h = high;
  for (let i = 0; i < 60; i++) {
    const mid = (l + h) / 2;
    const val = getMetric(mid);
    if (Math.abs(val - targetVal) < 0.05) {
      return { status: 'SUCCESS', value: Math.round(mid) };
    }
    if (val > targetVal) {
      l = mid;
    } else {
      h = mid;
    }
  }
  return { status: 'SUCCESS', value: Math.round((l + h) / 2) };
}

// Main calculateProperty wrapper
export function calculateProperty(
  input: PropertyInput | NormalizedProperty,
  mode: 'capital' | 'owner',
  uploadedDocs: any[] = []
): CalculationResult {
  let normalized: NormalizedProperty;
  let market: MarketDataResult;

  if ('conflicts' in input) {
    normalized = input as NormalizedProperty;
    const rawMock: any = {};
    for (const key of Object.keys(normalized)) {
      const field = (normalized as any)[key];
      if (field && typeof field === 'object' && 'value' in field) {
        rawMock[key] = field.value;
      }
    }
    market = getMarketData(rawMock as PropertyInput);
  } else {
    const rawInput = input as PropertyInput;
    const parsedDocs = analyzeDocuments(uploadedDocs, rawInput);
    normalized = normalizeProperty(rawInput, parsedDocs);
    market = getMarketData(rawInput);
  }

  const result = calculateFinancialsForPurchasePrice(normalized, market, normalized.kaufpreis.value, mode);

  // Compute Limit prices
  const targetYield = normalized.targetNettorendite.value;
  const targetYieldLimit = solveForPrice('yield', targetYield, normalized, market, mode);
  const targetCashflowLimit = solveForPrice('cashflow', 0, normalized, market, mode);
  
  let targetDSCRLimit: { status: 'SUCCESS' | 'NO_SOLUTION'; value?: number } = { status: 'NO_SOLUTION', value: undefined };
  if (normalized.targetDSCREnabled.value === true) {
    targetDSCRLimit = solveForPrice('dscr', normalized.targetDSCR.value, normalized, market, mode);
  }

  // 경제적 Grenzpreis (Wirtschaftlicher Grenzpreis)
  let activeLimits: number[] = [];
  let limitNames: Array<'Zielrendite' | 'Cashflow' | 'DSCR (Bank)'> = [];

  if (targetYieldLimit.status === 'SUCCESS' && targetYieldLimit.value !== undefined) {
    activeLimits.push(targetYieldLimit.value);
    limitNames.push('Zielrendite');
    result.maxPreisYield = targetYieldLimit.value;
    result.maxKaufpreisYield = targetYieldLimit.value;
  }
  if (targetCashflowLimit.status === 'SUCCESS' && targetCashflowLimit.value !== undefined) {
    activeLimits.push(targetCashflowLimit.value);
    limitNames.push('Cashflow');
    result.maxPreisCashflow = targetCashflowLimit.value;
    result.maxKaufpreisCashflow = targetCashflowLimit.value;
  }
  if (targetDSCRLimit.status === 'SUCCESS' && targetDSCRLimit.value !== undefined) {
    activeLimits.push(targetDSCRLimit.value);
    limitNames.push('DSCR (Bank)');
    result.maxPreisDSCR = targetDSCRLimit.value;
    result.maxKaufpreisDSCR = targetDSCRLimit.value;
  }

  let boundaryPrice = result.tatsaechlicherWert; // fallback
  let bindingLimit: CalculationResult['bindingLimit'] = 'Keine';

  const maxPriceYield = targetYieldLimit.status === 'SUCCESS' && targetYieldLimit.value !== undefined ? Math.round(targetYieldLimit.value / 1000) * 1000 : result.tatsaechlicherWert;
  const maxPriceCashflow = targetCashflowLimit.status === 'SUCCESS' && targetCashflowLimit.value !== undefined ? Math.round(targetCashflowLimit.value / 1000) * 1000 : result.tatsaechlicherWert;
  const maxPriceDSCR = targetDSCRLimit.status === 'SUCCESS' && targetDSCRLimit.value !== undefined ? Math.round(targetDSCRLimit.value / 1000) * 1000 : result.tatsaechlicherWert;

  let bindingConstraint: 'YIELD' | 'CASHFLOW' | 'DSCR' | 'MULTIPLE' | 'NONE' = 'NONE';
  if (activeLimits.length > 0) {
    boundaryPrice = Math.min(...activeLimits);
    const idx = activeLimits.indexOf(boundaryPrice);
    bindingLimit = limitNames[idx];
    if (bindingLimit === 'Zielrendite') bindingConstraint = 'YIELD';
    else if (bindingLimit === 'Cashflow') bindingConstraint = 'CASHFLOW';
    else if (bindingLimit === 'DSCR (Bank)') bindingConstraint = 'DSCR';
  }

  result.wirtschaftlicherGrenzpreis = Math.round(boundaryPrice / 1000) * 1000;
  result.bindingLimit = bindingLimit;
  result.bindingConstraint = bindingConstraint;
  
  result.maxPriceYield = maxPriceYield;
  result.maxPriceCashflow = maxPriceCashflow;
  result.maxPriceDSCR = maxPriceDSCR;

  // Scenario cashflow splits (CURRENT vacant vs. STABILIZED let)
  const currentRunningCostsMtl = result.verwaltungskostenMonatlich + result.instandhaltungsruecklageMonatlich + result.nichtUmlagefaehigeKostenMonatlich + result.sonstigeVermieterkostenMonatlich;
  const currentCashflowBeforeTax = 0 - result.rateMonatlich - currentRunningCostsMtl;
  const currentSteuereffektMonatlich = result.werbungskostenMonatlich * (result.steuersatz / 100);
  const currentCashflowAfterTax = currentCashflowBeforeTax + currentSteuereffektMonatlich;

  result.currentCashflowBeforeTax = currentCashflowBeforeTax;
  result.currentCashflowAfterTax = currentCashflowAfterTax;
  result.stabilizedCashflowBeforeTax = result.cashflowBeforeTax;
  result.stabilizedCashflowAfterTax = result.cashflowAfterTax;
  
  result.economicLimitScenario = 'STABILIZED';
  result.taxCalculationStatus = 'MODEL_BASED';
  result.renovationTaxTreatment = 'UNVERIFIED';

  // Rents flat-by-flat (Mietspiegel basis: city-specific official comparative rent per m²)
  const compM2 = market.provenance?.officialComparativeRent?.value || 6.78;
  result.officialComparativeRentM2 = compM2;
  result.officialBaseRent = compM2;
  result.officialRentAdjustments = 0.0;
  result.officialComparativeRent = parseFloat((compM2 * (normalized.flaeche.value || 1)).toFixed(2));
  result.marketAskingRent = market.provenance?.mietspiegel?.value || normalized.mietspiegel.value || 11.50;
  result.modeledNewLettingRent = market.provenance?.mietspiegel?.value || normalized.mietspiegel.value || 11.50;

  // DSCR targets
  result.dscrTarget = normalized.targetDSCR.value || 1.25;
  result.dscrTargetSource = 'MODEL_ASSUMPTION';
  result.dscrTargetVerified = false;

  // Target Price
  result.empfohlenerZielpreis = undefined;
  result.empfohlenerZielpreisStatus = 'not_derivable';
  result.empfohlenerZielpreisMeldung = 'Verhandlungspreis noch nicht ausreichend ableitbar';

  // Leverage effect check
  const ltv = result.ltv;
  const isLeverageRisky = result.dscr < 1.20 || result.cashflowAfterTax < 0;
  


  const leverageEffect = result.roi > normalized.zins.value ? 'positiv' : result.roi < normalized.zins.value ? 'negativ' : 'neutral';
  result.leverageEffect = leverageEffect;
  
  if (leverageEffect === 'positiv') {
    result.leverageText = isLeverageRisky
      ? 'Rechnerisch positiver Leverage-Effekt, jedoch aktuell keine Empfehlung zur weiteren Fremdkapitalerhöhung, da DSCR und Liquidität bereits kritisch sind.'
      : 'Positiver Hebeleffekt: Da die Gesamtkapitalrendite (ROI) über dem Fremdkapitalzins liegt, steigert der Fremdkapitaleinsatz deine Eigenkapitalrendite (ROE).';
  } else if (leverageEffect === 'negativ') {
    result.leverageText = 'Negativer Hebeleffekt: Da die Gesamtkapitalrendite (ROI) unter dem Fremdkapitalzins liegt, drückt der Fremdkapitaleinsatz deine Eigenkapitalrendite (ROE) nach unten (Zins-Negativhebel).';
  } else {
    result.leverageText = 'Neutraler Hebeleffekt: Die Gesamtkapitalrendite entspricht dem Fremdkapitalzins.';
  }

  // Dynamic analysisId
  const addressHash = normalized.adresse.value ? normalized.adresse.value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) : 1234;
  result.analysisId = `IC-2026-${(addressHash + normalized.kaufpreis.value) % 9000 + 1000}`;

  // Add Price Sensitivity
  result.priceSensitivity = calculatePriceSensitivity(normalized, market, mode);

  return result;
}

export function calculateFinancialsForPurchasePrice(
  normalized: NormalizedProperty,
  market: MarketDataResult,
  purchasePrice: number,
  mode: 'capital' | 'owner'
): CalculationResult {
  const adjustedNormalized = {
    ...normalized,
    kaufpreis: { ...normalized.kaufpreis, value: purchasePrice }
  };
  return runCalculationsInternal(adjustedNormalized, market, mode);
}

export function calculatePriceSensitivity(
  normalized: NormalizedProperty,
  market: MarketDataResult,
  mode: 'capital' | 'owner'
) {
  const currentKaufpreis = normalized.kaufpreis.value;
  const targetNettorendite = normalized.targetNettorendite.value;
  const flaeche = normalized.flaeche.value;

  const step = currentKaufpreis < 500000 ? 5000 : currentKaufpreis < 1000000 ? 10000 : 25000;

  // Generate 15 rows centered around current kaufpreis
  const rows = [];
  for (let idx = 0; idx < 15; idx++) {
    const p = currentKaufpreis + (idx - 7) * step;
    if (p <= 0) continue;

    const res = calculateFinancialsForPurchasePrice(normalized, market, p, mode);

    let rating: 'gut' | 'ok' | 'schlecht' = 'schlecht';
    if (res.nettorendite >= targetNettorendite) rating = 'gut';
    else if (res.nettorendite >= targetNettorendite - 0.50) rating = 'ok';

    rows.push({
      kaufpreis: p,
      bruttorendite: res.bruttorendite,
      nettorendite: res.nettorendite,
      faktor: res.kaufpreisfaktor,
      preisM2: flaeche > 0 ? p / flaeche : 0,
      rating
    });
  }

  // Generate smooth chart data points (25 points)
  const sliderMin = Math.max(50000, Math.round((currentKaufpreis * 0.5) / 10000) * 10000);
  const sliderMax = Math.round((currentKaufpreis * 1.8) / 10000) * 10000;

  const chartData = [];
  for (let idx = 0; idx < 25; idx++) {
    const p = sliderMin + ((sliderMax - sliderMin) / 24) * idx;
    const res = calculateFinancialsForPurchasePrice(normalized, market, p, mode);

    chartData.push({
      kaufpreis: Math.round(p),
      KaufpreisLabel: `${Math.round(p / 1000)}k`,
      Bruttorendite: parseFloat(res.bruttorendite.toFixed(2)),
      Nettorendite: parseFloat(res.nettorendite.toFixed(2)),
      Faktor: parseFloat(res.kaufpreisfaktor.toFixed(2))
    });
  }

  return { rows, chartData };
}
