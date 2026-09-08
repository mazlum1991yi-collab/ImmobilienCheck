export interface PropertyInput {
  adresse: string;
  kaufpreis: number;
  sanierung: number;
  notar: number; // in %
  grunderwerb: number; // in %
  makler: number; // in %
  eigenkapital: number;
  zins: number; // in %
  tilgung: number; // in %
  flaeche: number; // m²
  baujahr: number;
  bodenrichtwert: number; // €/m²
  grundstuecksflaeche: number; // m²
  mieteM2: number; // €/m²
  steuersatz: number; // in %
  bewirtschaftung: number; // € p.a.
  mietspiegel: number; // €/m²
  kappungsgrenze: string; // "15" | "20"
  objektTyp: string;
  zustand: string;
  energietraeger: string;
  einrichtung: string;
  heizungsart: string;
  energiebedarf: number;
  wohneinheiten: number;
  bauweise: string;
  inventar: string;
}

export interface CalculationResult {
  notarEuro: number;
  notarPercent: number;
  taxEuro: number;
  grunderwerbPercent: number;
  agentEuro: number;
  maklerPercent: number;
  kaufnebenkosten: number;
  tatsaechlicherWert: number;
  kaufnebenkostenQuote: number;
  gesamtinvest: number;
  darlehensSumme: number;
  rateMonatlich: number;
  zinsMonatlich: number;
  tilgungMonatlich: number;
  mieteMonatlich: number;
  flaeche: number;
  bewirtschaftung: number;
  jahreskaltmiete: number;
  ruecklageMonatlich: number;
  bewirtschaftungMonatlich: number;
  bruttorendite: number;
  nettorendite: number;
  kaufpreisfaktor: number;
  nettofaktor: number;
  bodenwert: number;
  gebaeudewert: number;
  anteiligeNebenkostenGebaeude: number;
  afaBemessungsgrundlage: number;
  afaQuote: number;
  afaPa: number;
  afaMonatlich: number;
  werbungskostenMonatlich: number;
  steuerlicherUeberschuss: number;
  steuereffektMonatlich: number;
  cashflowMonatlich: number;
  cashflowNachSteuern: number;
  sanierung: number;
  
  // Owner occupied specific
  fiktiveWarmmiete: number;
  eigenbelastungMonatlich: number;
  vermoegensaufbauTilgung: number;

  // Rental Potential
  maxMieteKappung: number;
  zulaessigeSollMieteM2: number;
  sollMieteMonatlich: number;
  sollRendite: number;
  cashflowErhoehungsPotenzial: number;

  // Risk and Evaluation
  geschätzerMarktwert: number;
  marketPriceDiffPercent: number;
  tax15PercentLimit: number;
  hasTaxTrap: boolean;
  isEnergyCritical: boolean;
  energyClass: string;
  recommendation: 'JA' | 'EINGESCHRÄNKT' | 'NEIN';
  fazit: string;
  kernpunkte: string[];
  chancen: string[];
  risiken: string[];
}

export function formatEuro(val: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0
  }).format(val);
}

export function formatPercent(val: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(val / 100);
}

