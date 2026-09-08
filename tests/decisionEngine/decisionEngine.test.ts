import { describe, it, expect } from 'vitest';
import { PropertyInput, UploadedDocument } from '../../src/utils/types';
import { normalizeProperty } from '../../src/utils/propertyNormalization';
import { calculateProperty } from '../../src/utils/calculations';
import { calculateDueDiligence } from '../../src/utils/dueDiligence';
import { getMarketData } from '../../src/utils/marketData';
import { runDecisionEngine } from '../../src/utils/decisionEngine';

describe('Decision Engine tests', () => {
  const sampleInput: PropertyInput = {
    adresse: 'Karl-Friedrich-Straße 76a, 44809 Bochum',
    kaufpreis: 250000,
    sanierung: 0,
    notar: 2.0,
    grunderwerb: 6.5,
    makler: 3.57,
    eigenkapital: 120000,
    zins: 3.5,
    tilgung: 2.0,
    flaeche: 100,
    baujahr: 1980,
    bodenrichtwert: 200,
    grundstuecksflaeche: 300,
    mieteM2: 12.0, // High rent -> attractive yield
    steuersatz: 42,
    bewirtschaftung: 2000,
    mietspiegel: 12.0,
    kappungsgrenze: '15',
    objektTyp: 'ETW',
    zustand: 'gepflegt',
    energietraeger: 'Gas',
    einrichtung: 'normal',
    heizungsart: 'Gas',
    energiebedarf: 120,
    wohneinheiten: 1,
    bauweise: 'massiv',
    inventar: 'normal',
    targetDSCREnabled: false,
    targetNettorendite: 3.5
  };

  it('separates economy rating and due diligence review status', () => {
    // Case 1: No documents uploaded -> economics is attractive, but DD is unrated
    const norm = normalizeProperty(sampleInput, []);
    const market = getMarketData(sampleInput);
    const calc = calculateProperty(norm, 'capital');
    const dd = calculateDueDiligence(norm, []);
    const dec = runDecisionEngine(norm, calc, dd, 'capital');

    expect(dec.economicsRating).toBe('attraktiv');
    expect(dec.ddStatus).toBe('nicht_ausreichend_bewertbar');
    // Conditional vote should be issued
    expect(dec.finalVotum).toBe('Prüfung vor Kauf erforderlich');
    expect(dec.votumText).toContain('VORLÄUFIGES VOTUM');
  });

  it('issues clear Buy recommendation when all files are verified and yield is attractive', () => {
    // Upload all critical files for ETW: grundbuch, teilungserklärung, mietvertrag
    const docs: UploadedDocument[] = [
      {
        id: '1',
        filename: 'Grundbuch.pdf',
        name: 'Grundbuch.pdf',
        detectedType: 'Grundbuch',
        status: 'Analysiert',
        uploadedAt: '',
        analyzedAt: '',
        extractedFields: { completeness: 1.0, freshness: 1.0, readability: 1.0 },
        findings: [],
        riskLevel: 'Gering',
        confidence: 0.9,
        source: 'User'
      },
      {
        id: '2',
        filename: 'Teilungserklaerung.pdf',
        name: 'Teilungserklaerung.pdf',
        detectedType: 'Teilungserklärung',
        status: 'Analysiert',
        uploadedAt: '',
        analyzedAt: '',
        extractedFields: { completeness: 1.0, freshness: 1.0, readability: 1.0 },
        findings: [],
        riskLevel: 'Gering',
        confidence: 0.9,
        source: 'User'
      },
      {
        id: '3',
        filename: 'Mietvertrag.pdf',
        name: 'Mietvertrag.pdf',
        detectedType: 'Mietvertrag',
        status: 'Analysiert',
        uploadedAt: '',
        analyzedAt: '',
        extractedFields: { completeness: 1.0, freshness: 1.0, readability: 1.0 },
        findings: [],
        riskLevel: 'Gering',
        confidence: 0.9,
        source: 'User'
      }
    ];

    const norm = normalizeProperty(sampleInput, docs);
    const market = getMarketData(sampleInput);
    const calc = calculateProperty(norm, 'capital');
    const dd = calculateDueDiligence(norm, docs);
    const dec = runDecisionEngine(norm, calc, dd, 'capital');

    expect(dec.ddStatus).toBe('ausreichend_geprueft');
    expect(dec.finalVotum).toBe('Kaufen');
    expect(dec.votumText).toBe('VOTUM: KAUFEN');
  });
});
