'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { PackageId, PACKAGES } from '@/utils/packages';
import { PropertyInput, UploadedDocument } from '@/utils/types';

export type UserRole = 'anleger' | 'eigennutzer' | 'profi';

export interface SavedReport {
  id: string;
  title: string;
  mode: 'owner' | 'capital';
  createdAt: string;
  expiresAt: string;
  dealScore: number;
  recommendation: string;
  property: PropertyInput;
  documents: UploadedDocument[];
}

export interface OrderRecord {
  id: string;
  packageId: PackageId;
  packageName: string;
  amount: number;
  credits: number;
  createdAt: string;
  status: 'Bezahlt' | 'Demo-Bestellung';
  billingName: string;
}

export interface StoredUser {
  uid: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
  credits: number;
  orders: OrderRecord[];
  reports: SavedReport[];
  createdAt: string;
}

interface AuthContextType {
  isLoggedIn: boolean;
  user: Omit<StoredUser, 'passwordHash'> | null;
  credits: number;
  showAuthModal: boolean;
  authMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  setAuthMode: (mode: 'login' | 'register') => void;
  checkoutPackageId: PackageId | null;
  openCheckout: (pkgId: PackageId) => void;
  closeCheckout: () => void;
  register: (payload: { name: string; email: string; password: string; role: UserRole }) => Promise<{ ok: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (payload: { name: string; role: UserRole; phone?: string }) => void;
  changePassword: (currentPassword: string, newPassword: string) => { ok: boolean; error?: string };
  deleteAccount: () => void;
  deductCredit: () => boolean;
  fulfillOrder: (pkgId: PackageId, billingName: string, isDemo: boolean) => void;
  verifyAndFulfillSession: (sessionId: string) => Promise<{ success: boolean; creditsAdded?: number; packageName?: string; error?: string }>;
  saveReport: (report: Omit<SavedReport, 'id' | 'createdAt' | 'expiresAt'>) => SavedReport | null;
  deleteReport: (reportId: string) => void;
  pendingReportId: string | null;
  setPendingReportId: (id: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_USER_KEY = 'immokenner_user';
const STORAGE_VERIFIED_SESSIONS_KEY = 'immokenner_verified_sessions';

function simpleHash(pw: string): string {
  // Client-side lightweight obfuscation for local session storage (server DB pending)
  return btoa(unescape(encodeURIComponent(`ik_${pw}`)));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [storedUser, setStoredUser] = useState<StoredUser | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [checkoutPackageId, setCheckoutPackageId] = useState<PackageId | null>(null);
  const [pendingReportId, setPendingReportId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredUser;
        if (parsed && parsed.email) {
          setStoredUser(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistUser = (next: StoredUser | null) => {
    setStoredUser(next);
    try {
      if (next) {
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(next));
      } else {
        localStorage.removeItem(STORAGE_USER_KEY);
      }
    } catch {
      // ignore storage errors
    }
  };

  const openAuthModal = (mode: 'login' | 'register' = 'register') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const closeAuthModal = () => {
    setShowAuthModal(false);
  };

  const openCheckout = (pkgId: PackageId) => {
    setCheckoutPackageId(pkgId);
  };

  const closeCheckout = () => {
    setCheckoutPackageId(null);
  };

  const register: AuthContextType['register'] = async ({ name, email, password, role }) => {
    if (!name.trim() || !email.trim() || password.length < 8) {
      return { ok: false, error: 'Bitte alle Pflichtfelder ausfüllen (Passwort mind. 8 Zeichen).' };
    }
    const newUser: StoredUser = {
      uid: 'ik_' + Math.random().toString(36).slice(2, 11),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: simpleHash(password),
      role,
      credits: 0,
      orders: [],
      reports: [],
      createdAt: new Date().toISOString(),
    };
    persistUser(newUser);
    setShowAuthModal(false);
    return { ok: true };
  };

  const login: AuthContextType['login'] = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Bitte E-Mail und Passwort eingeben.' };
    }

    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      if (raw) {
        const existing = JSON.parse(raw) as StoredUser;
        if (existing.email === cleanEmail) {
          if (existing.passwordHash !== simpleHash(password)) {
            return { ok: false, error: 'Das eingegebene Passwort ist nicht korrekt.' };
          }
          persistUser(existing);
          setShowAuthModal(false);
          return { ok: true };
        }
      }
    } catch {
      // fall through
    }

    // Create a fresh session account for testing if user isn't stored yet in this browser
    const newUser: StoredUser = {
      uid: 'ik_' + Math.random().toString(36).slice(2, 11),
      name: cleanEmail.split('@')[0],
      email: cleanEmail,
      passwordHash: simpleHash(password),
      role: 'eigennutzer',
      credits: 0,
      orders: [],
      reports: [],
      createdAt: new Date().toISOString(),
    };
    persistUser(newUser);
    setShowAuthModal(false);
    return { ok: true };
  };

  const logout = () => {
    setStoredUser(null);
    // Keep account record? Standard logout clears active session. Here we keep user out of state, or remove session.
    // Let's clear active storage so reload stays logged out unless user logs in again, matching standard privacy expectations.
    try {
      localStorage.removeItem(STORAGE_USER_KEY);
    } catch {
      // ignore
    }
  };

  const updateProfile: AuthContextType['updateProfile'] = ({ name, role, phone }) => {
    if (!storedUser) return;
    persistUser({
      ...storedUser,
      name: name.trim() || storedUser.name,
      role,
      phone: phone?.trim() || '',
    });
  };

  const changePassword: AuthContextType['changePassword'] = (currentPassword, newPassword) => {
    if (!storedUser) return { ok: false, error: 'Nicht angemeldet.' };
    if (storedUser.passwordHash !== simpleHash(currentPassword)) {
      return { ok: false, error: 'Aktuelles Passwort stimmt nicht.' };
    }
    if (newPassword.length < 8) {
      return { ok: false, error: 'Neues Passwort muss mindestens 8 Zeichen haben.' };
    }
    persistUser({
      ...storedUser,
      passwordHash: simpleHash(newPassword),
    });
    return { ok: true };
  };

  const deleteAccount = () => {
    persistUser(null);
    try {
      localStorage.removeItem(STORAGE_VERIFIED_SESSIONS_KEY);
    } catch {
      // ignore
    }
  };

  const deductCredit = () => {
    if (!storedUser || storedUser.credits <= 0) return false;
    persistUser({
      ...storedUser,
      credits: storedUser.credits - 1,
    });
    return true;
  };

  const fulfillOrder = (pkgId: PackageId, billingName: string, isDemo: boolean) => {
    const pkg = PACKAGES[pkgId];
    if (!pkg) return;

    const order: OrderRecord = {
      id: 'ORD-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      packageId: pkg.id,
      packageName: pkg.name,
      amount: pkg.price,
      credits: pkg.credits,
      createdAt: new Date().toISOString(),
      status: isDemo ? 'Demo-Bestellung' : 'Bezahlt',
      billingName: billingName || storedUser?.name || 'Kunde',
    };

    if (!storedUser) {
      const guestConverted: StoredUser = {
        uid: 'ik_' + Math.random().toString(36).slice(2, 11),
        name: billingName || 'Käufer',
        email: 'kunde@immokenner.de',
        passwordHash: simpleHash('temp12345'),
        role: pkg.audience === 'zuhause' ? 'eigennutzer' : 'anleger',
        credits: pkg.credits,
        orders: [order],
        reports: [],
        createdAt: new Date().toISOString(),
      };
      persistUser(guestConverted);
      return;
    }

    persistUser({
      ...storedUser,
      credits: storedUser.credits + pkg.credits,
      orders: [order, ...storedUser.orders],
    });
  };

  const verifyAndFulfillSession: AuthContextType['verifyAndFulfillSession'] = async (sessionId) => {
    try {
      const processedRaw = localStorage.getItem(STORAGE_VERIFIED_SESSIONS_KEY);
      const processed: string[] = processedRaw ? JSON.parse(processedRaw) : [];
      if (processed.includes(sessionId)) {
        return { success: true, creditsAdded: 0, packageName: 'Bereits gutgeschrieben' };
      }

      const res = await fetch(`/api/checkout/verify-session?session_id=${encodeURIComponent(sessionId)}`);
      const data = await res.json();
      if (!data.success) {
        return { success: false, error: data.error || 'Zahlung konnte nicht verifiziert werden.' };
      }

      const pkgId = (data.packageId as PackageId) || 'zuhause';
      fulfillOrder(pkgId, data.email || 'Stripe-Kunde', false);
      localStorage.setItem(STORAGE_VERIFIED_SESSIONS_KEY, JSON.stringify([...processed, sessionId]));

      return {
        success: true,
        creditsAdded: data.credits,
        packageName: data.packageName,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Verifizierung fehlgeschlagen.';
      return { success: false, error: message };
    }
  };

  const saveReport: AuthContextType['saveReport'] = (payload) => {
    if (!storedUser) return null;
    const now = new Date();
    const expires = new Date(now);
    expires.setFullYear(expires.getFullYear() + 1);

    const newReport: SavedReport = {
      ...payload,
      id: 'REP-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    };

    persistUser({
      ...storedUser,
      reports: [newReport, ...storedUser.reports],
    });

    return newReport;
  };

  const deleteReport = (reportId: string) => {
    if (!storedUser) return;
    persistUser({
      ...storedUser,
      reports: storedUser.reports.filter((r) => r.id !== reportId),
    });
  };

  const publicUser = storedUser
    ? {
        uid: storedUser.uid,
        name: storedUser.name,
        email: storedUser.email,
        role: storedUser.role,
        phone: storedUser.phone,
        credits: storedUser.credits,
        orders: storedUser.orders,
        reports: storedUser.reports,
        createdAt: storedUser.createdAt,
      }
    : null;

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn: !!storedUser,
        user: publicUser,
        credits: storedUser?.credits ?? 0,
        showAuthModal,
        authMode,
        openAuthModal,
        closeAuthModal,
        setAuthMode,
        checkoutPackageId,
        openCheckout,
        closeCheckout,
        register,
        login,
        logout,
        updateProfile,
        changePassword,
        deleteAccount,
        deductCredit,
        fulfillOrder,
        verifyAndFulfillSession,
        saveReport,
        deleteReport,
        pendingReportId,
        setPendingReportId,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
