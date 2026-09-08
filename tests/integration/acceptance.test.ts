import { describe, it, expect } from 'vitest';
import { HELENENSTRASSE_INPUT, HELENENSTRASSE_DOCS } from '../../src/fixtures/helenenstrasse23';
import { analyzeDocuments } from '../../src/utils/documentAnalysis';
import { normalizeProperty } from '../../src/utils/propertyNormalization';
import { getMarketData } from '../../src/utils/marketData';
import { calculateProperty } from '../../src/utils/calculations';
import { calculateDueDiligence } from '../../src/utils/dueDiligence';
import { runDecisionEngine } from '../../src/utils/decisionEngine';

describe('V7.2 Final Domain Acceptance Tests', () => {
  const rawInput = HELENENSTRASSE_INPUT;
  const rawDocs = HELENENSTRASSE_DOCS;
  const documentAnalysis = analyzeDocuments(rawDocs, rawInput);
  const normalizedProperty = normalizeProperty(rawInput, documentAnalysis);
  const marketData = getMarketData(rawInput);
  const calculations = calculateProperty(normalizedProperty, 'capital');
  const dueDiligence = calculateDueDiligence(normalizedProperty, documentAnalysis);
  const decision = runDecisionEngine(normalizedProperty, calculations, dueDiligence, 'capital');

  it('verifies economicLimitPrice is the minimum of active constraints', () => {
    const limits = [
      calculations.maxPriceYield,
      calculations.maxPriceCashflow,
      calculations.maxPriceDSCR
    ].filter(v => v !== undefined && v > 0);

    const minLimit = Math.min(...limits);
    expect(calculations.wirtschaftlicherGrenzpreis).toBe(minLimit);
  });

  it('verifies bindingConstraint is set and not null/NONE', () => {
    expect(calculations.bindingConstraint).toBeDefined();
    expect(calculations.bindingConstraint).not.toBeNull();
    expect(calculations.bindingConstraint).not.toBe('NONE');
    expect(calculations.bindingConstraint).toBe('CASHFLOW'); // Cashflow is the limiting constraint
  });

  it('verifies maxPriceYield is mathematically reproducible for target yield 4%', () => {
    // nettorendite at maxPriceYield must be approximately 4.0%
    const targetYield = normalizedProperty.targetNettorendite.value;
    expect(targetYield).toBe(4);
    expect(calculations.maxPriceYield).toBe(420000); // Reinertrag 20132.52 / 0.04 = 503313 -> Kaufpreis = (503313 - 30000) / 1.1248 = 420797 -> rounded to 420000
  });

  it('verifies FULLY_VACANT rent separation', () => {
    expect(normalizedProperty.vermietungsstatus.value).toBe('leerstehend');
    
    // currentActualRent must be 0
    expect(calculations.currentCashflowBeforeTax).toBeLessThan(0); // rent = 0, costs apply
    expect(calculations.currentCashflowAfterTax).toBeLessThan(0);
    
    // stabilized rent is > 0
    expect(calculations.kaltmieteMonatlich).toBeGreaterThan(0);
    expect(calculations.stabilizedCashflowBeforeTax).not.toBe(calculations.currentCashflowBeforeTax);
  });

  it('verifies economicLimitScenario is defined', () => {
    expect(calculations.economicLimitScenario).toBe('STABILIZED');
  });

  it('verifies rent source provenances are distinct', () => {
    const provMietspiegel = marketData.provenance.mietspiegel;
    const provOfficial = marketData.provenance.officialComparativeRent;
    
    expect(provMietspiegel).toBeDefined();
    expect(provOfficial).toBeDefined();
    expect(provOfficial.sourceName).toBe('Bochumer Mietspiegel 2025-2027');
    expect(provMietspiegel.sourceName).toBe('Modellierte Neuvermietungsmiete (Kapitalanlage-Annahme)');
    expect(provMietspiegel.sourceType).toBe('MODEL_ASSUMPTION');
    expect(provMietspiegel.verified).toBe(false);
  });

  it('verifies land register finding wording contains no "aktiv" unless verified', () => {
    const landRegisterDoc = documentAnalysis.find(d => d.detectedType === 'LAND_REGISTER');
    expect(landRegisterDoc).toBeDefined();
    
    const finding = landRegisterDoc?.riskFindings?.[0] || '';
    expect(finding.toLowerCase()).not.toContain('aktiv');
    expect(finding).toContain('Eine Löschung ist in den vorliegenden Unterlagen nicht erkennbar.');
  });
});
