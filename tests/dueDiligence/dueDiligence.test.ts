import { describe, it, expect } from 'vitest';
import { PropertyInput, UploadedDocument } from '../../src/utils/types';
import { normalizeProperty } from '../../src/utils/propertyNormalization';
import { calculateDueDiligence } from '../../src/utils/dueDiligence';

describe('Due Diligence checklist and scoring tests', () => {
  const sampleInput: PropertyInput = {
    adresse: 'Karl-Friedrich-Straße 76a, 44809 Bochum',
    kaufpreis: 250000,
    sanierung: 0,
    notar: 2.0,
    grunderwerb: 6.5,
    makler: 3.57,
    eigenkapital: 50000,
    zins: 3.5,
    tilgung: 2.0,
    flaeche: 100,
    baujahr: 1980,
    bodenrichtwert: 200,
    grundstuecksflaeche: 300,
    mieteM2: 10.0,
    steuersatz: 42,
    bewirtschaftung: 2000,
    mietspiegel: 10.0,
    kappungsgrenze: '15',
    objektTyp: 'ETW',
    zustand: 'gepflegt',
    energietraeger: 'Gas',
    einrichtung: 'normal',
    heizungsart: 'Gas',
    energiebedarf: 120,
    wohneinheiten: 1,
    bauweise: 'massiv',
    inventar: 'normal'
  };

  it('correctly maps required documents for ETW (WEG) and mfh_alleineigentum', () => {
    const normETW = normalizeProperty(sampleInput, []);
    const ddETW = calculateDueDiligence(normETW, []);
    expect(ddETW.requiredDocs.some(d => d.id === 'm-te')).toBe(true); // Teilungserklärung required for ETW

    const mfhInput = { ...sampleInput, objektTyp: 'MFH', wohneinheiten: 4 };
    const normMFH = normalizeProperty(mfhInput, []);
    const ddMFH = calculateDueDiligence(normMFH, []);
    expect(ddMFH.requiredDocs.some(d => d.id === 'm-bg')).toBe(true); // Baugenehmigung required for MFH
    expect(ddMFH.requiredDocs.some(d => d.id === 'm-te')).toBe(false); // No Teilungserklärung for Alleineigentum MFH
  });

  it('computes due diligence score based on qualityFactor correctly', () => {
    const norm = normalizeProperty(sampleInput, []);
    
    // 1. empty case
    const ddEmpty = calculateDueDiligence(norm, []);
    expect(ddEmpty.ddScore).toBe(0);
    expect(ddEmpty.blockingIssues.length).toBeGreaterThan(0);

    // 2. complete and high quality Grundbuch uploaded
    const mockDoc: UploadedDocument = {
      id: '1',
      filename: 'Grundbuchauszug_Helenenstr.pdf',
      name: 'Grundbuchauszug_Helenenstr.pdf',
      detectedType: 'Grundbuch',
      status: 'Analysiert',
      uploadedAt: new Date().toISOString(),
      analyzedAt: new Date().toISOString(),
      extractedFields: { completeness: 1.0, freshness: 1.0, readability: 1.0 },
      findings: [],
      riskLevel: 'Gering',
      confidence: 1.0,
      source: 'User'
    };

    const ddOne = calculateDueDiligence(norm, [mockDoc]);
    expect(ddOne.ddScore).toBeGreaterThan(0);
    expect(ddOne.missingDocs.some(d => d.id === 'm-gb')).toBe(false);
  });

  it('flags blocking issues if critical document is missing or unreadable', () => {
    const norm = normalizeProperty(sampleInput, []);
    
    // Blurry unreadable Grundbuch
    const blurryDoc: UploadedDocument = {
      id: '1',
      filename: 'Grundbuch.pdf',
      name: 'Grundbuch.pdf',
      detectedType: 'Grundbuch',
      status: 'Kritischer Befund',
      uploadedAt: new Date().toISOString(),
      analyzedAt: new Date().toISOString(),
      extractedFields: { completeness: 1.0, freshness: 1.0, readability: 0.2 }, // < 0.3 threshold
      findings: [],
      riskLevel: 'Hoch',
      confidence: 1.0,
      source: 'User'
    };

    const dd = calculateDueDiligence(norm, [blurryDoc]);
    expect(dd.blockingIssues.some(msg => msg.includes('unlesbar'))).toBe(true);
  });

  it('excludes Schornsteinfegerbescheinigung for combustion-free heating (Fernwärme)', () => {
    const fernwaermeInput: PropertyInput = {
      ...sampleInput,
      objektTyp: 'MFH',
      wohneinheiten: 7,
      energietraeger: 'Fernwärme',
      heizungsart: 'Fernwärme'
    };
    const norm = normalizeProperty(fernwaermeInput, []);
    const dd = calculateDueDiligence(norm, []);
    
    // Schornsteinfegerbescheinigung (m-sf) should NOT be required for Fernwärme
    expect(dd.requiredDocs.some(d => d.id === 'm-sf')).toBe(false);
    expect(dd.missingDocs.some(d => d.id === 'm-sf')).toBe(false);
  });

  it('does NOT generate Grundschuld question when Grundbuch is Lastenfrei (0 € debt)', () => {
    const cleanGBDoc: UploadedDocument = {
      id: 'doc-gb',
      filename: '2_Grundbuch.pdf',
      name: '2_Grundbuch.pdf',
      detectedType: 'LAND_REGISTER',
      status: 'Analysiert',
      uploadedAt: new Date().toISOString(),
      analyzedAt: new Date().toISOString(),
      extractedFields: {
        abtIIIBurdensExist: false,
        grundschuldAbtIII: 0
      },
      findings: [
        'Grundbuchauszug verifiziert.',
        'Abteilung III: Keine offenen Grundschulden oder Belastungen eingetragen (Lastenfrei).'
      ],
      riskLevel: 'Gering',
      confidence: 1.0,
      source: 'User'
    };

    const norm = normalizeProperty(sampleInput, [cleanGBDoc]);
    const dd = calculateDueDiligence(norm, [cleanGBDoc]);

    expect(dd.questions.some(q => q.id === 'q-grundschuld-abt3')).toBe(false);
    expect(dd.questions.some(q => q.text.includes('70.000'))).toBe(false);
  });

  it('generates Fernwärme contract question instead of § 72 GEG boiler replacement for Fernwärme', () => {
    const fernwaermeInput: PropertyInput = {
      ...sampleInput,
      energiebedarf: 185,
      energietraeger: 'Fernwärme',
      heizungsart: 'Fernwärme'
    };
    const norm = normalizeProperty(fernwaermeInput, []);
    const dd = calculateDueDiligence(norm, []);

    expect(dd.questions.some(q => q.id === 'q-energy-geg')).toBe(false);
    expect(dd.questions.some(q => q.id === 'q-energy-fernwaerme')).toBe(true);
    expect(dd.questions.find(q => q.id === 'q-energy-fernwaerme')?.text).toContain('Fernwärme');
  });
});
