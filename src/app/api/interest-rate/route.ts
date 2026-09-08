import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const res = await fetch('https://www.interhyp.de/zinsen/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      next: { revalidate: 3600 } // Cache auf Edge-Level für 1 Stunde, um Rate-Limits zu vermeiden
    });
    
    if (!res.ok) {
      return NextResponse.json({ success: false, error: 'Failed to fetch Interhyp' }, { status: 502 });
    }
    
    const text = await res.text();
    // Extrahiere alle Prozentangaben, die in <p>-Tags stehen
    const matches = [...text.matchAll(/<p[^>]*?>\s*?(\d[.,]\d{2})\s*?%/g)].map(m => m[1]);
    
    if (matches.length >= 5) {
      // Bestzins 10 Jahre (Index 1)
      const bestzins10y = parseFloat(matches[1].replace(',', '.'));
      // Richtzins 10 Jahre (Index 4)
      const richtzins10y = parseFloat(matches[4].replace(',', '.'));
      
      return NextResponse.json({
        success: true,
        bestzins10y: bestzins10y || 3.87,
        richtzins10y: richtzins10y || 4.13,
        timestamp: new Date().toISOString()
      });
    }
    
    // Fallback falls sich das HTML-Format geändert hat
    return NextResponse.json({
      success: true,
      bestzins10y: 3.87,
      richtzins10y: 4.13,
      note: 'HTML format changed, using stable fallbacks'
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
