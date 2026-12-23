import React from 'react';
import AIAssistant from '../components/AIAssistant';

export default function Assistant() {
  return (
    <section className="space-y-6">
      <header className="pb-5 border-b border-[var(--border)]">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
          FinRecon intelligence
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
          AI Assistant
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Ask natural-language questions about reconciliation results and exceptions.
        </p>
      </header>
      <AIAssistant />
    </section>
  );
}
