// Client-side PDF text extractor and Gemini integration

import { PropertyInput } from './types';

// Load PDF.js worker dynamically if in browser
let pdfjsLib: any = null;
if (typeof window !== 'undefined') {
  // We can import pdfjsLib from window or load it via cdn / dynamic import
  // To avoid packaging errors with WASM worker in NextJS, we will load pdf.js from CDN dynamically
  // or use the global window instance if loaded in layout.
}

export async function extractTextFromPdf(file: File): Promise<string> {
  if (typeof window === 'undefined') return '';

  // Dynamically load PDF.js from CDN if not already loaded
  if (!(window as any).pdfjsLib) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js';
      script.onload = () => {
        (window as any).pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
        resolve();
      };
      script.onerror = () => reject(new Error('Failed to load PDF.js library'));
      document.head.appendChild(script);
    });
  }

  pdfjsLib = (window as any).pdfjsLib;
  
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(' ');
    fullText += `--- Page ${i} ---\n${pageText}\n\n`;
  }

  return fullText;
}

export function extractModernisierungenFromText(text: string): string {
  if (!text) return '';
  const lines = text.split(/\r?\n/);
  const found: { year: number; desc: string }[] = [];
  const yearSet = new Set<string>();

  // Patterns for lines like:
  // "2018: Heizungserneuerung (Brennwerttherme)"
  // "2020 - Kunststofffenster 3-fach Verglasung"
  // "2015: Dachsanierung und Dämmung"
  // "• 2012 Erneuerung Elektrik"
  const linePattern = /(?:^|[•\-\*\s])\s*(\b(?:19\d\d|20[0-2]\d)\b)\s*[:\-–\s]\s*([^\n\r]{4,120})/i;
  
  // Keyword pattern for sentences like "Im Jahr 2019 wurde das Dach saniert"
  const keywordPattern = /(?:im\s*jahr\s*|im\s*jahre\s*)?(\b(?:19\d\d|20[0-2]\d)\b)\D{1,30}?(dach|fenster|heizung|wärmeerzeuger|fassade|dämmung|elektrik|bäder|sanitär|leitungen|rohre|balkon|haustür|aufzug|kellerdecke|türen|ausbau)\b[^\.\n\r]*/gi;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    
    // Ignore lines that are just page headers, dates or birthdates
    if (/geburt|ausweis|vollmacht|konto|iban|stichtag|erstellt/i.test(line)) continue;

    const m = line.match(linePattern);
    if (m) {
      const year = parseInt(m[1]);
      const desc = m[2].replace(/[;,\.]+$/, '').trim();
      if (year >= 1980 && year <= 2030 && desc.length > 3 && !yearSet.has(`${year}-${desc.toLowerCase()}`)) {
        if (/(dach|fenster|verglasung|heizung|wärme|fassade|dämm|elektro|elektrik|bad|bäder|sanitär|leitung|anstrich|renovier|modernisier|erneuer|austausch|ausbau|boden|fliesen|tür|balkon)/i.test(desc) || desc.length > 5) {
          yearSet.add(`${year}-${desc.toLowerCase()}`);
          found.push({ year, desc });
        }
      }
    }
  }

  // If line pattern didn't catch, try keyword pattern across text
  if (found.length === 0) {
    let km;
    while ((km = keywordPattern.exec(text)) !== null) {
      const year = parseInt(km[1]);
      const rawDesc = km[0].replace(/^(?:im\s*jahr\s*|im\s*jahre\s*)?\d{4}\s*[:\-–\s]*/i, '').trim();
      const cleanDesc = rawDesc.charAt(0).toUpperCase() + rawDesc.slice(1);
      if (year >= 1980 && year <= 2030 && cleanDesc.length > 3 && !yearSet.has(`${year}-${cleanDesc.toLowerCase()}`)) {
        yearSet.add(`${year}-${cleanDesc.toLowerCase()}`);
        found.push({ year, desc: cleanDesc });
      }
    }
  }

  if (found.length === 0) return '';
  found.sort((a, b) => a.year - b.year);
  return found.map(f => `${f.year}: ${f.desc}`).join('\n');
}

