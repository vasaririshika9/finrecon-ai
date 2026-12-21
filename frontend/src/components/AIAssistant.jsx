// FinRecon AI — Finance assistant chat with suggested question chips
import React, { useState } from 'react';
import { api } from '../services/api';

const SUGGESTED_QUESTIONS = [
  'Why is the match rate low?',
  'How many transactions need review?',
  'What are the main causes of exceptions?',
  'Show me missing records',
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: 'Ask about your reconciliation batch, match rate, exceptions, missing bank records, or duplicate charges.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const submitQuestion = async (questionText) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.askAI(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: res.answer || 'Unable to generate an answer.',
          model: res.model_used,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: 'Unable to reach the AI controller right now. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitQuestion(input);
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] flex flex-col h-[560px] overflow-hidden">
      <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Finance controller assistant
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Backed by OpenAI when configured, with automatic rule-based fallback
          </p>
        </div>
        <span
          className="px-2.5 py-0.5 rounded-full text-xs font-medium border"
          style={{
            color: 'var(--status-matched)',
            backgroundColor: 'var(--status-matched-bg)',
            borderColor: 'var(--status-matched-border)',
          }}
        >
          Ready
        </span>
      </div>

      {/* Suggested question chips */}
      <div className="px-6 py-3 border-b border-[var(--border)] bg-[var(--bg-subtle)] flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => submitQuestion(q)}
            className="px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--accent)] hover:text-[var(--accent)] text-xs font-medium text-[var(--text-secondary)] transition-colors disabled:opacity-50 focus-ring"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <span className="text-[11px] font-medium text-[var(--text-muted)] mb-1">
              {m.role === 'user' ? 'You' : 'FinRecon Controller'}
            </span>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed border ${
                m.role === 'user'
                  ? 'bg-[var(--accent)] text-[var(--text-on-accent)] border-[var(--accent)]'
                  : 'bg-[var(--bg-page)] text-[var(--text-primary)] border-[var(--border)]'
              }`}
            >
              <p>{m.text}</p>
              {m.model && (
                <p
                  className={`text-[11px] mt-2 pt-2 border-t ${
                    m.role === 'user'
                      ? 'border-[var(--text-on-accent)]/20 opacity-85'
                      : 'border-[var(--border)] text-[var(--text-muted)]'
                  }`}
                >
                  Engine: {m.model}
                </p>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="text-xs text-[var(--text-muted)]">
            Analyzing reconciliation report...
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="px-6 py-4 border-t border-[var(--border)] flex items-center gap-2.5 bg-[var(--bg-surface)]"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about match rate, mismatches, or missing records..."
          disabled={loading}
          className="flex-1 bg-[var(--bg-input)] border border-[var(--border)] rounded-full px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-5 py-2.5 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--text-on-accent)] text-sm font-semibold transition-colors disabled:opacity-45 focus-ring"
        >
          Ask
        </button>
      </form>
    </div>
  );
}
