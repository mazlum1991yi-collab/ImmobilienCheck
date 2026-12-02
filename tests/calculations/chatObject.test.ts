import { describe, expect, it } from 'vitest';
import { buildDeterministicChatReply } from '../../src/utils/chatObject';
import { BOCHUM_EHRENFELD_DOCS, BOCHUM_EHRENFELD_INPUT } from '../../src/fixtures/bochumEhrenfeld';
import { calculateProperty } from '../../src/utils/calculations';

describe('buildDeterministicChatReply', () => {
  const calcs = calculateProperty(BOCHUM_EHRENFELD_INPUT, 'owner', BOCHUM_EHRENFELD_DOCS);

  it('answers interest rate / remaining debt questions with concrete citation', () => {
    const res = buildDeterministicChatReply({
      question: 'Was passiert, wenn der Zins nach 10 Jahren auf 5 % steigt?',
      mode: 'owner',
      property: BOCHUM_EHRENFELD_INPUT,
      calculations: calcs,
      documents: BOCHUM_EHRENFELD_DOCS,
    });

    expect(res.answer).toContain('Restschuld');
    expect(res.source).toBe('Finanzen · Kredit & Tilgung');
    expect(res.usedAi).toBe(false);
  });

  it('answers document risk questions citing actual uploaded docs', () => {
    const res = buildDeterministicChatReply({
      question: 'Welche Widersprüche und Risiken stehen in den Unterlagen?',
      mode: 'capital',
      property: BOCHUM_EHRENFELD_INPUT,
      calculations: calcs,
      documents: BOCHUM_EHRENFELD_DOCS,
    });

    expect(res.answer).toContain('Flächenwiderspruch');
    expect(res.source).toContain('Unterlagen ·');
  });

  it('answers minimum equity questions citing closing costs', () => {
    const res = buildDeterministicChatReply({
      question: 'Wie viel Eigenkapital brauche ich mindestens?',
      mode: 'owner',
      property: BOCHUM_EHRENFELD_INPUT,
      calculations: calcs,
      documents: BOCHUM_EHRENFELD_DOCS,
    });

    expect(res.answer).toContain('Kaufnebenkosten');
    expect(res.source).toBe('Übersicht · Kaufkosten');
  });
});