export function parseTextLocally(text: string): Partial<PropertyInput> {
  const data: Partial<PropertyInput> = {};

  try {
    const textLower = text.toLowerCase();

    // 1. Extract purchase price (Kaufpreis)
    const kaufpreisMatch = text.match(/(?:kaufpreis|preis|kaufpreise)\D*?(\d{1,3}(?:\.\d{3})+|\d+)/i);
    if (kaufpreisMatch) {
      data.kaufpreis = parseFloat(kaufpreisMatch[1].replace(/\./g, ''));
    }

    // 2. Extract area (Wohnfläche)
    const flaecheMatch = text.match(/(?:wohnfläche|fläche|wohnfl|flaeche)\D*?(\d+(?:,\d+)?)\s*(?:qm|m²|m2)/i);
    if (flaecheMatch) {
      data.flaeche = parseFloat(flaecheMatch[1].replace(',', '.'));
    }

    // 3. Extract build year (Baujahr)
    const baujahrMatch = text.match(/(?:baujahr|jahr|erstellt|erbauung)\D*?(\d{4})/i);
    if (baujahrMatch) {
      data.baujahr = parseInt(baujahrMatch[1]);
    }

    // 4. Extract rental data (Ist & Soll Mieten)
    const mtlIstMatch = text.match(/(?:mtl\.\s*mieteinnahmen\s*\(ist\)|mieteinnahmen\s*\(ist\)|ist-miete|istmiete)[^\d]*?(\d{1,3}(?:\.\d{3})*(?:,\d+)?)/i);
    if (mtlIstMatch) {
      data.istMieteMonatlich = parseFloat(mtlIstMatch[1].replace(/\./g, '').replace(',', '.'));
    }

    const mtlSollMatch = text.match(/(?:mtl\.\s*mieteinnahmen\s*\(soll\)|mieteinnahmen\s*\(soll\)|soll-miete|sollmiete)[^\d]*?(\d{1,3}(?:\.\d{3})*(?:,\d+)?)/i);
    if (mtlSollMatch) {
      data.sollMieteMonatlich = parseFloat(mtlSollMatch[1].replace(/\./g, '').replace(',', '.'));
    }

    const jahresIstMatch = text.match(/(?:jahresmiete\s*\(ist\)|jahresnettokaltmiete\s*ist|jahreskaltmiete\s*ist)[^\d]*?(\d{1,3}(?:\.\d{3})*(?:,\d+)?)/i);
    if (jahresIstMatch) {
      data.jahresmieteIst = parseFloat(jahresIstMatch[1].replace(/\./g, '').replace(',', '.'));
      if (!data.istMieteMonatlich && data.jahresmieteIst > 0) {
        data.istMieteMonatlich = parseFloat((data.jahresmieteIst / 12).toFixed(2));
      }
    }

    const jahresSollMatch = text.match(/(?:jahresmiete\s*\(soll\)|jahresnettokaltmiete\s*soll|jahreskaltmiete\s*soll)[^\d]*?(\d{1,3}(?:\.\d{3})*(?:,\d+)?)/i);
    if (jahresSollMatch) {
      data.jahresmieteSoll = parseFloat(jahresSollMatch[1].replace(/\./g, '').replace(',', '.'));
      if (!data.sollMieteMonatlich && data.jahresmieteSoll > 0) {
        data.sollMieteMonatlich = parseFloat((data.jahresmieteSoll / 12).toFixed(2));
      }
    }

    // Extraction for individual lease contract (Mietvertrag / Mietvereinbarung)
    const kaltmieteMatch = 
      text.match(/(?:nettokaltmiete|grundmiete|kaltmiete|nettomiete|mietzins|monatskaltmiete|monatliche\s*kaltmiete|kalt)\s*(?:beträgt|in\s*höhe\s*von|monatlich|mtl\.?)?[^\d€\n]*?(\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+)\s*(?:€|eur)/i) ||
      text.match(/(?:nettokaltmiete|grundmiete|kaltmiete|nettomiete)[^\d\n]*?(\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+)/i);

    const nkMatch = 
      text.match(/(?:betriebskostenvorauszahlung|nebenkostenvorauszahlung|betriebskosten|nebenkosten|bk-vorauszahlung|nk-vorauszahlung)\s*(?:in\s*höhe\s*von|monatlich|mtl\.?)?[^\d€\n]*?(\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+)\s*(?:€|eur)/i) ||
      text.match(/(?:betriebskostenvorauszahlung|nebenkostenvorauszahlung|betriebskosten|nebenkosten)[^\d\n]*?(\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+)/i);

    const warmMatch = 
      text.match(/(?:gesamtmiete|bruttomiete|warmmiete|monatlich\s*zu\s*zahlender\s*gesamtbetrag)\s*(?:beträgt|in\s*höhe\s*von|monatlich|mtl\.?)?[^\d€\n]*?(\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+)\s*(?:€|eur)/i) ||
      text.match(/(?:gesamtmiete|bruttomiete|warmmiete)[^\d\n]*?(\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+)/i);

    let parsedKalt = kaltmieteMatch ? parseFloat(kaltmieteMatch[1].replace(/\./g, '').replace(',', '.')) : 0;
    let parsedNk = nkMatch ? parseFloat(nkMatch[1].replace(/\./g, '').replace(',', '.')) : 0;
    let parsedWarm = warmMatch ? parseFloat(warmMatch[1].replace(/\./g, '').replace(',', '.')) : 0;

    if (parsedKalt > 0 && parsedNk > 0 && parsedWarm === 0) {
      parsedWarm = parsedKalt + parsedNk;
    } else if (parsedWarm > 0 && parsedKalt === 0 && parsedNk > 0 && parsedWarm > parsedNk) {
      parsedKalt = parsedWarm - parsedNk;
    }

    if (!data.istMieteMonatlich && parsedKalt > 0) {
      data.istMieteMonatlich = parsedKalt;
    }
    if (data.flaeche && data.flaeche > 0 && data.istMieteMonatlich) {
      data.mieteM2 = parseFloat((data.istMieteMonatlich / data.flaeche).toFixed(2));
    }

    // Geschoss / Lage in contract
    const geschossMatch = 
      text.match(/(?:wohnung\s*(?:nr\.?|nummer)?\s*(\d+))?[^\n]*?(erdgeschoss|eg|1\.\s*obergeschoss|1\.\s*og|2\.\s*obergeschoss|2\.\s*og|3\.\s*obergeschoss|3\.\s*og|dachgeschoss|dg)(?:\s*(links|rechts|mitte|li|re))?/i) ||
      text.match(/(?:belegenheit|mietobjekt|wohnung|räume\s*im|lage)[^\n]*?(erdgeschoss|eg|1\.\s*og|2\.\s*og|3\.\s*og|dachgeschoss|dg)(?:\s*(links|rechts|mitte|li|re))?/i);

    const unitLage = geschossMatch 
      ? `${geschossMatch[2] || geschossMatch[1]} ${geschossMatch[3] || ''}`.trim()
      : '';

    const kautionMatch = text.match(/(?:kaution|mietsicherheit)[^\d\n]*?(\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+)\s*(?:€|eur)?/i);
    const parsedKaution = kautionMatch ? parseFloat(kautionMatch[1].replace(/\./g, '').replace(',', '.')) : undefined;

    const beginnMatch = text.match(/(?:mietbeginn|beginn\s*des\s*mietverhältnisses|ab\s*dem)[^\d\n]*?(\d{1,2}\.\d{1,2}\.\d{4})/i);
    const parsedBeginn = beginnMatch ? beginnMatch[1] : undefined;

    // If we have single contract data, provide it as a unit row
    if (parsedKalt > 0 || parsedWarm > 0 || unitLage) {
      data.einheitenListe = [{
        nr: 1,
        typ: 'Wohnung',
        lage: unitLage || 'Wohnung',
        geschoss: unitLage || 'Wohnung',
        flaeche: data.flaeche || 0,
        istMiete: parsedKalt || (parsedWarm > parsedNk ? parsedWarm - parsedNk : parsedWarm),
        sollMiete: parsedKalt || parsedWarm,
        nebenkosten: parsedNk,
        warmmiete: parsedWarm || (parsedKalt + parsedNk),
        m2Preis: (data.flaeche && data.flaeche > 0 && parsedKalt > 0) ? parseFloat((parsedKalt / data.flaeche).toFixed(2)) : 0,
        mietbeginn: parsedBeginn,
        kaution: parsedKaution,
        status: 'vermietet',
        kommentar: 'Vermietet'
      }];
    }

    // 4b. Parse tabular Mietaufstellung / Mieterliste / Mieteingänge if present
    if (/mietaufstellung|mieterliste|mieteingang|mieteingänge|mietübersicht/i.test(textLower)) {
      const unitRows: any[] = [];
      const lines = text.split(/\r?\n/);
      let rowIdx = 1;

      for (const line of lines) {
        const floorMatch = line.match(/(EG|Erdgeschoss|1\.\s*OG|2\.\s*OG|3\.\s*OG|DG|Dachgeschoss|Whg\.?\s*\d+)(?:\s*(links|rechts|mitte|li|re))?/i);
        if (floorMatch) {
          const lage = `${floorMatch[1]} ${floorMatch[2] || ''}`.trim();
          const numMatches = Array.from(line.matchAll(/(\d{1,3}(?:\.\d{3})*(?:,\d{2})|\d+(?:,\d{1,2})|\d{2,4})/g)).map(m => m[1]);
          const parsedNums = numMatches.map(n => parseFloat(n.replace(/\./g, '').replace(',', '.'))).filter(n => n > 0 && n < 100000);
          
          if (parsedNums.length >= 1) {
            let fl = 0;
            let istM = 0;
            let sollM = 0;
            let nk = 0;
            let warmM = 0;

            const areaCandidate = parsedNums.find(n => n >= 15 && n <= 250);
            if (areaCandidate) {
              fl = areaCandidate;
            }

            const rentCandidates = parsedNums.filter(n => n !== fl && n >= 100 && n <= 10000);
            if (rentCandidates.length >= 2) {
              istM = rentCandidates[0];
              sollM = rentCandidates[1];
              if (rentCandidates.length >= 3) {
                nk = rentCandidates[2];
                warmM = istM + nk;
              } else {
                warmM = istM;
              }
            } else if (rentCandidates.length === 1) {
              istM = rentCandidates[0];
              sollM = rentCandidates[0];
              warmM = istM;
            }

            const isSelbst = /selbstnutzung|eigenbedarf/i.test(line);
            const isLeer = /leer|leerstehend|frei/i.test(line) && !isSelbst;

            unitRows.push({
              nr: rowIdx++,
              typ: 'Wohnung',
              lage,
              geschoss: lage,
              flaeche: fl,
              istMiete: isLeer || isSelbst ? 0 : istM,
              sollMiete: sollM || istM,
              nebenkosten: nk,
              warmmiete: warmM || (istM + nk),
              m2Preis: fl > 0 && istM > 0 ? parseFloat((istM / fl).toFixed(2)) : 0,
              status: isSelbst ? 'Selbstnutzung' : isLeer ? 'leerstehend' : 'vermietet',
              kommentar: isSelbst ? 'Selbstnutzung / Neuvermietungspotenzial' : isLeer ? 'Aktuell bezugsfrei' : 'Vermietet'
            });
          }
        }
      }

      if (unitRows.length > 0) {
        data.einheitenListe = unitRows;
        data.wohneinheiten = unitRows.length;
        const totalAreaParsed = parseFloat(unitRows.reduce((sum, u) => sum + (u.flaeche || 0), 0).toFixed(2));
        if (totalAreaParsed > 0) {
          data.flaeche = totalAreaParsed;
        }
        const totalIstMiete = parseFloat(unitRows.reduce((sum, u) => sum + (u.istMiete || 0), 0).toFixed(2));
        if (totalIstMiete > 0) {
          data.istMieteMonatlich = totalIstMiete;
          data.jahresmieteIst = totalIstMiete * 12;
        }
        const totalSollMiete = parseFloat(unitRows.reduce((sum, u) => sum + (u.sollMiete || 0), 0).toFixed(2));
        if (totalSollMiete > 0) {
          data.sollMieteMonatlich = totalSollMiete;
          data.jahresmieteSoll = totalSollMiete * 12;
        }
      }
    }

    // 4c. Extract Broker Fee (Maklerprovision)
    const maklerMatch = text.match(/(?:käufer-provision|maklerprovision|käuferprovision|provision)\s*(\d+(?:,\d+)?)\s*%/i);
    if (maklerMatch) {
      data.makler = parseFloat(maklerMatch[1].replace(',', '.'));
    }

    // 4d. Extract Energieausweis details
    const energiebedarfMatch = 
      text.match(/(?:endenergieverbrauch|endenergiebedarf|energiebedarf|energieverbrauch)[^\d]*?(\d+(?:,\d+)?)\s*kwh/i) ||
      text.match(/(\d+(?:,\d+)?)\s*kwh\/\(m²[·\.]?a\)/i);
    if (energiebedarfMatch) {
      data.energiebedarf = parseFloat(energiebedarfMatch[1].replace(',', '.'));
    }

    const klasseMatch = text.match(/(?:energieeffizienzklasse|effizienzklasse)\s*([a-hA-H]\+?)/i);
    if (klasseMatch) {
      data.energieeffizienzklasse = klasseMatch[1].toUpperCase();
    } else if (data.energiebedarf !== undefined && data.energiebedarf > 0) {
      // Calculate efficiency class by GEG standard
      const eb = data.energiebedarf;
      data.energieeffizienzklasse = eb <= 30 ? 'A+' : eb <= 50 ? 'A' : eb <= 75 ? 'B' : eb <= 100 ? 'C' : eb <= 130 ? 'D' : eb <= 160 ? 'E' : eb <= 200 ? 'F' : eb <= 250 ? 'G' : 'H';
    }

    if (/verbrauchsausweis/i.test(textLower) || /erfasster\s*energieverbrauch/i.test(textLower)) {
      data.energieausweisTyp = 'Verbrauchsausweis';
    } else if (/bedarfsausweis/i.test(textLower) || /berechneter\s*energiebedarf/i.test(textLower)) {
      data.energieausweisTyp = 'Bedarfsausweis';
    }

    // 5. Extract Address
    const adresseMatch = 
      text.match(/([A-ZÄÖÜa-zäöüß\.\-]+(?:straße|str\.|weg|gasse|allee|platz)?\s+\d+[a-zA-Z]?(?:[,\s]+)\d{5}\s+[A-ZÄÖÜa-zäöüß\-]+)/i) ||
      text.match(/(?:adresse|lage|standort)\D*?([A-ZÄÖÜa-zäöüß\.\-]+\s+\d+[a-zA-Z]?[,\s]+\d{5}\s+[A-ZÄÖÜa-zäöüß\-]+)/i);
    if (adresseMatch) {
      data.adresse = (adresseMatch[1] || adresseMatch[0]).trim();
    }

    // 6. Objekttyp- & Einheiten-Erkennung (wichtig z.B. für Mehrfamilienhaus)
    const weMatch = 
      text.match(/(?:(\d+)\s+anzahl\s+wohnungen|anzahl\s+wohnungen\s+(\d+))/i) ||
      text.match(/(?:(?:anzahl\s*(?:der\s*)?)?(?:wohneinheiten|wohnungen|einheiten|we)\D*?(\d+)|(\d+)\s*(?:wohneinheiten|wohnungen|einheiten|we))/i);
    if (weMatch) {
      data.wohneinheiten = parseInt(weMatch[1] || weMatch[2] || weMatch[3] || weMatch[4]);
    }

    if (/mehrfamilienhaus|mfh|mehrfamilien-haus|wohn- und geschäftshaus|renditeobjekt/i.test(textLower)) {
      data.objektTyp = 'MFH';
      if (!data.wohneinheiten) {
        data.wohneinheiten = 4; // MFH default if not specified
      }
    } else if (/einfamilienhaus|efh|einfamilien-haus/i.test(textLower)) {
      data.objektTyp = 'EFH';
      data.wohneinheiten = data.wohneinheiten || 1;
    } else if (/doppelhaushälfte|dhh|doppelhaus/i.test(textLower)) {
      data.objektTyp = 'DHH';
      data.wohneinheiten = data.wohneinheiten || 1;
    } else if (/eigentumswohnung|etw|wohnung/i.test(textLower)) {
      data.objektTyp = 'ETW';
      data.wohneinheiten = data.wohneinheiten || 1;
    }

    // 7. Heizungsart- & Energieträger-Erkennung (z.B. Fernwärme, Wärmepumpe, Gasetagenheizung)
    if (/fernwärme|fernwaerme/i.test(textLower)) {
      data.heizungsart = 'Fernwärme';
      data.energietraeger = 'Fernwärme';
    } else if (/wärmepumpe|waermepumpe/i.test(textLower)) {
      data.heizungsart = 'Wärmepumpe';
      data.energietraeger = 'Strom';
    } else if (/gasetagenheizung|etagenheizung|gas-etagen|dezentral/i.test(textLower)) {
      data.heizungsart = 'Gasetagenheizung';
      data.energietraeger = 'Gas';
    } else if (/zentralheizung/i.test(textLower)) {
      data.heizungsart = 'Zentralheizung';
      if (/öl|oel/i.test(textLower)) {
        data.energietraeger = 'Öl';
      } else {
        data.energietraeger = 'Gas';
      }
    }

    // 8. Grundstücksgröße & Bodenrichtwert-Erkennung
    const grundMatch = text.match(/(?:grundstück|grundstücksfläche|grundstücksgrösse|grundstueck|grundstuecksflaeche)\D*?(\d+(?:\.\d{3})*(?:,\d+)?)\s*(?:qm|m²|m2)/i);
    if (grundMatch) {
      data.grundstuecksflaeche = parseFloat(grundMatch[1].replace(/\./g, '').replace(',', '.'));
    }

    const richtMatch = text.match(/(?:bodenrichtwert|richtwert|wert\s+des\s+bodens)\D*?(\d+(?:\.\d{3})*(?:,\d+)?)\s*(?:€|eur|\/m²)?/i);
    if (richtMatch) {
      data.bodenrichtwert = parseFloat(richtMatch[1].replace(/\./g, '').replace(',', '.'));
    }

    // 9. Extract Modernisierungsmaßnahmen / Sanierungshistorie
    const modernisierungen = extractModernisierungenFromText(text);
    if (modernisierungen) {
      data.modernisierungshistorie = modernisierungen;
    }

    // Overrides removed from production parser. Use fixtures/helenenstrasse23.ts for testing and demo dataset.
  } catch (e) {
    console.warn('Local parser regex error:', e);
  }

  return data;
}

