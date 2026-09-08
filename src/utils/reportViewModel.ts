import { AnalysisResult, ReportViewModel } from './types';

export function buildReportViewModel(result: AnalysisResult): ReportViewModel {
  const norm = result.normalizedProperty;
  const calc = result.calculations;
  const dd = result.dueDiligence;
  const dec = result.decision;

  // Compile Chancen and Risiken lists for the report Cover Page (Page 1)
  const chancen: string[] = [];
  const risiken: string[] = [];

  const kaufpreis = calc.kaufpreis;
  const marktwert = calc.tatsaechlicherWert;

  if (marktwert > kaufpreis) {
    chancen.push(`Marktpreis-Vorteil: Angebotspreis liegt ${Math.round((marktwert - kaufpreis) / 1000)}k € unter dem geschätzten Marktwert.`);
  }
  if (calc.cashflowAfterTax >= 0) {
    chancen.push(`Positiver Cashflow: Überschuss von +${Math.round(calc.cashflowAfterTax)} €/Monat (nach Steuern) sichert Liquidität ab.`);
  } else {
    risiken.push(`Eigenbeitrag nötig: Zuzahlungsgeschäft von ${Math.round(Math.abs(calc.cashflowAfterTax))} €/Monat (nach Steuern).`);
  }

  if (calc.greStSavings > 0) {
    chancen.push(`Zubehör-Vorteil: Einmalige Grunderwerbsteuer-Ersparnis von ${Math.round(calc.greStSavings)} €.`);
  }

  if (calc.hasTaxTrap) {
    risiken.push('Anschaffungsnahe Herstellungskosten: Sanierungskosten überschreiten 15%-Gebäudewertgrenze.');
  }

  if (calc.isEnergyCritical) {
    risiken.push(`Energie-Klasse ${calc.energyClass}: Erhöhter Dämmungsbedarf / GEG-Modernisierungsrisiko.`);
  }

  if (dd.missingDocs.some(d => d.type === 'Kritisch')) {
    risiken.push('Unvollständige Due Diligence: Kritische Unterlagen fehlen (z.B. Grundbuch oder Mietverträge).');
  }

  // Fallback defaults
  if (chancen.length === 0) chancen.push('Solide Gebäudesubstanz und Vermietbarkeit.');
  if (risiken.length === 0) risiken.push('Standard-Leerstandsrisiko (2% Fluktuation eingepreist).');

  // Map ReportViewModel fields
  const report: ReportViewModel = {
    analysisId: calc.analysisId || 'IC-2026-UNKNOWN',
    adresse: norm.adresse.value,
    kaufpreis: norm.kaufpreis.value,
    flaeche: norm.flaeche.value,
    nutzflaeche: norm.nutzflaeche.value,
    baujahr: norm.baujahr.value,
    wohneinheiten: norm.wohneinheiten.value,
    objektTyp: norm.objektTyp.value,
    isWEG: norm.isWEG,
    propertyStructureLabel: norm.propertyStructureLabel || '',
    
    gesamtinvest: calc.gesamtinvest,
    modellwert: calc.tatsaechlicherWert,
    marktwertspanneLow: result.marketData.marketValueLow,
    marktwertspanneHigh: result.marketData.marketValueHigh,
    wirtschaftlicherGrenzpreis: calc.wirtschaftlicherGrenzpreis,
    bindingLimit: calc.bindingLimit,
    empfohlenerZielpreis: calc.empfohlenerZielpreis,
    empfohlenerZielpreisStatus: calc.empfohlenerZielpreisStatus,
    empfohlenerZielpreisMeldung: calc.empfohlenerZielpreisMeldung,
    
    // Land values
    propertyLandArea: calc.propertyLandArea,
    landGuidelineValuePerSqm: calc.landGuidelineValuePerSqm,
    guidelineLandValue: calc.guidelineLandValue,
    taxLandShare: calc.taxLandShare,
    taxBuildingShare: calc.taxBuildingShare,
    taxAllocationMethod: calc.taxAllocationMethod,
    taxAllocationSource: calc.taxAllocationSource,
    taxAllocationVerified: calc.taxAllocationVerified,

    // 15% rule
    buildingAcquisitionCostFor15Pct: calc.buildingAcquisitionCostFor15Pct,
    threshold15Pct: calc.threshold15Pct,
    threshold15PctSource: calc.threshold15PctSource,
    threshold15PctCalculation: calc.threshold15PctCalculation,
    threshold15PctVerified: calc.threshold15PctVerified,

    // Price sensitivity
    priceSensitivity: calc.priceSensitivity || { rows: [], chartData: [] },
    
    kaltmieteMonatlich: calc.kaltmieteMonatlich,
    effektiveMieteMonatlich: calc.effektiveMieteMonatlich,
    nichtUmlagefaehigeKostenMonatlich: calc.nichtUmlagefaehigeKostenMonatlich,
    verwaltungskostenMonatlich: calc.verwaltungskostenMonatlich,
    instandhaltungsruecklageMonatlich: calc.instandhaltungsruecklageMonatlich,
    sonstigeVermieterkostenMonatlich: calc.sonstigeVermieterkostenMonatlich,
    cashflowBeforeTax: calc.cashflowBeforeTax,
    steuereffektMonatlich: calc.steuereffektMonatlich,
    cashflowAfterTax: calc.cashflowAfterTax,
    rateMonatlich: calc.rateMonatlich,
    
    bruttorendite: calc.bruttorendite,
    nettorendite: calc.nettorendite,
    roi: calc.roi,
    roe: calc.roe,
    cashOnCash: calc.cashOnCash,
    dscr: calc.dscr,
    ltv: calc.ltv,
    
    eigenkapitalFinanzierung: calc.eigenkapitalFinanzierung,
    kaufnebenkostenEigenmittel: calc.kaufnebenkostenEigenmittel,
    sanierungEigenmittel: calc.sanierungEigenmittel,
    gesamtEigenkapitalbedarf: calc.gesamtEigenkapitalbedarf,
    
    ddScore: dd.ddScore,
    economicsRating: dec.economicsRating.toUpperCase(),
    ddStatusLabel: dec.ddStatus === 'ausreichend_geprueft' ? 'AUSREICHEND GEPRÜFT' : dec.ddStatus === 'pruefung_offen' ? 'PRÜFUNG OFFEN' : 'NICHT AUSREICHEND BEWERTBAR',
    finalVoteCode: dec.finalVoteCode,
    finalVotumLabel: dec.finalVotumLabel,
    votumSubText: dec.votumSubText,
    fazit: dec.fazit,
    chancen,
    risiken,
    voteReasons: (dec as any).voteReasons || [],
    blockingIssues: dd.blockingIssues || [],
    
    missingDocs: dd.missingDocs.map(d => ({ name: d.name, type: d.type, desc: d.desc })),
    questions: dd.questions.map(q => ({ text: q.text, kategorie: q.kategorie, prioritaet: q.prioritaet, person: q.person })),
    
    afaQuote: calc.afaQuote,
    afaPa: calc.afaPa,
    greStSavings: calc.greStSavings,
    afaZubehoerTurboYear1: calc.afaZubehoerTurboYear1,
    wertZubehoer: calc.wertZubehoer,
    hasTaxTrap: calc.hasTaxTrap,
    tax15PercentLimit: calc.tax15PercentLimit,
    taxNeedsProfessionalReview: calc.taxNeedsProfessionalReview,
    
    // V7.2 fields
    taxAllocationStatus: calc.taxAllocationStatus,
    taxTrapStatus: calc.taxTrapStatus,
    modelBuildingAcquisitionCost: calc.modelBuildingAcquisitionCost,
    modelThreshold15Pct: calc.modelThreshold15Pct,
    modelQualifyingRenovationCostsNet: calc.modelQualifyingRenovationCostsNet,
    modelThresholdExceeded: calc.modelThresholdExceeded,
    qualifyingRenovationCostsStatus: calc.qualifyingRenovationCostsStatus,
    marketRentSourceType: calc.marketRentSourceType,
    marketRentVerified: calc.marketRentVerified,
    vacancyLegalStatusCheckRequired: (dd as any).vacancyLegalStatusCheckRequired,
    vacancyLegalStatus: (dd as any).vacancyLegalStatus,
    
    existingTenantIncreasePotential: calc.existingTenantIncreasePotential,
    vacancyRentalPotential: calc.vacancyRentalPotential,
    totalIncomePotential: calc.totalIncomePotential,
    
    verkaufspreis: calc.verkaufspreis,
    restschuldExit: calc.restschuldExit,
    spekulationssteuer: calc.spekulationssteuer,
    nettoExitProfit: calc.nettoExitProfit,
    scenarioStartBasisLabel: calc.scenarioStartBasisLabel,
    
    // scores
    investmentScore: calc.investmentScore,
    investmentScoreStatus: calc.investmentScoreStatus,
    
    provenanceWarnings: norm.warnings,
    conflicts: Object.keys(norm.conflicts).map(k => {
      const c = norm.conflicts[k];
      return `Feld "${k}": Konflikt zwischen manuelle Eingabe (${c.selectedValue}) und Dokument "${c.alternatives[0]?.source}" (${c.alternatives[0]?.value}).`;
    }),

    // V7.2 economic limit details
    maxPriceYield: calc.maxPriceYield,
    maxPriceCashflow: calc.maxPriceCashflow,
    maxPriceDSCR: calc.maxPriceDSCR,
    bindingConstraint: calc.bindingConstraint,

    // V7.2 cashflow scenario splitting
    currentCashflowBeforeTax: calc.currentCashflowBeforeTax,
    currentCashflowAfterTax: calc.currentCashflowAfterTax,
    stabilizedCashflowBeforeTax: calc.stabilizedCashflowBeforeTax,
    stabilizedCashflowAfterTax: calc.stabilizedCashflowAfterTax,
    economicLimitScenario: calc.economicLimitScenario,
    taxCalculationStatus: calc.taxCalculationStatus,
    renovationTaxTreatment: calc.renovationTaxTreatment,

    // V7.2 detailed rent categories
    officialBaseRent: calc.officialBaseRent,
    officialRentAdjustments: calc.officialRentAdjustments,
    officialComparativeRent: calc.officialComparativeRent,
    officialComparativeRentM2: calc.officialComparativeRentM2,
    marketAskingRent: calc.marketAskingRent,
    modeledNewLettingRent: calc.modeledNewLettingRent,
    dscrTarget: calc.dscrTarget,
    dscrTargetSource: calc.dscrTargetSource,
    dscrTargetVerified: calc.dscrTargetVerified,
    energyClass: calc.energyClass,
    isEnergyCritical: calc.isEnergyCritical
  };

  return report;
}
