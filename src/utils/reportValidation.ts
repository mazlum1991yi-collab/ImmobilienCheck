import { ReportViewModel, ValidationStatus } from './types';

export function validateReportViewModel(report: ReportViewModel, result?: any): ValidationStatus {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (result) {
    if (report.energyClass !== result.calculations.energyClass) {
      errors.push(`Energieklasse-Inkonsistenz: ReportViewModel = ${report.energyClass}, Core = ${result.calculations.energyClass}`);
    }
    if (Math.abs(report.currentCashflowAfterTax - result.calculations.currentCashflowAfterTax) > 0.01) {
      errors.push(`Ist-Cashflow-Inkonsistenz: ReportViewModel = ${report.currentCashflowAfterTax} €, Core = ${result.calculations.currentCashflowAfterTax} €`);
    }
    if (Math.abs(report.stabilizedCashflowAfterTax - result.calculations.stabilizedCashflowAfterTax) > 0.01) {
      errors.push(`Soll-Cashflow-Inkonsistenz: ReportViewModel = ${report.stabilizedCashflowAfterTax} €, Core = ${result.calculations.stabilizedCashflowAfterTax} €`);
    }
  }

  // 1. Mandatory Fields checks
  if (!report.adresse) {
    errors.push('Adresse fehlt im PDF-Report-Viewmodel.');
  }
  if (report.kaufpreis <= 0) {
    errors.push('Kaufpreis im PDF-Report-Viewmodel ist ungültig oder <= 0.');
  }
  if (report.flaeche <= 0) {
    errors.push('Wohnfläche im PDF-Report-Viewmodel ist ungültig oder <= 0.');
  }

  // 2. Numerical matches on rounded numbers (to prevent fake precision discrepancies)
  const mietausfallwagnisMonatlich = report.kaltmieteMonatlich - report.effektiveMieteMonatlich;
  const ownerCostsMtl = report.verwaltungskostenMonatlich + report.nichtUmlagefaehigeKostenMonatlich + mietausfallwagnisMonatlich + report.instandhaltungsruecklageMonatlich + report.sonstigeVermieterkostenMonatlich;
  const cfBefore = report.kaltmieteMonatlich - report.rateMonatlich - ownerCostsMtl;
  
  if (Math.abs(cfBefore - report.cashflowBeforeTax) > 1.0) {
    errors.push(`Kaufmännischer Rundungsfehler im Report: Berechneter Cashflow = ${cfBefore.toFixed(2)} €, Angegebener = ${report.cashflowBeforeTax.toFixed(2)} €.`);
  }

  const cfAfter = report.cashflowBeforeTax + report.steuereffektMonatlich;
  if (Math.abs(cfAfter - report.cashflowAfterTax) > 1.0) {
    errors.push(`Kaufmännischer Rundungsfehler im Report: Berechneter Cashflow nach Steuern = ${cfAfter.toFixed(2)} €, Angegebener = ${report.cashflowAfterTax.toFixed(2)} €.`);
  }

  // 3. Rent Potential Consistency
  const potentialSum = report.existingTenantIncreasePotential + report.vacancyRentalPotential;
  if (Math.abs(potentialSum - report.totalIncomePotential) > 0.05) {
    errors.push(`Rentensummen-Inkonsistenz: Mieteinnahmen-Potenziale (${potentialSum.toFixed(2)} €) weichen von Gesamtpotenzial (${report.totalIncomePotential.toFixed(2)} €) ab.`);
  }

  // 4. Land Guidelines and Richtwert Consistency
  const expectedGuidelineValue = report.propertyLandArea * report.landGuidelineValuePerSqm;
  if (Math.abs(report.guidelineLandValue - expectedGuidelineValue) > 1.0) {
    errors.push(`Bodenrichtwert-Inkonsistenz: Richtwertbasierter Bodenwert (${report.guidelineLandValue} €) entspricht nicht Grundstücksfläche (${report.propertyLandArea} m²) × Richtwert (${report.landGuidelineValuePerSqm} €/m²).`);
  }

  // 5. Tax allocation share consistency
  const netKaufpreis = Math.max(0, report.kaufpreis - report.wertZubehoer);
  if (Math.abs((report.taxLandShare + report.taxBuildingShare) - netKaufpreis) > 1.0) {
    errors.push(`Steuerliche Kaufpreisaufteilung: Die Summe aus Grund-und-Boden (${report.taxLandShare} €) und Gebäudeanteil (${report.taxBuildingShare} €) entspricht nicht dem Netto-Kaufpreis (${netKaufpreis} €).`);
  }

  // 6. 15% rule threshold consistency
  const expectedThreshold = report.taxBuildingShare * 0.15;
  if (Math.abs(report.threshold15Pct - expectedThreshold) > 1.0) {
    errors.push(`15%-Modernisierungsgrenze: Der Grenzbetrag (${report.threshold15Pct} €) weicht von 15% des steuerlichen Gebäudeanteils (${expectedThreshold} €) ab.`);
  }

  // 7. WEG documents constraint for MFH Alleineigentum
  if (report.propertyStructureLabel && report.propertyStructureLabel.toLowerCase().includes('alleineigentum')) {
    const hasWegDocs = report.missingDocs.some(d => ['m-te', 'm-go', 'm-weg', 'm-wpl'].includes(d.name.toLowerCase()) || d.desc.toLowerCase().includes('weg'));
    if (hasWegDocs) {
      errors.push('Wohnungseigentums-Checklistenfehler: Für ein Mehrfamilienhaus im Alleineigentum dürfen keine WEG-Dokumente als fehlend gelistet werden.');
    }
  }

  // 8. Score status verification
  if (report.investmentScoreStatus === 'NOT_EVALUABLE' || report.investmentScoreStatus === 'BLOCKED_BY_DUE_DILIGENCE') {
    if (report.investmentScore !== null) {
      errors.push(`Score-Konsistenzfehler: Bei Status ${report.investmentScoreStatus} muss der Score null sein.`);
    }
  }

  // 9. finalVotumLabel checks
  if (!report.finalVotumLabel) {
    errors.push('Finales Investitions-Votum fehlt im PDF-Report-Viewmodel.');
  }

  const isValid = errors.length === 0;

  // Protect both Dev and Prod (Correction 10)
  if (!isValid) {
    const errorMsg = `REPORT_VALIDATION_FAILED:\n${errors.join('\n')}`;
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
