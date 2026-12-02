import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { address } = await request.json();
    if (!address || typeof address !== 'string') {
      return NextResponse.json({ success: false, error: 'Adresse fehlt.' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'Die automatische Bodenrichtwert-Abfrage steht derzeit serverseitig nicht zur Verfügung. Bitte trage den Wert manuell aus BORIS ein.',
        },
        { status: 503 }
      );
    }

    const addr = address.toLowerCase();
    let portalName = 'BORIS-D (Bund)';
    if (addr.includes('niedersachsen') || addr.includes('hannover')) {
      portalName = 'LGLN Niedersachsen (immobilienmarkt.niedersachsen.de)';
    } else if (/nrw|nordrhein-westfalen|bochum|essen|dortmund|duisburg|gelsenkirchen|herne|köln|düsseldorf/.test(addr)) {
      portalName = 'BORIS.NRW (boris.nrw.de)';
    } else if (addr.includes('bayern') || addr.includes('münchen')) {
      portalName = 'BORIS Bayern';
    } else if (addr.includes('berlin')) {
      portalName = 'BORIS Berlin';
    } else if (addr.includes('hamburg')) {
      portalName = 'BORIS Hamburg';
    } else if (addr.includes('hessen') || addr.includes('frankfurt')) {
      portalName = 'BORIS Hessen';
    } else if (addr.includes('baden-württemberg') || addr.includes('stuttgart')) {
      portalName = 'BORIS BW';
    }

    const modelUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';

    const searchResponse = await fetch(modelUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Ermittle den amtlichen Bodenrichtwert für die Adresse "${address}" in Deutschland über ${portalName}. Gesucht ist der Wert in €/m². Antworte präzise mit Zahlenwert und Quelle.`,
              },
            ],
          },
        ],
        tools: [{ google_search: {} }],
      }),
    });

    if (!searchResponse.ok) {
      const errText = await searchResponse.text();
      return NextResponse.json({ success: false, error: `Suche fehlgeschlagen: ${errText}` }, { status: 502 });
    }

    const searchResult = await searchResponse.json();
    const searchOutputText = searchResult.candidates?.[0]?.content?.parts?.[0]?.text || '';

    const parseResponse = await fetch(modelUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Extrahiere aus dem folgenden Text den Bodenrichtwert als reine Zahl (z.B. 410). Falls unklar, gib 0 zurück. Antworte ausschließlich als JSON {"bodenrichtwert": 0}.\n\nText:\n${searchOutputText}`,
              },
            ],
          },
        ],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });

    if (!parseResponse.ok) {
      return NextResponse.json({ success: true, bodenrichtwert: 0, sourceText: searchOutputText });
    }

    const parseResult = await parseResponse.json();
    const parseOutputText = parseResult.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(parseOutputText.trim());

    return NextResponse.json({
      success: true,
      bodenrichtwert: Number(parsed.bodenrichtwert) || 0,
      sourceText: searchOutputText,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Serverfehler';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
