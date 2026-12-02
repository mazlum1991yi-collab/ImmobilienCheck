import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const res = await fetch('https://www.interhyp.de/zinsen/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json({
        success: true,
        bestzins10y: 3.85,
        richtzins10y: 4.10,
        note: 'Fallback values used',
      });
    }

    const text = await res.text();
    const matches = [...text.matchAll(/<p[^>]*?>\s*?(\d[.,]\d{2})\s*?%/g)].map((m) => m[1]);

    if (matches.length >= 5) {
      const bestzins10y = parseFloat(matches[1].replace(',', '.')) || 3.85;
      const richtzins10y = parseFloat(matches[4].replace(',', '.')) || 4.10;
      return NextResponse.json({
        success: true,
        bestzins10y,
        richtzins10y,
        timestamp: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      success: true,
      bestzins10y: 3.85,
      richtzins10y: 4.10,
      note: 'Fallback values used',
    });
  } catch {
    return NextResponse.json({
      success: true,
      bestzins10y: 3.85,
      richtzins10y: 4.10,
      note: 'Fallback values used',
    });
  }
}
