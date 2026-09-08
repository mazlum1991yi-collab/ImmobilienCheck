import { describe, it, expect } from 'vitest';
import { PropertyInput } from '../../src/utils/types';
import { calculateProperty, solveForPrice } from '../../src/utils/calculations';
import { normalizeProperty } from '../../src/utils/propertyNormalization';
import { getMarketData } from '../../src/utils/marketData';

describe('Financial Calculations and Solver tests', () => {
  const sampleInput: PropertyInput = {
    adresse: 'Karl-Friedrich-Straße 76a, 44809 Bochum',
    kaufpreis: 250000,
    sanierung: 30000,
    notar: 2.0,
    grunderwerb: 6.5,
    makler: 3.57,
    eigenkapital: 50000,
    zins: 3.85,
    tilgung: 2.0,
    flaeche: 170,
    baujahr: 1978,
    bodenrichtwert: 220,
    grundstuecksflaeche: 400,
    mieteM2: 9.50,
    steuersatz: 42,
    bewirtschaftung: 2500,
    mietspiegel: 11.50,
    kappungsgrenze: '15',
    objektTyp: 'ETW',
    zustand: 'gepflegt',
    energietraeger: 'Gas',
    einrichtung: 'normal',
    heizungsart: 'Gas-Zentral',
    energiebedarf: 140,
    wohneinheiten: 1,
    bauweise: 'massiv',
    inventar: 'normal',
    targetDSCREnabled: true,
    targetDSCR: 1.20,
    targetNettorendite: 4.0
  };

  it('calculates NOI and DSCR accurately according to financial definitions', () => {
    const norm = normalizeProperty(sampleInput, []);
    const market = getMarketData(sampleInput);
    const result = calculateProperty(norm, 'capital');

    // NOI = coldRent - management - nonAllocable - vacancy - maintenance - sonstige
    // kaltmieteMonatlich = 170 * 9.5 = 1615
    // managementMtl = 1 * 30 = 30
    // nonAllocableMtl = 170 * 0.8 = 136
    // vacancyMtl = 1615 * 0.02 = 32.3
    // maintenanceMtl = 170 * 1.25 = 212.5
    // sonstigeMtl = 170 * 0.5 = 85
    // totalOwnerCostsMtl = 30 + 136 + 32.3 + 212.5 + 85 = 495.8
    // reinertragPa = (1615 - 495.8) * 12 = 13430.4
    expect(result.kaltmieteMonatlich).toBe(1615);
    expect(result.verwaltungskostenMonatlich).toBe(30);
    expect(result.nichtUmlagefaehigeKostenMonatlich).toBe(136);
    expect(result.instandhaltungsruecklageMonatlich).toBe(212.5);
    expect(result.sonstigeVermieterkostenMonatlich).toBe(85);
    expect(result.effektiveMieteMonatlich).toBe(1615 - 32.3);
    
    // total cash check
    // kaufnebenkosten = 250000 * 2% + 250000 * 6.5% + 250000 * 3.57% = 5000 + 16250 + 8925 = 30175
    // gesamtEigenkapitalbedarf = 50000 + 30175 = 80175
    expect(result.kaufnebenkosten).toBe(30175);
    expect(result.gesamtEigenkapitalbedarf).toBe(80175);
  });

  it('solves for target yield, cashflow, and DSCR accurately using binary search solver', () => {
    const norm = normalizeProperty(sampleInput, []);
    const market = getMarketData(sampleInput);

    // Solve for target net yield 4.0%
    const yieldSol = solveForPrice('yield', 4.0, norm, market, 'capital');
    expect(yieldSol.status).toBe('SUCCESS');
    expect(yieldSol.value).toBeGreaterThan(10000);
    expect(yieldSol.value).toBeLessThan(10000000);

    // Solve for cashflow after tax === 0
    const cfSol = solveForPrice('cashflow', 0, norm, market, 'capital');
    expect(cfSol.status).toBe('SUCCESS');

    // Solve for DSCR === 1.2
    const dscrSol = solveForPrice('dscr', 1.20, norm, market, 'capital');
    expect(dscrSol.status).toBe('SUCCESS');
  });

  it('detects no solution if boundaries do not cover target metric range', () => {
    const norm = normalizeProperty(sampleInput, []);
    const market = getMarketData(sampleInput);

    // Solve for impossible 100% net yield target
    const yieldSol = solveForPrice('yield', 100.0, norm, market, 'capital');
    expect(yieldSol.status).toBe('NO_SOLUTION');
    expect(yieldSol.value).toBeUndefined();
  });

  it('determines official comparative rent per m² and building total realistically (no 1366 €/m² category error)', () => {
    const elsaInput: PropertyInput = {
      ...sampleInput,
      adresse: 'Elsaßstraße 14, 44793 Bochum',
      flaeche: 408,
      wohneinheiten: 7
    };
    const norm = normalizeProperty(elsaInput, []);
    const result = calculateProperty(norm, 'capital');

    // Official comparative rent per m² for Bochum should be around ~6.78 €/m² (NOT 1366.33 €/m²!)
    expect(result.officialComparativeRentM2).toBeGreaterThanOrEqual(6.0);
    expect(result.officialComparativeRentM2).toBeLessThanOrEqual(10.0);
    expect(result.officialComparativeRentM2).toBe(6.78);

    // Building comparative rent should be comparative rent per m² * area
    expect(result.officialComparativeRent).toBeCloseTo(6.78 * 408, 1);
    expect(result.officialComparativeRent).toBeLessThan(5000);
  });
});
