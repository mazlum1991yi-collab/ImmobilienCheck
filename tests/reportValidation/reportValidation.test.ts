import { describe, it, expect } from 'vitest';
import { AnalysisResult } from '../../src/utils/types';
import { validateAnalysisResult } from '../../src/utils/analysisValidation';

describe('Analysis and Report Validation tests', () => {
  it('detects discrepancies in calculations and inputs and returns invalid status', () => {
    // Deliberately contradictory data
    const mockResult: Partial<AnalysisResult> = {
      normalizedProperty: {
        kaufpreis: { value: 250000, sourceType: 'USER_INPUT', sourceName: 'User', confidence: 1.0, verified: false },
        objektTyp: { value: 'ETW', sourceType: 'USER_INPUT', sourceName: 'User', confidence: 1.0, verified: false }
      } as any,
      calculations: {
        kaufpreis: 350000, // Contradicts 250000 above!
        tatsaechlicherWert: 400000,
        objektTyp: 'ETW'
      } as any,
      marketData: {
        marketValueEstimate: 400000
      } as any,
      dueDiligence: {
        uploadedDocsList: []
      } as any,
      documentAnalysis: [],
      decision: {
        economicsRating: 'akzeptabel',
        ddStatus: 'nicht_ausreichend_bewertbar',
        finalVotum: 'Prüfung vor Kauf erforderlich'
      } as any
    };

    // Temporarily override NODE_ENV to production so it returns isValid: false instead of throwing
    const env = process.env as Record<string, string | undefined>;
    const oldEnv = env.NODE_ENV;
    env.NODE_ENV = 'production';

    const status = validateAnalysisResult(mockResult);
    expect(status.isValid).toBe(false);
    expect(status.errors.some(e => e.includes('Kaufpreis-Inkonsistenz'))).toBe(true);

    env.NODE_ENV = oldEnv;
  });
});
