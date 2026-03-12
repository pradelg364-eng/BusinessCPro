import React from 'react';
import { useAppStore } from '../store';

export const GlobalSettingsView: React.FC = () => {
  const { globalSettings, updateGlobalSettings } = useAppStore();

  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto">
      <header>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Global Settings</h2>
        <p className="text-slate-500 mt-1">Configure application-wide parameters and financial assumptions</p>
      </header>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-8">
        <section>
          <h3 className="text-lg font-semibold text-slate-900 mb-4 border-b border-slate-100 pb-2">Display Preferences</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Current Year (Year 1)</label>
              <input
                type="number"
                value={globalSettings.currentYear}
                onChange={(e) => updateGlobalSettings({ currentYear: parseInt(e.target.value) || new Date().getFullYear() })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Currency Symbol</label>
              <input
                type="text"
                value={globalSettings.currencySymbol}
                onChange={(e) => updateGlobalSettings({ currencySymbol: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Currency Scale</label>
              <select
                value={globalSettings.currencyScale}
                onChange={(e) => updateGlobalSettings({ currencyScale: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
              >
                <option value={1}>Absolute (e.g., $1,000,000)</option>
                <option value={1000}>Thousands (e.g., $1,000k)</option>
                <option value={1000000}>Millions (e.g., $1.00M)</option>
              </select>
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-lg font-semibold text-slate-900 mb-4 border-b border-slate-100 pb-2">Financial Assumptions (WACC)</h3>
          <p className="text-sm text-slate-500 mb-4">Set the Weighted Average Cost of Capital (Discount Rate) for each project classification.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Adaptation (Low Risk)</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  value={globalSettings.waccAdaptation * 100}
                  onChange={(e) => updateGlobalSettings({ waccAdaptation: (parseFloat(e.target.value) || 0) / 100 })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all pr-8"
                />
                <span className="absolute right-3 top-2.5 text-slate-400">%</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Derivative (Medium Risk)</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  value={globalSettings.waccDerivative * 100}
                  onChange={(e) => updateGlobalSettings({ waccDerivative: (parseFloat(e.target.value) || 0) / 100 })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all pr-8"
                />
                <span className="absolute right-3 top-2.5 text-slate-400">%</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Platform (High Risk)</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  value={globalSettings.waccPlatform * 100}
                  onChange={(e) => updateGlobalSettings({ waccPlatform: (parseFloat(e.target.value) || 0) / 100 })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all pr-8"
                />
                <span className="absolute right-3 top-2.5 text-slate-400">%</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
