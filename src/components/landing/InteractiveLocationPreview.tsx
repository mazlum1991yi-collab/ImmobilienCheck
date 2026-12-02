'use client';

import React, { useMemo, useState } from 'react';
import { ScoreRing } from '@/components/ScoreRing';

type PoiCat = 'all' | 'shop' | 'oepnv' | 'kita' | 'school' | 'doc' | 'pha' | 'park';

interface PoiItem {
  id: string;
  cat: Exclude<PoiCat, 'all'>;
  name: string;
  walkMin: number;
  distanceM: number;
  x: number;
  y: number;
}

const POIS: PoiItem[] = [
  { id: '1', cat: 'oepnv', name: 'U-Bahn Bochum Ehrenfeld (U35)', walkMin: 2, distanceM: 140, x: 185, y: 120 },
  { id: '2', cat: 'shop', name: 'REWE / Nahkauf Ehrenfeldstraße', walkMin: 3, distanceM: 240, x: 120, y: 165 },
  { id: '3', cat: 'kita', name: 'Städt. Kita Ehrenfeld', walkMin: 4, distanceM: 320, x: 245, y: 180 },
  { id: '4', cat: 'doc', name: 'Hausarztpraxis Dr. Weber', walkMin: 5, distanceM: 390, x: 215, y: 95 },
  { id: '5', cat: 'pha', name: 'Löwen-Apotheke am Ring', walkMin: 5, distanceM: 410, x: 145, y: 95 },
  { id: '6', cat: 'school', name: 'Grundschule Drusenbergschule', walkMin: 7, distanceM: 560, x: 95, y: 235 },
  { id: '7', cat: 'park', name: 'Rechener Park', walkMin: 8, distanceM: 640, x: 270, y: 245 },
];

const CATEGORIES: Array<{ id: PoiCat; label: string }> = [
  { id: 'all', label: 'Alle' },
  { id: 'shop', label: 'Supermarkt' },
  { id: 'oepnv', label: 'Bus & Bahn' },
  { id: 'kita', label: 'Kita' },
  { id: 'school', label: 'Schule' },
  { id: 'doc', label: 'Arzt' },
  { id: 'pha', label: 'Apotheke' },
  { id: 'park', label: 'Park' },
];

export function InteractiveLocationPreview() {
  const [cat, setCat] = useState<PoiCat>('all');

  const filtered = useMemo(
    () => (cat === 'all' ? POIS : POIS.filter((p) => p.cat === cat)),
    [cat]
  );

  return (
    <div className="editorial-card-elevated p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Visual Radius Map */}
      <div className="lg:col-span-6 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 flex flex-col items-center">
        <svg viewBox="0 0 340 300" className="w-full max-w-sm h-auto" aria-label="Umgebungskarte Bochum-Ehrenfeld">
          {/* Streets grid */}
          <line x1="20" y1="150" x2="320" y2="150" stroke="var(--border)" strokeWidth="2" />
          <line x1="170" y1="20" x2="170" y2="280" stroke="var(--border)" strokeWidth="2" />
          <line x1="50" y1="50" x2="290" y2="260" stroke="var(--border)" strokeWidth="1" strokeDasharray="4 4" />

          {/* 5 min & 10 min rings */}
          <circle cx="170" cy="150" r="65" fill="var(--accent-soft)" fillOpacity="0.45" stroke="var(--accent)" strokeOpacity="0.4" strokeDasharray="4 4" />
          <circle cx="170" cy="150" r="115" fill="none" stroke="var(--border)" strokeWidth="1.5" strokeDasharray="6 4" />
          <text x="176" y="92" fontSize="9" fill="var(--muted)">5 Min. zu Fuß</text>
          <text x="176" y="42" fontSize="9" fill="var(--muted)">10 Min. zu Fuß</text>

          {/* POIs */}
          {POIS.map((p) => {
            const visible = cat === 'all' || cat === p.cat;
            return (
              <g key={p.id} opacity={visible ? 1 : 0.18}>
                <circle cx={p.x} cy={p.y} r="7" fill="var(--card)" stroke="var(--accent)" strokeWidth="2" />
                <text x={p.x + 10} y={p.y + 3} fontSize="9" fill="var(--text)" fontWeight="600">
                  {p.walkMin}&apos;
                </text>
              </g>
            );
          })}

          {/* Center Pin */}
          <circle cx="170" cy="150" r="10" fill="var(--accent)" />
          <circle cx="170" cy="150" r="4" fill="#fff" />
        </svg>
        <p className="text-[11px] text-[var(--muted)] text-center mt-2">
          Beispieladresse Ehrenfeldstraße 18, Bochum · Ringe: 5 und 10 Minuten Gehweg.
        </p>
      </div>

      {/* Sidebar Info */}
      <div className="lg:col-span-6 space-y-4">
        <div className="flex items-center gap-4">
          <ScoreRing value={100} label="Lage-Score" size={64} tone="ok" />
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
              Alltag & Infrastruktur
            </span>
            <div className="text-xl font-bold text-[var(--ok)]">Sehr gute Infrastruktur</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                cat === c.id
                  ? 'bg-[var(--accent)] text-white dark:text-[#0F1419]'
                  : 'bg-[var(--bg-alt)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <ul className="divide-y divide-[var(--border)] text-xs">
          {filtered.map((item) => (
            <li key={item.id} className="py-2 flex items-center justify-between gap-2">
              <span className="font-medium text-[var(--text)]">{item.name}</span>
              <span className="font-num text-[var(--muted)] shrink-0">
                {item.walkMin} Min. ({item.distanceM} m)
              </span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-2 text-xs pt-1">
          <span className="px-2.5 py-1 rounded-md bg-[var(--ok-soft)] text-[var(--ok)] font-medium">
            Hochwasser: gering
          </span>
          <span className="px-2.5 py-1 rounded-md bg-[var(--warn-soft)] text-[var(--warn)] font-medium">
            Straßenlärm: mittel
          </span>
          <span className="px-2.5 py-1 rounded-md bg-[var(--bg-alt)] text-[var(--text)] font-medium">
            Bodenrichtwert: 410 €/m²
          </span>
        </div>
      </div>
    </div>
  );
}
