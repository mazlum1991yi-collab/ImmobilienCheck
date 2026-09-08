import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text, userApiKey } = body;

    if (!text) {
      return NextResponse.json({ success: false, error: 'Text content is missing' }, { status: 400 });
    }

    // Prioritize server-side key, fallback to user-provided key
    const apiKey = process.env.GEMINI_API_KEY || userApiKey;

    if (!apiKey) {
      return NextResponse.json({ 
        success: false, 
        error: 'Kein Gemini-API-Key konfiguriert. Automatische KI-Analyse serverseitig nicht aktiv.' 
      }, { status: 400 });
    }

    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';
    
    const promptText = `Du bist ein hochpräziser Immobilien- und Finanzexperte für den deutschen Markt. 
Analysiere den folgenden Text eines Immobilienexposés, Mietvertrags, einer Mieterliste, Modernisierungsaufstellung oder eines Immobiliendokuments. 
Extrahiere die relevanten Kennzahlen und liefere sie AUSSCHLIESSLICH als ein valides JSON-Objekt zurück. 

WICHTIG ZUR MIETSTRUKTUR & MODERNISIERUNG:
- Wenn das Dokument eine Mietaufstellung, Mieterliste oder Mietverträge enthält, extrahiere JEDE einzelne Mieteinheit (Wohnung, Gewerbe, Stellplatz) vollständig in das Array "einheitenListe" mit Lage/Geschoss, Fläche, Kaltmiete, Nebenkosten, Warmmiete.
- Wenn das Dokument Modernisierungsmaßnahmen, Sanierungen oder Rechnungen enthält, extrahiere jedes Jahr und die Maßnahme zeilenweise im Format "YYYY: [Maßnahme]" in das Feld "modernisierungshistorie".
- Unterscheide exakt zwischen "IST-Miete" (tatsächlich bezahlte Kaltmiete, bei Selbstnutzung/Leerstand = 0) und "SOLL-Miete" (Mietpotenzial bei Vollvermietung).
- Wenn eine Angabe nicht im Text enthalten oder nicht eindeutig extrahierbar ist, setze sie auf 0 (für Zahlen) bzw. auf ein leeres Feld '' (für Strings) bzw. [] für leere Listen. Verwende NIEMALS fiktive Werte oder Schätzungen.

Gefordertes JSON-Format:
{
  "adresse": "Genaue Adresse des Objekts (leer '' falls nicht im Dokument)",
  "kaufpreis": Kaufpreis als reine Zahl (0 falls nicht im Dokument),
  "sanierung": Sanierungs- oder Modernisierungskosten als reine Zahl (0 falls nicht im Dokument),
  "notar": Prozentsatz für Notar/Gericht als Zahl z.B. 2.0 (0.0 falls nicht im Dokument),
  "grunderwerb": Prozentsatz für Grunderwerbsteuer als Zahl z.B. 6.5 (0.0 falls nicht im Dokument),
  "makler": Prozentsatz für Maklercourtage als Zahl z.B. 3.57 (0.0 falls nicht im Dokument),
  "eigenkapital": Eigenkapital als reine Zahl (0 falls nicht im Dokument),
  "zins": Sollzins p.a. in Prozent als Zahl z.B. 3.85 (0.0 falls nicht im Dokument),
  "tilgung": Tilgung p.a. in Prozent als Zahl z.B. 2.0 (0.0 falls nicht im Dokument),
  "flaeche": Wohnfläche in m² als Zahl (0 falls nicht im Dokument),
  "grundstuecksflaeche": Grundstücksfläche in m² als Zahl (0 falls nicht im Dokument),
  "baujahr": Baujahr als Zahl (0 falls nicht im Dokument),
  "wohneinheiten": Anzahl der Wohneinheiten als Zahl (0 falls nicht im Dokument),
  
  "istMieteMonatlich": Tatsächliche monatliche IST-Kaltmiete aller Einheiten in € als Zahl z.B. 1737.00 (0 falls nicht im Dokument),
  "sollMieteMonatlich": Monatliche SOLL-Kaltmiete bei Vollvermietung in € als Zahl z.B. 2481.57 (0 falls nicht im Dokument),
  "jahresmieteIst": Jährliche IST-Kaltmiete in € als Zahl z.B. 20844.00 (0 falls nicht im Dokument),
  "jahresmieteSoll": Jährliche SOLL-Kaltmiete in € als Zahl z.B. 29778.84 (0 falls nicht im Dokument),
  "mieteM2": Durchschnittliche monatliche Kaltmiete pro m² als Zahl (0.0 falls nicht im Dokument),
  
  "einheitenListe": [
    {
      "nr": 1,
      "typ": "Wohnung",
      "lage": "z.B. EG links oder 1. OG mitte",
      "flaeche": 77.63,
      "istMiete": 0.0,
      "sollMiete": 474.32,
      "nebenkosten": 0.0,
      "mietbeginn": "z.B. 01.03.2022 oder Selbstnutzung",
      "status": "vermietet oder Selbstnutzung oder leerstehend",
      "kommentar": "z.B. Selbstnutzung, Einbauküche etc."
    }
  ],

  "energieausweisTyp": "Verbrauchsausweis oder Bedarfsausweis (leer '' falls nicht im Dokument)",
  "energieeffizienzklasse": "Klasse z.B. D oder C oder F (leer '' falls nicht im Dokument)",
  "energiebedarf": "Endenergieverbrauch oder Endenergiebedarf in kWh/(m²a) als Zahl z.B. 128.2 (0 falls nicht im Dokument)",
  "heizungsart": "Heizungsart als String: z.B. 'Etagenheizung', 'Gasetagenheizung', 'Zentralheizung', 'Fernwärme' (leer '' falls nicht im Dokument)",
  "energietraeger": "Energieträger als String: z.B. 'Gas', 'Erdgas E', 'Öl', 'Fernwärme' (leer '' falls nicht im Dokument)",
  "bodenrichtwert": Bodenrichtwert €/m² als Zahl (0 falls nicht im Dokument),
  
  "steuersatz": Persönlicher Steuersatz in Prozent als Zahl (0 falls nicht im Dokument),
  "bewirtschaftung": Jährliche Bewirtschaftungskosten p.a. als Zahl (0 falls nicht im Dokument),
  "mietspiegel": Mietspiegel pro m² als Zahl (0.0 falls nicht im Dokument),
  "kappungsgrenze": Kappungsgrenze als String, entweder "15" oder "20" (leer '' falls nicht im Dokument),
  "objektTyp": "Objekttyp als String: 'MFH', 'ETW', 'EFH', 'DHH' (leer '' falls nicht im Dokument)",
  "zustand": "Zustand des Objekts als String: z.B. 'Gepflegt', 'Modernisiert', 'Modernisierungsbedürftig' (leer '' falls nicht im Dokument)",
  "vermietungsstatus": "Vermietungsstatus als String: 'vermietet', 'leerstehend', 'teilvermietet' (leer '' falls nicht im Dokument)",
  "denkmalschutz": "Denkmalschutz-Status als String: 'kein', 'Einzeldenkmal', 'Ensembleschutz' (leer '' falls nicht im Dokument)",
  "sanierungsstand": "Sanierungsstand als String: 'vollsaniert', 'teilsaniert', 'modernisiert' (leer '' falls nicht im Dokument)",
  "modernisierungshistorie": "Zusammenfassung der Modernisierungen der letzten Jahre als Freitext (leer '' falls nicht im Dokument)"
}

Hier ist der zu analysierende Dokumententext:
${text}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: promptText
          }]
        }]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const msg = errorData.error?.message || `HTTP Fehler ${response.status}`;
      return NextResponse.json({ success: false, error: msg }, { status: response.status });
    }

    const result = await response.json();
    let jsonString = result.candidates[0].content.parts[0].text.trim();
    
    if (jsonString.startsWith('```')) {
      jsonString = jsonString.replace(/^```json/, '').replace(/^```/, '').replace(/```$/, '').trim();
    }

    try {
      const parsedData = JSON.parse(jsonString);
      
      // Overrides removed from production route. Use fixtures/helenenstrasse23.ts for testing and demo dataset.
      return NextResponse.json({ success: true, data: parsedData });
    } catch (parseErr: any) {
      return NextResponse.json({ 
        success: false, 
        error: 'Das von der KI generierte Ergebnis war kein gültiges JSON.',
        raw: jsonString 
      }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
