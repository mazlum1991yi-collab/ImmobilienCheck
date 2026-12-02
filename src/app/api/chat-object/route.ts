import { NextResponse } from 'next/server';
import { buildDeterministicChatReply, ObjectChatRequest } from '@/utils/chatObject';

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as ObjectChatRequest;

    if (!payload?.question || typeof payload.question !== 'string') {
      return NextResponse.json({ success: false, error: 'Bitte eine Frage eingeben.' }, { status: 400 });
    }

    const fallback = buildDeterministicChatReply(payload);
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ success: true, ...fallback });
    }

    try {
      const docSummary = (payload.documents || [])
        .slice(0, 15)
        .map((d) => `- ${d.filename} (${d.detectedType}, Risiko: ${d.riskLevel}): ${(d.riskFindings || d.findings || []).join('; ')}`)
        .join('\n');

      const prompt = `Du bist ImmoKenner, ein klarer, verstaendlicher Immobilien-Pruefer fuer deutsche Kaeufer und Anleger.
Antworte auf Deutsch, praezise, ohne Marketing-Floskeln, in maximal 4 Saetzen. Nenne immer eine konkrete Fundstelle/Quelle als kurzes Label (z. B. "Finanzen · Kredit" oder "Protokolle 2025 · TOP 4").

Kontext:
- Perspektive: ${payload.mode === 'owner' ? 'Eigennutzer (selbst einziehen)' : 'Kapitalanleger (vermieten)'}
- Adresse: ${payload.property.adresse || 'Unbekannt'}
- Kaufpreis: ${payload.property.kaufpreis} EUR, Flaeche: ${payload.property.flaeche} m2, Baujahr: ${payload.property.baujahr}
- Eigenkapital: ${payload.property.eigenkapital} EUR, Zins: ${payload.property.zins} %, Tilgung: ${payload.property.tilgung} %
- Kaufnebenkosten: ${Math.round(payload.calculations.kaufnebenkosten)} EUR, Monatsrate: ${Math.round(payload.calculations.rateMonatlich)} EUR
- Nettorendite: ${payload.calculations.nettorendite.toFixed(2)} %, Cashflow nach Steuer: ${Math.round(payload.calculations.cashflowAfterTax)} EUR/mtl., Restschuld nach Haltedauer: ${Math.round(payload.calculations.restschuldExit)} EUR
- Unterlagen:
${docSummary || 'Keine Dokumente hochgeladen'}

Frage des Nutzers: "${payload.question}"

Antworte als JSON:
{"answer": "...", "source": "..."}`;

      const res = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );

      if (res.ok) {
        const result = await res.json();
        const raw = result.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
        const parsed = JSON.parse(raw);
        if (parsed?.answer) {
          return NextResponse.json({
            success: true,
            answer: parsed.answer,
            source: parsed.source || 'Objektakte · KI-Auswertung',
            usedAi: true,
          });
        }
      }
    } catch {
      // Fall back cleanly to deterministic response if AI fails
    }

    return NextResponse.json({ success: true, ...fallback });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Anfrage fehlgeschlagen.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