export function calculateProperty(input: PropertyInput, mode: 'capital' | 'owner'): CalculationResult {
  const {
    kaufpreis,
    sanierung,
    notar,
    grunderwerb,
    makler,
    eigenkapital,
    zins,
    tilgung,
    flaeche,
    baujahr,
    bodenrichtwert,
    grundstuecksflaeche,
    mieteM2,
    steuersatz,
    bewirtschaftung,
    mietspiegel,
    kappungsgrenze
  } = input;

  // Kaufnebenkosten
  const notarEuro = kaufpreis * (notar / 100);
  const taxEuro = kaufpreis * (grunderwerb / 100);
  const agentEuro = kaufpreis * (makler / 100);
  const kaufnebenkosten = notarEuro + taxEuro + agentEuro;
  const kaufnebenkostenQuote = kaufpreis > 0 ? (kaufnebenkosten / kaufpreis) * 100 : 0;
  const gesamtinvest = kaufpreis + sanierung + kaufnebenkosten;

  // Financing (loan covers kaufpreis + sanierung minus eigenkapital; nebenkosten are assumed paid out of pocket)
  const darlehensSumme = Math.max(0, kaufpreis + sanierung - eigenkapital);
  const ratePaPercent = zins + tilgung;
  const ratePa = darlehensSumme * (ratePaPercent / 100);
  const rateMonatlich = ratePa / 12;
  const zinsMonatlich = (darlehensSumme * (zins / 100)) / 12;
  const tilgungMonatlich = (darlehensSumme * (tilgung / 100)) / 12;

  // Rent
  const mieteMonatlich = flaeche * mieteM2;
  const jahreskaltmiete = mieteMonatlich * 12;

  // Costs
  const ruecklageMonatlich = flaeche * 1.25; // standard €1.25 per sqm
  const bewirtschaftungMonatlich = bewirtschaftung / 12;

  // Capital metrics
  const bruttorendite = kaufpreis > 0 ? (jahreskaltmiete / kaufpreis) * 100 : 0;
  const nettorendite = gesamtinvest > 0 ? (jahreskaltmiete / gesamtinvest) * 100 : 0;
  const kaufpreisfaktor = jahreskaltmiete > 0 ? kaufpreis / jahreskaltmiete : 0;
  const nettofaktor = jahreskaltmiete > 0 ? gesamtinvest / jahreskaltmiete : 0;

  // Purchase Price Split (Kaufpreisaufteilung) for tax (AfA)
  const bodenwert = bodenrichtwert * grundstuecksflaeche;
  // Floor building ratio: building must be at least 20% by default, or purchase price minus land
  const gebaeudewert = Math.max(kaufpreis * 0.20, kaufpreis - bodenwert);
  const anteiligeNebenkostenGebaeude = kaufpreis > 0 ? kaufnebenkosten * (gebaeudewert / kaufpreis) : 0;
  const afaBemessungsgrundlage = gebaeudewert + anteiligeNebenkostenGebaeude + sanierung;
  const afaQuote = baujahr < 1925 ? 2.5 : 2.0; // 2.5% built before 1925, 2% otherwise
  const afaPa = afaBemessungsgrundlage * (afaQuote / 100);
  const afaMonatlich = afaPa / 12;

  // Taxes
  const werbungskostenMonatlich = zinsMonatlich + bewirtschaftungMonatlich + afaMonatlich;
  const steuerlicherUeberschuss = mieteMonatlich - werbungskostenMonatlich;
  const steuereffektMonatlich = steuerlicherUeberschuss * (steuersatz / 100);

  // Cashflow for investment (excluding operational costs and reserves as requested)
  const cashflowMonatlich = mieteMonatlich - rateMonatlich;
  const cashflowNachSteuern = cashflowMonatlich - steuereffektMonatlich;

  // Owner occupied
  const fiktiveWarmmiete = rateMonatlich + bewirtschaftungMonatlich;
  const eigenbelastungMonatlich = rateMonatlich + bewirtschaftungMonatlich + ruecklageMonatlich - mieteMonatlich;
  const vermoegensaufbauTilgung = tilgungMonatlich;

  // Rental potential
  const kappungsgrenzePercent = parseFloat(kappungsgrenze) || 15;
  const maxMieteKappung = mieteM2 * (1 + kappungsgrenzePercent / 100);
  const zulaessigeSollMieteM2 = Math.min(mietspiegel, maxMieteKappung);
  const sollMieteMonatlich = flaeche * zulaessigeSollMieteM2;
  const sollRendite = kaufpreis > 0 ? ((sollMieteMonatlich * 12) / kaufpreis) * 100 : 0;
  const cashflowErhoehungsPotenzial = Math.max(0, sollMieteMonatlich - mieteMonatlich);

  // Market estimation
  const geschätzerMarktwert = (mietspiegel * flaeche * 12) * 19.5; // typical 19.5 multiplier for German regions like Bochum
  const marketPriceDiffPercent = geschätzerMarktwert > 0 ? ((geschätzerMarktwert - kaufpreis) / geschätzerMarktwert) * 100 : 0;

  // Real Property Value estimation (KI-Richtwert gewichtet: 60% Ertragswert, 40% Sachwert)
  const bodenwertCalc = grundstuecksflaeche * bodenrichtwert;
  const neubaukostenM2 = 2400; // Standard 2026
  const alter = Math.max(0, 2026 - baujahr);
  const abnutzungPercent = Math.min(0.80, alter * 0.0125); // 1.25% p.a., max 80%
  const gebaeudeSachwert = (flaeche * neubaukostenM2) * (1 - abnutzungPercent);
  const sachwert = gebaeudeSachwert + bodenwertCalc;
  const tatsaechlicherWert = Math.round((geschätzerMarktwert * 0.6) + (sachwert * 0.4));

  // 15% Steuergrenze (§ 6 EStG)
  const tax15PercentLimit = gebaeudewert * 0.15;
  const hasTaxTrap = sanierung > tax15PercentLimit;

  // Energy Class Check
  const currentYear = 2026;
  const age = currentYear - baujahr;
  let energyClass = 'F';
  if (age < 5) energyClass = 'A+';
  else if (age < 12) energyClass = 'A';
  else if (age < 20) energyClass = 'B';
  else if (age < 30) energyClass = 'C';
  else if (age < 40) energyClass = 'D';
  else if (age < 50) energyClass = 'E';
  
  const isEnergyCritical = (energyClass === 'F' || energyClass === 'G' || energyClass === 'H') && sanierung < (kaufpreis * 0.10);

  // Recommendation engine
  let recommendation: 'JA' | 'EINGESCHRÄNKT' | 'NEIN' = 'JA';
  let fazit = '';
  const kernpunkte: string[] = [];
  const chancen: string[] = [];
  const risiken: string[] = [];

  if (mode === 'capital') {
    if (bruttorendite >= 8.5 && cashflowNachSteuern >= -50 && !hasTaxTrap) {
      recommendation = 'JA';
      fazit = 'Dieses Objekt stellt ein exzellentes Investment dar. Die Rendite ist extrem stark und der Kaufpreis liegt weit unter dem Marktwert.';
    } else if (sanierung > 100000 || hasTaxTrap || cashflowNachSteuern < -100) {
      recommendation = 'EINGESCHRÄNKT';
      fazit = 'Kaufempfehlung mit Einschränkungen. Trotz sehr guter theoretischer Rendite bergen die hohen Sanierungskosten oder der negative Cashflow erhöhte finanzielle Risiken.';
    } else {
      recommendation = 'JA';
      fazit = 'Solides Investment. Das Verhältnis von Kaufpreis zu Marktwert ist sehr attraktiv und der Hebel stützt den Vermögensaufbau.';
    }

    kernpunkte.push(`🏷️ **Marktpreis-Vorteil:** Du kaufst ca. ${formatEuro(Math.max(0, geschätzerMarktwert - kaufpreis))} unter dem geschätzten Marktwert.`);
    kernpunkte.push(cashflowNachSteuern >= 0
      ? `💰 **Cashflow-Plus:** Du erzielst ab Tag 1 ein passives Plus von +${formatEuro(cashflowNachSteuern)} mtl. (nach Steuern).`
      : `⚠️ **Eigenbeitrag nötig:** Du musst monatlich ${formatEuro(Math.abs(cashflowNachSteuern))} zuschießen (nach Steuern).`);
    kernpunkte.push(hasTaxTrap
      ? `🛑 **Steuer-Sperre:** Die Sanierung übersteigt die 15%-Gebäudegrenze. Kein Sofortabzug möglich.`
      : `💸 **Steuersparer:** Die Sanierungskosten von ${formatEuro(sanierung)} sind voll steuerlich als Werbungskosten absetzbar.`);
    kernpunkte.push(bruttorendite >= 5.5
      ? `📈 **Rendite-Hebel:** Sehr gute Rendite von ${bruttorendite.toFixed(2).replace('.', ',')}% stützt die Tilgung.`
      : `📉 **Rendite-Warnung:** Geringe Bruttorendite schlägt das aktuelle Zinsniveau kaum.`);

    if (hasTaxTrap) risiken.push(`**Steuer-Falle:** Sanierungskosten müssen über 50 Jahre linear abgeschrieben werden (§ 6 EStG).`);
    if (isEnergyCritical) risiken.push(`**Energie-Risiko:** Geringe Dämmung (Klasse ${energyClass}) bei niedrigem Sanierungsbudget. GEG-Modernisierungspflicht droht.`);
    if (darlehensSumme > kaufpreis * 0.90) risiken.push(`**Hoher Hebel:** Geringes Eigenkapital erhöht das Zinsänderungsrisiko bei Anschlussfinanzierung.`);
    if (bruttorendite < 4.0) risiken.push(`**Renditeschwäche:** Die Bruttorendite (${bruttorendite.toFixed(2).replace('.', ',')}% p.a.) schlägt die Inflationsrate kaum.`);
    risiken.push(`**Leerstandsrisiko:** Standardmäßig 2% Fluktuations-Leerstand einrechnen.`);

    if (!hasTaxTrap && sanierung > 0) chancen.push(`**Steuerspar-Hebel:** Sofortige steuerliche Absetzbarkeit der Sanierung von ${formatEuro(sanierung)}.`);
    if (bruttorendite >= 6.0) chancen.push(`**Cashflow-Maschine:** Hohe Rendite sorgt für echten Überschuss nach Abzug aller Bankraten.`);
    if (eigenkapital >= kaufpreis * 0.20) chancen.push(`**Gute Bonität:** Über 20% Eigenkapital sichern dir erstklassige Zinskonditionen bei der Bank.`);
    chancen.push(`**Lagepotenzial:** Solide Nachfrage sichert langfristige Vermietbarkeit.`);

  } else {
    // Owner-occupied mode
    if (eigenbelastungMonatlich <= 100) {
      recommendation = 'JA';
      fazit = 'Wirtschaftlich hochgradig attraktiv! Das Wohnen im Eigenheim ist kaum teurer (oder sogar günstiger) als deine bisherige Miete.';
    } else if (eigenbelastungMonatlich > 500) {
      recommendation = 'EINGESCHRÄNKT';
      fazit = 'Die monatliche finanzielle Belastung ist hoch. Prüfe genau, ob dein Haushaltsbudget diese Belastung dauerhaft tragen kann.';
    } else {
      recommendation = 'JA';
      fazit = 'Gute Alternative zur Miete. Die monatliche Belastung ist moderat, während du parallel echten Vermögensaufbau (Tilgung) betreibst.';
    }

    kernpunkte.push(`🏠 **Miet-Freiheit:** Du sparst monatlich ${formatEuro(flaeche * mieteM2)} Kaltmiete.`);
    kernpunkte.push(eigenbelastungMonatlich <= 0
      ? `💵 **Finanz-Gewinn:** Das Eigenheim ist monatlich günstiger als deine Miete.`
      : `💳 **Eigenbelastung:** Deine monatliche Mehrbelastung im Vergleich zur Miete liegt bei ${formatEuro(eigenbelastungMonatlich)}.`);
    kernpunkte.push(`🐷 **Sparstrumpf:** Durch die monatliche Tilgung von ${formatEuro(tilgungMonatlich)} baust du Vermögen im Eigenheim auf.`);
    kernpunkte.push(sanierung > 0
      ? `🔧 **Modernisierung:** ${formatEuro(sanierung)} Sanierung hebt den Wohnstandard nachhaltig.`
      : `✅ **Einzugsbereit:** Keine unmittelbaren Modernisierungskosten veranschlagt.`);

    if (isEnergyCritical) risiken.push(`**Sanierungsstau:** Hohes Gebäudealter (Klasse ${energyClass}) erfordert womöglich bald hohe thermische Sanierungsmaßnahmen.`);
    if (darlehensSumme > kaufpreis * 0.95) risiken.push(`**Finanzierungsrisiko:** Fast 100% Finanzierung führt zu hohen monatlichen Raten und Zinsrisiko.`);
    risiken.push(`**Instandhaltungsrisiko:** Eigenbesitzer trägt sämtliche Reparaturkosten vollumfänglich.`);

    chancen.push(`**Mietfreiheit:** Du investierst in deine eigene Tasche statt in die deines Vermieters.`);
    if (eigenkapital >= kaufpreis * 0.20) chancen.push(`**Gute Konditionen:** Genügend Eigenkapital drückt den Sollzins.`);
    chancen.push(`**Wertsteigerung:** Langfristig partizipierst du an der Wertsteigerung der Immobilie.`);
  }

  return {
    notarEuro,
    notarPercent: notar,
    taxEuro,
    grunderwerbPercent: grunderwerb,
    agentEuro,
    maklerPercent: makler,
    kaufnebenkosten,
    kaufnebenkostenQuote,
    gesamtinvest,
    darlehensSumme,
    rateMonatlich,
    zinsMonatlich,
    tilgungMonatlich,
    mieteMonatlich,
    flaeche,
    bewirtschaftung,
    jahreskaltmiete,
    ruecklageMonatlich,
    bewirtschaftungMonatlich,
    bruttorendite,
    nettorendite,
    kaufpreisfaktor,
    nettofaktor,
    bodenwert,
    gebaeudewert,
    anteiligeNebenkostenGebaeude,
    afaBemessungsgrundlage,
    afaQuote,
    afaPa,
    afaMonatlich,
    werbungskostenMonatlich,
    steuerlicherUeberschuss,
    steuereffektMonatlich,
    cashflowMonatlich,
    cashflowNachSteuern,
    sanierung,
    fiktiveWarmmiete,
    eigenbelastungMonatlich,
    vermoegensaufbauTilgung,
    maxMieteKappung,
    zulaessigeSollMieteM2,
    sollMieteMonatlich,
    sollRendite,
    cashflowErhoehungsPotenzial,
    geschätzerMarktwert,
    tatsaechlicherWert,
    marketPriceDiffPercent,
    tax15PercentLimit,
    hasTaxTrap,
    isEnergyCritical,
    energyClass,
    recommendation,
    fazit,
    kernpunkte,
    chancen,
    risiken
  };
}
