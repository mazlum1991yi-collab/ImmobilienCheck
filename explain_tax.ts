import { HELENENSTRASSE_INPUT } from './src/fixtures/helenenstrasse23';
import { normalizeProperty } from './src/utils/propertyNormalization';
import { getMarketData } from './src/utils/marketData';
import { calculateProperty } from './src/utils/calculations';

const runCalc = (price: number) => {
  const input = { ...HELENENSTRASSE_INPUT, kaufpreis: price };
  const norm = normalizeProperty(input, []);
  const market = getMarketData(input);
  const result = calculateProperty(norm, 'capital');
  
  console.log(`\n=== Purchase Price: ${price} € ===`);
  console.log(`gesamtinvest: ${result.gesamtinvest.toFixed(2)} €`);
  console.log(`darlehensSumme: ${result.darlehensSumme.toFixed(2)} €`);
  console.log(`rateMonatlich: ${result.rateMonatlich.toFixed(2)} €`);
  console.log(`zinsMonatlich: ${result.zinsMonatlich.toFixed(2)} €`);
  console.log(`afaMonatlich: ${result.afaMonatlich.toFixed(2)} €`);
  console.log(`werbungskostenMonatlich (Core): ${result.werbungskostenMonatlich.toFixed(2)} €`);
  console.log(`currentCashflowBeforeTax: ${result.currentCashflowBeforeTax.toFixed(2)} €`);
  console.log(`currentSteuereffektMonatlich: ${result.currentCashflowAfterTax - result.currentCashflowBeforeTax}`);
  console.log(`currentCashflowAfterTax: ${result.currentCashflowAfterTax.toFixed(2)} €`);
  console.log(`stabilizedCashflowBeforeTax: ${result.stabilizedCashflowBeforeTax.toFixed(2)} €`);
  console.log(`stabilizedCashflowAfterTax: ${result.stabilizedCashflowAfterTax.toFixed(2)} €`);
};

runCalc(385000);
runCalc(360000);
