import { NormalizedProperty, UploadedDocument, DueDiligenceResult } from './types';

export function calculateDueDiligence(
  normalized: NormalizedProperty,
  docs: UploadedDocument[]
): DueDiligenceResult & { vacancyLegalStatus?: string; vacancyLegalStatusCheckRequired?: boolean } {
  const structure = normalized.propertyStructure;
  const isWEG = normalized.isWEG;
  const isVacant = normalized.vermietungsstatus.value === 'leerstehend';
  const unitsCount = normalized.wohneinheiten.value || 1;
  
  // Check if heating is combustion-free (e.g. Fernwärme, Wärmepumpe, Strom)
  const heatingCombined = `${normalized.heizungsart?.value || ''} ${normalized.energietraeger?.value || ''}`.toLowerCase();
  const isNoCombustion = /fernwärme|fernwaerme|wärmepumpe|waermepumpe|strom|erdwärme|luftwärme/i.test(heatingCombined);
  
  let requiredDocs: DueDiligenceResult['requiredDocs'] = [];

  if (structure === 'etw' || structure === 'mfh_weg') {
    requiredDocs = [
      { id: 'm-gb', name: 'Grundbuchauszug (Abt. I-III)', type: 'Kritisch', desc: 'Wohnungsgrundbuch zur Überprüfung von Lasten, Nießbrauch und Grundschulden.', weight: 3 },
      { id: 'm-te', name: 'Teilungserklärung & Aufteilungsplan', type: 'Kritisch', desc: 'Zur Prüfung der exakten Miteigentumsanteile und Sondernutzungsrechte.', weight: 3 },
      { id: 'm-go', name: 'Gemeinschaftsordnung', type: 'Wichtig', desc: 'Regelt das Innenverhältnis der Wohnungseigentümer untereinander.', weight: 2 },
      { id: 'm-mv', name: 'Mietvertrag & Übergabeprotokoll', type: isVacant ? 'Ergänzend' : 'Kritisch', desc: 'Zur Verifizierung von Nettokaltmieten, Kautionen und Betriebskosten-Umlage.', weight: isVacant ? 0 : 3 },
      { id: 'm-weg', name: 'WEG-Protokolle (letzte 3 Jahre)', type: 'Wichtig', desc: 'Suche nach beschlossenen Sonderumlagen oder geplanten Sanierungen.', weight: 2 },
      { id: 'm-wpl', name: 'Wirtschaftsplan & Hausgeldabrechnung', type: 'Wichtig', desc: 'Zur Prüfung von Umlagen, nicht umlagefähigen Kosten und Rücklagenstand.', weight: 2 },
      { id: 'm-ea', name: 'Energieausweis (Bedarf/Verbrauch)', type: 'Ergänzend', desc: 'Gesetzlich vorgeschrieben für den Verkauf zur Feststellung der Effizienzklasse.', weight: 1 }
    ];
  } else if (structure === 'mfh_alleineigentum') {
    requiredDocs = [
      { id: 'm-gb', name: 'Grundbuchauszug (vollständig, aktuell)', type: 'Kritisch', desc: 'Überprüfung von Grundschulden in Abt. III und Dienstbarkeiten/Lasten in Abt. II.', weight: 3 },
      { id: 'm-mv', name: `Mietverträge (lückenlos WE 1-${unitsCount})`, type: isVacant ? 'Ergänzend' : 'Kritisch', desc: 'Prüfung von Mietkonditionen, Kautionsvereinbarungen und wirksamen Klauseln.', weight: isVacant ? 0 : 3 },
      { id: 'm-bg', name: 'Baugenehmigung & Tekturpläne', type: 'Kritisch', desc: 'Nachweis der baurechtlichen Legalität aller Wohneinheiten und etwaiger Anbauten.', weight: 3 },
      { id: 'm-ak', name: 'Altlasten- & Baulastenverzeichnis', type: 'Wichtig', desc: 'Auskunft über öffentlich-rechtliche Belastungen des Flurstücks.', weight: 2 },
      { id: 'm-ea', name: 'Energieausweis (nach GEG)', type: 'Wichtig', desc: 'Identifikation von Dämm- und Nachrüstpflichten (Heizung).', weight: 2 }
    ];
    if (!isNoCombustion) {
      requiredDocs.push({ id: 'm-sf', name: 'Schornsteinfegerbescheinigung', type: 'Ergänzend', desc: 'Nachweis über die Feuerstättenschau und Abgasmessung.', weight: 1 });
    }
  } else {
    // EFH / DHH or general fallback
    requiredDocs = [
      { id: 'm-gb', name: 'Grundbuchauszug (aktuell)', type: 'Kritisch', desc: 'Grundbuchauszug zur Absicherung gegen Rechte Dritter.', weight: 3 },
      { id: 'm-bg', name: 'Baugenehmigung & Baupläne', type: 'Kritisch', desc: 'Genehmigung des Hauptgebäudes und Nebengebäuden (Garagen).', weight: 3 },
      { id: 'm-ea', name: 'Energieausweis', type: 'Wichtig', desc: 'Pflichtdokument zur Feststellung der energetischen Sanierungspfichten.', weight: 2 }
    ];
    if (!isNoCombustion) {
      requiredDocs.push({ id: 'm-sf', name: 'Schornsteinfegerbescheinigung', type: 'Ergänzend', desc: 'Nachweis der regelmäßigen Prüfung der Abgaswerte.', weight: 1 });
    }
  }

  // Inject vacancy legal status check if vacant
  if (isVacant) {
    requiredDocs.push({
      id: 'm-vls',
      name: 'Mieterfreiheit / Leerstand verifizieren',
      type: 'Kritisch',
      desc: 'Ist für sämtliche Wohneinheiten ausreichend nachgewiesen, dass aktuell keine fortbestehenden Miet-, Nutzungs- oder Besitzrechte bestehen?',
      weight: 2
    });
  }

  const missingDocs: DueDiligenceResult['missingDocs'] = [];
  const blockingIssues: string[] = [];
  let totalScoreWeight = 0;
  let totalRequiredWeight = 0;

  const hasDoc = (docType: string) => docs.some(d => {
    const dt = d.detectedType as string;
    const nameLower = (d.name || d.filename || '').toLowerCase();
    if (docType === 'Grundbuch') return dt === 'Grundbuch' || dt === 'LAND_REGISTER' || nameLower.includes('grundbuch');
    if (docType === 'Teilungserklärung') return dt === 'Teilungserklärung' || dt === 'TEILUNGSERKLAERUNG' || nameLower.includes('teilung');
    if (docType === 'Gemeinschaftsordnung') return dt === 'Gemeinschaftsordnung' || dt === 'GEMEINSCHAFTSORDNUNG' || nameLower.includes('gemeinschaftsordnung');
    if (docType === 'Mietvertrag') return dt === 'Mietvertrag' || dt === 'CURRENT_LEASE_CONTRACT' || dt === 'LEASE_CONTRACT' || nameLower.includes('mietvertrag') || nameLower.includes('mietaufstellung');
    if (docType === 'WEG-Protokolle') return dt === 'WEG-Protokolle' || dt === 'WEG_PROTOKOLLE' || nameLower.includes('protokoll');
    if (docType === 'Wirtschaftsplan') return dt === 'Wirtschaftsplan' || dt === 'WIRTSCHAFTSPLAN' || nameLower.includes('wirtschaftsplan');
    if (docType === 'Baugenehmigung') return dt === 'Baugenehmigung' || dt === 'BUILDING_PERMIT' || dt === 'BUILDING_FILE' || dt === 'Bauakte' || nameLower.includes('baugenehmigung') || nameLower.includes('bauakte') || nameLower.includes('bauamt') || nameLower.includes('tektur');
    if (docType === 'Altlastenauskunft') return dt === 'Altlastenauskunft' || dt === 'CONTAMINATED_SITE_INFORMATION' || nameLower.includes('altlast');
    if (docType === 'Baulastenauskunft') return dt === 'Baulastenauskunft' || dt === 'BUILDING_ENCUMBRANCE_INFORMATION' || nameLower.includes('baulast');
    if (docType === 'Energieausweis') return dt === 'Energieausweis' || dt === 'ENERGY_CERTIFICATE' || nameLower.includes('energie') || nameLower.includes('ausweis');
    if (docType === 'Schornsteinfegerbescheinigung') return dt === 'Schornsteinfegerbescheinigung' || dt === 'CHIMNEY_SWEEP_CERTIFICATE' || nameLower.includes('schornstein') || nameLower.includes('feger');
    return dt === docType;
  });

  requiredDocs.forEach(req => {
    totalRequiredWeight += req.weight;

    const uploaded = docs.find(d => {
      const dt = d.detectedType as string;
      const nameLower = (d.name || d.filename || '').toLowerCase();
      if (req.id === 'm-gb') return dt === 'Grundbuch' || dt === 'LAND_REGISTER' || nameLower.includes('grundbuch');
      if (req.id === 'm-te') return dt === 'Teilungserklärung' || dt === 'TEILUNGSERKLAERUNG' || nameLower.includes('teilung');
      if (req.id === 'm-go') return dt === 'Gemeinschaftsordnung' || dt === 'GEMEINSCHAFTSORDNUNG' || nameLower.includes('gemeinschaftsordnung');
      if (req.id === 'm-mv') return dt === 'Mietvertrag' || dt === 'CURRENT_LEASE_CONTRACT' || dt === 'LEASE_CONTRACT' || nameLower.includes('mietvertrag') || nameLower.includes('mietaufstellung');
      if (req.id === 'm-weg') return dt === 'WEG-Protokolle' || dt === 'WEG_PROTOKOLLE' || nameLower.includes('protokoll');
      if (req.id === 'm-wpl') return dt === 'Wirtschaftsplan' || dt === 'WIRTSCHAFTSPLAN' || nameLower.includes('wirtschaftsplan');
      if (req.id === 'm-bg') return dt === 'Baugenehmigung' || dt === 'BUILDING_PERMIT' || dt === 'BUILDING_FILE' || dt === 'Bauakte' || nameLower.includes('baugenehmigung') || nameLower.includes('bauakte') || nameLower.includes('bauamt') || nameLower.includes('tektur');
      if (req.id === 'm-ak') return dt === 'Altlastenauskunft' || dt === 'Baulastenauskunft' || dt === 'CONTAMINATED_SITE_INFORMATION' || dt === 'BUILDING_ENCUMBRANCE_INFORMATION' || nameLower.includes('altlast') || nameLower.includes('baulast');
      if (req.id === 'm-ea') return dt === 'Energieausweis' || dt === 'ENERGY_CERTIFICATE' || nameLower.includes('energie') || nameLower.includes('ausweis');
      if (req.id === 'm-sf') return dt === 'Schornsteinfegerbescheinigung' || dt === 'CHIMNEY_SWEEP_CERTIFICATE' || nameLower.includes('schornstein') || nameLower.includes('feger');
      if (req.id === 'm-vls') return dt === 'VACANCY_DOCUMENTATION';
      return false;
    });

    if (!uploaded) {
      if (req.id === 'm-mv' && isVacant) {
        // Skip adding lease contracts as missing for vacant properties
        return;
      }
      missingDocs.push({
        id: req.id,
        name: req.name,
        type: req.type,
        desc: req.desc
      });
      if (req.type === 'Kritisch') {
        blockingIssues.push(`Kritisches Dokument fehlt: ${req.name}`);
      }
    } else {
      const comp = uploaded.extractedFields?.completeness !== undefined ? uploaded.extractedFields.completeness : 1.0;
      const fresh = uploaded.extractedFields?.freshness !== undefined ? uploaded.extractedFields.freshness : 1.0;
      const read = uploaded.extractedFields?.readability !== undefined ? uploaded.extractedFields.readability : 1.0;
      const conf = uploaded.confidence || 0.85;

      let qualityFactor = 0.35 * comp + 0.25 * fresh + 0.20 * read + 0.20 * conf;

      if (read < 0.3) {
        qualityFactor = 0.0;
        blockingIssues.push(`Dokument vorhanden, aber unlesbar: ${req.name}`);
      }

      totalScoreWeight += req.weight * qualityFactor;
    }
  });

  const ddScore = totalRequiredWeight > 0 ? Math.round((totalScoreWeight / totalRequiredWeight) * 100) : 100;

  // Determine vacancy legal status
  let vacancyLegalStatus: 'VERIFIED' | 'PARTIALLY_VERIFIED' | 'NOT_VERIFIED' | 'CONFLICT' = 'NOT_VERIFIED';
  if (isVacant) {
    const hasVacancyDoc = docs.some(d => d.detectedType === 'VACANCY_DOCUMENTATION');
    const hasExpose = docs.some(d => d.detectedType === 'EXPOSE');
    if (hasVacancyDoc) {
      vacancyLegalStatus = 'VERIFIED';
    } else if (hasExpose) {
      vacancyLegalStatus = 'PARTIALLY_VERIFIED';
    }
  }

  // Build dynamic questions catalog
  const questions: DueDiligenceResult['questions'] = [];

  // A. WEG Specific Questions
  if (isWEG) {
    if (!hasDoc('Teilungserklärung')) {
      questions.push({
        id: 'q-weg-te',
        text: 'Liegt die Teilungserklärung inklusive Aufteilungsplan und allen Nachträgen vor? Gibt es eingetragene Sondernutzungsrechte (z.B. für Garten oder Parkplätze)?',
        kategorie: 'Recht',
        grund: 'Im Steckbrief wurde eine WEG-Struktur erkannt, die Teilungserklärung fehlt jedoch.',
        quelle: 'Objekt-Steckbrief (WEG)',
        prioritaet: 'kritisch',
        status: 'Offen',
        person: 'Makler'
      });
    }
    if (!hasDoc('WEG-Protokolle')) {
      questions.push({
        id: 'q-weg-prot',
        text: 'Wurden in den WEG-Eigentümerversammlungen der letzten 3 Jahre Sonderumlagen beschlossen oder stehen größere Sanierungsmaßnahmen am Gemeinschaftseigentum (z.B. Dach, Fassade) an?',
        kategorie: 'Finanzen',
        grund: 'Keine WEG-Protokolle eingereicht, wodurch Risiken aus anstehenden Gemeinschaftssanierungen unklar bleiben.',
        quelle: 'Unterlagenprüfung',
        prioritaet: 'hoch',
        status: 'Offen',
        person: 'Verwalter / Verkäufer'
      });
    }
  }

  // B. MFH Alleineigentum Questions
  if (structure === 'mfh_alleineigentum') {
    if (!isVacant && !hasDoc('Mietvertrag')) {
      questions.push({
        id: 'q-mfh-mieter',
        text: 'Liegt eine lückenlose, unterzeichnete Mieterliste (Nettokaltmiete, Nebenkosten, Kaution, Mietbeginn) für alle Wohneinheiten vor und gibt es Mietrückstände oder laufende Räumungsklagen?',
        kategorie: 'Vermietung',
        grund: 'Das Mehrfamilienhaus verfügt über mehrere Einheiten, aber es liegen keine Mietverträge vor.',
        quelle: 'Objekt-Steckbrief (4 WE)',
        prioritaet: 'kritisch',
        status: 'Offen',
        person: 'Verkäufer'
      });
    }
    if (!hasDoc('Baugenehmigung')) {
      questions.push({
        id: 'q-mfh-bg',
        text: 'Liegt die Baugenehmigung für das Hauptgebäude sowie die Baugenehmigungen inklusive Fertigstellungsanzeigen für nachträgliche Anbauten oder Dachgeschossausbauten vor?',
        kategorie: 'Recht',
        grund: 'Bei vollständigen Mehrfamilienhäusern im Alleineigentum muss die bauordnungsrechtliche Legalität aller Wohnflächen nachgewiesen sein.',
        quelle: 'Dokumentenprüfung',
        prioritaet: 'kritisch',
        status: 'Offen',
        person: 'Verkäufer / Bauamt'
      });
    }
  }

  // C. Vacancy Legal status question
  if (isVacant) {
    questions.push({
      id: 'q-vacancy-status',
      text: 'Ist für sämtliche Wohneinheiten ausreichend nachgewiesen, dass aktuell keine fortbestehenden Miet-, Nutzungs- oder Besitzrechte bestehen (z.B. durch Mietaufhebungsverträge oder Übergabeprotokolle)?',
      kategorie: 'Recht',
      grund: 'Das Objekt steht laut Angabe leer, was rechtlich und physisch bezüglich Mieterfreiheit abgesichert werden muss.',
      quelle: 'Mietstatus (Lehrstand)',
      prioritaet: 'hoch',
      status: vacancyLegalStatus === 'VERIFIED' ? 'Geklärt' : 'Offen',
      person: 'Verkäufer'
    });
  }

  // D. Energy & Technical (derived from real inputs)
  const energyVal = normalized.energiebedarf.value || 0;
  const energyClass = energyVal > 250 ? 'H' : energyVal > 200 ? 'G' : energyVal > 160 ? 'F' : energyVal > 130 ? 'E' : energyVal > 100 ? 'D' : energyVal > 75 ? 'C' : energyVal > 50 ? 'B' : energyVal > 30 ? 'A' : 'A+';
  const modHistory = normalized.modernisierungshistorie.value || '';
  
  if (energyVal > 150) {
    if (isNoCombustion) {
      questions.push({
        id: 'q-energy-fernwaerme',
        text: `Das Gebäude wird über ${normalized.heizungsart?.value || 'Fernwärme'} versorgt (Kennwert: ${energyVal} kWh/(m²a), Klasse ${energyClass}). Liegt der Versorgungsvertrag mit Übergabestation und Anschlusswerten vor und bestehen gesetzliche Dämmpflichten für oberste Geschossdecken gem. GEG?`,
        kategorie: 'Energie',
        grund: 'Prüfung des Versorgungsvertrags sowie anfallender baulicher Sanierungspflichten.',
        quelle: 'Energieausweis & Heizungsart',
        prioritaet: 'mittel',
        status: 'Offen',
        person: 'Versorger / Energieberater'
      });
    } else if (modHistory.toLowerCase().includes('heizung') && (modHistory.includes('2018') || modHistory.includes('2019') || modHistory.includes('2020'))) {
      questions.push({
        id: 'q-energy-hist',
        text: `Im Steckbrief wird eine Erneuerung der Heizung (2018) genannt. Ist diese bereits im vorliegenden Energiekennwert (${energyVal} kWh/m²a, Klasse ${energyClass}) berücksichtigt, und welche anderen Bauteile erklären den hohen Energiebedarf?`,
        kategorie: 'Energie',
        grund: 'Modernisierte Heizung steht im Widerspruch zum sehr hohen Endenergiebedarf.',
        quelle: 'Modernisierungshistorie & Energiebedarf',
        prioritaet: 'hoch',
        status: 'Offen',
        person: 'Makler / Energieberater'
      });
    } else {
      questions.push({
        id: 'q-energy-geg',
        text: `Der Energiebedarf liegt bei ${energyVal} kWh/(m²a) (Klasse ${energyClass}). Welche Kesselaustauschpflichten oder Nachrüstverpflichtungen nach § 72 GEG bestehen für den Erwerber?`,
        kategorie: 'Energie',
        grund: 'Erhöhter Endenergiebedarf löst GEG-Prüfung aus.',
        quelle: 'Energiebedarf & Heizungsart',
        prioritaet: 'hoch',
        status: 'Offen',
        person: 'Energieberater'
      });
    }
  }

  // E. Zubehör receipts
  if (normalized.wertZubehoer.value > 0) {
    questions.push({
      id: 'q-zubehoer-receipts',
      text: 'Können die Anschaffungsbelege oder eine realistische Zeitwert-Aufstellung für die Einbauküche und das Zubehör bereitgestellt werden, damit wir diese steuerlich sauber und rechtssicher separat im Kaufvertrag ausweisen können?',
      kategorie: 'Finanzen',
      grund: `Ein Wert des beweglichen Zubehörs von ${normalized.wertZubehoer.value} € wurde eingegeben.`,
      quelle: 'Steueroptimierung "Bewegliches Zubehör"',
      prioritaet: 'mittel',
      status: 'Offen',
      person: 'Makler / Verkäufer'
    });
  }
  
  // F. WE-Konflikt (nur wenn echte Dokumenten-Diskrepanz vorliegt)
  const energyDoc = docs.find(d => d.detectedType === 'ENERGY_CERTIFICATE' || (d.name || '').toLowerCase().includes('energie'));
  const energyUnits = energyDoc?.extractedFields?.wohneinheitenEnergieausweis;
  const hasWeDiscrepancy = energyDoc && typeof energyUnits === 'number' && energyUnits > 0 && energyUnits !== normalized.wohneinheiten.value;
  
  if (hasWeDiscrepancy) {
    questions.push({
      id: 'q-we-conflict',
      text: `Laut Energieausweis sind ${energyUnits} Wohneinheiten ausgewiesen, das Exposé / der Ist-Zustand nennt jedoch ${normalized.wohneinheiten.value} Wohneinheiten. Liegt eine baurechtliche Genehmigung für alle ${normalized.wohneinheiten.value} Wohnungen vor?`,
      kategorie: 'Recht',
      grund: `Inkonsistenz bei der Wohnungsanzahl zwischen Energieausweis (${energyUnits}) und Objektdaten (${normalized.wohneinheiten.value}).`,
      quelle: 'Energieausweis & Objektdaten',
      prioritaet: 'kritisch',
      status: 'Offen',
      person: 'Verkäufer / Bauamt'
    });
  }

  // G. Grundschuld Abt. III (nur wenn echte Grundschuld vorliegt)
  const groundbookDoc = docs.find(d => d.detectedType === 'LAND_REGISTER' || (d.name || '').toLowerCase().includes('grundbuch'));
  const debtAmount = groundbookDoc?.extractedFields?.grundschuldAbtIII;
  const hasAbt3Burden = groundbookDoc?.extractedFields?.abtIIIBurdensExist === true || (typeof debtAmount === 'number' && debtAmount > 0);

  if (groundbookDoc && hasAbt3Burden && debtAmount && debtAmount > 0) {
    questions.push({
      id: 'q-grundschuld-abt3',
      text: `Im Grundbuch (Abt. III) ist eine Grundschuld über ${debtAmount.toLocaleString('de-DE')} € eingetragen. Wie wird die Lastenfreistellung und Löschung dieser Grundschuld bis zum Notartermin sichergestellt?`,
      kategorie: 'Recht',
      grund: 'Eine eingetragene Grundschuld in Abteilung III muss vor Übergang des Eigentums gelöscht oder freigestellt werden.',
      quelle: 'Grundbuchauszug Abteilung III',
      prioritaet: 'kritisch',
      status: 'Offen',
      person: 'Verkäufer / Beurkundendes Notariat'
    });
  }

  return {
    ddScore,
    requiredDocs,
    missingDocs,
    uploadedDocsList: docs,
    questions,
    blockingIssues,
    vacancyLegalStatus,
    vacancyLegalStatusCheckRequired: isVacant
  };
}
