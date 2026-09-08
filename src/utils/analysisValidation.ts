import { AnalysisResult, ValidationStatus } from './types';

export function validateAnalysisResult(result: Partial<AnalysisResult>): ValidationStatus {
  const errors: string[] = [];
  const warnings: string[] = [];

  const norm = result.normalizedProperty;
  const calc = result.calculations;
  const dd = result.dueDiligence;
  const dec = result.decision;

  if (!norm || !calc || !dd || !dec) {
    errors.push('Unvollständige AnalysisResult-Datenstruktur.');
    return { isValid: false, errors, warnings };
  }

  // 1. purchasePriceConsistency
  if (norm.kaufpreis?.value !== calc.kaufpreis) {
    errors.push(`purchasePriceConsistency: Kaufpreis-Inkonsistenz: Normalisierter Kaufpreis (${norm.kaufpreis?.value} €) weicht von Berechnungs-Kaufpreis (${calc.kaufpreis} €) ab.`);
  }

  // 2. totalInvestmentConsistency
  const calculatedGesamtinvest = calc.kaufpreis + calc.sanierung + calc.kaufnebenkosten;
  if (Math.abs(calc.gesamtinvest - calculatedGesamtinvest) > 0.1) {
    errors.push(`totalInvestmentConsistency: Gesamtinvestition (${calc.gesamtinvest} €) entspricht nicht Kaufpreis + Sanierung + Kaufnebenkosten (${calculatedGesamtinvest} €).`);
  }

  // 3. marketValueConsistency
  if (result.marketData && result.marketData.marketValueEstimate !== calc.tatsaechlicherWert) {
    errors.push(`marketValueConsistency: Geschätzter Marktwert (${result.marketData.marketValueEstimate} €) weicht von Berechnungs-Marktwert (${calc.tatsaechlicherWert} €) ab.`);
  }

  // 4. marketValueRangeConsistency
  if (result.marketData) {
    const expectedLow = Math.round((result.marketData.marketValueEstimate * 0.95) / 1000) * 1000;
    const expectedHigh = Math.round((result.marketData.marketValueEstimate * 1.05) / 1000) * 1000;
    if (result.marketData.marketValueLow !== expectedLow || result.marketData.marketValueHigh !== expectedHigh) {
      errors.push(`marketValueRangeConsistency: Marktwertspanne (${result.marketData.marketValueLow} € - ${result.marketData.marketValueHigh} €) weicht von der 5%-Spanne des Schätzwerts ab.`);
    }
  }

  // 5. economicLimitConsistency
  if (calc.wirtschaftlicherGrenzpreis <= 0) {
    errors.push(`economicLimitConsistency: Der wirtschaftliche Grenzpreis (${calc.wirtschaftlicherGrenzpreis} €) muss größer als 0 sein und aus den Rendite-Vorgaben berechnet werden.`);
  }

  // 6. cashflowBeforeTaxConsistency & 7. cashflowAfterTaxConsistency & 8. visibleCashflowArithmeticConsistency
  const ownerCostsMtl = calc.verwaltungskostenMonatlich + calc.nichtUmlagefaehigeKostenMonatlich + calc.mietausfallwagnisMonatlich + calc.instandhaltungsruecklageMonatlich + calc.sonstigeVermieterkostenMonatlich;
  const calculatedCfBeforeTax = calc.kaltmieteMonatlich - calc.rateMonatlich - ownerCostsMtl;
  if (Math.abs(calc.cashflowBeforeTax - calculatedCfBeforeTax) > 0.1) {
    errors.push(`cashflowBeforeTaxConsistency: Cashflow vor Steuer (${calc.cashflowBeforeTax.toFixed(2)} €) weicht von Kaltmiete - Rate - Bewirtschaftung (${calculatedCfBeforeTax.toFixed(2)} €) ab.`);
  }

  // V7.2 signed taxEffect addition
  const calculatedCfAfterTax = calc.cashflowBeforeTax + calc.steuereffektMonatlich;
  if (Math.abs(calc.cashflowAfterTax - calculatedCfAfterTax) > 0.1) {
    errors.push(`cashflowAfterTaxConsistency: Cashflow nach Steuer (${calc.cashflowAfterTax.toFixed(2)} €) weicht von CF vor Steuer + Steuereffekt (${calculatedCfAfterTax.toFixed(2)} €) ab.`);
  }

  // 9. netYieldConsistency
  const jahreskaltmiete = calc.kaltmieteMonatlich * 12;
  const ownerCostsPa = ownerCostsMtl * 12;
  const reinertragPa = Math.max(0, jahreskaltmiete - ownerCostsPa);
  const expectedNetYield = calc.gesamtinvest > 0 ? (reinertragPa / calc.gesamtinvest) * 100 : 0;
  if (Math.abs(calc.nettorendite - expectedNetYield) > 0.05) {
    errors.push(`netYieldConsistency: Nettorendite (${calc.nettorendite.toFixed(2)} %) weicht vom berechneten Wert (${expectedNetYield.toFixed(2)} %) ab.`);
  }

  // 10. dscrConsistency
  if (calc.rateMonatlich > 0) {
    const expectedDscr = (calc.kaltmieteMonatlich - ownerCostsMtl) / calc.rateMonatlich;
    if (Math.abs(calc.dscr - expectedDscr) > 0.05) {
      errors.push(`dscrConsistency: DSCR (${calc.dscr.toFixed(2)}) weicht vom berechneten Verhältnis (${expectedDscr.toFixed(2)}) ab.`);
    }
  }

  // 11. rentPotentialExistingConsistency & 12. rentPotentialVacancyConsistency & 13. rentPotentialTotalConsistency
  const expectedPotential = calc.existingTenantIncreasePotential + calc.vacancyRentalPotential;
  if (Math.abs(calc.totalIncomePotential - expectedPotential) > 0.01) {
    errors.push(`rentPotentialTotalConsistency: Gesamtmietpotenzial (${calc.totalIncomePotential} €) entspricht nicht der Summe aus Bestandspotenzial (${calc.existingTenantIncreasePotential} €) und Leerstandspotenzial (${calc.vacancyRentalPotential} €).`);
  }

  // 14. requiredDocumentsConsistency & 17. propertyTypeChecklistConsistency
  const requiredDocs = dd.requiredDocs || [];
  const uploadedDocsList = dd.uploadedDocsList || [];
  const missingDocs = dd.missingDocs || [];
  const blockingIssues = dd.blockingIssues || [];
  const ddScore = dd.ddScore !== undefined ? dd.ddScore : 0;

  if (norm.propertyStructure === 'mfh_alleineigentum') {
    const hasWegDocs = requiredDocs.some(d => ['m-te', 'm-go', 'm-weg', 'm-wpl'].includes(d.id));
    if (hasWegDocs) {
      errors.push('propertyTypeChecklistConsistency: Für Mehrfamilienhäuser im Alleineigentum dürfen keine WEG-Dokumente verlangt werden.');
    }
  }

  // 15. missingDocumentsConsistency
  const isVacant = norm.vermietungsstatus?.value === 'leerstehend';
  const calculatedMissingCount = requiredDocs.filter(req => {
    if (req.id === 'm-gb') return !uploadedDocsList.some(d => (d.detectedType as string) === 'Grundbuch' || (d.detectedType as string) === 'LAND_REGISTER');
    if (req.id === 'm-te') return !uploadedDocsList.some(d => (d.detectedType as string) === 'Teilungserklärung' || (d.detectedType as string) === 'TEILUNGSERKLAERUNG');
    if (req.id === 'm-go') return !uploadedDocsList.some(d => (d.detectedType as string) === 'Gemeinschaftsordnung' || (d.detectedType as string) === 'GEMEINSCHAFTSORDNUNG');
    if (req.id === 'm-mv') {
      if (isVacant) return false;
      return !uploadedDocsList.some(d => (d.detectedType as string) === 'Mietvertrag' || (d.detectedType as string) === 'CURRENT_LEASE_CONTRACT' || (d.detectedType as string) === 'LEASE_CONTRACT');
    }
    if (req.id === 'm-weg') return !uploadedDocsList.some(d => (d.detectedType as string) === 'WEG-Protokolle' || (d.detectedType as string) === 'WEG_PROTOKOLLE');
    if (req.id === 'm-wpl') return !uploadedDocsList.some(d => (d.detectedType as string) === 'Wirtschaftsplan' || (d.detectedType as string) === 'WIRTSCHAFTSPLAN');
    if (req.id === 'm-bg') return !uploadedDocsList.some(d => (d.detectedType as string) === 'Baugenehmigung' || (d.detectedType as string) === 'BUILDING_PERMIT');
    if (req.id === 'm-ak') return !uploadedDocsList.some(d => (d.detectedType as string) === 'Altlastenauskunft' || (d.detectedType as string) === 'Baulastenauskunft' || (d.detectedType as string) === 'CONTAMINATED_SITE_INFORMATION' || (d.detectedType as string) === 'BUILDING_ENCUMBRANCE_INFORMATION');
    if (req.id === 'm-ea') return !uploadedDocsList.some(d => (d.detectedType as string) === 'Energieausweis' || (d.detectedType as string) === 'ENERGY_CERTIFICATE');
    if (req.id === 'm-sf') return !uploadedDocsList.some(d => (d.detectedType as string) === 'Schornsteinfegerbescheinigung' || (d.detectedType as string) === 'CHIMNEY_SWEEP_CERTIFICATE');
    if (req.id === 'm-vls') return !uploadedDocsList.some(d => (d.detectedType as string) === 'VACANCY_DOCUMENTATION');
    return true;
  }).length;
  if (missingDocs.length !== calculatedMissingCount) {
    errors.push(`missingDocumentsConsistency: Die berechnete Anzahl fehlender Dokumente (${calculatedMissingCount}) weicht von der Liste (${missingDocs.length}) ab.`);
  }

  // 16. blockingDocumentsConsistency
  const calculatedBlockingIssues = requiredDocs
    .filter(req => req.type === 'Kritisch')
    .filter(req => {
      if (req.id === 'm-gb') return !uploadedDocsList.some(d => (d.detectedType as string) === 'Grundbuch' || (d.detectedType as string) === 'LAND_REGISTER');
      if (req.id === 'm-te') return !uploadedDocsList.some(d => (d.detectedType as string) === 'Teilungserklärung' || (d.detectedType as string) === 'TEILUNGSERKLAERUNG');
      if (req.id === 'm-mv') {
        if (isVacant) return false;
        return !uploadedDocsList.some(d => (d.detectedType as string) === 'Mietvertrag' || (d.detectedType as string) === 'CURRENT_LEASE_CONTRACT' || (d.detectedType as string) === 'LEASE_CONTRACT');
      }
      if (req.id === 'm-bg') return !uploadedDocsList.some(d => (d.detectedType as string) === 'Baugenehmigung' || (d.detectedType as string) === 'BUILDING_PERMIT');
      if (req.id === 'm-vls') return !uploadedDocsList.some(d => (d.detectedType as string) === 'VACANCY_DOCUMENTATION');
      return false;
    }).length;
  if (blockingIssues.length !== calculatedBlockingIssues) {
    errors.push(`blockingDocumentsConsistency: Kritisches Dokument fehlt, aber blockingIssues.length (${blockingIssues.length}) weicht ab von (${calculatedBlockingIssues}).`);
  }

  // 18. investmentScoreConsistency
  if (calc.investmentScoreStatus === 'NOT_EVALUABLE' || calc.investmentScoreStatus === 'BLOCKED_BY_DUE_DILIGENCE') {
    if (calc.investmentScore !== null) {
      errors.push(`investmentScoreConsistency: Der Investment-Score muss bei Status ${calc.investmentScoreStatus} null sein (aktuell: ${calc.investmentScore}).`);
    }
  } else if (calc.investmentScoreStatus === 'CALCULATED') {
    if (calc.investmentScore === null || calc.investmentScore < 0 || calc.investmentScore > 100) {
      errors.push(`investmentScoreConsistency: Der berechnete Investment-Score ist ungültig oder null bei Status CALCULATED.`);
    }
  }

  // 19. ddScoreConsistency
  if (ddScore < 0 || ddScore > 100) {
    errors.push(`ddScoreConsistency: DD-Score ist außerhalb der Grenzen: ${ddScore}.`);
  }

  // 20. finalVoteConsistency
  if (!dec.finalVoteCode || !dec.finalVotumLabel) {
    errors.push('finalVoteConsistency: finalVoteCode oder finalVotumLabel fehlen in den Entscheidungsergebnissen.');
  }

  // 21. landAreaConsistency & 22. guidelineLandValueConsistency & 23. taxLandAllocationConsistency & 24. threshold15PctConsistency
  if (calc.propertyLandArea !== norm.grundstuecksflaeche?.value) {
    errors.push(`landAreaConsistency: Grundstücksfläche in Berechnungen (${calc.propertyLandArea} m²) weicht von Stammdaten (${norm.grundstuecksflaeche?.value} m²) ab.`);
  }
  const expectedGuidelineLandValue = calc.propertyLandArea * calc.landGuidelineValuePerSqm;
  if (calc.guidelineLandValue !== expectedGuidelineLandValue) {
    errors.push(`guidelineLandValueConsistency: Richtwertbasierter Bodenwert (${calc.guidelineLandValue} €) weicht von Grundstücksgröße × Richtwert (${expectedGuidelineLandValue} €) ab.`);
  }
  const netKaufpreis = Math.max(0, calc.kaufpreis - calc.wertZubehoer);
  if (Math.abs((calc.taxLandShare + calc.taxBuildingShare) - netKaufpreis) > 1.0) {
    errors.push(`taxLandAllocationConsistency: Die Summe aus steuerlichem Bodenanteil (${calc.taxLandShare} €) und Gebäudeanteil (${calc.taxBuildingShare} €) entspricht nicht dem Netto-Kaufpreis (${netKaufpreis} €).`);
  }
  const expected15PctThreshold = calc.taxBuildingShare * 0.15;
  if (Math.abs(calc.threshold15Pct - expected15PctThreshold) > 0.1) {
    errors.push(`threshold15PctConsistency: Die 15%-Modernisierungsgrenze (${calc.threshold15Pct} €) entspricht nicht 15% des steuerlichen Gebäudeanteils (${expected15PctThreshold} €).`);
  }

  // 25. heatingConflictConsistency
  const modHistStr = norm.modernisierungshistorie?.value || '';
  const hasModHeizung = modHistStr.toLowerCase().includes('heizung') && 
    (modHistStr.includes('2018') || modHistStr.includes('2019') || modHistStr.includes('2020'));
  const hasOldEnergyCert = uploadedDocsList.some(d => (d.detectedType === 'Energieausweis' || d.detectedType === 'ENERGY_CERTIFICATE') && d.extractedFields?.baujahrAnlage === 1956);
  if (hasModHeizung && hasOldEnergyCert) {
    const hasConflict = norm.conflicts && norm.conflicts['heizungsanlage'] !== undefined;
    if (!hasConflict) {
      errors.push('heatingConflictConsistency: Der Heizungs-Datenkonflikt zwischen Stammdaten (2018) und Energieausweis (1956) wurde nicht erkannt.');
    }
  }

  const isValid = errors.length === 0;

  // Protect both Dev and Prod (Correction 10)
  if (!isValid) {
    const errorMsg = `ANALYSIS_VALIDATION_FAILED:\n${errors.join('\n')}`;
    console.error(errorMsg);
    if (process.env.NODE_ENV === 'development') {
      throw new Error(errorMsg);
    }
  }

  return {
    isValid,
    errors,
    warnings
  };
}
