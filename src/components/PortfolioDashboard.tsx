import React, { useMemo } from 'react';
import { useAppStore } from '../store';
import { calculateFinancials, calculateQualitativeScores } from '../utils/finance';
import { formatCurrency, formatYear } from '../utils/format';
import {
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Legend, BarChart, Bar
} from 'recharts';

export const PortfolioDashboard: React.FC = () => {
  const { businessCases, portfolios, activePortfolioId, globalSettings } = useAppStore();
  const activePortfolio = portfolios.find(p => p.id === activePortfolioId);

  const aggregatedMetrics = useMemo(() => {
    if (!activePortfolio) return null;

    let totalNPV = 0;
    let totalCapex = 0;
    let totalProjectExpensePV = 0;
    let totalEBITYear5 = 0;
    let totalTurnoverYear1To5 = 0;

    const portfolioCases = businessCases.filter(bc => bc.portfolioId === activePortfolioId && bc.visibility === 'SHOW');

    const bubbleData = portfolioCases.map((bc) => {
      const { npv, totalCapex: capex, totalProjectExpensePV: expensePV, years } = calculateFinancials(
        bc.financialData,
        bc.classification,
        activePortfolio.taxRate,
        globalSettings
      );
      const { strategicFitScore } = calculateQualitativeScores(bc.qualitativeAssessment);

      totalNPV += npv;
      totalCapex += capex;
      totalProjectExpensePV += expensePV;

      if (years[4]) {
        totalEBITYear5 += years[4].ebit;
      }

      years.slice(0, 5).forEach((y) => {
        totalTurnoverYear1To5 += y.netTurnover;
      });

      return {
        id: bc.id,
        name: bc.name,
        businessUnit: bc.businessUnit,
        strategicFit: strategicFitScore,
        npv,
        capex,
      };
    });

    const npvExpenseRatio = totalProjectExpensePV > 0 ? totalNPV / (totalCapex + totalProjectExpensePV) : 0;
    
    const totalBaselineTurnoverYear1To5 = Object.values(activePortfolio.globalBaselineSales)
      .slice(0, 5)
      .reduce((a, b) => a + b, 0);
    const innovationIndex = (totalBaselineTurnoverYear1To5 + totalTurnoverYear1To5) > 0 
      ? totalTurnoverYear1To5 / (totalBaselineTurnoverYear1To5 + totalTurnoverYear1To5)
      : 0;

    return {
      totalNPV,
      totalCapex,
      npvExpenseRatio,
      totalEBITYear5,
      innovationIndex,
      bubbleData,
    };
  }, [businessCases, activePortfolio, activePortfolioId, globalSettings]);

  const gapAnalysisData = useMemo(() => {
    if (!activePortfolio) return [];
    const data = [];
    const portfolioCases = businessCases.filter(bc => bc.portfolioId === activePortfolioId && bc.visibility === 'SHOW');

    for (let i = 1; i <= 10; i++) {
      let newProjectsTurnover = 0;
      portfolioCases.forEach((bc) => {
        const { years } = calculateFinancials(bc.financialData, bc.classification, activePortfolio.taxRate, globalSettings);
        if (years[i - 1]) {
          newProjectsTurnover += years[i - 1].netTurnover;
        }
      });

      data.push({
        year: formatYear(i, globalSettings),
        baseline: activePortfolio.globalBaselineSales[i] || 0,
        newProjects: newProjectsTurnover,
      });
    }
    return data;
  }, [businessCases, activePortfolio, activePortfolioId, globalSettings]);

  const launchPerformanceData = useMemo(() => {
    if (!activePortfolio) return [];
    const data = [];
    const portfolioCases = businessCases.filter(bc => bc.portfolioId === activePortfolioId && bc.visibility === 'SHOW');

    for (let i = 1; i <= 10; i++) {
      let totalProjectedVolume = 0;
      let totalActualVolume = 0;
      let totalBookedVolume = 0;

      portfolioCases.forEach((bc) => {
        const yearData = bc.financialData.find(d => d.year === i);
        if (yearData) {
          totalProjectedVolume += yearData.volume || 0;
          totalActualVolume += yearData.actualVolume || 0;
          totalBookedVolume += yearData.bookedVolume || 0;
        }
      });

      data.push({
        year: `Year ${i}`,
        projected: totalProjectedVolume,
        actual: totalActualVolume,
        booked: totalBookedVolume,
      });
    }
    return data;
  }, [businessCases, activePortfolio, activePortfolioId]);

  if (!activePortfolio || !aggregatedMetrics) {
    return <div className="p-8 text-slate-500">No portfolio selected.</div>;
  }

  return (
    <div className="p-8 space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">{activePortfolio.name} Dashboard</h2>
        <p className="text-slate-500 mt-1">{activePortfolio.description || 'Aggregated metrics and strategic mapping'}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Innovation Index"
          value={`${(aggregatedMetrics.innovationIndex * 100).toFixed(1)}%`}
          subtitle={`Target: > ${(activePortfolio.targetInnovationIndex * 100).toFixed(1)}%`}
          trend={aggregatedMetrics.innovationIndex >= activePortfolio.targetInnovationIndex ? 'positive' : 'negative'}
        />
        <MetricCard
          title="Portfolio NPV"
          value={formatCurrency(aggregatedMetrics.totalNPV, globalSettings)}
          subtitle={`Target: ${formatCurrency(activePortfolio.targetNpv, globalSettings)}`}
          trend={aggregatedMetrics.totalNPV >= activePortfolio.targetNpv ? 'positive' : 'negative'}
        />
        <MetricCard
          title="NPV / Expense Ratio"
          value={aggregatedMetrics.npvExpenseRatio.toFixed(2)}
          subtitle="Resource utilization efficiency"
        />
        <MetricCard
          title="Year 5 EBIT Impact"
          value={formatCurrency(aggregatedMetrics.totalEBITYear5, globalSettings)}
          subtitle="Consolidated maturity benchmark"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Strategic Portfolio Mapping</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" dataKey="strategicFit" name="Strategic Fit" domain={[0, 1]} tick={{ fontSize: 12 }} />
                <YAxis type="number" dataKey="npv" name="NPV" tickFormatter={(val) => formatCurrency(val, globalSettings, 0)} tick={{ fontSize: 12 }} />
                <ZAxis type="number" dataKey="capex" range={[50, 400]} name="Capex" />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip settings={globalSettings} />} />
                <Scatter name="Projects" data={aggregatedMetrics.bubbleData} fill="#4f46e5" fillOpacity={0.6} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Innovation Gap Analysis</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={gapAnalysisData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(val) => formatCurrency(val, globalSettings, 0)} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value: number) => formatCurrency(value, globalSettings)} />
                <Legend />
                <Area type="monotone" dataKey="baseline" stackId="1" stroke="#94a3b8" fill="#cbd5e1" name="Baseline Sales" />
                <Area type="monotone" dataKey="newProjects" stackId="1" stroke="#10b981" fill="#34d399" name="New Projects Turnover" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 lg:col-span-2">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Portfolio Launch Performance (Units)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={launchPerformanceData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Legend />
                <Bar dataKey="projected" name="Aggregated Projected Volume" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="Aggregated Actual Volume" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="booked" name="Aggregated Booked Volume" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, subtitle, trend }: { title: string; value: string; subtitle: string; trend?: 'positive' | 'negative' }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col">
    <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">{title}</span>
    <span className={`text-3xl font-light mt-2 ${trend === 'negative' ? 'text-rose-500' : 'text-slate-900'}`}>{value}</span>
    <span className="text-xs text-slate-400 mt-auto pt-4">{subtitle}</span>
  </div>
);

const CustomTooltip = ({ active, payload, settings }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl text-sm border border-slate-700">
        <p className="font-bold mb-1">{data.name}</p>
        <p className="text-slate-300">BU: {data.businessUnit}</p>
        <p className="text-slate-300">Fit: {data.strategicFit.toFixed(2)}</p>
        <p className="text-slate-300">NPV: {formatCurrency(data.npv, settings)}</p>
        <p className="text-slate-300">Capex: {formatCurrency(data.capex, settings)}</p>
      </div>
    );
  }
  return null;
};
