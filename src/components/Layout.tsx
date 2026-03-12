import React from 'react';
import { LayoutDashboard, FileSpreadsheet, Settings, Briefcase, Plus } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAppStore } from '../store';
import { v4 as uuidv4 } from 'uuid';

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onCreateCase: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onCreateCase }) => {
  const { portfolios, activePortfolioId, setActivePortfolio, addPortfolio } = useAppStore();

  const navItems = [
    { id: 'dashboard', label: 'Portfolio Dashboard', icon: LayoutDashboard },
    { id: 'financials', label: 'Consolidated Financials', icon: FileSpreadsheet },
    { id: 'cases', label: 'Business Cases', icon: Briefcase },
    { id: 'config', label: 'Portfolio Configuration', icon: Settings },
    { id: 'global', label: 'Global Settings', icon: Settings },
  ];

  const handleCreatePortfolio = () => {
    const newPortfolio = {
      id: uuidv4(),
      name: 'New Portfolio',
      description: '',
      type: 'Business Unit' as const,
      taxRate: 0.25,
      globalCapexBudget: 5000000,
      targetNpv: 5000000,
      targetInnovationIndex: 0.25,
      globalBaselineSales: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 },
      globalBaselineEbit: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 },
    };
    addPortfolio(newPortfolio);
    setActiveTab('config');
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans">
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-white tracking-tight leading-tight">
            Business Case<br />Builder Pro
          </h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider">v9.0 Algorithmic Governance</p>
        </div>
        
        <div className="p-4 border-b border-slate-800 bg-slate-800/50">
          <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Active Portfolio</label>
          <select
            value={activePortfolioId || ''}
            onChange={(e) => setActivePortfolio(e.target.value)}
            className="w-full bg-slate-900 text-white text-sm rounded-lg px-3 py-2 border border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          >
            {portfolios.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button onClick={handleCreatePortfolio} className="w-full mt-3 text-xs text-indigo-400 hover:text-indigo-300 text-left flex items-center gap-1.5 transition-colors">
            <Plus className="w-3 h-3" /> Create New Portfolio
          </button>
        </div>

        <nav className="flex-1 py-4">
          <ul className="space-y-1 px-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveTab(item.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      activeTab === item.id
                        ? "bg-indigo-600 text-white"
                        : "hover:bg-slate-800 hover:text-white"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={onCreateCase}
            disabled={!activePortfolioId}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Business Case
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
};
