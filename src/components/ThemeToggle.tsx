'use client';

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`inline-flex items-center p-1 rounded-xl border transition-all duration-200 cursor-pointer shadow-sm ${
        theme === 'dark'
          ? 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
          : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
      } ${className}`}
      title={theme === 'dark' ? 'Aktuell: Dunkelmodus (Klicken für Hellmodus)' : 'Aktuell: Hellmodus (Klicken für Dunkelmodus)'}
      aria-label="Farbschema umschalten"
    >
      <span 
        className={`px-2 py-1 rounded-lg flex items-center space-x-1 transition-all ${
          theme === 'light'
            ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 font-black shadow-xs'
            : 'text-slate-400 hover:text-slate-600 opacity-60'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
        <span className="text-[10px] hidden sm:inline">Hell</span>
      </span>
      <span 
        className={`px-2 py-1 rounded-lg flex items-center space-x-1 transition-all ${
          theme === 'dark'
            ? 'bg-indigo-600 text-white font-black shadow-xs'
            : 'text-slate-400 hover:text-slate-600 opacity-60'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
        <span className="text-[10px] hidden sm:inline">Dunkel</span>
      </span>
    </button>
  );
};

export default ThemeToggle;