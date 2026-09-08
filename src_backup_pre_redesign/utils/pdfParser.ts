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
  };

  try {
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
  } catch (e) {
    console.warn('Local parser regex error:', e);
  }

  return data;
}

export async function analyzeTextWithGemini(apiKey: string, text: string): Promise<Partial<PropertyInput>> {
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
  
  const response = await fetch(`${url}?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: `Du bist ein hochpräziser Immobilien- und Finanzexperte für den deutschen Markt. 
Analysiere den folgenden Text eines Immobilienexposés, Mietvertrags oder Dokuments. 
Extrahiere die relevanten Kennzahlen und liefere sie AUSSCHLIESSLICH als ein valides JSON-Objekt zurück. 
Wenn eine Zahl nicht im Text enthalten ist, schätze einen sinnvollen Markt-Standardwert für Bochum oder lass den aktuellen Standardwert (in Klammern angegeben).

Gefordertes JSON-Format:
{
  "adresse": "Genaue Adresse des Objekts (Standard: 'Karl-Friedrich-Straße 76a, 44809 Bochum')",
  "kaufpreis": Kaufpreis als reine Zahl (Standard: 250000),
  "sanierung": Sanierungs- oder Modernisierungskosten als reine Zahl (Standard: 30000),
  "notar": Prozentsatz für Notar/Gericht als Zahl z.B. 2.0 (Standard: 2.0),
  "grunderwerb": Prozentsatz für Grunderwerbsteuer als Zahl z.B. 6.5 (Standard: 6.5),
  "makler": Prozentsatz für Maklercourtage als Zahl z.B. 3.57 (Standard: 3.57),
  "eigenkapital": Eigenkapital als reine Zahl (Standard: 50000),
  "zins": Sollzins p.a. in Prozent als Zahl z.B. 3.85 (Standard: 3.85),
  "tilgung": Tilgung p.a. in Prozent als Zahl z.B. 2.0 (Standard: 2.0),
  "flaeche": Wohnfläche in m² als Zahl (Standard: 170),
  "baujahr": Baujahr als Zahl (Standard: 1978),
  "bodenrichtwert": Bodenrichtwert €/m² als Zahl (Standard: 220),
  "grundstuecksflaeche": Grundstücksfläche in m² als Zahl (Standard: 400),
  "mieteM2": Kaltmiete pro m² als Zahl z.B. 9.50 (Standard: 9.50),
  "steuersatz": Persönlicher Steuersatz in Prozent als Zahl (Standard: 42),
  "bewirtschaftung": Jährliche Bewirtschaftungskosten p.a. als Zahl (Standard: 2500),
  "mietspiegel": Mietspiegel pro m² als Zahl (Standard: 11.50),
  "kappungsgrenze": Kappungsgrenze als String, entweder "15" oder "20" (Standard: "15")
}

Hier ist der zu analysierende Dokumententext:
${text}`
        }]
      }]
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const msg = errorData.error?.message || '';
    if (msg.includes('API key') || msg.includes('not found')) {
      throw new Error('Ungültiger oder eingeschränkter API-Key. Bitte überprüfe deine Eingabe.');
    }
    throw new Error(msg || `HTTP error ${response.status}`);
  }

  const result = await response.json();
  let jsonString = result.candidates[0].content.parts[0].text.trim();
  
  if (jsonString.startsWith('```')) {
    jsonString = jsonString.replace(/^```json/, '').replace(/^```/, '').replace(/```$/, '').trim();
  }
  
  return JSON.parse(jsonString);
}
