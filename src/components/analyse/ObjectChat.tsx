'use client';

import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { CalculationResult, PropertyInput, UploadedDocument } from '@/utils/types';

interface ObjectChatProps {
  mode: 'owner' | 'capital';
  property: PropertyInput;
  calculations: CalculationResult;
  documents: UploadedDocument[];
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  source?: string;
}

const QUICK_PROMPTS_OWNER = [
  'Was passiert, wenn der Zins nach 10 Jahren auf 5 % steigt?',
  'Wie viel Eigenkapital brauche ich mindestens?',
  'Welche Widersprüche stehen in den Unterlagen?',
  'Was soll ich den Makler beim Gespräch fragen?',
];

const QUICK_PROMPTS_CAPITAL = [
  'Wie sieht der Cashflow vor und nach Steuern aus?',
  'Welche Risiken und Widersprüche wurden gefunden?',
  'Welcher Zielpreis ist für eine solide Rendite sinnvoll?',
  'Wie hoch ist meine Restschuld nach 10 Jahren?',
];

export function ObjectChat({ mode, property, calculations, documents }: ObjectChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: `Ich kenne alle Kennzahlen (${property.adresse || 'aktuelles Objekt'}) und ${documents.length} erfasste Unterlage(n). Stellen Sie einfach Ihre Frage.`,
      source: 'Objektakte · Bereit',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendQuestion = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: clean }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat-object', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: clean,
          mode,
          property,
          calculations,
          documents,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.answer || data.error || 'Keine Antwort erhalten.',
          source: data.source || 'Bericht',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Verbindungsfehler beim Abrufen der Antwort.',
          source: 'Hinweis',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const chips = mode === 'owner' ? QUICK_PROMPTS_OWNER : QUICK_PROMPTS_CAPITAL;

  return (
    <div className="editorial-card p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
        <div>
          <h3 className="font-semibold text-base text-[var(--text)]">Frag dein Objekt</h3>
          <p className="text-xs text-[var(--muted)]">
            Antworten direkt auf Basis Ihrer aktuellen Berechnung und Unterlagen — inklusive Quellenangabe.
          </p>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {chips.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendQuestion(q)}
            className="px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent)] text-xs text-[var(--text)] transition-colors cursor-pointer text-left"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Log */}
      <div className="space-y-3 max-h-[380px] overflow-y-auto p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`max-w-xl p-3 rounded-xl text-xs sm:text-sm whitespace-pre-line ${
              m.role === 'user'
                ? 'ml-auto bg-[var(--accent)] text-white dark:text-[#0F1419]'
                : 'bg-[var(--card)] border border-[var(--border)] text-[var(--text)]'
            }`}
          >
            <p className="leading-relaxed">{m.text}</p>
            {m.source && m.role === 'assistant' && (
              <span className="inline-block mt-2 px-2 py-0.5 rounded bg-[var(--bg-alt)] text-[var(--muted)] text-[11px] font-medium">
                {m.source}
              </span>
            )}
          </div>
        ))}
        {loading && (
          <div className="max-w-xs p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--muted)]">
            Prüfe Zahlen und Unterlagen …
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ihre Frage zum Objekt …"
          className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="btn-primary px-4 py-2.5 text-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Fragen</span>
        </button>
      </form>
    </div>
  );
}
