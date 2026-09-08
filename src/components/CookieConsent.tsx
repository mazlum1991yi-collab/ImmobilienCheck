'use client';

import React, { useState, useEffect } from 'react';
import { X, Shield, Settings, Cookie } from 'lucide-react';
import Link from 'next/link';

interface ConsentSettings {
  essential: boolean;
  statistics: boolean;
  marketing: boolean;
  timestamp: number;
}

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [statistics, setStatistics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    // Check if consent already exists
    const consent = localStorage.getItem('immo-check-cookie-consent');
    if (!consent) {
      // Small timeout to not block initial render
      const timer = setTimeout(() => setShowBanner(true), 1000);
      return () => clearTimeout(timer);
    } else {
      // Parse consent to sync statistics/marketing states
      try {
        const parsed: ConsentSettings = JSON.parse(consent);
        setStatistics(parsed.statistics);
        setMarketing(parsed.marketing);
        // Apply tags/scripts based on consent here if needed
        applyTrackingConsent(parsed);
      } catch (e) {
        setShowBanner(true);
      }
    }
  }, []);

  useEffect(() => {
    // Listen for custom event to open settings dialog from footer
    const handleOpenSettings = () => {
      setShowSettings(true);
    };

    window.addEventListener('open-cookie-settings', handleOpenSettings);
    return () => {
      window.removeEventListener('open-cookie-settings', handleOpenSettings);
    };
  }, []);

  const applyTrackingConsent = (consent: ConsentSettings) => {
    // Trigger window events or configure external scripts here
    if (typeof window !== 'undefined') {
      (window as any).cookieConsent = consent;
      window.dispatchEvent(new CustomEvent('cookie-consent-updated', { detail: consent }));
    }
  };

  const saveConsent = (stats: boolean, market: boolean) => {
    const consentObj: ConsentSettings = {
      essential: true,
      statistics: stats,
      marketing: market,
      timestamp: Date.now(),
    };
    localStorage.setItem('immo-check-cookie-consent', JSON.stringify(consentObj));
    applyTrackingConsent(consentObj);
    setShowBanner(false);
    setShowSettings(false);
  };

  const handleAcceptAll = () => {
    saveConsent(true, true);
  };

  const handleNecessaryOnly = () => {
    saveConsent(false, false);
  };

  const handleSaveSelection = () => {
    saveConsent(statistics, marketing);
  };

  if (!showBanner && !showSettings) return null;

  return (
    <>
      {/* Banner Bottom Bar */}
      {showBanner && !showSettings && (
        <div className="fixed bottom-0 left-0 right-0 p-4 md:p-6 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 z-50 animate-fadeIn no-print">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
            
            {/* Left: Text Info */}
            <div className="flex items-start space-x-3.5 text-left">
              <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20 shrink-0">
                <Cookie className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-black text-white uppercase tracking-wider">Wir verwenden Cookies</h4>
                <p className="text-[11.5px] leading-relaxed text-slate-400 font-semibold max-w-2xl">
                  Notwendige Cookies halten die Seite funktionsfähig. Mit deiner Einwilligung
                  nutzen wir zusätzlich Statistik-Cookies, um die Seite zu verbessern.{' '}
                  <Link href="/datenschutz" className="text-[#635BFF] hover:underline font-bold">
                    Details in unserer Datenschutzerklärung
                  </Link>.
                </p>
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
              <button
                onClick={handleNecessaryOnly}
                className="flex-1 md:flex-none text-center bg-transparent border border-transparent hover:border-slate-800 text-slate-400 hover:text-white font-bold py-2.5 px-5 rounded-xl transition text-xs cursor-pointer"
              >
                Nur notwendige
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className="flex-1 md:flex-none text-center bg-transparent border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-bold py-2.5 px-5 rounded-xl transition text-xs cursor-pointer"
              >
                Einstellungen
              </button>
              <button
                onClick={handleAcceptAll}
                className="w-full md:w-auto text-center bg-[#635BFF] hover:bg-[#5249f0] text-white font-black py-2.5 px-6 rounded-xl transition text-xs cursor-pointer shadow-lg shadow-indigo-650/10"
              >
                Alle akzeptieren
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#020617] border border-slate-850 max-w-md w-full rounded-3xl p-6 shadow-2xl relative space-y-6">
            
            {/* Close */}
            <button
              onClick={() => {
                setShowSettings(false);
                // If they haven't made a choice yet, make sure the banner stays open
                const consent = localStorage.getItem('immo-check-cookie-consent');
                if (!consent) setShowBanner(true);
              }}
              className="absolute top-4 right-4 text-slate-500 hover:text-white transition cursor-pointer bg-transparent border-0"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex items-center space-x-2.5 text-indigo-400 justify-start">
              <Settings className="w-5 h-5" />
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-200">Cookie-Einstellungen</h3>
            </div>

            <p className="text-[11.5px] leading-relaxed text-slate-400 font-semibold">
              Hier kannst du festlegen, welche Kategorien von Cookies du zulassen möchtest. Technisch notwendige Cookies können nicht deaktiviert werden, da die Plattform sonst nicht funktionieren würde.
            </p>

            {/* Toggles */}
            <div className="space-y-3.5 border-t border-b border-slate-900 py-4.5">
              
              {/* Category 1: Essential */}
              <div className="flex items-start justify-between">
                <div className="space-y-0.5 text-left">
                  <span className="text-xs font-black text-white block">Technisch notwendig</span>
                  <span className="text-[10px] text-slate-500 font-semibold block">Ermöglicht den Log-in, die Session-Zuordnung und den Checkout.</span>
                </div>
                <div className="relative inline-flex items-center cursor-not-allowed">
                  <input
                    type="checkbox"
                    disabled
                    checked
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-indigo-650/40 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-indigo-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                </div>
              </div>

              {/* Category 2: Statistics */}
              <div className="flex items-start justify-between">
                <div className="space-y-0.5 text-left">
                  <span className="text-xs font-black text-white block">Statistiken</span>
                  <span className="text-[10px] text-slate-500 font-semibold block">Anonymisierte Reichweitenmessung zur Verbesserung unserer Services (z. B. Page Views).</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={statistics}
                    onChange={(e) => setStatistics(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 peer-checked:after:bg-indigo-500 peer-checked:bg-[#635BFF]/35 after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                </label>
              </div>

              {/* Category 3: Marketing */}
              <div className="flex items-start justify-between">
                <div className="space-y-0.5 text-left">
                  <span className="text-xs font-black text-white block">Marketing</span>
                  <span className="text-[10px] text-slate-500 font-semibold block">Conversion-Tracking für Werbeanzeigen (z. B. Meta / Google Ads Pixel).</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={marketing}
                    onChange={(e) => setMarketing(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 peer-checked:after:bg-indigo-500 peer-checked:bg-[#635BFF]/35 after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                </label>
              </div>

            </div>

            {/* Save Selection Button */}
            <button
              onClick={handleSaveSelection}
              className="w-full bg-[#635BFF] hover:bg-[#5249f0] text-white font-black py-3 rounded-xl transition duration-150 text-xs shadow-lg shadow-indigo-600/15 cursor-pointer font-bold"
            >
              Auswahl speichern
            </button>

          </div>
        </div>
      )}
    </>
  );
}
