import { describe, expect, it } from 'vitest';
import { calculateContradictionCost } from '../../src/utils/contradictionCost';

describe('calculateContradictionCost', () => {
  it('computes accurate financial damage for 3.6 sqm missing area and 6000 EUR Sonderumlage', () => {
    const res = calculateContradictionCost({
      kaufpreis: 289000,
      flaecheExpose: 72,
      flaecheTatsaechlich: 68.4,
      sonderumlage: 6000,
    });

    expect(res.isValid).toBe(true);
    expect(res.flaechenDifferenz).toBe(3.6);
    expect(res.preisProQmExpose).toBe(Math.round(289000 / 72));
    expect(res.ueberzahlungFlaeche).toBe(14450);
    expect(res.ueberzahlungInklNebenkosten).toBe(Math.round(14450 * 1.1207));
    expect(res.gesamtschaden).toBe(Math.round(14450 * 1.1207) + 6000);
    expect(res.hebelFaktor).toBeGreaterThan(1000);
  });

  it('returns 0 area damage when actual area is greater or equal to expose area', () => {
    const res = calculateContradictionCost({
      kaufpreis: 250000,
      flaecheExpose: 70,
      flaecheTatsaechlich: 72,
      sonderumlage: 0,
    });

    expect(res.flaechenDifferenz).toBe(0);
    expect(res.ueberzahlungFlaeche).toBe(0);
    expect(res.gesamtschaden).toBe(0);
  });

  it('handles invalid 0 area gracefully', () => {
    const res = calculateContradictionCost({
      kaufpreis: 250000,
      flaecheExpose: 0,
      flaecheTatsaechlich: 60,
      sonderumlage: 2000,
    });

    expect(res.isValid).toBe(false);
    expect(res.gesamtschaden).toBe(2000);
  });
});
