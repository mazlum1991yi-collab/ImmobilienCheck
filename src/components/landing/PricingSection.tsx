'use client';

import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { PACKAGES, PackageId } from '@/utils/packages';
import { useAuth } from '@/context/AuthContext';

interface PricingSectionProps {
  variant?: 'all' | 'zuhause' | 'anleger';
  id?: string;
}

export function PricingSection({ variant = 'all', id = 'preise' }: PricingSectionProps) {
  const { openCheckout } = useAuth();
  const [aboChecked, setAboChecked] = useState(false);
  const [aboEmail, setAboEmail] = useState('');
  const [aboDone, setAboDone] = useState(false);

  const zuhausePlans = [PACKAGES.zuhause, PACKAGES.zuhause3];
  const anlegerPlans = [PACKAGES.basic, PACKAGES.premium, PACKAGES.pro];

  const renderCard = (pkgId: PackageId) => {
    const pkg = PACKAGES[pkgId];
    return (
      <div
        key={pkg.id}
        className={`editorial-card p-6 flex flex-col justify-between relative ${
          pkg.highlighted ? 'ring-2 ring-[var(--accent)]' : ''
        }`}
      >
        {pkg.badge && (
          <span className="absolute -top-3 right-5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--accent)] text-white dark:text-[#0F1419]">
            {pkg.badge}
          </span>
        )}
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg text-[var(--text)]">{pkg.name}</h3>
            <p className="text-xs text-[var(--muted)]">{pkg.subtitle}</p>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-num text-3xl font-bold text-[var(--text)]">
              {pkg.price.toFixed(2).replace('.', ',')} €
            </span>
            <span className="text-xs text-[var(--muted)]">einmalig</span>
          </div>
          <ul className="space-y-2 text-xs text-[var(--text)] pt-2 border-t border-[var(--border)]">
            {pkg.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          onClick={() => openCheckout(pkg.id)}
          className={`mt-6 w-full py-2.5 text-sm cursor-pointer ${
            pkg.highlighted ? 'btn-primary' : 'btn-ghost'
          }`}
        >
          {pkg.name} kaufen
        </button>
      </div>
    );
  };

  const handleAboInterest = () => {
    if (!aboChecked) return;
    setAboDone(true);
  };

  return (
    <section id={id} className="py-16 sm:py-20 isolate border-t border-[var(--border)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Preise</p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[var(--text)]">
            {variant === 'zuhause'
              ? 'Ein Paket. Alles drin.'
              : variant === 'anleger'
              ? 'Einmal zahlen oder bald im Abo.'
              : 'Einmal zahlen. Fertig.'}
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Analysen bleiben 12 Monate in Ihrem Konto. Alle Preise inkl. 19 % MwSt.
          </p>
        </div>

        {(variant === 'all' || variant === 'zuhause') && (
          <div id="preise-home" className="space-y-4">
            {variant === 'all' && (
              <div className="flex items-baseline justify-between">
                <h3 className="font-editorial text-2xl font-semibold text-[var(--text)]">Für Ihr Zuhause</h3>
                <span className="text-xs text-[var(--muted)]">Ein Paket, alles drin</span>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {zuhausePlans.map((p) => renderCard(p.id))}
            </div>
          </div>
        )}

        {(variant === 'all' || variant === 'anleger') && (
          <div id="preise-inv" className="space-y-4">
            {variant === 'all' && (
              <div className="flex items-baseline justify-between">
                <h3 className="font-editorial text-2xl font-semibold text-[var(--text)]">Für Anleger</h3>
                <span className="text-xs text-[var(--muted)]">Cashflow, Mieten, Steuern</span>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {anlegerPlans.map((p) => renderCard(p.id))}
            </div>
          </div>
        )}

        <p className="text-center text-sm text-[var(--muted)]">
          Die andere Sicht schalten Sie jederzeit direkt im Bericht für{' '}
          <strong className="text-[var(--text)]">5 € je Objekt</strong> dazu.
        </p>

        {(variant === 'all' || variant === 'anleger') && (
          <div className="editorial-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-[var(--bg-alt)]/50">
            <div className="lg:col-span-7 space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent)]">
                Bald verfügbar
              </span>
              <h3 className="font-editorial text-2xl font-semibold text-[var(--text)]">Profi-Abo</h3>
              <p className="text-sm text-[var(--muted)]">
                Für Bestandshalter, Großinvestoren und Makler, die laufend Objekte prüfen.
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[var(--text)] pt-2">
                <li>• Bis zu 20 Objekte im Monat</li>
                <li>• Alle Funktionen, beide Sichten</li>
                <li>• Vergleich und Excel-Export</li>
                <li>• Monatlich kündbar</li>
              </ul>
            </div>

            <div className="lg:col-span-5 space-y-3 border-t lg:border-t-0 lg:border-l border-[var(--border)] pt-4 lg:pt-0 lg:pl-6">
              <div>
                <div className="font-num text-2xl font-bold text-[var(--text)]">
                  79,99 € <span className="text-xs font-normal text-[var(--muted)]">/ Monat</span>
                </div>
                <span className="text-xs text-[var(--muted)]">
                  oder 799 € im Jahr (2 Monate geschenkt)
                </span>
              </div>

              {!aboDone ? (
                <div className="space-y-2.5">
                  <input
                    type="email"
                    value={aboEmail}
                    onChange={(e) => setAboEmail(e.target.value)}
                    placeholder="Ihre E-Mail für die Vormerkung (optional)"
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs"
                  />
                  <label className="flex items-start gap-2 text-xs text-[var(--muted)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={aboChecked}
                      onChange={(e) => setAboChecked(e.target.checked)}
                      className="mt-0.5 accent-[var(--accent)]"
                    />
                    <span>Ja, informieren Sie mich per E-Mail, sobald das Profi-Abo startet.</span>
                  </label>
                  <button
                    type="button"
                    disabled={!aboChecked}
                    onClick={handleAboInterest}
                    className="btn-ghost px-4 py-2 text-xs w-full cursor-pointer disabled:opacity-50"
                  >
                    Interesse vormerken
                  </button>
                </div>
              ) : (
                <p className="text-xs font-medium text-[var(--ok)] bg-[var(--ok-soft)] p-3 rounded-lg">
                  Vielen Dank! Wir haben Ihr Interesse vorgemerkt{aboEmail ? ` (${aboEmail})` : ''}.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
