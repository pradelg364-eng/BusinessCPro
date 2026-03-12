import React from 'react';
import { useAppStore } from '../store';
import { Portfolio } from '../types';
import { Trash2 } from 'lucide-react';
import { formatYear, getCurrencyLabel } from '../utils/format';

export const PortfolioConfiguration: React.FC = () => {
  const { portfolios, activePortfolioId, updatePortfolio, deletePortfolio, globalSettings } = useAppStore();
  const activePortfolio = portfolios.find(p => p.id === activePortfolioId);

  if (!activePortfolio) {
    return (
      <div className="p-8 flex items-center justify-center h-full text-slate-500">
        No portfolio selected. Please create or select a portfolio from the sidebar.
      </div>
    );
  }

  const handleUpdate = (updates: Partial<Portfolio>) => {
    updatePortfolio(activePortfolio.id, updates);
  };

  const handleBaselineChange = (year: number, field: 'globalBaselineSales' | 'globalBaselineEbit', value: number) => {
    handleUpdate({
      [field]: {
        ...activePortfolio[field],
        [year]: value,
      },
    });
  };

  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto">
      <header className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Portfolio Configuration</h2>
          <p className="text-slate-500 mt-1">Manage settings, targets, and baselines for <strong className="text-slate-700">{activePortfolio.name}</strong></p>
        </div>
        <button
          onClick={() => {
            if(confirm('Are you sure you want to delete this portfolio? All associated business cases will be orphaned or deleted.')) {
              deletePortfolio(activePortfolio.id);
            }
          }}
          className="flex items-center gap-2 px-4 py-2 text-rose-600 hover:bg-rose-50 rounded-lg text-sm font-medium transition-colors"
        >
          <Trash2 className="w-4 h-4" /> Delete Portfolio
        </button>
      </header>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-8">
        <section>
          <h3 className="text-lg font-semibold text-slate-900 mb-4 border-b border-slate-100 pb-2">Portfolio Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Portfolio Name</label>
              <input
                type="text"
                value={activePortfolio.name}
                onChange={(e) => handleUpdate({ name: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Portfolio Type</label>
              <select
                value={activePortfolio.type}
                onChange={(e) => handleUpdate({ type: e.target.value as any })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
              >
                <option value="Business Unit">Business Unit</option>
                <option value="Market Segment">Market Segment</option>
                <option value="Corporate">Corporate</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea
                value={activePortfolio.description}
                onChange={(e) => handleUpdate({ description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none"
              />
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-lg font-semibold text-slate-900 mb-4 border-b border-slate-100 pb-2">Financial Goals & Parameters</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Target NPV ({getCurrencyLabel(globalSettings)})</label>
              <input
                type="number"
                value={activePortfolio.targetNpv / globalSettings.currencyScale}
                onChange={(e) => handleUpdate({ targetNpv: (parseFloat(e.target.value) || 0) * globalSettings.currencyScale })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Target Innovation Index (%)</label>
              <input
                type="number"
                step="0.1"
                value={activePortfolio.targetInnovationIndex * 100}
                onChange={(e) => handleUpdate({ targetInnovationIndex: (parseFloat(e.target.value) || 0) / 100 })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Corporate Tax Rate (%)</label>
              <input
                type="number"
                step="0.01"
                value={activePortfolio.taxRate * 100}
                onChange={(e) => handleUpdate({ taxRate: (parseFloat(e.target.value) || 0) / 100 })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Global Capex Budget ({getCurrencyLabel(globalSettings)})</label>
              <input
                type="number"
                value={activePortfolio.globalCapexBudget / globalSettings.currencyScale}
                onChange={(e) => handleUpdate({ globalCapexBudget: (parseFloat(e.target.value) || 0) * globalSettings.currencyScale })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-lg font-semibold text-slate-900 mb-4 border-b border-slate-100 pb-2">Baseline Projections (10 Years)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-y border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-medium">Metric</th>
                  {Array.from({ length: 10 }).map((_, i) => (
                    <th key={i} className="px-4 py-3 font-medium font-mono text-right w-32">{formatYear(i, globalSettings)}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-700">Baseline Sales ({getCurrencyLabel(globalSettings)})</td>
                  {Array.from({ length: 10 }).map((_, i) => (
                    <td key={i} className="px-2 py-2">
                      <input
                        type="number"
                        value={(activePortfolio.globalBaselineSales[i + 1] || 0) / globalSettings.currencyScale}
                        onChange={(e) => handleBaselineChange(i + 1, 'globalBaselineSales', (parseFloat(e.target.value) || 0) * globalSettings.currencyScale)}
                        className="w-full px-2 py-1 text-right font-mono text-sm border border-transparent hover:border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded bg-transparent focus:bg-white transition-all outline-none"
                      />
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-700">Baseline EBIT ({getCurrencyLabel(globalSettings)})</td>
                  {Array.from({ length: 10 }).map((_, i) => (
                    <td key={i} className="px-2 py-2">
                      <input
                        type="number"
                        value={(activePortfolio.globalBaselineEbit[i + 1] || 0) / globalSettings.currencyScale}
                        onChange={(e) => handleBaselineChange(i + 1, 'globalBaselineEbit', (parseFloat(e.target.value) || 0) * globalSettings.currencyScale)}
                        className="w-full px-2 py-1 text-right font-mono text-sm border border-transparent hover:border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded bg-transparent focus:bg-white transition-all outline-none"
                      />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
