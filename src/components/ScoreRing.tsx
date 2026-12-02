'use client';

import React from 'react';

interface ScoreRingProps {
  value: number;
  label: string;
  sublabel?: string;
  size?: number;
  tone?: 'auto' | 'ok' | 'warn' | 'bad';
}

export function ScoreRing({
  value,
  label,
  sublabel,
  size = 72,
  tone = 'auto',
}: ScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const r = 29;
  const circumference = 2 * Math.PI * r; // ~182.21
  const dash = (clamped / 100) * circumference;

  const resolvedTone =
    tone !== 'auto'
      ? tone
      : clamped >= 70
      ? 'ok'
      : clamped >= 45
      ? 'warn'
      : 'bad';

  const strokeColor =
    resolvedTone === 'ok'
      ? 'var(--ok)'
      : resolvedTone === 'warn'
      ? 'var(--warn)'
      : 'var(--bad)';

  return (
    <div className="flex flex-col items-center text-center gap-1.5">
      <svg viewBox="0 0 72 72" width={size} height={size} aria-label={`${label}: ${clamped} von 100`}>
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="var(--border)"
          strokeWidth="6"
        />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${dash.toFixed(1)} ${circumference.toFixed(1)}`}
          transform="rotate(-90 36 36)"
          style={{ transition: 'stroke-dasharray 500ms ease' }}
        />
        <text
          x="36"
          y="42"
          textAnchor="middle"
          className="font-num font-bold"
          fontSize="18"
          fill="var(--text)"
        >
          {clamped}
        </text>
      </svg>
      <div>
        <div className="text-xs font-semibold text-[var(--text)] leading-tight">{label}</div>
        {sublabel && (
          <div className="text-[11px] text-[var(--muted)] leading-tight mt-0.5">{sublabel}</div>
        )}
      </div>
    </div>
  );
}
