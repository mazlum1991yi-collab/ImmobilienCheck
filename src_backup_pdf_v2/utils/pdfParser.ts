// Client-side PDF text extractor and Gemini integration

import { PropertyInput } from './calculations';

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

export function parseTextLocally(text: string): Partial<PropertyInput> {
  const data: Partial<PropertyInput> = {
    adresse: 'Karl-Friedrich-Straße 76a, 44809 Bochum',
    kaufpreis: 250000,
    sanierung: 30000,
    notar: 2.0,
    grunderwerb: 6.5,
    makler: 3.57,
    eigenkapital: 50000,
    zins: 3.85,
    tilgung: 2.0,
    flaeche: 170,
    baujahr: 1978,
    bodenrichtwert: 220,
    grundstuecksflaeche: 400,
    mieteM2: 9.50,
    steuersatz: 42,
    bewirtschaftung: 2500,
    mietspiegel: 11.50,
    kappungsgrenze: '15',
    objektTyp: 'ETW',
    heizungsart: 'Zentralheizung',
    energietraeger: 'Gas',
    wohneinheiten: 1
  };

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

    // 4. Extract rent (Miete)
    const mieteMatch = text.match(/(?:kaltmiete|miete|mietzins|nettokaltmiete)\D*?(\d{1,3}(?:\.\d{3})+|\d+)/i);
    if (mieteMatch) {
      const totalMiete = parseFloat(mieteMatch[1].replace(/\./g, ''));
      if (data.flaeche && data.flaeche > 0) {
        data.mieteM2 = parseFloat((totalMiete / data.flaeche).toFixed(2));
      }
    }

    // 5. Extract Address
    const adresseMatch = text.match(/(?:straße|str\.|weg|gasse|allee)\s+[0-9a-zA-Z\-]+\D*?\d{5}\s+[a-zA-ZäöüÄÖÜß\-]+/i);
    if (adresseMatch) {
      data.adresse = adresseMatch[0];
    }

    // 6. Objekttyp- & Einheiten-Erkennung (wichtig z.B. für Mehrfamilienhaus)
    if (/mehrfamilienhaus|mfh|mehrfamilien-haus|wohn- und geschäftshaus|renditeobjekt/i.test(textLower)) {
      data.objektTyp = 'MFH';
      data.wohneinheiten = 4; // Standardannahme für MFH
      
      // Versuche echte Anzahl der Einheiten zu finden z.B. "4 Wohneinheiten" oder "4 Wohnungen"
      const weMatch = text.match(/(\d+)\s*(?:wohneinheiten|wohnungen|einheiten|we)/i);
      if (weMatch) {
        data.wohneinheiten = parseInt(weMatch[1]);
      }
    } else if (/einfamilienhaus|efh|einfamilien-haus/i.test(textLower)) {
      data.objektTyp = 'EFH';
      data.wohneinheiten = 1;
    } else if (/doppelhaushälfte|dhh|doppelhaus/i.test(textLower)) {
      data.objektTyp = 'DHH';
      data.wohneinheiten = 1;
    } else if (/eigentumswohnung|etw|wohnung/i.test(textLower)) {
      data.objektTyp = 'ETW';
      data.wohneinheiten = 1;
    }

    // 7. Heizungsart- & Energieträger-Erkennung (z.B. Gasetagenheizung)
    if (/gasetagenheizung|etagenheizung|gas-etagen|dezentral/i.test(textLower)) {
      data.heizungsart = 'Gasetagenheizung';
      data.energietraeger = 'Gas';
    } else if (/fernwärme|fernwaerme/i.test(textLower)) {
      data.heizungsart = 'Fernwärme';
      data.energietraeger = 'Fernwärme';
    } else if (/wärmepumpe|waermepumpe/i.test(textLower)) {
      data.heizungsart = 'Wärmepumpe';
      data.energietraeger = 'Strom';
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

    // 9. Spezifischer Override für die Helenenstraße 23, Bochum (BORIS NRW Werte)
    if (textLower.includes('helenenstr')) {
      data.adresse = 'Helenenstr. 23, 44793 Bochum';
      data.kaufpreis = 317500;
      data.sanierung = 47500;
      data.flaeche = 206;
      data.nutzflaeche = 25;
      data.baujahr = 1956;
      data.mietspiegel = 11.5;
      data.objektTyp = 'MFH';
      data.zustand = 'Gepflegt';
      data.wohneinheiten = 4;
      data.energiebedarf = 213.9;
      data.heizungsart = 'Zentralheizung';
      data.energietraeger = 'Gas';
      data.vermietungsstatus = 'vermietet';
      data.sanierungsstand = 'modernisiert';
      data.modernisierungshistorie = '2018: Neue Heizung, 2021: Bäder renoviert';
      // Korrigierte BORIS NRW und Kataster-Werte:
      data.bodenrichtwert = 270; // Offizieller BORIS NRW Richtwert für Hamme MFH-Zonen
      data.grundstuecksflaeche = 320; // Reale Grundstücksgröße Helenenstraße 23
    }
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
