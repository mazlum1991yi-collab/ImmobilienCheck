import { CalculationResult, PropertyInput, UploadedDocument } from './types';
import { formatEuro } from './calculations';

export interface ObjectChatRequest {
  question: string;
  mode: 'owner' | 'capital';
  property: PropertyInput;
  calculations: CalculationResult;
  documents: UploadedDocument[];
}

export interface ObjectChatResponse {
  answer: string;
  source: string;
  usedAi: boolean;
}

export function buildDeterministicChatReply(payload: ObjectChatRequest): ObjectChatResponse {
  const { question, mode, property, calculations, documents } = payload;
  const q = (question || '').toLowerCase();

  const kaufpreis = property.kaufpreis || 0;
  const eigenkapital = property.eigenkapital || 0;
  const nebenkosten = calculations.kaufnebenkosten || 0;
  const rateMtl = calculations.rateMonatlich || 0;
  const eigenbelastung = calculations.eigenbelastungMonatlich || 0;
  const restschuld = calculations.restschuldExit || 0;
  const zinsbindung = property.zinsbindung || 10;
  const zielpreis = calculations.wirtschaftlicherGrenzpreis || Math.round(kaufpreis * 0.9);
  const flaeche = property.flaeche || 0;
  const vergleichsmieteMtl = flaeche * (property.mietspiegel || 11.5);

  // 1. Interest rate / follow-up financing / remaining debt
  if (/zins|restschuld|anschluss|prozent|10 jahr|laufzeit/.test(q)) {
    const rateAt5Pct = Math.round((restschuld * ((5 + (property.tilgung || 2)) / 100)) / 12);
    return {
      answer: `Nach ${zinsbindung} Jahren Zinsbindung verbleibt eine Restschuld von rund ${formatEuro(restschuld)}. Würde der Zinssatz dann auf 5,0 % steigen (bei ${property.tilgung || 2} % Tilgung), läge Ihre monatliche Bankrate bei etwa ${formatEuro(rateAt5Pct)} (aktuell ${formatEuro(rateMtl)}).`,
      source: 'Finanzen · Kredit & Tilgung',
      usedAi: false,
    };
  }

  // 2. Minimum equity / closing costs
  if (/eigenkapital|nebenkosten|mindest|mitbringen|kaufkosten/.test(q)) {
    const minEk = Math.round(nebenkosten);
    return {
      answer: `Sie sollten mindestens die Kaufnebenkosten von ${formatEuro(minEk)} (Notar, Grunderwerbsteuer, Makler) aus eigenen Mitteln tragen — Banken finanzieren diese in der Regel nicht mit. Aktuell kalkulieren wir mit ${formatEuro(eigenkapital)} Eigenkapital.`,
      source: 'Übersicht · Kaufkosten',
      usedAi: false,
    };
  }

  // 3. Risks, contradictions, documents, Sonderumlage, heating, area
  if (/risik|widerspruch|unterlag|protokoll|sonderumlage|fläche|flaeche|heizung|grundbuch|mangel|fehler/.test(q)) {
    const findings: string[] = [];
    const docSources: string[] = [];

    for (const doc of documents || []) {
      const rfs = doc.riskFindings || [];
      if (rfs.length > 0) {
        findings.push(...rfs);
        docSources.push(doc.filename);
      }
    }

    if (findings.length > 0) {
      return {
        answer: `In den geprüften Unterlagen sind folgende wesentliche Befunde dokumentiert:\n• ${findings.slice(0, 4).join('\n• ')}`,
        source: `Unterlagen · ${docSources.slice(0, 2).join(', ')}`,
        usedAi: false,
      };
    }

    return {
      answer: `In den ${documents?.length || 0} aktuell erfassten Dokumenten wurden keine akuten Widersprüche markiert. Prüfen Sie vor dem Notartermin dennoch Grundbuch Abt. II/III, Teilungserklärung und die letzten 3 WEG-Protokolle.`,
      source: 'Unterlagen · Prüfung',
      usedAi: false,
    };
  }

  // 4. Broker questions & negotiation target price
  if (/makler|verhand|zielpreis|gebot|preisnachlass|angebot/.test(q)) {
    const delta = Math.max(0, kaufpreis - zielpreis);
    return {
      answer: `Der abgeleitete Zielpreis liegt bei rund ${formatEuro(zielpreis)} (Abstand zum Angebot: ${formatEuro(delta)}). Fragen Sie den Makler gezielt nach der Wohnflächenberechnung nach WoFlV, schriftlichen Nachweisen zu beschlossenen Sonderumlagen sowie Belegen zur Heizungsmodernisierung.`,
      source: 'Due Diligence · Verhandlung',
      usedAi: false,
    };
  }

  // 5. Cashflow, yield, tax (Investor focus)
  if (/cashflow|rendite|steuer|afa|übrig|ertrag|dscr/.test(q)) {
    const cfPre = Math.round(calculations.cashflowBeforeTax || 0);
    const cfPost = Math.round(calculations.cashflowAfterTax || 0);
    return {
      answer: `Bei ${formatEuro(kaufpreis)} Kaufpreis ergibt sich eine Bruttorendite von ${calculations.bruttorendite.toFixed(2)} % (Netto: ${calculations.nettorendite.toFixed(2)} %, Faktor ${calculations.kaufpreisfaktor.toFixed(1)}x). Der monatliche Cashflow beträgt ${formatEuro(cfPre)} vor Steuer und ${formatEuro(cfPost)} nach Steuer (DSCR: ${calculations.dscr.toFixed(2)}x).`,
      source: 'Finanzen · Cashflow & Steuer',
      usedAi: false,
    };
  }

  // 6. Monthly affordability / Buy vs. Rent (Owner focus)
  if (/leisten|wohnkosten|kaufen|mieten|monat|rate|belastung|hausgeld/.test(q)) {
    const diff = Math.round(eigenbelastung - vergleichsmieteMtl);
    const comparison =
      diff <= 0
        ? `damit rund ${formatEuro(Math.abs(diff))} günstiger als eine vergleichbare Miete (${formatEuro(vergleichsmieteMtl)})`
        : `damit rund ${formatEuro(diff)} über einer vergleichbaren Miete (${formatEuro(vergleichsmieteMtl)}), wovon allerdings ${formatEuro(calculations.tilgungMonatlich || 0)} direkt in den Vermögensaufbau fließen`;
    return {
      answer: `Ihre monatliche Belastung aus Kreditrate und laufenden Kosten beträgt rund ${formatEuro(eigenbelastung)} — ${comparison}.`,
      source: 'Übersicht · Wohnkosten',
      usedAi: false,
    };
  }

  // Fallback general summary
  if (mode === 'owner') {
    return {
      answer: `Für ${property.adresse || 'dieses Objekt'} (${flaeche} m²) liegt die monatliche Gesamtbelastung bei rund ${formatEuro(eigenbelastung)} im Monat. Empfehlung für das Verhandlungsgespräch: Richtpreis um ${formatEuro(zielpreis)} prüfen und eventuelle Befunde aus den Unterlagen vorab schriftlich klären lassen.`,
      source: 'Bericht · Gesamtauswertung',
      usedAi: false,
    };
  }

  return {
    answer: `Für ${property.adresse || 'dieses Objekt'} (${formatEuro(kaufpreis)}) liegt die Nettorendite bei ${calculations.nettorendite.toFixed(2)} %, der Cashflow nach Steuer bei ${formatEuro(calculations.cashflowAfterTax)}/mtl. und der DSCR bei ${calculations.dscr.toFixed(2)}x. Tragfähiger Zielpreis laut Grenzpreisrechnung: rund ${formatEuro(zielpreis)}.`,
    source: 'Bericht · Gesamtauswertung',
    usedAi: false,
  };
}
