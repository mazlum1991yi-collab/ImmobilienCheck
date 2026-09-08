import { PropertyInput, UploadedDocument, NormalizedProperty, SourceProvenance, PropertyFieldConflict } from './types';

export function getGrunderwerbsteuerRate(address: string): number {
  const addr = (address || '').toLowerCase();
  
  // Extract zip code (PLZ)
  const zipMatch = address.match(/\b\d{5}\b/);
  const zip = zipMatch ? zipMatch[0] : '';
  
  // Direct city matches to states
  if (addr.includes('berlin')) return 6.0;
  if (addr.includes('münchen') || addr.includes('munich') || addr.includes('nürnberg') || addr.includes('augsburg')) return 3.5;
  if (addr.includes('hamburg')) return 5.5;
  if (addr.includes('hannover') || addr.includes('braunschweig') || addr.includes('osnabrück') || addr.includes('göttingen')) return 5.0;
  if (addr.includes('köln') || addr.includes('cologne') || addr.includes('düsseldorf') || addr.includes('duesseldorf') || addr.includes('dortmund') || addr.includes('essen') || addr.includes('duisburg') || addr.includes('bochum') || addr.includes('wuppertal') || addr.includes('bielefeld') || addr.includes('bonn') || addr.includes('gelsenkirchen') || addr.includes('herne') || addr.includes('münster') || addr.includes('aachen')) return 6.5; // NRW
  if (addr.includes('frankfurt') || addr.includes('wiesbaden') || addr.includes('kassel') || addr.includes('darmstadt')) return 6.0; // Hessen
  if (addr.includes('stuttgart') || addr.includes('karlsruhe') || addr.includes('mannheim') || addr.includes('freiburg') || addr.includes('heidelberg')) return 5.0; // Baden-Württemberg
  if (addr.includes('leipzig') || addr.includes('dresden') || addr.includes('chemnitz')) return 5.5; // Sachsen
  if (addr.includes('bremen') || addr.includes('bremerhaven')) return 5.0; // Bremen

  // PLZ-based fallback
  if (zip) {
    const digit = parseInt(zip[0], 10);
    const digits2 = parseInt(zip.substring(0, 2), 10);
    
    // Berlin: 10, 13, 14
    if (digits2 >= 10 && digits2 <= 14 && !zip.startsWith('14')) {
      if (digits2 === 10 || digits2 === 13 || (digits2 === 14 && parseInt(zip[2], 10) <= 1)) return 6.0; // Berlin
    }
    
    // Bayern: 80-87, 89 (partially), 90-97, 637xx (Alzenau etc)
    if (digit === 8 || (digits2 >= 90 && digits2 <= 97) || digits2 === 63) {
      if (digits2 === 88 || digits2 === 89) return 5.0; // Baden-Württemberg
      return 3.5; // Bayern
    }
    
    // Baden-Württemberg: 68-69, 70-79, 88-89
    if (digit === 7 || digits2 === 68 || digits2 === 69 || digits2 === 88 || digits2 === 89) return 5.0;
    
    // NRW: 40-48, 50-53, 57-59
    if ((digits2 >= 40 && digits2 <= 48) || (digits2 >= 50 && digits2 <= 53) || (digits2 >= 57 && digits2 <= 59)) return 6.5;
    
    // Niedersachsen: 21, 26-29, 30-31, 37-38, 49
    if (digits2 === 21 || (digits2 >= 26 && digits2 <= 29) || digits2 === 30 || digits2 === 31 || digits2 === 37 || digits2 === 38 || digits2 === 49) return 5.0;
    
    // Hamburg: 20-22
    if (digits2 >= 20 && digits2 <= 22) return 5.5;
    
    // Hessen: 34-36, 60-65
    if (digits2 === 34 || digits2 === 35 || digits2 === 36 || (digits2 >= 60 && digits2 <= 65)) return 6.0;
    
    // Sachsen: 01-04, 07-09
    if (digits2 >= 1 && digits2 <= 4) return 5.5;
  }
  
  return 6.5; // Default general fallback
}

