import React, { useMemo } from 'react';
import { useAppStore } from '../store';
import { calculateFinancials } from '../utils/finance';
import { formatCurrency, formatYear } from '../utils/format';

export const ConsolidatedFinancials: React.FC = () => {
  const { businessCases, portfolios, activePortfolioId, globalSettings } = useAppStore();
  const activePortfolio = portfolios.find(p => p.id === activePortfolioId);

  const consolidatedData = useMemo(() => {
    if (!activePortfolio) return [];

    const years = Array.from({ length: 10 }).map((_, i) => ({
      year: i + 1,
      grossTurnover: 0,
      netTurnover: 0,
      opEx: 0,
      ebit: 0,
      capex: 0,
      cashFlow: 0,
    }));

    businessCases
      .filter((bc) => bc.portfolioId === activePortfolioId && bc.visibility === 'SHOW')
      .forEach((bc) => {
        const { years: bcYears } = calculateFinancials(bc.financialData, bc.classification, activePortfolio.taxRate, globalSettings);
        bcYears.forEach((y, i) => {
          if (years[i]) {
            years[i].grossTurnover += y.grossTurnover;
            years[i].netTurnover += y.netTurnover;
            years[i].opEx += y.opEx;
            years[i].ebit += y.ebit;
            years[i].capex += y.capex;
            years[i].cashFlow += y.cashFlow;
          }
        });
      });

    return years;
  }, [businessCases, activePortfolio, activePortfolioId, globalSettings]);

  if (!activePortfolio) return <div className="p-8 text-slate-500">No portfolio selected.</div>;

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <header>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Consolidated Financials</h2>
        <p className="text-slate-500 mt-1">Aggregated P&L and Cash Flow for <strong>{activePortfolio.name}</strong></p>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-medium">Metric</th>
                {Array.from({ length: 10 }).map((_, i) => (
                  <th key={i} className="px-6 py-4 font-medium font-mono text-right w-32">{formatYear(i, globalSettings)}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-700">Gross Turnover</td>
                {consolidatedData.map((y, i) => (
                  <td key={i} className="px-6 py-4 text-right font-mono text-slate-600">{formatCurrency(y.grossTurnover, globalSettings, 0)}</td>
                ))}
              </tr>
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-700">Net Turnover</td>
                {consolidatedData.map((y, i) => (
                  <td key={i} className="px-6 py-4 text-right font-mono font-medium text-slate-900">{formatCurrency(y.netTurnover, globalSettings, 0)}</td>
                ))}
              </tr>
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-700">Operating Expenditure (OpEx)</td>
                {consolidatedData.map((y, i) => (
                  <td key={i} className="px-6 py-4 text-right font-mono text-slate-600">{formatCurrency(y.opEx, globalSettings, 0)}</td>
                ))}
              </tr>
              <tr className="hover:bg-slate-50 transition-colors bg-slate-50/50">
                <td className="px-6 py-4 font-medium text-slate-900">EBIT</td>
                {consolidatedData.map((y, i) => (
                  <td key={i} className="px-6 py-4 text-right font-mono font-medium text-slate-900">{formatCurrency(y.ebit, globalSettings, 0)}</td>
                ))}
              </tr>
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-700">Capital Expenditure (Capex)</td>
                {consolidatedData.map((y, i) => (
                  <td key={i} className="px-6 py-4 text-right font-mono text-slate-600">{formatCurrency(y.capex, globalSettings, 0)}</td>
                ))}
              </tr>
              <tr className="bg-indigo-50/30 border-t-2 border-indigo-100">
                <td className="px-6 py-4 font-bold text-indigo-900">Consolidated Cash Flow</td>
                {consolidatedData.map((y, i) => (
                  <td key={i} className={`px-6 py-4 text-right font-mono font-bold ${y.cashFlow < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {formatCurrency(y.cashFlow, globalSettings, 0)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
