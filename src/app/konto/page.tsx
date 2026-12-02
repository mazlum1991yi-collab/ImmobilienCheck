'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { useAuth, UserRole } from '@/context/AuthContext';

function KontoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    isLoggedIn,
    user,
    credits,
    openAuthModal,
    logout,
    updateProfile,
    changePassword,
    deleteAccount,
    verifyAndFulfillSession,
    deleteReport,
  } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState<UserRole>(user?.role || 'eigennutzer');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileMsg, setProfileMsg] = useState('');

  const [pwOld, setPwOld] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwMsg, setPwMsg] = useState('');

  const [paymentBanner, setPaymentBanner] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setRole(user.role);
      setPhone(user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    const status = searchParams.get('payment_status');
    const sessionId = searchParams.get('session_id');
    if (status === 'success' && sessionId) {
      verifyAndFulfillSession(sessionId).then((res) => {
        if (res.success && (res.creditsAdded || 0) > 0) {
          setPaymentBanner(
            `Zahlung bestätigt: ${res.creditsAdded} Analyse(n) für "${res.packageName}" gutgeschrieben.`
          );
        } else if (res.error) {
          setPaymentBanner(res.error);
        }
      });
    }
  }, [searchParams, verifyAndFulfillSession]);

  if (!isLoggedIn || !user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-editorial text-3xl font-semibold text-[var(--text)]">Ihr ImmoKenner-Konto</h1>
        <p className="text-sm text-[var(--muted)]">
          Melden Sie sich an oder erstellen Sie ein kostenloses Konto, um gekaufte Analysen, Bestellungen und gespeicherte Berichte einzusehen.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="btn-ghost px-5 py-2.5 text-sm cursor-pointer"
          >
            Anmelden
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('register')}
            className="btn-primary px-5 py-2.5 text-sm cursor-pointer"
          >
            Konto erstellen
          </button>
        </div>
      </div>
    );
  }

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, role, phone });
    setProfileMsg('Gespeichert.');
    setTimeout(() => setProfileMsg(''), 3000);
  };

  const handlePwSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = changePassword(pwOld, pwNew);
    if (res.ok) {
      setPwOld('');
      setPwNew('');
      setPwMsg('Passwort geändert.');
    } else {
      setPwMsg(res.error || 'Fehler.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Ihr Konto</p>
          <h1 className="font-editorial text-3xl font-semibold text-[var(--text)]">
            Guten Tag, {user.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            router.push('/');
          }}
          className="btn-ghost px-4 py-2 text-xs self-start cursor-pointer"
        >
          Abmelden
        </button>
      </div>

      {paymentBanner && (
        <div className="p-4 rounded-xl bg-[var(--ok-soft)] border border-[var(--ok)]/30 text-sm text-[var(--ok)] font-medium">
          {paymentBanner}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Credits Card */}
        <div className="editorial-card p-6 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Verfügbare Analysen
          </span>
          <div className="font-num text-5xl font-bold text-[var(--text)]">{credits}</div>
          <p className="text-xs text-[var(--muted)]">
            {credits > 0
              ? 'Jede Analyse gilt 12 Monate ab Kaufdatum für bis zu 50 Unterlagen.'
              : 'Noch kein kostenpflichtiges Paket aktiv. Demo und manuelle Eingabe sind trotzdem frei nutzbar.'}
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link href="/analyse" className="btn-primary px-4 py-2 text-xs">
              Neue Analyse starten
            </Link>
            <Link href="/#preise" className="btn-ghost px-4 py-2 text-xs">
              Analysen kaufen
            </Link>
          </div>
        </div>

        {/* Saved Reports */}
        <div className="editorial-card p-6 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Ihre Berichte ({user.reports.length})
          </span>
          {user.reports.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">
              Noch keine Berichte gespeichert. Klicken Sie in der Analyse auf „Im Konto speichern“.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border)] text-xs">
              {user.reports.map((rep) => (
                <li key={rep.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <Link
                      href={`/analyse?report=${rep.id}`}
                      className="font-semibold text-[var(--text)] hover:text-[var(--accent)]"
                    >
                      {rep.title}
                    </Link>
                    <p className="text-[var(--muted)]">
                      {rep.mode === 'owner' ? 'Für Ihr Zuhause' : 'Für Anleger'} · Score {rep.dealScore}/100 · gültig bis{' '}
                      {new Date(rep.expiresAt).toLocaleDateString('de-DE')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteReport(rep.id)}
                    aria-label="Bericht löschen"
                    className="p-1.5 text-[var(--muted)] hover:text-[var(--bad)] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Orders */}
        <div className="editorial-card p-6 space-y-3 md:col-span-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Bestellungen ({user.orders.length})
          </span>
          {user.orders.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">Noch keine Bestellungen vorhanden.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                    <th className="py-2 pr-3">Bestell-Nr.</th>
                    <th className="py-2 px-3">Paket</th>
                    <th className="py-2 px-3">Datum</th>
                    <th className="py-2 px-3">Betrag</th>
                    <th className="py-2 pl-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/70">
                  {user.orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-2 pr-3 font-num">{ord.id}</td>
                      <td className="py-2 px-3 font-medium">
                        {ord.packageName} ({ord.credits} {ord.credits === 1 ? 'Analyse' : 'Analysen'})
                      </td>
                      <td className="py-2 px-3">{new Date(ord.createdAt).toLocaleDateString('de-DE')}</td>
                      <td className="py-2 px-3 font-num">{ord.amount.toFixed(2).replace('.', ',')} €</td>
                      <td className="py-2 pl-3 text-[var(--ok)] font-medium">{ord.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Profile Form */}
        <form onSubmit={handleProfileSave} className="editorial-card p-6 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Profil</span>
          <div>
            <label htmlFor="p-name" className="block text-xs text-[var(--muted)] mb-1">
              Name
            </label>
            <input
              id="p-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </div>
          <div>
            <label htmlFor="p-email" className="block text-xs text-[var(--muted)] mb-1">
              E-Mail
            </label>
            <input
              id="p-email"
              type="email"
              disabled
              value={user.email}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-alt)] text-sm text-[var(--muted)]"
            />
          </div>
          <div>
            <label htmlFor="p-role" className="block text-xs text-[var(--muted)] mb-1">
              Ich bin
            </label>
            <select
              id="p-role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            >
              <option value="eigennutzer">Eigennutzer:in</option>
              <option value="anleger">Kapitalanleger:in</option>
              <option value="profi">Makler:in / Immobilienprofi</option>
            </select>
          </div>
          <div>
            <label htmlFor="p-phone" className="block text-xs text-[var(--muted)] mb-1">
              Telefon (optional)
            </label>
            <input
              id="p-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" className="btn-primary px-4 py-2 text-xs cursor-pointer">
              Speichern
            </button>
            {profileMsg && <span className="text-xs text-[var(--ok)]">{profileMsg}</span>}
          </div>
        </form>

        {/* Password & Account Deletion */}
        <form onSubmit={handlePwSave} className="editorial-card p-6 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Passwort & Datenschutz
          </span>
          <div>
            <label htmlFor="pw-old" className="block text-xs text-[var(--muted)] mb-1">
              Aktuelles Passwort
            </label>
            <input
              id="pw-old"
              type="password"
              required
              value={pwOld}
              onChange={(e) => setPwOld(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </div>
          <div>
            <label htmlFor="pw-new" className="block text-xs text-[var(--muted)] mb-1">
              Neues Passwort (mind. 8 Zeichen)
            </label>
            <input
              id="pw-new"
              type="password"
              minLength={8}
              required
              value={pwNew}
              onChange={(e) => setPwNew(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" className="btn-ghost px-4 py-2 text-xs cursor-pointer">
              Passwort ändern
            </button>
            {pwMsg && <span className="text-xs text-[var(--muted)]">{pwMsg}</span>}
          </div>

          <div className="pt-4 border-t border-[var(--border)] space-y-2">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="text-xs font-semibold text-[var(--bad)] hover:underline cursor-pointer"
              >
                Konto dauerhaft löschen
              </button>
            ) : (
              <div className="p-3 rounded-lg bg-[var(--bad-soft)] space-y-2 text-xs">
                <p className="font-semibold text-[var(--bad)]">
                  Möchten Sie Ihr Konto und alle gespeicherten Berichte wirklich löschen?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      deleteAccount();
                      router.push('/');
                    }}
                    className="px-3 py-1.5 rounded bg-[var(--bad)] text-white font-semibold cursor-pointer"
                  >
                    Ja, endgültig löschen
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="btn-ghost px-3 py-1.5 cursor-pointer"
                  >
                    Abbrechen
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default function KontoPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 text-sm text-[var(--muted)]">
          Kontobereich wird geladen …
        </div>
      }
    >
      <KontoContent />
    </Suspense>
  );
}
