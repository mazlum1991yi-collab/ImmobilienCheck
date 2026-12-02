'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Lock, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { PACKAGES } from '@/utils/packages';

export function CheckoutModal() {
  const router = useRouter();
  const { checkoutPackageId, closeCheckout, user, fulfillOrder } = useAuth();

  const [billingName, setBillingName] = useState(user?.name || '');
  const [street, setStreet] = useState('');
  const [zip, setZip] = useState('');
  const [city, setCity] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [doneDemo, setDoneDemo] = useState(false);

  if (!checkoutPackageId) return null;
  const pkg = PACKAGES[checkoutPackageId];
  if (!pkg) return null;

  const handleClose = () => {
    setDoneDemo(false);
    setError('');
    closeCheckout();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const effectiveName = billingName.trim() || user?.name || '';
    if (!effectiveName || !street.trim() || !zip.trim() || !city.trim()) {
      setError('Bitte füllen Sie alle Felder der Rechnungsadresse aus.');
      return;
    }
    if (!termsAccepted) {
      setError('Bitte bestätigen Sie AGB, Widerrufsbelehrung und die sofortige Bereitstellung.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/checkout/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: pkg.id,
          email: user?.email,
          billingName: effectiveName,
        }),
      });
      const data = await res.json();

      if (data.success && data.url) {
        window.location.href = data.url;
        return;
      }

      // Demo fallback when Stripe key is not configured locally
      if (data.fallback || res.status === 501) {
        fulfillOrder(pkg.id, effectiveName, true);
        setDoneDemo(true);
        return;
      }

      setError(data.error || 'Checkout konnte nicht gestartet werden.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Verbindungsfehler beim Checkout.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coModalTitle"
    >
      <div className="editorial-card-elevated w-full max-w-2xl p-6 sm:p-8 relative my-8">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Schließen"
          className="absolute top-4 right-4 w-8 h-8 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!doneDemo ? (
          <div>
            <h2 id="coModalTitle" className="font-editorial text-2xl font-semibold text-[var(--text)] mb-6">
              Bestellung abschließen
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <form onSubmit={handleSubmit} className="md:col-span-3 space-y-4" noValidate>
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                    Rechnungsadresse
                  </p>
                  <div>
                    <label htmlFor="co-name" className="block text-xs text-[var(--muted)] mb-1">
                      Name / Firma
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      value={billingName}
                      onChange={(e) => setBillingName(e.target.value)}
                      placeholder={user?.name || 'Max Mustermann'}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="co-street" className="block text-xs text-[var(--muted)] mb-1">
                      Straße und Hausnummer
                    </label>
                    <input
                      id="co-street"
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Musterstraße 12"
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label htmlFor="co-zip" className="block text-xs text-[var(--muted)] mb-1">
                        PLZ
                      </label>
                      <input
                        id="co-zip"
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        value={zip}
                        onChange={(e) => setZip(e.target.value)}
                        placeholder="44789"
                        className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                      />
                    </div>
                    <div className="col-span-2">
                      <label htmlFor="co-city" className="block text-xs text-[var(--muted)] mb-1">
                        Ort
                      </label>
                      <input
                        id="co-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Bochum"
                        className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] flex items-start gap-2.5 text-xs text-[var(--muted)]">
                  <Lock className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                  <p>
                    Sie bezahlen auf der gesicherten Seite unseres Zahlungsdienstleisters{' '}
                    <strong className="text-[var(--text)]">Stripe</strong> — per Karte, SEPA-Lastschrift oder Klarna.
                  </p>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[var(--muted)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 accent-[var(--accent)]"
                  />
                  <span>
                    Ich stimme zu, dass die Leistung sofort bereitgestellt wird, und weiß, dass mein Widerrufsrecht mit Einlösung einer Analyse erlischt. Es gelten die{' '}
                    <Link href="/agb" target="_blank" className="underline text-[var(--text)]">
                      AGB
                    </Link>{' '}
                    und die{' '}
                    <Link href="/widerruf" target="_blank" className="underline text-[var(--text)]">
                      Widerrufsbelehrung
                    </Link>
                    .
                  </span>
                </label>

                {error && (
                  <p className="text-xs font-medium text-[var(--bad)] bg-[var(--bad-soft)] px-3 py-2 rounded-lg" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-3 text-sm cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Weiterleitung …' : 'Zahlungspflichtig bestellen'}
                </button>
              </form>

              <aside className="md:col-span-2 p-4 rounded-xl bg-[var(--bg-alt)] border border-[var(--border)] h-fit space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                  Ihre Auswahl
                </span>
                <div>
                  <h3 className="font-semibold text-[var(--text)]">{pkg.name}</h3>
                  <p className="text-xs text-[var(--muted)]">{pkg.subtitle}</p>
                </div>
                <div className="pt-2 border-t border-[var(--border)] flex items-baseline justify-between">
                  <span className="text-sm text-[var(--muted)]">Einmalig</span>
                  <span className="text-2xl font-bold font-num text-[var(--text)]">
                    {pkg.price.toFixed(2).replace('.', ',')} €
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)]">inkl. 19 % MwSt. · Kein Abo · 12 Monate gültig</p>
                <ul className="space-y-1.5 pt-2 border-t border-[var(--border)] text-xs text-[var(--text)]">
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-[var(--ok-soft)] text-[var(--ok)] flex items-center justify-center">
              <Check className="w-7 h-7" />
            </div>
            <h2 className="font-editorial text-2xl font-semibold text-[var(--text)]">Vielen Dank.</h2>
            <p className="text-sm text-[var(--muted)] max-w-md mx-auto">
              <strong>{pkg.name}</strong> ({pkg.credits} {pkg.credits === 1 ? 'Analyse' : 'Analysen'}) wurde Ihrem Konto gutgeschrieben.{' '}
              <span className="block mt-1 text-xs">(Hinweis: Test-Modus aktiv, solange kein Live-Stripe-Key hinterlegt ist.)</span>
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const targetMode = pkg.audience === 'zuhause' ? 'owner' : 'capital';
                  handleClose();
                  router.push(`/analyse?mode=${targetMode}`);
                }}
                className="btn-primary px-5 py-2.5 text-sm cursor-pointer"
              >
                Direkt Analyse starten
              </button>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  router.push('/konto');
                }}
                className="btn-ghost px-5 py-2.5 text-sm cursor-pointer"
              >
                Zum Konto
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