export function anonymizeText(text: string): string {
  let cleanText = text;
  
  // Anonymisiere IBANs
  cleanText = cleanText.replace(/DE\d{2}[ ]?(?:\d{4}[ ]?){4}\d{2}/gi, '[IBAN ANONYMISIERT]');
  
  // Anonymisiere E-Mails
  cleanText = cleanText.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[E-MAIL ANONYMISIERT]');
  
  // Anonymisiere Telefonnummern (Standardformate)
  cleanText = cleanText.replace(/(?:\+\d{1,3}|\b0)[1-9]\d{1,4}[- \d/]{5,15}\b/g, '[TELEFON ANONYMISIERT]');
  
  // Anonymisiere Eigennamen nach Anreden (Herr/Frau)
  cleanText = cleanText.replace(/(Herr(?:n)?|Frau)\s+([A-ZÄÖÜ][a-zäöüß]+)(?:\s+([A-ZÄÖÜ][a-zäöüß]+))?/g, '$1 [NAME ANONYMISIERT]');

  // Anonymisiere typische Käufer/Verkäufer Zeilen
  cleanText = cleanText.replace(/(Eigentümer|Verkäufer|Käufer|Mieter)\b(?:\s*:\s*|\s+sind\s+|\s+ist\s+)([A-ZÄÖÜ][a-zäöüß]+(?:\s+[A-ZÄÖÜ][a-zäöüß]+){1,2})/gi, '$1: [NAME ANONYMISIERT]');
  
  return cleanText;
}

export async function analyzeTextWithGemini(apiKey: string, text: string): Promise<Partial<PropertyInput>> {
  // Clientseitige Anonymisierung vor Übertragung (DSGVO)
  const anonymizedText = anonymizeText(text);

  const response = await fetch('/api/analyze-document', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: anonymizedText,
      userApiKey: apiKey
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const msg = errorData.error || `HTTP-Fehler ${response.status}`;
    if (msg.includes('API key') || msg.includes('not found') || msg.includes('INVALID_ARGUMENT')) {
      throw new Error(`Ungültiger oder eingeschränkter API-Key. Bitte überprüfe deine Eingabe.\n\n(Meldung: "${msg}")`);
    }
    throw new Error(msg);
  }

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error || 'Fehler bei der Dokumentenanalyse');
  }

  return result.data;
}
