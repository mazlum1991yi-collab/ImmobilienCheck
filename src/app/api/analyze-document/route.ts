import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ success: false, error: 'Dokumententext fehlt.' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'Die serverseitige KI-Dokumentenanalyse ist derzeit nicht aktiv.',
          fallback: true,
        },
        { status: 501 }
      );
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
  "kaufpreis": 0,
  "sanierung": 0,
  "notar": 0.0,
  "grunderwerb": 0.0,
  "makler": 0.0,
  "eigenkapital": 0,
  "zins": 0.0,
  "tilgung": 0.0,
  "flaeche": 0,
  "grundstuecksflaeche": 0,
  "baujahr": 0,
  "wohneinheiten": 0,
  "istMieteMonatlich": 0.0,
  "sollMieteMonatlich": 0.0,
  "jahresmieteIst": 0.0,
  "jahresmieteSoll": 0.0,
  "mieteM2": 0.0,
  "einheitenListe": [],
  "energieausweisTyp": "",
  "energieeffizienzklasse": "",
  "energiebedarf": 0.0,
  "heizungsart": "",
  "energietraeger": "",
  "bodenrichtwert": 0,
  "steuersatz": 0,
  "bewirtschaftung": 0,
  "mietspiegel": 0.0,
  "kappungsgrenze": "",
  "objektTyp": "",
  "zustand": "",
  "vermietungsstatus": "",
  "denkmalschutz": "",
  "sanierungsstand": "",
  "modernisierungshistorie": ""
}

Hier ist der zu analysierende Dokumententext:
${text.slice(0, 45000)}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const msg = errorData.error?.message || `HTTP-Fehler ${response.status}`;
      return NextResponse.json({ success: false, error: msg }, { status: response.status });
    }

    const result = await response.json();
    let jsonString = result.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '{}';

    if (jsonString.startsWith('```')) {
      jsonString = jsonString.replace(/^```json/, '').replace(/^```/, '').replace(/```$/, '').trim();
    }

    const parsedData = JSON.parse(jsonString);
    return NextResponse.json({ success: true, data: parsedData });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unbekannter Serverfehler';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
