import { NormalizedProperty, CalculationResult, DueDiligenceResult, DecisionResult } from './types';

export function runDecisionEngine(
  normalized: NormalizedProperty,
  calculations: CalculationResult,
  dueDiligence: DueDiligenceResult,
  mode: 'capital' | 'owner'
): DecisionResult {
  const targetYield = normalized.targetNettorendite.value;
  const netYield = calculations.nettorendite;
  const cashflow = calculations.cashflowAfterTax;

  // 1. Economic Evaluation
  let economicsRating: DecisionResult['economicsRating'] = 'kritisch';
  if (mode === 'capital') {
    if (netYield >= targetYield && cashflow >= 0) {
      economicsRating = 'attraktiv';
    } else if (netYield >= targetYield - 0.75 && cashflow >= -250) {
      economicsRating = 'akzeptabel';
    } else {
      economicsRating = 'kritisch';
    }
  } else {
    // Owner mode
    const savingMtl = normalized.flaeche.value * normalized.mieteM2.value;
    const balance = calculations.eigenbelastungMonatlich;
    if (balance <= 0) {
      economicsRating = 'attraktiv';
    } else if (balance <= 500) {
      economicsRating = 'akzeptabel';
    } else {
      economicsRating = 'kritisch';
    }
  }

  // 2. Due Diligence Status Evaluation
  let ddStatus: DecisionResult['ddStatus'] = 'nicht_ausreichend_bewertbar';
  const hasUploadedDocs = dueDiligence.uploadedDocsList.length > 0;
  const hasBlockingIssues = dueDiligence.blockingIssues.length > 0;

  if (!hasUploadedDocs) {
    ddStatus = 'nicht_ausreichend_bewertbar';
  } else if (hasBlockingIssues) {
    ddStatus = 'pruefung_offen';
  } else {
    ddStatus = 'ausreichend_geprueft';
  }

  // 3. Final Investment Vote Code Decision
  let finalVoteCode: DecisionResult['finalVoteCode'] = 'DO_NOT_BUY';
  const isConditional = ddStatus === 'pruefung_offen' || ddStatus === 'nicht_ausreichend_bewertbar';

  if (isConditional) {
    if (economicsRating === 'attraktiv' || economicsRating === 'akzeptabel') {
      finalVoteCode = 'REVIEW_REQUIRED';
    } else {
      finalVoteCode = 'DO_NOT_BUY';
    }
  } else {
    // All critical documents are present & verified!
    if (economicsRating === 'attraktiv') {
      finalVoteCode = 'BUY';
    } else if (economicsRating === 'akzeptabel') {
      if (cashflow < 0 && mode === 'capital') {
        finalVoteCode = 'BUY_CONDITIONAL';
      } else {
        finalVoteCode = 'BUY';
      }
    } else {
      finalVoteCode = 'DO_NOT_BUY';
    }
  }

  // vacancy legal status impact (Point 10)
  const isVacant = normalized.vermietungsstatus.value === 'leerstehend';
  const vacancyLegalStatus = (dueDiligence as any).vacancyLegalStatus || 'NOT_VERIFIED';
  if (isVacant && vacancyLegalStatus !== 'VERIFIED') {
    if (finalVoteCode === 'BUY') {
      finalVoteCode = 'REVIEW_REQUIRED'; // Downgrade to review required since vacancy freedom is not verified
    }
  }

  // Renegotiation constraint: if kaufpreis exceeds limit price, override code/label
  if (calculations.wirtschaftlicherGrenzpreis > 0 && calculations.kaufpreis > calculations.wirtschaftlicherGrenzpreis) {
    finalVoteCode = 'PRICE_RENEGOTIATION_REQUIRED';
  }

  // Centralized voteReasons calculation
  const voteReasons: string[] = [];
  if (calculations.wirtschaftlicherGrenzpreis > 0 && calculations.kaufpreis > calculations.wirtschaftlicherGrenzpreis) {
    voteReasons.push('PRICE_ABOVE_ECONOMIC_LIMIT');
  }
  if (isVacant && vacancyLegalStatus !== 'VERIFIED') {
    voteReasons.push('VACANCY_LEGAL_STATUS_NOT_VERIFIED');
  }
  const unitConflict = normalized.conflicts?.numberOfUnits;
  if (unitConflict && unitConflict.status === 'REQUIRES_REVIEW') {
    voteReasons.push('UNIT_COUNT_DATA_CONFLICT');
  }
  const landRegisterDoc = dueDiligence.uploadedDocsList.find(d => (d.detectedType as string) === 'LAND_REGISTER');
  const hasGrundschuldActive = landRegisterDoc?.extractedFields?.abtIIIBurdensExist === true;
  if (hasGrundschuldActive) {
    voteReasons.push('LAND_REGISTER_RELEASE_REVIEW_REQUIRED');
  }

  // 4. Centralized Vote Labeling mapping
  let finalVotumLabel = 'NICHT KAUFEN';
  let finalVotum: DecisionResult['finalVotum'] = 'Nicht kaufen';
  let votumText = '';
  let votumSubText = '';
  let recommendationClass: DecisionResult['recommendationClass'] = 'nicht_kaufen';
  let recommendationText = '';
  let fazit = '';

  if (finalVoteCode === 'BUY') {
    finalVotumLabel = 'KAUFEN';
    finalVotum = 'Kaufen';
    recommendationClass = 'kaufen';
    votumText = 'VOTUM: KAUFEN';
    votumSubText = 'Exzellente kaufmännische Kennzahlen und vollständig geprüfte Dokumente.';
    recommendationText = 'KAUFEN (Top-Deal)';
    fazit = 'Alle kritischen Dokumente wurden erfolgreich verifiziert und das Objekt erfüllt oder übertrifft Ihre wirtschaftlichen Vorgaben vollständig.';
  } else if (finalVoteCode === 'BUY_CONDITIONAL') {
    finalVotumLabel = 'KAUFEN UNTER BEDINGUNGEN';
    finalVotum = 'Kaufen unter Bedingungen';
    recommendationClass = 'pruefen';
    votumText = 'VOTUM: KAUFEN UNTER BEDINGUNGEN';
    votumSubText = 'Die Rendite ist solide, aber das negative monatliche Cashflow-Ergebnis erfordert Zuzahlung.';
    recommendationText = 'KAUFEN (unter Vorbehalt)';
    fazit = 'Das Objekt ist rentabel, erfordert jedoch aufgrund des negativen Cashflows eine laufende Zuzahlung aus privaten Mitteln. Prüfen Sie Ihre Liquiditätsreserven.';
  } else if (finalVoteCode === 'REVIEW_REQUIRED') {
    finalVotumLabel = 'PRÜFUNG VOR KAUF ERFORDERLICH';
    finalVotum = 'Prüfung vor Kauf erforderlich';
    recommendationClass = 'pruefen';
    votumText = 'VORLÄUFIGES VOTUM: Wirtschaftlich interessant – Kaufentscheidung erst nach Due Diligence.';
    votumSubText = 'Wesentliche Unterlagen fehlen, sind noch nicht verifiziert oder bedürfen der Klärung.';
    recommendationText = 'PRÜFEN';
    fazit = 'Die Immobilie ist wirtschaftlich vielversprechend, aber es fehlen kritische Dokumente oder Verifizierungen (z. B. Grundschuldlöschung oder Mieterfreiheit), um ein finales Urteil zu fällen.';
    if (isVacant && vacancyLegalStatus !== 'VERIFIED') {
      votumSubText = 'Der vollständige Leerstand ist dokumentiert angegeben, die rechtliche Mieterfreiheit ist jedoch noch nicht vollständig belegt.';
    }
  } else if (finalVoteCode === 'PRICE_RENEGOTIATION_REQUIRED') {
    finalVotumLabel = 'NUR NACH PREISANPASSUNG KAUFEN';
    finalVotum = 'Nur nach Preisnachlass kaufen';
    recommendationClass = 'nicht_kaufen';
    votumText = 'VOTUM: NUR NACH PREISANPASSUNG KAUFEN';
    votumSubText = `Der Angebotspreis von ${calculations.kaufpreis} € übersteigt den wirtschaftlichen Grenzpreis von ${calculations.wirtschaftlicherGrenzpreis} €.`;
    recommendationText = 'NUR NACH PREISANPASSUNG KAUFEN';
    fazit = 'Das Objekt ist wirtschaftlich nur zu einem reduzierten Kaufpreis tragfähig. Führen Sie Preisverhandlungen durch.';
  } else {
    // DO_NOT_BUY
    finalVotumLabel = 'NICHT KAUFEN';
    finalVotum = 'Nicht kaufen';
    recommendationClass = 'nicht_kaufen';
    votumText = 'VOTUM: NICHT KAUFEN';
    votumSubText = 'Das Objekt erreicht Ihre Rentabilitätsvorgaben nicht.';
    recommendationText = 'NICHT KAUFEN';
    fazit = 'Sowohl die Wirtschaftlichkeitsdaten als auch die Dokumentenbasis sind unzureichend. Vom Kauf wird abgeraten.';
  }

  // 5. Score-Handling: Always calculate a numeric score to ensure it is shown to the user.
  const scoreStatus: 'CALCULATED' | 'NOT_EVALUABLE' | 'BLOCKED_BY_DUE_DILIGENCE' = 'CALCULATED';
  
  const liqScore = Math.max(0, Math.min(100, Math.round(((cashflow + 150) / 300) * 100)));
  const renditeScore = Math.max(0, Math.min(100, Math.round(((netYield - 2.0) / 4.0) * 100)));
  const ddScore = dueDiligence ? dueDiligence.ddScore : 0;
  const locationScore = 75; // reference macro/micro location index
  const dscrVal = calculations.dscr || 1.0;
  const finScore = Math.max(0, Math.min(100, Math.round(((dscrVal - 1.0) / 0.5) * 100)));

  const scoreVal = Math.round(liqScore * 0.25 + renditeScore * 0.25 + ddScore * 0.20 + locationScore * 0.15 + finScore * 0.15);

  // Write directly into calculations object (mutable reference)
  calculations.investmentScore = scoreVal;
  calculations.investmentScoreStatus = scoreStatus;

  return {
    economicsRating,
    ddStatus,
    finalVoteCode,
    finalVotumLabel,
    finalVotum,
    votumText,
    votumSubText,
    recommendationClass,
    recommendationText,
    fazit,
    voteReasons
  };
}
