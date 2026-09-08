'use client';

import React from 'react';
import { X, HelpCircle, Calculator, Percent, Landmark, BookOpen, AlertCircle, TrendingUp } from 'lucide-react';
import { formatEuro } from '../utils/calculations';

export interface MetricDefinition {
  id: string;
  title: string;
  germanTitle: string;
  badgeText?: string;
  description: string;
  formula: string;
  explanationList: string[];
  example: {
    label: string;
    calculation: string;
    result: string;
  };
  ratings?: {
    value: string;
    label: string;
    color: string; // Tailwind colors
  }[];
  whyImportant: string;
}

export const METRIC_DEFINITIONS: Record<string, MetricDefinition> = {
  dscr: {
    id: 'dscr',
    title: 'DSCR',
    germanTitle: 'Schuldendienstdeckungsgrad (Debt Service Coverage Ratio)',
    badgeText: 'Kredit-Sicherheit',
    description: 'Der DSCR gehört zu den wichtigsten Kennzahlen bei Immobilienfinanzierungen. Er zeigt der Bank (und dir), ob die Mieteinnahmen hoch genug sind, um die monatlichen Kreditraten (Zinsen und Tilgung) zuverlässig zu bezahlen.',
    formula: 'DSCR = Jahreskaltmiete / jährlicher Schuldendienst (Zins + Tilgung)',
    explanationList: [
      'Ein Wert von 1,00 bedeutet, dass die Miete exakt der Kreditrate entspricht.',
      'Ein Wert über 1,00 zeigt einen finanziellen Puffer an.',
      'Ein Wert unter 1,00 bedeutet Unterdeckung: Du zahlst monatlich aus eigener Tasche drauf.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Jahreskaltmiete: 22.260 € (1.855 € × 12)\nJährliche Kreditrate: 18.576 € (1.548 € × 12)\nFormel: 22.260 € / 18.576 €',
      result: '1,20 (20% Überschuss / Sicherheitspuffer)'
    },
    ratings: [
      { value: '< 1,00', label: '🔴 Kritisch – Miete reicht nicht zur Kreditzahlung', color: 'text-rose-450 bg-rose-500/10 border-rose-500/20' },
      { value: '1,00–1,10', label: '🟠 Sehr knapp', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
      { value: '1,10–1,20', label: '🟡 In Ordnung', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' },
      { value: '1,20–1,35', label: '🟢 Gut', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
      { value: '> 1,35', label: '🟢 Sehr gut', color: 'text-emerald-350 bg-emerald-500/20 border-emerald-500/30' }
    ],
    whyImportant: 'Viele Banken verlangen bei einer Finanzierung einen DSCR von mindestens 1,15 bis 1,20. Je höher der DSCR, desto geringer ist das Risiko, dass sinkende Mieteinnahmen oder unerwartete Kosten zu Problemen bei der Kreditzahlung führen.'
  },
  ltv: {
    id: 'ltv',
    title: 'LTV',
    germanTitle: 'Beleihungsquote (Loan-to-Value)',
    badgeText: 'Risikoquote',
    description: 'Der LTV gibt an, wie viel Prozent des Immobilienwerts (Kaufpreis + ggf. Sanierung) durch das Bankdarlehen finanziert werden. Der Rest wird durch dein Eigenkapital gedeckt.',
    formula: 'LTV = (Darlehenssumme / (Kaufpreis + Sanierung)) * 100',
    explanationList: [
      'Ein LTV von 100% bedeutet, dass die gesamte Immobilie fremdfinanziert ist.',
      'Je niedriger der LTV, desto geringer ist das Risiko für die Bank.',
      'Ein niedrigerer LTV führt meist zu deutlich günstigeren Zinssätzen.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Kaufpreis + Sanierung: 365.000 €\nKreditbetrag (Darlehen): 292.000 € (73.000 € Eigenkapital)\nFormel: (292.000 € / 365.000 €) * 100',
      result: '80,0 %'
    },
    ratings: [
      { value: '<= 60%', label: '🟢 Sehr gut (Erstklassige Zinsen)', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
      { value: '60%–80%', label: '🟢 Gut / Standard-Finanzierung', color: 'text-emerald-350 bg-emerald-500/10 border-emerald-500/10' },
      { value: '80%–100%', label: '🟠 Riskant (Höhere Zinsaufschläge)', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
      { value: '> 100%', label: '🔴 Sehr riskant (Vollfinanzierung inkl. Nebenkosten)', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' }
    ],
    whyImportant: 'Der LTV entscheidet über die Machbarkeit und den Preis deiner Finanzierung. Ein niedriger LTV gibt der Bank einen ausreichenden Risikopuffer bei Marktschwankungen.'
  },
  ekRendite: {
    id: 'ekRendite',
    title: 'EK-Rendite',
    germanTitle: 'Eigenkapitalrendite (Return on Equity)',
    badgeText: 'Ertragskraft',
    description: 'Die Eigenkapitalrendite beschreibt, wie hoch sich das von dir tatsächlich eingezahlte Eigenkapital (Eigenkapital für Kaufpreis + Nebenkosten + Sanierung) verzinst.',
    formula: 'EK-Rendite = (Jährlicher Netto-Cashflow + Tilgung) / eingesetztes Eigenkapital * 100',
    explanationList: [
      'Zeigt den Hebeleffekt (Leverage-Effekt): Wenn die Mietrendite höher ist als der Kreditzins, steigt deine Eigenkapitalrendite, je mehr Fremdkapital du einsetzt.',
      'Vergleicht deine Immobilieninvestition mit anderen Anlageklassen wie Aktien (ETF) oder Festgeld.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Eingesetztes Eigenkapital: 73.000 €\nJährlicher Überschuss + Tilgung: 7.300 € p.a.\nFormel: (7.300 € / 73.000 €) * 100',
      result: '10,0 % p.a.'
    },
    ratings: [
      { value: '> 10%', label: '🟢 Hervorragend – Optimaler Hebeleffekt', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
      { value: '5%–10%', label: '🟢 Gut – Attraktive Verzinsung', color: 'text-emerald-350 bg-emerald-500/10 border-emerald-500/10' },
      { value: '2%–5%', label: '🟡 Mäßig (im Bereich der Inflation)', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
      { value: '< 2%', label: '🔴 Schwach – Kaum rentabler als Festzinsanlagen', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' }
    ],
    whyImportant: 'Immobilieninvestoren nutzen gezielt Bankkredite, um ihre Eigenkapitalrendite zu maximieren. Eine hohe EK-Rendite rechtfertigt den Aufwand und das Risiko eines Immobilienkaufs.'
  },
  cashflow: {
    id: 'cashflow',
    title: 'Cashflow vor Steuer',
    germanTitle: 'Operativer Cashflow vor Steuer',
    badgeText: 'Liquidität',
    description: 'Berechnung auf Basis der angenommenen Soll-Miete und vollständigen Vermietung. Der operative Cashflow vor Steuer drückt die monatliche finanzielle Leistungsfähigkeit der Immobilie vor Berücksichtigung des Einkommensteuereffekts aus.',
    formula: 'Cashflow vor Steuer = Soll-Kaltmiete - Kreditrate (Zins & Tilgung) - Vermieterkosten',
    explanationList: [
      'Ein positiver Cashflow baut direkt Vermögen und freie Liquidität auf.',
      'Ein negativer Cashflow bedeutet, dass du jeden Monat privates Geld zuzahlen musst.',
      'Achtung: Hausgeld und Rücklagen werden hier nicht abgezogen, da sie als getrennte Rücklagen verbucht werden sollten.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Kaltmiete: 1.150 €\nKreditrate: -950 €\nSteuervorteil (aus AfA & Zinsen): +50 €\nFormel: 1.150 € - 950 € + 50 €',
      result: '+250 € / Monat'
    },
    ratings: [
      { value: '> 150 €', label: '🟢 Hervorragend – Starker monatlicher Überschuss', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
      { value: '0–150 €', label: '🟢 Solide – Immobilie trägt sich von selbst', color: 'text-emerald-350 bg-emerald-500/10 border-emerald-500/10' },
      { value: '< 0 €', label: '🔴 Negativ – Monatliche Zuzahlung erforderlich', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' }
    ],
    whyImportant: 'Der Cashflow ist das Lebenselixier des Immobilieninvestors. Ein positiver Cashflow erhöht deine Bonität für weitere Kredite und sichert deine laufende Liquidität ab.'
  },
  rendite: {
    id: 'rendite',
    title: 'Rendite',
    germanTitle: 'Brutto- & Netto-Mietrendite',
    badgeText: 'Vergleichswert',
    description: 'Die Mietrendite setzt die jährlichen Mieteinnahmen ins Verhältnis zum Kaufpreis bzw. zu den Gesamtkosten der Immobilie. Sie ist die Basis-Kennzahl, um verschiedene Objekte miteinander zu vergleichen.',
    formula: 'Bruttorendite = (Kaltmiete p.a. / Kaufpreis) * 100\nNettorendite = (Kaltmiete p.a. / Gesamtinvestition) * 100',
    explanationList: [
      'Bruttorendite: Einfach zu berechnen, vernachlässigt aber Nebenkosten und Sanierungen.',
      'Nettorendite: Deutlich aussagekräftiger, da alle Kaufnebenkosten (Notar, Steuern, Provision) eingerechnet sind.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Jahresmiete: 13.800 €\nKaufpreis: 300.000 €\nGesamtinvestition (inkl. Nebenkosten): 330.000 €\nFormel Netto: (13.800 € / 330.000 €) * 100',
      result: 'Brutto: 4,60 % | Netto: 4,18 %'
    },
    ratings: [
      { value: '> 6,0%', label: '🟢 Hervorragend – Hoher Cashflow-Fokus', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
      { value: '4,0%–6,0%', label: '🟢 Gut / Durchschnittlich', color: 'text-emerald-350 bg-emerald-500/10 border-emerald-500/10' },
      { value: '< 4,0%', label: '🔴 Gering – Eher für spekulative Lagen (Wertzuwachs)', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' }
    ],
    whyImportant: 'Die Mietrendite sagt dir, ob die Einnahmen im Verhältnis zum investierten Kapital angemessen sind. In A-Lagen (z.B. München) sind Renditen oft niedriger, in B- und C-Lagen höher.'
  },
  score: {
    id: 'score',
    title: 'Investment Score',
    germanTitle: 'Immo-Check Gesamt-Score',
    badgeText: 'KI-Gesamtnote',
    description: 'Der Investment Score ist ein mathematischer Algorithmus zur schnellen Einschätzung eines Deals. Er bewertet Liquidität, Renditefaktoren, Risiken, Standort und die Finanzierungskennzahlen (DSCR, LTV) kombiniert.',
    formula: 'Score = (Liquidität * 25%) + (Rendite * 25%) + (Risiko * 20%) + (Standort * 15%) + (Finanzierung * 15%)',
    explanationList: [
      'Ein Wert über 75 bedeutet eine klare Kaufempfehlung.',
      'Ein Wert von 50-74 deutet darauf hin, dass du Details (z.B. Zinsverhandlungen oder Mietpotenziale) prüfen solltest.',
      'Ein Wert unter 50 bedeutet ein unattraktives oder sehr riskantes Investment.'
    ],
    example: {
      label: 'Beispiel-Deal',
      calculation: 'Liquidität: 5/5 | Rendite: 4/5 | Risiko: 3/5 | Standort: 4/5 | Finanzierung: 4/5',
      result: '82 / 100 (Kaufen)'
    },
    whyImportant: 'Der Score hilft dir, in Sekundenschnelle Spreu vom Weizen zu trennen, wenn du mehrere Immobilienangebote parallel prüfst.'
  },
  quadratmeterpreis: {
    id: 'quadratmeterpreis',
    title: 'Kaufpreis / m²',
    germanTitle: 'Quadratmeter-Einkaufspreis',
    badgeText: 'Marktpreis',
    description: 'Der Quadratmeterpreis gibt an, wie viel du für einen Quadratmeter Wohnfläche bezahlst. Er ist der wichtigste Vergleichswert mit dem regionalen Immobilienmarkt.',
    formula: 'Kaufpreis / m² = Reiner Kaufpreis / Wohnfläche',
    explanationList: [
      'Ermöglicht den direkten Vergleich mit Portalen wie ImmoScout24 oder Marktberichten.',
      'Achtung: Dieser Wert enthält noch keine Nebenkosten oder Sanierungsaufwände.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Kaufpreis: 365.000 €\nWohnfläche: 120 m²\nFormel: 365.000 € / 120 m²',
      result: '3.042 € / m²'
    },
    whyImportant: 'Liegt der Quadratmeterpreis deutlich über dem regionalen Durchschnitt für vergleichbare Baujahre und Zustände, kaufst du eventuell zu teuer ein (Overpaying).'
  },
  hausgeld: {
    id: 'hausgeld',
    title: 'Hausgeld & Rücklagen',
    germanTitle: 'Bewirtschaftungskosten und Instandhaltungsrücklagen',
    badgeText: 'Reservebildung',
    description: 'Das Hausgeld sind die monatlichen Kosten für Verwaltung und Instandhaltung (bei Eigentumswohnungen). Die Instandhaltungsrücklage ist deine persönliche Sparrate für spätere Renovierungen am Haus.',
    formula: 'Empfohlene Rücklage = Wohnfläche * 1,25 € / Monat',
    explanationList: [
      'Diese Kosten werden im Netto-Cashflow NICHT abgezogen, da es sich um Vermögensübertragungen (Sparen) und teilweise umlegbare Betriebskosten handelt.',
      'Dennoch MÜSSEN sie gebildet werden, damit dich eine neue Heizung oder ein Dachschaden nicht finanziell ruinieren.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Wohnfläche: 100 m²\nEmpfohlene Rücklage: 100 * 1,25 €\nHausgeld (nicht umlegbar): 150 €',
      result: 'Rücklage: 125 € / Monat | Hausgeld: 150 € / Monat'
    },
    whyImportant: 'Fehlende Rücklagenbildung ist das häufigste Risiko bei privaten Vermietern. Plane diese Beträge stets gedanklich ein, auch wenn der Cashflow auf dem Papier positiv ist.'
  },
  afa: {
    id: 'afa',
    title: 'Gebäude-AfA',
    germanTitle: 'Absetzung für Abnutzung (Gebäude-Abschreibung)',
    badgeText: 'Steuern & Abschreibung',
    description: 'Die Gebäude-AfA erlaubt es dir, die Abnutzung des Gebäudes steuerlich geltend zu machen. Das mindert deine zu versteuernden Mieteinnahmen erheblich. Wichtig: Nur das Gebäude nutzt sich ab – der Grund und Boden (Grundstück) bleibt ewig wertstabil und darf NICHT abgeschrieben werden.',
    formula: 'Jährliche AfA = Gebäudewert (inkl. anteilige Nebenkosten) * AfA-Prozentsatz',
    explanationList: [
      'Aufteilung Grund & Boden: Da nur das Gebäude abgeschrieben werden kann, sollte der Kaufpreis im Notarvertrag genau aufgeteilt werden. Das Finanzamt prüft dies. Je höher der Gebäudeanteil, desto höher ist deine Steuerersparnis!',
      'Abschreibungssätze:',
      '- 2,5% p.a.: Für Gebäude mit Baujahr vor dem 01.01.1925 (Nutzungsdauer: 40 Jahre).',
      '- 2,0% p.a.: Für Gebäude mit Baujahr zwischen 1925 und 31.12.2022 (Nutzungsdauer: 50 Jahre).',
      '- 3,0% p.a.: Für neue Wohngebäude mit Fertigstellung ab dem 01.01.2023.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Gebäudewert (inkl. Nebenkosten): 231.106 €\nBaujahr des Hauses: 1978 (somit 2,0% AfA-Satz p.a.)\nFormel: 231.106 € * 2,0%',
      result: '4.622 € p.a. (385 € / mtl. steuerlicher Abzug)'
    },
    whyImportant: 'Die AfA ist der größte legale Hebel, um Mieteinnahmen steuerfrei oder extrem steuerreduziert einzunehmen, da sie deine Einnahmen auf dem Papier mindert, ohne dass du real Geld verlierst.'
  },
  eigenkapital: {
    id: 'eigenkapital',
    title: 'Eigenkapitalbedarf',
    germanTitle: 'Tatsächlicher Eigenkapitalbedarf (Cash-out-of-Pocket)',
    badgeText: 'Eigenmittel',
    description: 'Diese Kennzahl gibt an, wie viel eigenes Geld der Investor tatsächlich einsetzen muss, um die Immobilie inklusive aller Kaufnebenkosten und geplanten Sanierungen zu erwerben.',
    formula: 'Eigenkapitalbedarf = Gesamtinvestition − Darlehenssumme',
    explanationList: [
      'Beinhaltet den Eigenkapitalanteil für den reinen Kaufpreis (falls keine 100%-Finanzierung vorliegt).',
      'Beinhaltet alle Kaufnebenkosten (Notar, Grundbuch, Grunderwerbsteuer, Makler), da diese meist nicht von der Bank finanziert werden.',
      'Beinhaltet die Kosten für geplante Renovierungen und Sanierungen, sofern diese aus Eigenmitteln bestritten werden.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Gesamtinvestition (Kaufpreis + Nebenkosten + Sanierung): 431.470 €\nBank-Darlehen (Finanzierung): 335.000 €\nFormel: 431.470 € − 335.000 €',
      result: '96.470 € (Tatsächlich benötigtes Eigenkapital)'
    },
    whyImportant: 'Für einen Kapitalanleger ist die Frage nach dem tatsächlichen Eigenkapitalbedarf elementar, um die Liquiditätsplanung zu steuern und die Rentabilität des eingesetzten Kapitals (z. B. Eigenkapitalrendite) exakt zu berechnen.'
  },
  anschaKosten: {
    id: 'anschaKosten',
    title: 'Anschaffungsnahe Herstellungskosten',
    germanTitle: 'Die 15%-Modernisierungsgrenze (§ 6 Abs. 1 Nr. 1a EStG)',
    badgeText: 'Steuerfalle',
    description: 'In den ersten 3 Jahren nach dem Kauf dürfen Instandsetzungs- und Modernisierungskosten netto (ohne MwSt.) 15% des Gebäudewerts nicht überschreiten. Überschreitest du diese Grenze, schnappt die Steuerfalle zu.',
    formula: '15%-Limit = Gebäudewert (reiner Gebäude-Kaufpreis ohne Grundstück & Nebenkosten) * 15%',
    explanationList: [
      'Die Steuerfalle: Bei Überschreitung des Limits kannst du die Renovierungskosten NICHT sofort als Werbungskosten von der Steuer absetzen. Sie werden dem Gebäudewert hinzugerechnet und müssen über 50 Jahre (mit 2% p.a.) abgeschrieben werden!',
      'Was zählt dazu? Alle Handwerkerrechnungen, Sanitäranlagen, neue Fenster, Bodenbeläge etc. (Netto-Beträge).',
      'Was zählt nicht? Jährliche Wartungen, reine Nebenkosten oder neuer Wohnraum (z.B. Dachausbau).'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Gebäudewert: 162.000 € -> 15%-Limit liegt bei 24.300 € Netto (28.917 € Brutto).\nDeine Sanierungskosten: 25.210 € Netto (30.000 € Brutto).\nFormel: Du überschreitest das Limit um 910 € Netto.',
      result: 'Die kompletten 25.210 € werden über 50 Jahre abgeschrieben (nur 504 € Abzug/Jahr statt 25.210 € sofort!)'
    },
    ratings: [
      { value: 'Innerhalb des Limits', label: '✅ Kosten sind sofort voll von der Steuer abziehbar', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
      { value: 'Über dem Limit', label: '⚠️ Steuerfalle! Kosten müssen über 50 Jahre abgeschrieben werden', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' }
    ],
    whyImportant: 'Plane geplante Sanierungen in den ersten 3 Jahren haargenau. Schiebe unkritische Modernisierungen (z.B. neue Türen oder Garten) ins 4. Jahr nach dem Kauf, um das Limit nicht zu sprengen.'
  },
  mietvertraege: {
    id: 'mietvertraege',
    title: 'Mietvertragsarten & Gesetzliche Regulierung',
    germanTitle: 'Mietvertragstypen & gesetzliche Regulierungen für Investoren',
    badgeText: 'Mietstruktur',
    description: 'Als Immobilieninvestor entscheidet die Art des Mietvertrags maßgeblich über die zukünftige Renditeentwicklung und den Inflationsschutz deines Objekts. In Deutschland gibt es drei Hauptvertragsformen mit jeweils spezifischen gesetzlichen Regeln.',
    formula: 'Maximaler Erhöhungsspielraum = Kappungsgrenze (15% oder 20% in 3 Jahren) bis zur ortsüblichen Vergleichsmiete',
    explanationList: [
      'Standard-Mietvertrag (BGB): Mieterhöhungen sind bis zur ortsüblichen Vergleichsmiete (Mietspiegel) möglich. Die Miete muss mindestens 15 Monate unverändert bleiben, bevor eine Erhöhung wirksam wird. Kappungsgrenzen begrenzen die Erhöhung.',
      'Indexmietvertrag: Die Miete ist an den Verbraucherpreisindex (VPI) des Statistischen Bundesamtes gekoppelt. Sie steigt automatisch mit der Inflation. Keine Kappungsgrenze nach BGB, Erhöhung ist auch über die ortsübliche Vergleichsmiete hinaus möglich. Sehr guter Inflationsschutz!',
      'Staffelmietvertrag: Zukünftige Erhöhungen werden vorab als fester Euro-Betrag und Datum im Vertrag vereinbart. Gibt maximale Planbarkeit für Vermieter und Mieter. Während der Laufzeit sind zusätzliche Erhöhungen wegen Modernisierung oder Vergleichsmiete ausgeschlossen.',
      'Kappungsgrenze: Beschränkt Mieterhöhungen bei Standardverträgen innerhalb von 3 Jahren. In angespannten Wohnungsmärkten (z.B. Bochum, Köln, Düsseldorf) gilt die abgesenkte Grenze von 15%. Im regulären Mietmarkt sind es 20%.'
    ],
    example: {
      label: 'Beispiel-Vergleich bei Kauf',
      calculation: 'Ist-Miete beträgt 9,50 €/m², der Mietspiegel liegt bei 11,50 €/m².\nStandardvertrag im 15% Kappungsgebiet: Erhöhung in 3 Jahren um max. 15% (auf 10,92 €/m²).\nIndexvertrag: Steigt exakt mit dem Verbraucherpreisindex (z.B. +3,5% bei Inflation), unabhängig von Kappungsgrenzen.',
      result: 'Kappungsgrenze deckelt Standardverträge. Indexverträge schützen vor Inflation.'
    },
    whyImportant: 'Der Mietvertrag regelt deine Einnahmesicherheit. Indexmietverträge sind in inflationären Phasen extrem wertvoll. Bei Standardverträgen musst du die ortsübliche Vergleichsmiete und lokale Kappungsgrenzen genau im Auge behalten, um keine gesetzlichen Verstöße zu riskieren.'
  },
  roi: {
    id: 'roi',
    title: 'Gesamtkapitalrendite (ROI)',
    germanTitle: 'Return on Investment (ROI / Gesamtkapitalrentabilität)',
    badgeText: 'Gesamtrentabilität',
    description: 'Die Gesamtkapitalrendite (ROI) drückt die Verzinsung des gesamten eingesetzten Kapitals (Eigenkapital + Fremdkapital/Kredit) aus, unabhängig davon, wie die Immobilie finanziert ist.',
    formula: 'ROI = (Nettoreinertrag p.a. + Zinsaufwand p.a.) / Gesamtinvestition * 100',
    explanationList: [
      'Misst die grundlegende Effizienz des Immobilienprojekts.',
      'Ermöglicht den direkten Vergleich verschiedener Immobilien vor Abzug der Finanzierungsstruktur.',
      'Sollte über dem Sollzinssatz der Bank liegen, um einen positiven Hebeleffekt (Leverage-Effekt) auf dein Eigenkapital zu erzielen.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Nettoreinertrag: 14.800 € p.a.\nZinsaufwand: 7.700 € p.a.\nGesamtinvestition: 330.000 €\nFormel: ((14.800 € + 7.700 €) / 330.000 €) * 100',
      result: '6,82 % p.a.'
    },
    whyImportant: 'Der ROI zeigt dir, wie rentabel die Immobilie an sich arbeitet. Nur wenn der ROI höher ist als dein Darlehenszins, lohnt sich die Aufnahme von Fremdkapital zur Renditehebelung.'
  },
  cashOnCash: {
    id: 'cashOnCash',
    title: 'Cash-on-Cash Return',
    germanTitle: 'Eigenkapitalrendite aus laufendem Cashflow',
    badgeText: 'Liquiditätsrendite',
    description: 'Der Cash-on-Cash Return drückt die reine Liquiditätsverzinsung deines tatsächlich eingezahlten Eigenkapitals (Anteil Kaufpreis + Nebenkosten + Sanierung) aus, basierend auf dem monatlichen Cashflow nach Steuern.',
    formula: 'Cash-on-Cash = (Jährlicher Netto-Cashflow nach Steuern / eingesetztes Eigenkapital) * 100',
    explanationList: [
      'Misst, wie viel echtes Geld (Auszahlung) du auf deine investierten Eigenmittel erhältst.',
      'Im Gegensatz zur klassischen EK-Rendite wird die Tilgung hier nicht als Ertrag hinzugerechnet, da sie gebundenes Vermögen ist und dir nicht auf dem Bankkonto zur Verfügung steht.',
      'Sehr wichtig für Investoren, die von ihren Cashflows leben wollen.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Eigenkapital: 73.000 €\nMonatlicher Cashflow nach Steuern: +210 € (+2.520 € p.a.)\nFormel: (2.520 € / 73.000 €) * 100',
      result: '3,45 % p.a.'
    },
    whyImportant: 'Diese Kennzahl zeigt, wie effizient dein liquides Kapital arbeitet. Ein hoher Cash-on-Cash-Wert bedeutet starke laufende Dividenden aus deiner Immobilie.'
  },
  roe: {
    id: 'roe',
    title: 'Eigenkapitalrendite (ROE)',
    germanTitle: 'Return on Equity (Eigenkapitalrentabilität inkl. Tilgung)',
    badgeText: 'Vermögensaufbau',
    description: 'Die klassische Eigenkapitalrendite (ROE) misst deinen gesamten jährlichen Vermögenszuwachs (laufender Cashflow nach Steuern + Vermögensaufbau durch Tilgung) im Verhältnis zu deinem eingesetzten Eigenkapital.',
    formula: 'ROE = ((Netto-Cashflow mtl. + Tilgung mtl.) * 12) / eingesetztes Eigenkapital * 100',
    explanationList: [
      'Berücksichtigt den Vermögensaufbau durch Entschuldung (Tilgung).',
      'Veranschaulicht den realen Wertzuwachs deines Vermögens p.a.',
      'Zeigt den Leverage-Hebeleffekt: Wenn der ROI den Fremdkapitalzins übersteigt, wächst das ROE überproportional an.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Eingesetztes Eigenkapital: 73.000 €\nCashflow nach Steuern p.a.: 2.520 €\nTilgung p.a.: 4.800 €\nFormel: ((2.520 € + 4.800 €) / 73.000 €) * 100',
      result: '10,03 % p.a.'
    },
    whyImportant: 'Das ROE ist die finale Vergleichsgröße mit anderen Investitionen (z.B. Aktien-ETF mit ca. 7-8% p.a.). Es zeigt, dass Immobilieninvestments vor allem durch die Tilgung der Mieter reich machen.'
  },
  npv: {
    id: 'npv',
    title: 'Kapitalwert (NPV)',
    germanTitle: 'Net Present Value (Barwert zukünftiger Erträge)',
    badgeText: 'Modernes Investment',
    description: 'Der Kapitalwert (NPV) rechnet alle zukünftigen Cashflows der Haltedauer sowie den Exit-Verkaufsgewinn (abzüglich Steuern und Restschuld) auf den heutigen Tag zurück. Dazu wird ein Diskontierungssatz (z.B. 4,0% als Alternativverzinsung) verwendet.',
    formula: 'NPV = Summe [ Cashflow_t / (1 + r)^t ] + [ Netto-Verkaufsgewinn / (1 + r)^n ] - Anfangs-Eigenkapital',
    explanationList: [
      'Ein NPV > 0 bedeutet, dass das Projekt rentabler ist als deine Alternativanlage.',
      'Ein NPV < 0 bedeutet, dass du mit einer Alternativanlage zu r % besser gefahren wärst.',
      'Berücksichtigt die zeitliche Wertänderung des Geldes (1 € heute ist mehr wert als 1 € in 10 Jahren).'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Anfangskapital: 73.000 €\nSumme abgezinste Cashflows über 10 Jahre + abgezinster Verkaufsgewinn: 98.400 €\nFormel: 98.400 € - 73.000 €',
      result: '+25.400 € (Projekt generiert 25.400 € Mehrwert gegenüber 4% Alternativanlage)'
    },
    whyImportant: 'Professionelle Investoren nutzen den NPV, um das Zinsänderungs- und Inflationsrisiko über lange Haltezeiten mathematisch sauber abzubilden.'
  },
  irr: {
    id: 'irr',
    title: 'Interner Zinsfuß (IRR)',
    germanTitle: 'Internal Rate of Return (Effektive Gesamtverzinsung)',
    badgeText: 'Exit-Rendite',
    description: 'Der Interner Zinsfuß (IRR) ist die wichtigste Kennzahl zur Messung der tatsächlichen jährlichen Rendite eines Investments über die gesamte Laufzeit. Er berechnet die Verzinsung, bei der der Kapitalwert (NPV) exakt null ist, und berücksichtigt laufende Cashflows, Tilgungen, Sonder-AfA und den Verkaufserlös am Exit-Tag.',
    formula: 'Iterative Lösung von: NPV = 0 bei Zinsfuß IRR',
    explanationList: [
      'Berücksichtigt den exakten zeitlichen Zu- und Abfluss aller Gelder (z.B. hohe Anfangskosten durch Nebenkosten/Sanierung vs. hohen steuerfreien Verkauf nach 10 Jahren).',
      'Die präziseste Kennzahl zur Bewertung der Gesamtrendite eines Deals.',
      'In Deutschland stark beeinflusst durch die 10-Jahres-Spekulationsfrist (steuerfreier Verkauf).'
    ],
    example: {
      label: 'Beispiel-Deal (10 Jahre Haltezeit)',
      calculation: 'Anfangsinvestition: 73.000 €\nLaufende Cashflows p.a. + exit-Gewinn nach 10 Jahren: 168.000 € nominal.\nRechnerisch ermittelter IRR (effektive Jahresrendite):',
      result: '12,45 % p.a. (Effektivverzinsung des gebundenen Eigenkapitals)'
    },
    whyImportant: 'Der IRR bündelt alle Faktoren (Steuern, Cashflow, Wertzuwachs, Tilgung, Exit-Kosten) in einer einzigen Prozentzahl. Er ermöglicht den direkten Vergleich von Immobilien-Deals mit Private-Equity- oder Aktienportfolios.'
  },
  spekulationssteuer: {
    id: 'spekulationssteuer',
    title: 'Spekulationssteuer',
    germanTitle: 'Private Veräußerungsgeschäfte (§ 23 EStG)',
    badgeText: 'Haltefrist-Steuer',
    description: 'In Deutschland ist der Gewinn aus dem Verkauf einer Immobilie im Privatvermögen einkommensteuerpflichtig, wenn zwischen Anschaffung (Notarvertrag) und Veräußerung weniger als 10 Jahre liegen. Nach 10 Jahren ist der Gewinn komplett steuerfrei!',
    formula: 'Steuer = (Verkaufspreis - Kaufpreis - Kaufnebenkosten - Sanierungen + in Anspruch genommene AfA) * persönlicher Steuersatz',
    explanationList: [
      '10-Jahres-Frist: Unbedingt einhalten! Bereits ein Tag zu früher Verkauf löst volle Steuerpflicht aus.',
      'Eigennutzung-Ausnahme: Wenn die Immobilie im Jahr des Verkaufs und den beiden Vorjahren selbst bewohnt wurde, ist der Verkauf auch vor Ablauf von 10 Jahren steuerfrei.',
      'Gewerblicher Grundstückshandel (3-Objekt-Grenze): Wer mehr als 3 Objekte innerhalb von 5 Jahren kauft und verkauft, wird als Gewerbe eingestuft. Dann fallen zusätzlich Gewerbesteuern an.'
    ],
    example: {
      label: 'Beispiel-Rechnung (Verkauf nach 8 Jahren)',
      calculation: 'Nominaler Gewinn nach Kosten: 80.000 €\nGenommene AfA: 36.800 € (erhöht steuerlichen Gewinn auf 116.800 €)\nSteuersatz: 42%\nFormel: 116.800 € * 0,42',
      result: '49.056 € Spekulationssteuer (nach 10 Jahren: 0 € Steuer!)'
    },
    whyImportant: 'Die Spekulationssteuer kann den gesamten Exit-Gewinn halbieren. Sie ist der Grund, warum die Standard-Haltezeit für deutsche Immobilieninvestoren bei mindestens 10 Jahren liegt.'
  },
  amortisationsdauer: {
    id: 'amortisationsdauer',
    title: 'Amortisationsdauer',
    germanTitle: 'Payback-Periode (Kapitalrücklaufdauer)',
    badgeText: 'Kapitalrückfluss',
    description: 'Die Amortisationsdauer gibt an, nach wie vielen Jahren der Investor sein ursprünglich eingesetztes Eigenkapital (Eigenkapital für Kaufpreis + Nebenkosten + Sanierung) vollständig aus den kumulierten Cashflows und dem virtuellen Verkaufserlös zurückerhalten hat.',
    formula: 'Kumulierter Cashflow_t + virtueller Netto-Exit_t >= eingesetztes Eigenkapital',
    explanationList: [
      'Misst die Geschwindigkeit des Kapitalrückflusses (Risikoabbau).',
      'Je schneller sich das Eigenkapital amortisiert, desto schneller steht es für neue Investments zur Verfügung.',
      'Berücksichtigt den realen Vermögenszuwachs pro Jahr.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Eingesetztes Eigenkapital: 73.000 €\nJährlicher Cashflow + Zuwachs an Eigenkapital (Tilgung/Wert): ca. 8.500 € p.a.',
      result: '8,5 Jahre (Ab dem 9. Jahr arbeitet die Immobilie rein aus dem Ertrag)'
    },
    whyImportant: 'Eine kurze Amortisationsdauer senkt dein langfristiges Investitionsrisiko erheblich, da dein Kapital schneller wieder aus der Risikozone geholt wird.'
  },
  zinsdeckungsgrad: {
    id: 'zinsdeckungsgrad',
    title: 'Zinsdeckungsgrad',
    germanTitle: 'Interest Coverage Ratio (Zinsdeckung)',
    badgeText: 'Kredit-Sicherheit',
    description: 'Der Zinsdeckungsgrad misst die Fähigkeit der Immobilie, die anfallenden Zinszahlungen der Bank aus dem operativen Überschuss (Miete abzüglich Instandhaltungs- und Bewirtschaftungskosten) zu decken.',
    formula: 'Zinsdeckungsgrad = Operativer Überschuss (Kaltmiete - Vermieter-Betriebskosten) / monatlicher Zinsaufwand',
    explanationList: [
      'Ein Wert von 1,00 bedeutet, dass der Mietüberschuss exakt die Zinsen deckt (Tilgung muss aus eigener Tasche gezahlt werden).',
      'Ein Zinsdeckungsgrad von 2,00 oder höher zeigt eine sehr robuste Tragfähigkeit der Finanzierung.',
      'Wichtige Risikokennzahl bei variablen Krediten oder Anschlussfinanzierungen.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Miete abzüglich Vermieter-Kosten: 1.450 € / mtl.\nMonatliche Zinszahlung: 620 €\nFormel: 1.450 € / 620 €',
      result: '2,34 (Zinsen sind exzellent gedeckt)'
    },
    whyImportant: 'Ein hoher Zinsdeckungsgrad schützt dich vor Zahlungsunfähigkeit, falls die Zinsen bei der Anschlussfinanzierung stark steigen oder temporärer Leerstand auftritt.'
  },
  factor: {
    id: 'factor',
    title: 'Kaufpreisfaktor',
    germanTitle: 'Mietmultiplikator (Kaufpreisfaktor)',
    badgeText: 'Rentabilität',
    description: 'Der Kaufpreisfaktor (auch Vervielfältiger oder Mietmultiplikator genannt) gibt an, wie viele Jahre es theoretisch dauert, bis der reine Kaufpreis der Immobilie durch die Kaltmieten gedeckt ist. Er ist der Kehrwert der Bruttomietrendite und ein klassischer Indikator zur schnellen Einschätzung des Preisniveaus.',
    formula: 'Kaufpreisfaktor = Kaufpreis / Jahreskaltmiete',
    explanationList: [
      'Ein Faktor von 20 entspricht einer Bruttomietrendite von 5,0%.',
      'Ein Faktor von 25 entspricht einer Bruttomietrendite von 4,0%.',
      'Je niedriger der Faktor, desto rentabler ist die Immobilie und desto schneller fließt das investierte Geld zurück.'
    ],
    example: {
      label: 'Beispiel-Rechnung',
      calculation: 'Kaufpreis: 385.000 €\nJahreskaltmiete: 28.400 €\nFormel: 385.000 € / 28.400 €',
      result: '13,5x (Nach 13,5 Jahren entsprechen die Mieteinnahmen dem Kaufpreis)'
    },
    whyImportant: 'Der Kaufpreisfaktor ist die Standardkennzahl auf Immobilienportalen, um Angebote schnell zu vergleichen. Werte unter 20x gelten als sehr rentabel (oft in kleineren Städten), Werte über 30x deuten auf ein sehr teures Preisniveau hin (Metropolen).'
  }
};


interface ExplainerModalProps {
  metricId: string | null;
  onClose: () => void;
}

export const MetricExplainerModal: React.FC<ExplainerModalProps> = ({ metricId, onClose }) => {
  if (!metricId) return null;

  const def = METRIC_DEFINITIONS[metricId];
  if (!def) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm no-print animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-850 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center space-x-2.5">
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/10">
              {def.badgeText || 'Kennzahl'}
            </span>
            <h3 className="text-base font-black text-white tracking-tight">{def.title}</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-300 leading-relaxed scrollbar-thin">
          
          {/* Definition */}
          <div className="space-y-1.5">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-1">
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
              <span>Bedeutung</span>
            </h4>
            <p className="font-semibold text-slate-200">{def.germanTitle}</p>
            <p className="text-slate-300">{def.description}</p>
          </div>

          {/* Formula */}
          <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-850 space-y-1.5">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-1">
              <Calculator className="w-3.5 h-3.5 text-indigo-400" />
              <span>Berechnungsformel</span>
            </h4>
            <pre className="font-mono text-white text-[11px] whitespace-pre-wrap font-bold bg-slate-950/40 p-2.5 rounded-xl border border-slate-900 leading-normal">
              {def.formula}
            </pre>
          </div>

          {/* Details list */}
          <ul className="space-y-2 pl-1">
            {def.explanationList.map((exp, i) => (
              <li key={i} className="flex items-start space-x-2.5">
                <span className="text-indigo-400 text-xs mt-0.5">•</span>
                <span>{exp}</span>
              </li>
            ))}
          </ul>

          {/* Rating table if exists */}
          {def.ratings && (
            <div className="space-y-2">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-1">
                <Percent className="w-3.5 h-3.5 text-indigo-400" />
                <span>Bewertung &amp; Interpretation</span>
              </h4>
              <div className="grid grid-cols-1 gap-1.5">
                {def.ratings.map((rate, i) => (
                  <div key={i} className={`flex items-center justify-between p-2 rounded-xl border text-[11px] ${rate.color}`}>
                    <span className="font-bold">{rate.value}</span>
                    <span className="font-medium text-slate-200">{rate.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Example */}
          <div className="bg-indigo-950/10 border border-indigo-500/10 p-4 rounded-2xl space-y-2">
            <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
              {def.example.label}
            </h4>
            <p className="font-mono text-[10.5px] text-slate-300 whitespace-pre-wrap leading-normal">
              {def.example.calculation}
            </p>
            <div className="flex justify-between items-center border-t border-indigo-500/10 pt-2 mt-1">
              <span className="font-semibold text-slate-400 text-[10px]">Ergebnis:</span>
              <span className="font-black text-indigo-400">{def.example.result}</span>
            </div>
          </div>

          {/* Why important */}
          <div className="bg-slate-950/30 p-4 rounded-2xl border border-slate-850/80 space-y-1.5">
            <h4 className="text-[10px] font-bold text-amber-400 uppercase tracking-widest flex items-center space-x-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Warum ist das wichtig?</span>
            </h4>
            <p className="text-slate-300">{def.whyImportant}</p>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4.5 border-t border-slate-850 bg-slate-900/40 text-center">
          <button 
            onClick={onClose}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl transition duration-150 shadow-lg shadow-indigo-600/10"
          >
            Verstanden
          </button>
        </div>
      </div>
    </div>
  );
};
