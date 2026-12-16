// FinRecon AI
import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileSpreadsheet, AlertTriangle, Cpu } from 'lucide-react';

export default function Sidebar() {
  const links = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Reconciliation', path: '/reconciliation', icon: FileSpreadsheet },
    { name: 'Exceptions', path: '/exceptions', icon: AlertTriangle },
    { name: 'AI Insights', path: '/ai-insights', icon: Cpu },
  ];

  return (
    <div className="w-64 bg-[var(--color-bg-sidebar)] h-screen fixed left-0 top-0 border-r border-[var(--color-sidebar-border)] flex flex-col transition-colors">
      <div className="p-6 border-b border-[var(--color-sidebar-border)]">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[var(--color-accent)] shrink-0"></span>
          <h1 className="text-2xl font-bold text-[var(--color-sidebar-text)] tracking-tight">FINRECON AI</h1>
        </div>
        <p className="text-xs text-[var(--color-sidebar-muted)] mt-1 uppercase tracking-wider font-semibold opacity-80">
          Autonomous Controller
        </p>
      </div>
      <nav className="flex-1 mt-6 px-4 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
                  isActive
                    ? 'bg-[var(--color-accent)] text-[var(--color-text-on-accent)] shadow-sm font-semibold'
                    : 'text-[var(--color-sidebar-muted)] hover:bg-[var(--color-sidebar-hover)] hover:text-[var(--color-sidebar-text)]'
                }`
              }
            >
              <Icon size={20} />
              <span>{link.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