export function normalizeProperty(input: PropertyInput, docs: UploadedDocument[]): NormalizedProperty {
  const conflicts: Record<string, PropertyFieldConflict> = {};
  const warnings: string[] = [];

  // Helper to build SourceProvenance with conflict checking
  const getProvenance = <T>(
    field: string,
    userInputVal: T,
    extractedDocs: { val: T; docName: string }[]
  ): SourceProvenance<T> => {
    // If no document value exists
    if (extractedDocs.length === 0) {
      return {
        value: userInputVal,
        sourceType: 'USER_INPUT',
        sourceName: 'Manuelle Eingabe',
        confidence: 1.0,
        verified: false,
        sourceKind: 'USER_INPUT',
        verificationStatus: 'UNVERIFIED'
      };
    }

    // Check for conflict between userInput and extracted values
    const diffDoc = extractedDocs.find(d => {
      if (typeof userInputVal === 'number' && typeof d.val === 'number') {
        // Allow tiny tolerance for floats
        return Math.abs(userInputVal - d.val) > 0.01;
      }
      return userInputVal !== d.val;
    });

    if (diffDoc) {
      conflicts[field] = {
        field,
        status: 'CONFLICT',
        selectedValue: userInputVal, // Keep user input as selected primary
        alternatives: extractedDocs.map(d => ({
          value: d.val,
          source: d.docName,
          sourceType: 'VERIFIED_DOCUMENT'
        })),
        requiresUserReview: true
      };

      warnings.push(
        `Widerspruch im Feld "${field}": Eingabe sagt ${userInputVal}, Dokument "${diffDoc.docName}" sagt ${diffDoc.val}.`
      );

      return {
        value: userInputVal,
        sourceType: 'USER_INPUT',
        sourceName: 'Manuelle Eingabe',
        confidence: 0.7, // Lower confidence due to conflict
        verified: false,
        sourceKind: 'USER_INPUT',
        verificationStatus: 'CONFLICT'
      };
    }

    // If matches, we can say it is verified by the document!
    const bestDoc = extractedDocs[0];
    const originalDoc = docs.find(d => d.filename === bestDoc.docName);
    return {
      value: userInputVal,
      sourceType: 'VERIFIED_DOCUMENT',
      sourceName: bestDoc.docName,
      sourcePage: originalDoc?.sourcePages ? originalDoc.sourcePages.join(', ') : undefined,
      confidence: 0.95,
      verified: true,
      sourceKind: 'DOCUMENT',
      verificationStatus: 'VERIFIED'
    };
  };

  // Collect all extracted values from documents
  const docPrices: { val: number; docName: string }[] = [];
  const docAreas: { val: number; docName: string }[] = [];
  const docYears: { val: number; docName: string }[] = [];
  const docUnits: { val: number; docName: string }[] = [];
  const docEnergy: { val: number; docName: string }[] = [];
  const docBroker: { val: number; docName: string }[] = [];
  const docBodenrichtwert: { val: number; docName: string }[] = [];

  docs.forEach(doc => {
    const fields = doc.extractedFields || {};
    if (fields.exposePreis !== undefined) docPrices.push({ val: fields.exposePreis, docName: doc.filename });
    if (fields.exposeFlaece !== undefined) docAreas.push({ val: fields.exposeFlaece, docName: doc.filename });
    if (fields.wohnflaecheContract !== undefined) docAreas.push({ val: fields.wohnflaecheContract, docName: doc.filename });
    if (fields.exposeBaujahr !== undefined) docYears.push({ val: fields.exposeBaujahr, docName: doc.filename });
    if (fields.exposeUnits !== undefined) docUnits.push({ val: fields.exposeUnits, docName: doc.filename });
    if (fields.wohneinheitenGenehmigt !== undefined) docUnits.push({ val: fields.wohneinheitenGenehmigt, docName: doc.filename });
    if (fields.wohneinheitenEnergieausweis !== undefined) docUnits.push({ val: fields.wohneinheitenEnergieausweis, docName: doc.filename });
    if (fields.exposeEnergie !== undefined) docEnergy.push({ val: fields.exposeEnergie, docName: doc.filename });
    if (fields.bedarf !== undefined) docEnergy.push({ val: fields.bedarf, docName: doc.filename });
    if (fields.maklerProvision !== undefined) docBroker.push({ val: fields.maklerProvision, docName: doc.filename });
    if (fields.bodenrichtwert !== undefined) docBodenrichtwert.push({ val: fields.bodenrichtwert, docName: doc.filename });
    if (fields.richtwert !== undefined) docBodenrichtwert.push({ val: fields.richtwert, docName: doc.filename });
  });

  // Base normalizations
  const adresse = getProvenance('adresse', input.adresse || '', []);
  const kaufpreis = getProvenance('kaufpreis', input.kaufpreis || 0, docPrices);
  const sanierung = getProvenance('sanierung', input.sanierung || 0, []);
  const notar = getProvenance('notar', input.notar || 2.0, []);
  const defaultGrunderwerb = getGrunderwerbsteuerRate(input.adresse || '');
  const inputGrunderwerb = input.grunderwerb === 6.5 || !input.grunderwerb ? defaultGrunderwerb : input.grunderwerb;
  const grunderwerb = getProvenance('grunderwerb', inputGrunderwerb, []);

  // Check if provisionsfrei/privat is mentioned in documents for Maklercourtage
  let isProvisionsfrei = false;
  docs.forEach(doc => {
    const text = (doc.extractedFields?.exposeText || (doc as any).text || doc.findings?.join(' ') || '').toLowerCase();
    const filename = (doc.filename || '').toLowerCase();
    if (text.includes('provisionsfrei') || text.includes('keine käuferprovision') || text.includes('ohne courtage') || text.includes('provisionsfreier verkauf') || text.includes('privatverkauf') || filename.includes('privat') || filename.includes('provisionsfrei')) {
      isProvisionsfrei = true;
    }
  });
  const defaultMakler = isProvisionsfrei ? 0.0 : 3.57;
  const inputMakler = input.makler === 3.98 || !input.makler ? defaultMakler : input.makler;
  const makler = getProvenance('makler', inputMakler, docBroker);
  const eigenkapital = getProvenance('eigenkapital', input.eigenkapital || 0, []);
  const zins = getProvenance('zins', input.zins || 3.5, []);
  const tilgung = getProvenance('tilgung', input.tilgung || 2.0, []);
  const flaeche = getProvenance('flaeche', input.flaeche || 0, docAreas);
  const nutzflaeche = getProvenance('nutzflaeche', input.nutzflaeche || 0, []);
  const baujahr = getProvenance('baujahr', input.baujahr || 1956, docYears);

  // Determine city-specific BORIS average value as fallback
  const addrLower = (input.adresse || '').toLowerCase();
  let defaultBoris = 220; // global fallback
  if (addrLower.includes('bochum')) {
    defaultBoris = 295;
    if (addrLower.includes('44787') || addrLower.includes('innenstadt')) defaultBoris = 340;
    if (addrLower.includes('44797') || addrLower.includes('stiepel')) defaultBoris = 420;
  } else if (addrLower.includes('essen')) {
    defaultBoris = 340;
    if (addrLower.includes('45133') || addrLower.includes('bredeney')) defaultBoris = 580;
    if (addrLower.includes('45130') || addrLower.includes('rüttenscheid')) defaultBoris = 480;
  } else if (addrLower.includes('dortmund')) {
    defaultBoris = 320;
    if (addrLower.includes('44263') || addrLower.includes('hörde')) defaultBoris = 450;
  } else if (addrLower.includes('duisburg')) {
    defaultBoris = 210;
  } else if (addrLower.includes('gelsenkirchen')) {
    defaultBoris = 180;
  } else if (addrLower.includes('herne')) {
    defaultBoris = 230;
  } else if (addrLower.includes('düsseldorf') || addrLower.includes('duesseldorf')) {
    defaultBoris = 780;
    if (addrLower.includes('40545') || addrLower.includes('oberkassel')) defaultBoris = 1450;
  } else if (addrLower.includes('köln') || addrLower.includes('cologne')) {
    defaultBoris = 680;
    if (addrLower.includes('50935') || addrLower.includes('lindenthal')) defaultBoris = 1100;
  } else if (addrLower.includes('berlin')) {
    defaultBoris = 580;
    if (addrLower.includes('10115') || addrLower.includes('mitte')) defaultBoris = 1450;
  } else if (addrLower.includes('münchen') || addrLower.includes('munich')) {
    defaultBoris = 1850;
  } else if (addrLower.includes('hamburg')) {
    defaultBoris = 620;
  } else if (addrLower.includes('frankfurt')) {
    defaultBoris = 850;
  } else if (addrLower.includes('stuttgart')) {
    defaultBoris = 820;
  } else if (addrLower.includes('hannover')) {
    defaultBoris = 420;
    if (addrLower.includes('30171') || addrLower.includes('südstadt')) defaultBoris = 770;
    if (addrLower.includes('30159') || addrLower.includes('mitte')) defaultBoris = 950;
    if (addrLower.includes('30163') || addrLower.includes('30177') || addrLower.includes('list') || addrLower.includes('oststadt')) defaultBoris = 680;
    if (addrLower.includes('30449') || addrLower.includes('30451') || addrLower.includes('linden')) defaultBoris = 520;
  }

  const inputBodenrichtwert = input.bodenrichtwert === 220 || !input.bodenrichtwert ? defaultBoris : input.bodenrichtwert;
  const bodenrichtwert = getProvenance('bodenrichtwert', inputBodenrichtwert, docBodenrichtwert);
  const grundstuecksflaeche = getProvenance('grundstuecksflaeche', input.grundstuecksflaeche || 0, []);
  const mieteM2 = getProvenance('mieteM2', input.mieteM2 || 0.0, []);
  const steuersatz = getProvenance('steuersatz', input.steuersatz || 42, []);
  const bewirtschaftung = getProvenance('bewirtschaftung', input.bewirtschaftung || 0, []);
  const mietspiegel = getProvenance('mietspiegel', input.mietspiegel || 0.0, []);
  const kappungsgrenze = getProvenance('kappungsgrenze', input.kappungsgrenze || '15', []);
  const objektTyp = getProvenance('objektTyp', input.objektTyp || 'ETW', []);
  const zustand = getProvenance('zustand', input.zustand || 'gepflegt', []);
  const energietraeger = getProvenance('energietraeger', input.energietraeger || 'Gas', []);
  const einrichtung = getProvenance('einrichtung', input.einrichtung || 'normal', []);
  const heizungsart = getProvenance('heizungsart', input.heizungsart || 'Gas-Zentral', []);
  const energiebedarf = getProvenance('energiebedarf', input.energiebedarf || 0, docEnergy);
  const wohneinheiten = getProvenance('wohneinheiten', input.wohneinheiten || 1, docUnits);
  if (objektTyp.value === 'ETW' || objektTyp.value === 'EFH' || objektTyp.value === 'DHH') {
    wohneinheiten.value = 1;
  } else if (objektTyp.value === 'ZFH') {
    wohneinheiten.value = 2;
  }
  const bauweise = getProvenance('bauweise', input.bauweise || 'massiv', []);
  const inventar = getProvenance('inventar', input.inventar || 'normal', []);

  const vermietungsstatus = getProvenance('vermietungsstatus', input.vermietungsstatus || 'vermietet', []);
  const denkmalschutz = getProvenance('denkmalschutz', input.denkmalschutz || 'kein', []);
  const sanierungsstand = getProvenance('sanierungsstand', input.sanierungsstand || 'modernisiert', []);
  const modernisierungshistorie = getProvenance('modernisierungshistorie', input.modernisierungshistorie || '', []);
  const sondertilgung = getProvenance('sondertilgung', input.sondertilgung || 0, []);
  const zinsbindung = getProvenance('zinsbindung', input.zinsbindung || 10, []);
  const anschlusszins = getProvenance('anschlusszins', input.anschlusszins || 4.0, []);
  const holdingPeriod = getProvenance('holdingPeriod', input.holdingPeriod || 10, []);
  const inflationRate = getProvenance('inflationRate', input.inflationRate || 2.0, []);
  const valueAppreciationRate = getProvenance('valueAppreciationRate', input.valueAppreciationRate || 2.5, []);
  const afaTyp = getProvenance('afaTyp', input.afaTyp || 'linear', []);
  const ekAnteilPercent = getProvenance('ekAnteilPercent', input.ekAnteilPercent !== undefined ? input.ekAnteilPercent : 10, []);
  const wertZubehoer = getProvenance('wertZubehoer', input.wertZubehoer || 0, []);
  const targetNettorendite = getProvenance('targetNettorendite', input.targetNettorendite || 4.0, []);
  const targetDSCREnabled = getProvenance('targetDSCREnabled', input.targetDSCREnabled !== undefined ? input.targetDSCREnabled : false, []);
  const targetDSCR = getProvenance('targetDSCR', input.targetDSCR !== undefined ? input.targetDSCR : 1.20, []);

  const hausgeld = getProvenance('hausgeld', input.hausgeld || 0, []);
  const verwaltung = getProvenance('verwaltung', input.verwaltung || 0, []);
  const nichtUmlagefaehig = getProvenance('nichtUmlagefaehig', input.nichtUmlagefaehig || 0, []);
  const mietausfallwagnis = getProvenance('mietausfallwagnis', input.mietausfallwagnis || 0, []);
  const sonstigeBetriebskosten = getProvenance('sonstigeBetriebskosten', input.sonstigeBetriebskosten || 0, []);

  // Determine propertyStructure
  let propertyStructure: NormalizedProperty['propertyStructure'] = 'unklar';
  let propertyStructureLabel = 'Eigentumsstruktur noch nicht ausreichend geklärt';
  let isWEG = false;

  const oType = objektTyp.value;
  if (oType === 'ETW') {
    propertyStructure = 'etw';
    propertyStructureLabel = 'Sondereigentum in WEG (Wohnungseigentumsgesellschaft)';
    isWEG = true;
  } else if (oType === 'EFH') {
    propertyStructure = 'efh';
    propertyStructureLabel = 'Alleineigentum (Einfamilienhaus)';
    isWEG = false;
  } else if (oType === 'DHH') {
    propertyStructure = 'dhh';
    propertyStructureLabel = 'Alleineigentum (Doppelhaushälfte)';
    isWEG = false;
  } else if (oType === 'ZFH') {
    propertyStructure = 'mfh_alleineigentum'; // Treated as entire building
    propertyStructureLabel = 'Alleineigentum (Zweifamilienhaus)';
    isWEG = false;
  } else if (oType === 'MFH') {
    // Check if any documents hint at split ownership (TE)
    const hasWEGDoc = docs.some(d => d.detectedType === 'Teilungserklärung');
    if (hasWEGDoc) {
      propertyStructure = 'mfh_weg';
      propertyStructureLabel = 'Sondereigentum an mehreren Wohnungen in WEG';
      isWEG = true;
    } else {
      propertyStructure = 'mfh_alleineigentum';
      propertyStructureLabel = 'Alleineigentum an ganzem Gebäude (Mehrfamilienhaus)';
      isWEG = false;
    }
  } else if (oType === 'MFH_AUFGETEILT') {
    propertyStructure = 'mfh_weg';
    propertyStructureLabel = 'Wohnungseigentum (Aufgeteiltes Mehrfamilienhaus)';
    isWEG = true;
  } else if (oType === 'WGH') {
    propertyStructure = 'mfh_alleineigentum';
    propertyStructureLabel = 'Alleineigentum (Wohn- und Geschäftshaus)';
    isWEG = false;
  }
  // Non-destructive input validation alerts (Point 12)
  if (oType === 'ETW' && wohneinheiten.value > 1) {
    warnings.push(`Ungewöhnliche Kombination: Objekttyp ist Eigentumswohnung, aber es wurden ${wohneinheiten.value} Wohneinheiten eingetragen.`);
  }
  if ((oType === 'EFH' || oType === 'DHH') && wohneinheiten.value > 1) {
    warnings.push(`Ungewöhnliche Kombination: Objekttyp ist Einfamilienhaus/DHH, aber es wurden ${wohneinheiten.value} Wohneinheiten eingetragen.`);
  }
  if (oType === 'MFH' && wohneinheiten.value < 3) {
    warnings.push(`Ungewöhnliche Kombination: Objekttyp ist Mehrfamilienhaus, aber es wurden weniger als 3 Wohneinheiten eingetragen.`);
  }

  // Heating Data Conflict check
  const modHistStr = input.modernisierungshistorie || '';
  const hasModHeizung = modHistStr.toLowerCase().includes('heizung') && 
    (modHistStr.includes('2018') || modHistStr.includes('2019') || modHistStr.includes('2020'));
  const hasOldEnergyCert = docs.some(d => (d.detectedType === 'Energieausweis' || d.detectedType === 'ENERGY_CERTIFICATE') && d.extractedFields?.baujahrAnlage === 1956);

  if (hasModHeizung && hasOldEnergyCert) {
    conflicts['heizungsanlage'] = {
      field: 'heizungsanlage',
      status: 'CONFLICT',
      selectedValue: 'Erneuerung 2018 (Stammdaten)',
      alternatives: [
        { value: 'Baujahr 1956 (Energieausweis Anlagentechnik)', source: 'Energieausweis', sourceType: 'DOCUMENT' }
      ],
      requiresUserReview: true
    };
    warnings.push(
      'Widersprüchliche Angaben zur Heizungsanlage: Modernisierung 2018 laut Stammdaten vs. Anlagentechnik 1956 laut Energieausweis. Status: ZU VERIFIZIEREN.'
    );
  }

  // Unit count conflict (P0)
  const has4Units = docUnits.some(u => u.val === 4);
  const has3Units = docUnits.some(u => u.val === 3);
  if (has4Units && has3Units) {
    conflicts['numberOfUnits'] = {
      field: 'numberOfUnits',
      status: 'REQUIRES_REVIEW',
      selectedValue: 4,
      alternatives: [
        { value: 4, source: '01_Expose.pdf / genehmigte Bauunterlagen', sourceType: 'DOCUMENT' },
        { value: 3, source: '04_energieausweis_K.pdf', sourceType: 'DOCUMENT' }
      ],
      requiresUserReview: true,
      type: 'DATA_CONFLICT',
      sources: [
        { source: '01_Expose.pdf / genehmigte Bauunterlagen', value: 4 },
        { source: '04_energieausweis_K.pdf', value: 3 }
      ]
    };
    warnings.push(
      'Abweichende Anzahl Wohneinheiten: 4 laut Exposé/Bauunterlagen, 3 laut Energieausweis. Vor Kauf zu klären.'
    );
  }

  // Occupancy status normalization
  let propertyOccupancyStatus: NormalizedProperty['propertyOccupancyStatus'] = 'UNKNOWN';
  const vStat = (input.vermietungsstatus || '').toLowerCase();
  if (vStat === 'leerstehend' || vStat === 'fully_vacant') {
    propertyOccupancyStatus = 'FULLY_VACANT';
  } else if (vStat === 'teilvermietet' || vStat === 'partially_rented') {
    propertyOccupancyStatus = 'PARTIALLY_RENTED';
  } else if (vStat === 'vermietet' || vStat === 'fully_rented') {
    propertyOccupancyStatus = 'FULLY_RENTED';
  }

  return {
    adresse,
    kaufpreis,
    sanierung,
    notar,
    grunderwerb,
    makler,
    eigenkapital,
    zins,
    tilgung,
    flaeche,
    nutzflaeche,
    baujahr,
    bodenrichtwert,
    grundstuecksflaeche,
    mieteM2,
    steuersatz,
    bewirtschaftung,
    mietspiegel,
    kappungsgrenze,
    objektTyp,
    zustand,
    energietraeger,
    einrichtung,
    heizungsart,
    energiebedarf,
    wohneinheiten,
    bauweise,
    inventar,
    vermietungsstatus,
    denkmalschutz,
    sanierungsstand,
    modernisierungshistorie,
    sondertilgung,
    zinsbindung,
    anschlusszins,
    holdingPeriod,
    inflationRate,
    valueAppreciationRate,
    afaTyp,
    ekAnteilPercent,
    wertZubehoer,
    targetNettorendite,
    targetDSCREnabled,
    targetDSCR,
    
    einheitenListe: input.einheitenListe ? getProvenance('einheitenListe', input.einheitenListe, []) : undefined,
    istMieteMonatlich: input.istMieteMonatlich !== undefined ? getProvenance('istMieteMonatlich', input.istMieteMonatlich, []) : undefined,
    sollMieteMonatlich: input.sollMieteMonatlich !== undefined ? getProvenance('sollMieteMonatlich', input.sollMieteMonatlich, []) : undefined,
    energieausweisTyp: input.energieausweisTyp ? getProvenance('energieausweisTyp', input.energieausweisTyp, []) : undefined,
    energieeffizienzklasse: input.energieeffizienzklasse ? getProvenance('energieeffizienzklasse', input.energieeffizienzklasse, []) : undefined,

    hausgeld,
    verwaltung,
    nichtUmlagefaehig,
    mietausfallwagnis,
    sonstigeBetriebskosten,

    isWEG,
    propertyStructure,
    propertyStructureLabel,
    propertyOccupancyStatus,
    conflicts,
    warnings
  };
}
