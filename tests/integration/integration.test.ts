import { describe, it, expect } from 'vitest';
import { PropertyInput, UploadedDocument } from '../../src/utils/types';
import { analyzeDocuments } from '../../src/utils/documentAnalysis';
import { normalizeProperty } from '../../src/utils/propertyNormalization';
import { getMarketData } from '../../src/utils/marketData';
import { calculateProperty } from '../../src/utils/calculations';
import { calculateDueDiligence } from '../../src/utils/dueDiligence';
import { runDecisionEngine } from '../../src/utils/decisionEngine';
import { validateAnalysisResult } from '../../src/utils/analysisValidation';

describe('End-to-End Analysis Pipeline Integration tests', () => {
  const rawInput: PropertyInput = {
    adresse: 'Helenenstraße 23, 44793 Bochum',
    kaufpreis: 317500,
    sanierung: 0,
    notar: 2.0,
    grunderwerb: 6.5,
    makler: 3.57,
    eigenkapital: 50000,
    zins: 3.5,
    tilgung: 2.0,
    flaeche: 206,
    baujahr: 1956,
    bodenrichtwert: 270,
    grundstuecksflaeche: 320,
    mieteM2: 8.50,
    steuersatz: 42,
    bewirtschaftung: 2000,
    mietspiegel: 11.50,
    kappungsgrenze: '15',
    objektTyp: 'MFH',
    zustand: 'gepflegt',
    energietraeger: 'Gas',
    einrichtung: 'normal',
    heizungsart: 'Gas',
    energiebedarf: 213.9,
    wohneinheiten: 4,
    bauweise: 'massiv',
    inventar: 'normal',
    targetDSCREnabled: true,
    targetDSCR: 1.20,
    targetNettorendite: 4.0
  };

  it('runs the full compilation pipeline for Helenenstr without errors', () => {
    // 1. Raw documents uploaded
    const rawDocs = [
      { id: 'd1', name: '16_Bescheinigung Schornsteinfeger.pdf', uploadedAt: new Date().toISOString() },
      { id: 'd2', name: 'Exposé_Helenenstraße.pdf', uploadedAt: new Date().toISOString() },
      { id: 'd3', name: 'Grundbuchauszug_Helenenstr.pdf', uploadedAt: new Date().toISOString() }
    ];

    // 2. Document Analysis
    const documentAnalysis = analyzeDocuments(rawDocs, rawInput);
    expect(documentAnalysis[0].detectedType).toBe('CHIMNEY_SWEEP_CERTIFICATE');
    expect(documentAnalysis[1].detectedType).toBe('EXPOSE');

    // 3. Normalization & Merging
    const normalizedProperty = normalizeProperty(rawInput, documentAnalysis);
    expect(normalizedProperty.objektTyp.value).toBe('MFH');
    expect(normalizedProperty.propertyStructure).toBe('mfh_alleineigentum');

    // 4. Market Data Layer
    const marketData = getMarketData(rawInput);
    expect(marketData.marketValueEstimate).toBe(406000); // 11.50 * 206 * 12 * 19.5 (rounded mixed with Sachwert)
    
    // 5. Financial Calculations & Solver
    const calculations = calculateProperty(normalizedProperty, 'capital');
    expect(calculations.tatsaechlicherWert).toBe(406000);
    expect(calculations.kaufpreis).toBe(317500);

    // 6. Due Diligence checklist
    const dueDiligence = calculateDueDiligence(normalizedProperty, documentAnalysis);
    expect(dueDiligence.ddScore).toBeGreaterThan(0);

    // 7. Decision Engine
    const decision = runDecisionEngine(normalizedProperty, calculations, dueDiligence, 'capital');
    expect(decision.economicsRating).toBe('akzeptabel');

    // 8. Validation Layer
    const env = process.env as Record<string, string | undefined>;
    const oldEnv = env.NODE_ENV;
    env.NODE_ENV = 'production';
    const validationStatus = validateAnalysisResult({
      normalizedProperty,
      documentAnalysis,
      marketData,
      calculations,
      dueDiligence,
      decision
    });
    console.log('VALIDATION ERRORS:', validationStatus.errors);
    expect(validationStatus.isValid).toBe(true);
    env.NODE_ENV = oldEnv;
  });
});
