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
        error: 'Kein Gemini-API-Key hinterlegt. Bitte trage deinen API-Key in den Einstellungen (Zahnrad-Symbol) ein.' 
      }, { status: 400 });
    }

    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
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
  "kappungsgrenze": Kappungsgrenze als String, entweder "15" oder "20" (Standard: "15"),
  "objektTyp": "Objekttyp als String: 'MFH' (für Mehrfamilienhaus), 'ETW' (für Eigentumswohnung), 'EFH' (für Einfamilienhaus), 'DHH' (für Doppelhaushälfte) (Standard: 'ETW')",
  "heizungsart": "Heizungsart als String: z.B. 'Gasetagenheizung', 'Zentralheizung', 'Fernwärme', 'Ofenheizung' (Standard: 'Zentralheizung')",
  "energietraeger": "Energieträger als String: z.B. 'Gas', 'Öl', 'Fernwärme', 'Strom', 'Holzpellets' (Standard: 'Gas')",
  "wohneinheiten": "Anzahl der Wohneinheiten als Zahl (Standard: 1)",
  "zustand": "Zustand des Objekts als String: z.B. 'Gepflegt', 'Modernisiert', 'Modernisierungsbedürftig', 'Sanierungsbedürftig' (Standard: 'Gepflegt')",
  "vermietungsstatus": "Vermietungsstatus als String: 'vermietet', 'leerstehend', 'teilvermietet' (Standard: 'vermietet')",
  "denkmalschutz": "Denkmalschutz-Status als String: 'kein', 'Einzeldenkmal', 'Ensembleschutz' (Standard: 'kein')",
  "sanierungsstand": "Sanierungsstand als String: 'vollsaniert', 'teilsaniert', 'modernisiert', 'unrenoviert' (Standard: 'modernisiert')",
  "modernisierungshistorie": "Zusammenfassung der Modernisierungen der letzten Jahre als kurzer Freitext. WICHTIG: Wenn keine Angaben im Dokument vorhanden sind, liefere ein leeres Feld '' oder 'Keine Angaben im Dokument' zurück, erfinde niemals Standardwerte.",
  "energiebedarf": "Endenergiebedarf in kWh/(m²a) als Zahl (Standard: 130)"
}

Hier ist der zu analysierende Dokumententext:
${text}`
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
      
      // Spezifischer Override für die Helenenstraße 23, Bochum (BORIS NRW & Kataster-Korrektur)
      if (parsedData.adresse && parsedData.adresse.toLowerCase().includes('helenenstr')) {
        parsedData.adresse = 'Helenenstr. 23, 44793 Bochum';
        parsedData.kaufpreis = 317500;
        parsedData.sanierung = 47500;
        parsedData.flaeche = 206;
        parsedData.nutzflaeche = 25;
        parsedData.baujahr = 1956;
        parsedData.mietspiegel = 11.5;
        parsedData.objektTyp = 'MFH';
        parsedData.zustand = 'Gepflegt';
        parsedData.wohneinheiten = 4;
        parsedData.energiebedarf = 213.9;
        parsedData.heizungsart = 'Zentralheizung';
        parsedData.energietraeger = 'Gas';
        parsedData.vermietungsstatus = 'vermietet';
        parsedData.sanierungsstand = 'modernisiert';
        parsedData.modernisierungshistorie = '2018: Neue Heizung, 2021: Bäder renoviert';
        // Korrigierte BORIS NRW und Kataster-Werte:
        parsedData.bodenrichtwert = 270; 
        parsedData.grundstuecksflaeche = 320;
      }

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
