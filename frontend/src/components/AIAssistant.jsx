// FinRecon AI
import React, { useState } from 'react';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { api } from '../services/api';

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: "Hello! I am your FINRECON AI assistant. Ask me anything about your reconciliation results, exceptions, or match rates."
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userQuestion = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userQuestion }]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.askAI(userQuestion);
      setMessages(prev => [
        ...prev,
        {
          role: 'ai',
          text: res.answer || "Unable to get an answer.",
          model: res.model_used
        }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          role: 'ai',
          text: "I encountered an error connecting to the AI controller. Please verify backend status."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border)] flex flex-col h-[520px] shadow-lg">
      <div className="p-4 border-b border-[var(--color-border)] bg-[var(--color-bg-main)] flex items-center justify-between rounded-t-xl">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-[var(--color-accent)] text-[var(--color-text-on-accent)]">
            <Bot size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-[var(--color-text-primary)] text-sm">FinRecon AI Agent</h3>
            <p className="text-[11px] text-[var(--color-text-secondary)]">Autonomous Finance Controller</p>
          </div>
        </div>
        <span className="text-[11px] px-2.5 py-0.5 rounded-full border border-[var(--color-border)] bg-[var(--color-accent)] text-[var(--color-text-on-accent)] font-semibold">
          Active
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === 'ai' ? '' : 'flex-row-reverse'}`}>
            <div
              className={`p-2 rounded-full h-fit shrink-0 border border-[var(--color-border)] ${
                m.role === 'ai'
                  ? 'bg-[var(--color-bg-main)] text-[var(--color-text-primary)]'
                  : 'bg-[var(--color-accent)] text-[var(--color-text-on-accent)]'
              }`}
            >
              {m.role === 'ai' ? <Bot size={16} /> : <User size={16} />}
            </div>
            <div
              className={`p-3.5 rounded-xl max-w-[85%] text-sm leading-relaxed border ${
                m.role === 'ai'
                  ? 'bg-[var(--color-bg-main)] text-[var(--color-text-primary)] border-[var(--color-border)]'
                  : 'bg-[var(--color-accent)] text-[var(--color-text-on-accent)] border-[var(--color-border)] font-medium'
              }`}
            >
              <p>{m.text}</p>
              {m.model && (
                <p
                  className={`text-[10px] mt-1 pt-1 border-t ${
                    m.role === 'ai'
                      ? 'text-[var(--color-text-secondary)] border-[var(--color-border)]'
                      : 'text-[var(--color-text-on-accent)] border-[var(--color-text-on-accent)]/25 opacity-85'
                  }`}
                >
                  Model: {m.model}
                </p>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3 items-center text-[var(--color-text-secondary)] text-xs italic">
            <div className="p-2 rounded-full bg-[var(--color-accent)] text-[var(--color-text-on-accent)]">
              <Loader2 size={16} className="animate-spin" />
            </div>
            <span>FinRecon AI is analyzing report data...</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="p-4 border-t border-[var(--color-border)] flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask: 'What is the match rate?', 'Show exceptions'..."
          className="flex-1 bg-[var(--color-bg-input)] border border-[var(--color-border)] rounded-lg px-4 py-2 text-sm text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)] transition-colors placeholder:text-[var(--color-text-secondary)] placeholder:opacity-65"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 text-[var(--color-text-on-accent)] p-2.5 rounded-lg transition-colors flex items-center justify-center border border-[var(--color-border)]"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
