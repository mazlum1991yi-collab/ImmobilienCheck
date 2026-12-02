export interface ContradictionCostInput {
  kaufpreis: number;
  flaecheExpose: number;
  flaecheTatsaechlich: number;
  sonderumlage: number;
  nebenkostenFaktor?: number; // Default 1.1207 (6.5% GrESt + 2.0% Notar + 3.57% Makler)
  pruefpreis?: number; // Default 19.99
}

export interface ContradictionCostResult {
  preisProQmExpose: number;
  flaechenDifferenz: number;
  ueberzahlungFlaeche: number;
  ueberzahlungInklNebenkosten: number;
  sonderumlage: number;
  gesamtschaden: number;
  hebelFaktor: number;
  isValid: boolean;
}

/**
 * Berechnet den finanziellen Schaden aus unbemerkten Flaechen-Widerspruechen und beschlossenen Sonderumlagen.
 */
export function calculateContradictionCost(input: ContradictionCostInput): ContradictionCostResult {
  const {
    kaufpreis,
    flaecheExpose,
    flaecheTatsaechlich,
    sonderumlage,
    nebenkostenFaktor = 1.1207,
    pruefpreis = 19.99,
  } = input;

  if (kaufpreis <= 0 || flaecheExpose <= 0) {
    return {
      preisProQmExpose: 0,
      flaechenDifferenz: 0,
      ueberzahlungFlaeche: 0,
      ueberzahlungInklNebenkosten: 0,
      sonderumlage: Math.max(0, sonderumlage || 0),
      gesamtschaden: Math.max(0, sonderumlage || 0),
      hebelFaktor: 0,
      isValid: false,
    };
  }

  const safeActual = Math.max(0, flaecheTatsaechlich);
  const safeSonderumlage = Math.max(0, sonderumlage || 0);
  const preisProQmExpose = kaufpreis / flaecheExpose;
  const flaechenDifferenz = Math.max(0, flaecheExpose - safeActual);
  const ueberzahlungFlaeche = flaechenDifferenz * preisProQmExpose;
  const ueberzahlungInklNebenkosten = ueberzahlungFlaeche * nebenkostenFaktor;
  const gesamtschaden = ueberzahlungInklNebenkosten + safeSonderumlage;
  const hebelFaktor = pruefpreis > 0 ? Math.round(gesamtschaden / pruefpreis) : 0;

  return {
    preisProQmExpose: Math.round(preisProQmExpose),
    flaechenDifferenz: Number(flaechenDifferenz.toFixed(1)),
    ueberzahlungFlaeche: Math.round(ueberzahlungFlaeche),
    ueberzahlungInklNebenkosten: Math.round(ueberzahlungInklNebenkosten),
    sonderumlage: Math.round(safeSonderumlage),
    gesamtschaden: Math.round(gesamtschaden),
    hebelFaktor,
    isValid: true,
  };
}
