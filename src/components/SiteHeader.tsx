'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Moon, Sun, User, X } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { isLoggedIn, user, credits, openAuthModal } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '/zuhause', label: 'Für Ihr Zuhause' },
    { href: '/anleger', label: 'Für Anleger' },
    { href: '/analyse', label: 'Analyse-Tool' },
    { href: '/#preise', label: 'Preise' },
    { href: '/#faq', label: 'Fragen' },
  ];

  return (
    <header
      id="top"
      className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-md no-print"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[var(--text)] font-bold tracking-tight text-lg shrink-0"
          aria-label="ImmoKenner Startseite"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
            <svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true">
              <path
                d="M2 10.5 11 3l9 7.5V20H2z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="m7 13 3 3 5-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="font-editorial font-semibold text-xl">ImmoKenner</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium" aria-label="Hauptnavigation">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`transition-colors ${
                  active
                    ? 'text-[var(--accent)] font-semibold'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Helles Design einschalten' : 'Dunkles Design einschalten'}
            title="Hell / Dunkel"
            className="w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)] flex items-center justify-center transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="hidden sm:flex items-center gap-2">
            {isLoggedIn && user ? (
              <Link
                href="/konto"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--bg-alt)] text-sm font-semibold text-[var(--text)] transition-colors"
              >
                <User className="w-4 h-4 text-[var(--accent)]" />
                <span className="max-w-[120px] truncate">{user.name}</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-num bg-[var(--accent-soft)] text-[var(--accent)]">
                  {credits} {credits === 1 ? 'Analyse' : 'Analysen'}
                </span>
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="px-3 py-1.5 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
                >
                  Anmelden
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className="btn-primary px-4 py-2 text-sm cursor-pointer"
                >
                  Konto erstellen
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--text)] flex items-center justify-center cursor-pointer"
            aria-label={mobileOpen ? 'Menü schließen' : 'Menü öffnen'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--border)] bg-[var(--bg)] px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-2" aria-label="Mobile Navigation">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[var(--text)] hover:bg-[var(--bg-alt)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-[var(--border)] flex flex-col gap-2">
            {isLoggedIn && user ? (
              <Link
                href="/konto"
                onClick={() => setMobileOpen(false)}
                className="btn-primary px-4 py-2.5 text-sm text-center"
              >
                Mein Konto ({credits} {credits === 1 ? 'Analyse' : 'Analysen'})
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal('login');
                  }}
                  className="btn-ghost px-4 py-2.5 text-sm w-full cursor-pointer"
                >
                  Anmelden
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal('register');
                  }}
                  className="btn-primary px-4 py-2.5 text-sm w-full cursor-pointer"
                >
                  Konto erstellen
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
