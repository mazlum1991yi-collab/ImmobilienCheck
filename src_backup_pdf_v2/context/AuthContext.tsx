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
