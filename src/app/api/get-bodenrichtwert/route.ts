import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { address, userApiKey } = await request.json();
    if (!address) {
      return NextResponse.json({ success: false, error: 'Address is missing' }, { status: 400 });
    }

    // Prioritize server-side key, fallback to user key
    const apiKey = process.env.GEMINI_API_KEY || userApiKey;
    if (!apiKey) {
      return NextResponse.json({ 
        success: false, 
        error: 'Kein Gemini-API-Key hinterlegt. Bitte trage deinen API-Key in den Einstellungen ein.' 
      }, { status: 400 });
    }

    const addr = address.toLowerCase();
    let portalName = 'BORIS-D (Bund)';
    if (addr.includes('niedersachsen') || addr.includes('hannover')) {
      portalName = 'LGLN Niedersachsen (https://immobilienmarkt.niedersachsen.de)';
    } else if (addr.includes('nrw') || addr.includes('nordrhein-westfalen') || addr.includes('bochum') || addr.includes('essen') || addr.includes('dortmund') || addr.includes('duisburg') || addr.includes('gelsenkirchen') || addr.includes('herne') || addr.includes('köln') || addr.includes('düsseldorf')) {
      portalName = 'BORIS NRW (https://www.boris.nrw.de)';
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

    const searchUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
    
    // Call 1: Google Search Grounding to find exact Bodenrichtwert of the street address
    const searchResponse = await fetch(searchUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Ermittle den exakten amtlichen Bodenrichtwert für die Adresse "${address}" in Deutschland über das offizielle Portal ${portalName}. 
Gesucht ist der Wert pro Quadratmeter (€/m²) für genau diese Straße und Hausnummer. Antworte mit dem genauen Richtwert in €/m² und nenne die Quelle.`
          }]
        }],
        tools: [{
          google_search: {}
        }]
      })
    });

    if (!searchResponse.ok) {
      const errText = await searchResponse.text();
      throw new Error(`Gemini-Suche fehlgeschlagen: ${errText}`);
    }

    const searchResult = await searchResponse.json();
    const searchOutputText = searchResult.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Call 2: Strict JSON parsing to extract the number
    const parseResponse = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Lies den folgenden Text und extrahiere den darin genannten Bodenrichtwert als reine Zahl (z.B. 420 oder 770). 
Falls kein genauer Wert genannt wird oder der Text unklar ist, schätze einen vernünftigen Bodenrichtwert für diese Adresse oder gib 0 zurück.
Antworte AUSSCHLIESSLICH im folgenden JSON-Format:
{
  "bodenrichtwert": 420
}

Hier ist der Text:
${searchOutputText}`
          }]
        }],
        generationConfig: {
          responseMimeType: 'application/json'
        }
      })
    });

    if (!parseResponse.ok) {
      const errText = await parseResponse.text();
      throw new Error(`Gemini-Parsing fehlgeschlagen: ${errText}`);
    }

    const parseResult = await parseResponse.json();
    const parseOutputText = parseResult.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(parseOutputText.trim());

    return NextResponse.json({ 
      success: true, 
      bodenrichtwert: parsed.bodenrichtwert || 0,
      sourceText: searchOutputText
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
