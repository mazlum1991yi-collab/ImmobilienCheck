'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useAuth, UserRole } from '@/context/AuthContext';

export function AuthModal() {
  const { showAuthModal, authMode, setAuthMode, closeAuthModal, register, login } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('eigennutzer');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!showAuthModal) return null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Bitte Vor- und Nachnamen eingeben.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Bitte eine gültige E-Mail-Adresse eingeben.');
      return;
    }
    if (password.length < 8) {
      setError('Das Passwort muss mindestens 8 Zeichen lang sein.');
      return;
    }
    if (!termsAccepted) {
      setError('Bitte bestätigen Sie AGB und Datenschutzerklärung.');
      return;
    }

    setSubmitting(true);
    const res = await register({ name, email, password, role });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Registrierung fehlgeschlagen.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Anmeldung fehlgeschlagen.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="authModalTitle"
    >
      <div className="editorial-card-elevated w-full max-w-md p-6 relative animate-in fade-in zoom-in-95 duration-150">
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Schließen"
          className="absolute top-4 right-4 w-8 h-8 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--bg-alt)] mb-5">
          <button
            type="button"
            onClick={() => {
              setAuthMode('register');
              setError('');
            }}
            className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              authMode === 'register'
                ? 'bg-[var(--card)] text-[var(--text)] shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            Konto erstellen
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('login');
              setError('');
            }}
            className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              authMode === 'login'
                ? 'bg-[var(--card)] text-[var(--text)] shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            Anmelden
          </button>
        </div>

        <h2 id="authModalTitle" className="font-editorial text-2xl font-semibold text-[var(--text)]">
          {authMode === 'register' ? 'Konto erstellen' : 'Willkommen zurück'}
        </h2>
        <p className="text-sm text-[var(--muted)] mt-1 mb-5">
          {authMode === 'register'
            ? 'Kostenlos. Sie zahlen nur für vollständige Dokumenten-Analysen.'
            : 'Melden Sie sich mit Ihrer E-Mail-Adresse an.'}
        </p>

        {authMode === 'register' ? (
          <form onSubmit={handleRegister} className="space-y-4" noValidate>
            <div>
              <label htmlFor="ik-r-name" className="block text-xs font-semibold uppercase tracking-wide text-[var(--muted)] mb-1">
                Vor- und Nachname
              </label>
              <input
                id="ik-r-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Max Mustermann"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label htmlFor="ik-r-email" className="block text-xs font-semibold uppercase tracking-wide text-[var(--muted)] mb-1">
                E-Mail
              </label>
              <input
                id="ik-r-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@beispiel.de"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label htmlFor="ik-r-pw" className="block text-xs font-semibold uppercase tracking-wide text-[var(--muted)] mb-1">
                Passwort
              </label>
              <input
                id="ik-r-pw"
                type="password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mindestens 8 Zeichen"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label htmlFor="ik-r-role" className="block text-xs font-semibold uppercase tracking-wide text-[var(--muted)] mb-1">
                Ich bin
              </label>
              <select
                id="ik-r-role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)]"
              >
                <option value="eigennutzer">Eigennutzer:in (Für Ihr Zuhause)</option>
                <option value="anleger">Kapitalanleger:in (Für Vermietung)</option>
                <option value="profi">Makler:in / Immobilienprofi</option>
              </select>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[var(--muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 rounded border-[var(--border)] accent-[var(--accent)]"
              />
              <span>
                Ich akzeptiere die{' '}
                <Link href="/agb" target="_blank" className="underline text-[var(--text)]">
                  AGB
                </Link>{' '}
                und habe die{' '}
                <Link href="/datenschutz" target="_blank" className="underline text-[var(--text)]">
                  Datenschutzerklärung
                </Link>{' '}
                gelesen.
              </span>
            </label>

            {error && (
              <p className="text-xs font-medium text-[var(--bad)] bg-[var(--bad-soft)] px-3 py-2 rounded-lg" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-2.5 text-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Konto wird erstellt …' : 'Konto erstellen'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4" noValidate>
            <div>
              <label htmlFor="ik-l-email" className="block text-xs font-semibold uppercase tracking-wide text-[var(--muted)] mb-1">
                E-Mail
              </label>
              <input
                id="ik-l-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@beispiel.de"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label htmlFor="ik-l-pw" className="block text-xs font-semibold uppercase tracking-wide text-[var(--muted)] mb-1">
                Passwort
              </label>
              <input
                id="ik-l-pw"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-[var(--bad)] bg-[var(--bad-soft)] px-3 py-2 rounded-lg" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-2.5 text-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Anmeldung läuft …' : 'Anmelden'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
