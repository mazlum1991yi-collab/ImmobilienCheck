'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface AuthContextType {
  isLoggedIn: boolean;
  userEmail: string;
  userId: string;
  credits: number;
  geminiApiKey: string;
  login: (email: string) => Promise<void>;
  register: (email: string, startingCredits: number) => Promise<void>;
  logout: () => void;
  deductCredit: () => boolean;
  addCredits: (amount: number) => void;
  saveApiKey: (key: string) => void;
  deleteApiKey: () => void;
  purchasePackageSimulate: (packageName: string, price: number) => Promise<void>;
  verifyAndFulfillSession: (sessionId: string) => Promise<{ success: boolean; creditsAdded?: number; packageName?: string; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userId, setUserId] = useState('');
  const [credits, setCredits] = useState(0);
  const [geminiApiKey, setGeminiApiKey] = useState('');

  // Hydrate state from localStorage
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('immo_sim_user');
      if (savedUser) {
        const userData = JSON.parse(savedUser);
        setIsLoggedIn(true);
        setUserEmail(userData.email);
        setUserId(userData.uid);
        setCredits(userData.credits ?? 0);
      }
      
      const savedApiKey = localStorage.getItem('immo_gemini_api_key');
      if (savedApiKey) {
        setGeminiApiKey(savedApiKey);
      }
    } catch (e) {
      console.warn('LocalStorage hydration error:', e);
    }
  }, []);

  const login = async (email: string) => {
    const mockUid = 'usr_' + Math.random().toString(36).substring(2, 11);
    const mockCredits = 3; // free test credits
    const userData = { email, uid: mockUid, credits: mockCredits };
    
    localStorage.setItem('immo_sim_user', JSON.stringify(userData));
    setIsLoggedIn(true);
    setUserEmail(email);
    setUserId(mockUid);
    setCredits(mockCredits);
  };

  const register = async (email: string, startingCredits: number) => {
    const mockUid = 'usr_' + Math.random().toString(36).substring(2, 11);
    const userData = { email, uid: mockUid, credits: startingCredits };
    
    localStorage.setItem('immo_sim_user', JSON.stringify(userData));
    setIsLoggedIn(true);
    setUserEmail(email);
    setUserId(mockUid);
    setCredits(startingCredits);
  };

  const logout = () => {
    localStorage.removeItem('immo_sim_user');
    setIsLoggedIn(false);
    setUserEmail('');
    setUserId('');
    setCredits(0);
  };

  const deductCredit = (): boolean => {
    if (credits <= 0) return false;
    const newCredits = credits - 1;
    setCredits(newCredits);
    
    const savedUser = localStorage.getItem('immo_sim_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      userData.credits = newCredits;
      localStorage.setItem('immo_sim_user', JSON.stringify(userData));
    }
    return true;
  };

  const addCredits = (amount: number) => {
    const newCredits = credits + amount;
    setCredits(newCredits);
    
    const savedUser = localStorage.getItem('immo_sim_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      userData.credits = newCredits;
      localStorage.setItem('immo_sim_user', JSON.stringify(userData));
    }
  };

  const saveApiKey = (key: string) => {
    localStorage.setItem('immo_gemini_api_key', key);
    setGeminiApiKey(key);
  };

  const deleteApiKey = () => {
    localStorage.removeItem('immo_gemini_api_key');
    setGeminiApiKey('');
  };

  const purchasePackageSimulate = async (packageName: string, price: number) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    let boughtCredits = 1;
    if (packageName.includes('Premium') || packageName.includes('Duo')) boughtCredits = 2;
    if (packageName.includes('Pro') || packageName.includes('Investor')) boughtCredits = 3;
    
    addCredits(boughtCredits);
  };

  const verifyAndFulfillSession = async (sessionId: string) => {
    try {
      const processedSessionsStr = localStorage.getItem('immo_processed_sessions');
      const processedSessions: string[] = processedSessionsStr ? JSON.parse(processedSessionsStr) : [];
      
      if (processedSessions.includes(sessionId)) {
        return { success: false, error: 'Diese Zahlung wurde bereits gutgeschrieben.' };
      }

      const res = await fetch(`/api/checkout/verify-session?session_id=${sessionId}`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Zahlungsverifikation fehlgeschlagen.' };
      }

      addCredits(data.credits);

      processedSessions.push(sessionId);
      localStorage.setItem('immo_processed_sessions', JSON.stringify(processedSessions));

      return {
        success: true,
        creditsAdded: data.credits,
        packageName: data.packageName
      };
    } catch (e: any) {
      console.error('Error in verifyAndFulfillSession:', e);
      return { success: false, error: e.message || 'Verifikations-Netzwerkfehler.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        userEmail,
        userId,
        credits,
        geminiApiKey,
        login,
        register,
        logout,
        deductCredit,
        addCredits,
        saveApiKey,
        deleteApiKey,
        purchasePackageSimulate,
        verifyAndFulfillSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
