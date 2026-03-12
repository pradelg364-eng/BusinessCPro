import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store';
import { BusinessCase, FinancialYearData, ProjectClassification, GlobalSettings } from '../types';
import { calculateQualitativeScores, calculateFinancials, getHorizon } from '../utils/finance';
import { formatCurrency, formatYear, getCurrencyLabel } from '../utils/format';
import { Save, Trash2, ArrowLeft, Calculator, Info, TrendingUp, Target, BarChart3 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar
} from 'recharts';

interface CaseEditorProps {
  caseId: string | null;
  onClose: () => void;
}

const defaultQualitative = {
  strategicFit: { alignment: 0.5, impact: 0.5, proprietaryFunction: 0.5, platformForGrowth: 0.5, durability: 0.5, synergies: 0.5, marketDefinition: 0.5, regulatoryImpact: 0.5, timeToMarketUrgency: 0.5 },
  commercialSuccess: { marketNeed: 0.4, marketMaturity: 0.4, competitivePositioning: 0.4, salesForceCapabilities: 0.4, marketKnowledge: 0.4 },
  technicalSuccess: { technologyGap: 0.4, technologyReadiness: 0.4, projectComplexity: 0.4, capabilitiesExistence: 0.4 },
};

const qualitativeCriteria = {
  strategicFit: {
    alignment: {
      label: "Fit with key elements of strategy",
      descriptions: {
        0.1: "Only peripheral fit with strategy",
        0.4: "Modest fit, but not with a key element of the strategy",
        0.7: "Good fit with a key element of the strategy",
        1.0: "Strong fit with several key elements of strategy"
      }
    },
    impact: {
      label: "Impact",
      descriptions: {
        0.1: "Minimal impact; no noticeable harm if project dropped",
        0.4: "Moderate competitive; financial impact",
        0.7: "Significant impact; difficult to recover if project unsuccessful or dropped",
        1.0: "BU/BA future depends on this program"
      }
    },
    proprietaryFunction: {
      label: "Proprietary function",
      descriptions: {
        0.1: "Easily copied",
        0.4: "Protected, but not a deterrent",
        0.7: "Solidly protected with trade secrets, patents; serves captive customers",
        1.0: "Protected through a combination of patents, trade secrets, raw material access …"
      }
    },
    platformForGrowth: {
      label: "Platform for Growth",
      descriptions: {
        0.1: "Dead-end/ one-of-a-kind",
        0.4: "Other opportunities for business extension",
        0.7: "Potential for diversification",
        1.0: "Opens up new technical and commercial fields"
      }
    },
    durability: {
      label: "Durability (Technical and Market)",
      descriptions: {
        0.1: "Non distinctive advantage; quickly \"leapfrogged\"",
        0.4: "May get a few good years",
        0.7: "Moderate life cycle (4-6 years) but little opportunity for incremental improvement",
        1.0: "Long life cycle with opportunity for incremental improvements"
      }
    },
    synergies: {
      label: "Synergies with other company operations",
      descriptions: {
        0.1: "Limited to a single BU/BA",
        0.4: "With work, could be applied to another BU/BA",
        0.7: "Could be adopted or have application among several BU/BAs",
        1.0: "Could be applied widely across the company"
      }
    },
    marketDefinition: {
      label: "Market definition",
      descriptions: {
        0.1: "Boundaries of market not clear, current market size hard to predict – market data is based on educated guess",
        0.4: "Boundaries of market are clear, current market size and projection for the next years are known",
        0.7: "Boundaries and sub-segments of market are clear, current market size and projection for the next years are known",
        1.0: "Boundaries and sub-segments and competitive structure of market are clear, current market size and projection for the next years are well-known"
      }
    },
    regulatoryImpact: {
      label: "Regulatory/Social/ Political Impact",
      descriptions: {
        0.1: "Negative",
        0.4: "Neutral",
        0.7: "Somewhat favorable (e.g. waste minimization, reduce hazards )",
        1.0: "Positive impact on high profile issues (e.g. plastics recycle)"
      }
    },
    timeToMarketUrgency: {
      label: "Time to market/ urgency: When is the product needed on the market?",
      descriptions: {
        0.1: "> 7 years, timing of the product on the market is not essential",
        0.4: "5 years",
        0.7: "3 years",
        1.0: "<1 year: Very esential to prioritize the product for launch ASAP"
      }
    }
  },
  commercialSuccess: {
    marketNeed: {
      label: "Market Need",
      descriptions: {
        0.1: "Extensive market development required; no apparent need",
        0.4: "Need must be highlighted for customers; product tailoring required",
        0.7: "Clear relationship between product and need; one-for-one substitution of competitor's product",
        1.0: "Product immediately responsive to customer need; direct substitute for existing company product"
      }
    },
    marketMaturity: {
      label: "Market Maturity",
      descriptions: {
        0.1: "Declining",
        0.4: "Mature/Embryonic (no growth)",
        0.7: "Modest growth (<15%/year)",
        1.0: "Rapid Growth (Over 20%/year)"
      }
    },
    competitivePositioning: {
      label: "Positioning in Competitive Landscape",
      descriptions: {
        0.1: "Poor",
        0.4: "Fair",
        0.7: "Favourable",
        1.0: "Very Strong"
      }
    },
    salesForceCapabilities: {
      label: "Sales force capabilities",
      descriptions: {
        0.1: "Must Develop; New to company",
        0.4: "Must develop beyond current limited use",
        0.7: "Need to tailor to proposed project",
        1.0: "Already in place"
      }
    },
    marketKnowledge: {
      label: "Market knowledge",
      descriptions: {
        0.1: "Unknown market; lack of knowledge, experience or competence",
        0.4: "Known market but lack knowledge, experience operating in this market",
        0.7: "Known market - abundant market and customer knowledge",
        1.0: "Very well known market - abundant market and customer knowledge and well developed customer base"
      }
    }
  },
  technicalSuccess: {
    technologyGap: {
      label: "Gap in Technology used in Product (external)",
      descriptions: {
        0.1: "Large gulf between current practice and objective; must invent new science",
        0.4: "\"Order of Magnitude\" change proposed",
        0.7: "Step change short of \"order of magnitude\"",
        1.0: "Incremental improvement; more engineering in focus"
      }
    },
    technologyReadiness: {
      label: "Technological readiness level (internal)",
      descriptions: {
        0.1: "Lowest level. Scientific research begins to be translated into applied R&D",
        0.4: "Basic technological components are integrated to establish they will work together",
        0.7: "Representative prototypes tested in a simulated operational environment",
        1.0: "Highest level. Actual application of technology in its final form under operational conditions"
      }
    },
    projectComplexity: {
      label: "Project complexity",
      descriptions: {
        0.1: "Difficult to define; many hurdles",
        0.4: "Easy to define; many hurdles",
        0.7: "A challenge; but do-able",
        1.0: "Straight forward"
      }
    },
    capabilitiesExistence: {
      label: "Existence of capabilities and facilities",
      descriptions: {
        0.1: "No appropriate capabilities/facilities inhouse or on market",
        0.4: "Capabilities/facilities do not exist inhouse but could be developed at an outsourced provider",
        0.7: "Capabilities/facilities can be easily built or outsourced in a short timeframe (< 6 months)",
        1.0: "Needed capabilities/facilities exist inhouse or can be easily outsourced"
      }
    }
  }
};

const financialDefinitions: Record<string, string> = {
  volume: "Consider how fast the market entry will happen. New products tend to see slower ramp up than successor products. Remember to specify the units correctly.",
  actualVolume: "Actual sales volume achieved post-launch.",
  bookedVolume: "Confirmed orders or booked sales volume not yet shipped.",
  unitPrice: "Enter the avg sales price. Consider how stable prices are over time.",
  cannibalization: "If sales of the new product replace an existing product, this must be indicated. The net turnover is new product sales minus cannibalized sales. We are only interested in incremental effects.",
  variableCosts: "This is the variable costs - at standard prices for hours and materials.",
  rdDisbursements: "FTE expenses are internal hours for the project in R&D, Supply Chain and Sales and Marketing. Purchases are costs of external advisors, tools, market research and all other project costs (not investments).",
  marketingExpenses: "Fixed expenses separated into factory and sales company expenses other than project expenses. Included as incremental costs.",
  capexStandard: "General factory depreciation is calculated from allocated percentage of growth-related general-purpose investments. Project specific investments are primarily equipment.",
  capexSpecial: "Remember to add all project investments in the year they are activated.",
};

const getClosestDescription = (value: number, descriptions: Record<number, string>) => {
  const steps = [0.1, 0.4, 0.7, 1.0];
  const closest = steps.reduce((prev, curr) => Math.abs(curr - value) < Math.abs(prev - value) ? curr : prev);
  return descriptions[closest];
};

export const CaseEditor: React.FC<CaseEditorProps> = ({ caseId, onClose }) => {
  const { businessCases, addBusinessCase, updateBusinessCase, deleteBusinessCase, portfolios, activePortfolioId, globalSettings } = useAppStore();
  const activePortfolio = portfolios.find(p => p.id === activePortfolioId);
  const existingCase = businessCases.find((bc) => bc.id === caseId);

  const [formData, setFormData] = useState<Partial<BusinessCase>>({
    name: '',
    description: '',
    businessUnit: '',
    marketSegment: '',
    classification: 'Derivative',
    qualitativeAssessment: defaultQualitative,
    financialData: Array.from({ length: 10 }, (_, i) => ({
      year: i + 1, volume: 0, actualVolume: 0, bookedVolume: 0, unitPrice: 0, cannibalization: 0, synergySales: 0,
      variableCosts: 0, rdDisbursements: 0, marketingExpenses: 0, capexStandard: 0, capexSpecial: 0
    })),
    visibility: 'SHOW',
    marketConfidenceIndex: 5,
  });

  useEffect(() => {
    if (existingCase) {
      // Ensure we have the new fields if opening an old case
      const mergedQualitative = {
        ...defaultQualitative,
        ...existingCase.qualitativeAssessment,
        strategicFit: {
          ...defaultQualitative.strategicFit,
          ...existingCase.qualitativeAssessment?.strategicFit,
        },
        commercialSuccess: {
          ...defaultQualitative.commercialSuccess,
          ...existingCase.qualitativeAssessment?.commercialSuccess,
        },
        technicalSuccess: {
          ...defaultQualitative.technicalSuccess,
          ...existingCase.qualitativeAssessment?.technicalSuccess,
        }
      };
      setFormData({ ...existingCase, qualitativeAssessment: mergedQualitative });
    }
  }, [existingCase]);

  const handleSave = () => {
    if (!activePortfolioId) return;
    
    if (existingCase) {
      updateBusinessCase(existingCase.id, formData);
    } else {
      const newCase: BusinessCase = {
        ...(formData as BusinessCase),
        id: uuidv4(),
        portfolioId: activePortfolioId,
        version: 1,
        lastModified: new Date().toISOString(),
        author: 'Current User', // In a real app, this would come from auth
      };
      addBusinessCase(newCase);
    }
    onClose();
  };

  const handleDelete = () => {
    if (existingCase) {
      deleteBusinessCase(existingCase.id);
      onClose();
    }
  };

  const updateQualitative = (category: keyof typeof defaultQualitative, field: string, value: number) => {
    setFormData((prev) => ({
      ...prev,
      qualitativeAssessment: {
        ...prev.qualitativeAssessment!,
        [category]: {
          ...prev.qualitativeAssessment![category],
          [field]: value,
        },
      },
    }));
  };

  const updateFinancial = (yearIndex: number, field: keyof FinancialYearData, value: number) => {
    setFormData((prev) => {
      const newData = [...prev.financialData!];
      newData[yearIndex] = { ...newData[yearIndex], [field]: value };
      return { ...prev, financialData: newData };
    });
  };

  if (!activePortfolio) return <div className="p-8 text-slate-500">No active portfolio.</div>;

  const scores = calculateQualitativeScores(formData.qualitativeAssessment!);
  const horizon = getHorizon(formData.classification as ProjectClassification);
  const financials = calculateFinancials(formData.financialData!, formData.classification as ProjectClassification, activePortfolio.taxRate, globalSettings);

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{formData.name || 'Untitled Business Case'}</h2>
            <p className="text-xs text-slate-500 font-mono">
              {existingCase ? `v${existingCase.version} • Last modified: ${new Date(existingCase.lastModified).toLocaleString()}` : 'New Draft'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {existingCase && (
            <button onClick={handleDelete} className="flex items-center gap-2 px-4 py-2 text-rose-600 hover:bg-rose-50 rounded-lg text-sm font-medium transition-colors">
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          )}
          <button onClick={handleSave} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg text-sm font-medium shadow-sm transition-colors">
            <Save className="w-4 h-4" /> Save Case
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Metadata Section */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 mb-6 border-b border-slate-100 pb-4">Project Metadata</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Project Name</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Business Unit</label>
                  <input type="text" value={formData.businessUnit} onChange={(e) => setFormData({ ...formData, businessUnit: e.target.value })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" />
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Classification</label>
                  <select value={formData.classification} onChange={(e) => setFormData({ ...formData, classification: e.target.value as ProjectClassification })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white">
                    <option value="Adaptation">Adaptation ({getHorizon('Adaptation')}-Year, {globalSettings.waccAdaptation * 100}% WACC)</option>
                    <option value="Derivative">Derivative ({getHorizon('Derivative')}-Year, {globalSettings.waccDerivative * 100}% WACC)</option>
                    <option value="Platform">Platform ({getHorizon('Platform')}-Year, {globalSettings.waccPlatform * 100}% WACC)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Market Confidence Index (1-10)</label>
                  <input type="number" min="1" max="10" value={formData.marketConfidenceIndex} onChange={(e) => setFormData({ ...formData, marketConfidenceIndex: Number(e.target.value) })} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" />
                </div>
              </div>
            </div>
          </section>

          {/* Qualitative Assessment */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
              <h3 className="text-lg font-semibold text-slate-900">Qualitative Assessment</h3>
              <div className="flex gap-4 text-sm">
                <div className="bg-slate-50 px-3 py-1 rounded-md border border-slate-200">
                  <span className="text-slate-500 mr-2">Feasibility:</span>
                  <span className="font-mono font-medium text-indigo-600">{(scores.feasibilityScore * 100).toFixed(1)}%</span>
                </div>
                <div className="bg-slate-50 px-3 py-1 rounded-md border border-slate-200">
                  <span className="text-slate-500 mr-2">Aggregate:</span>
                  <span className="font-mono font-medium text-emerald-600">{(scores.aggregateScore * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Strategic Fit */}
              <div className="space-y-4">
                <h4 className="font-medium text-slate-900 flex items-center justify-between">
                  Strategic Fit <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{(scores.strategicFitScore * 100).toFixed(0)}%</span>
                </h4>
                {Object.entries(formData.qualitativeAssessment!.strategicFit).map(([key, value]) => {
                  const criteria = qualitativeCriteria.strategicFit[key as keyof typeof qualitativeCriteria.strategicFit];
                  return (
                    <div key={key} className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <label className="block text-xs font-medium text-slate-700 mb-2">{criteria?.label || key}</label>
                      <input type="range" min="0.1" max="1.0" step="0.3" value={value as number} onChange={(e) => updateQualitative('strategicFit', key, parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1 mb-2"><span>10%</span><span>40%</span><span>70%</span><span>100%</span></div>
                      {criteria && (
                        <p className="text-[11px] text-slate-500 leading-tight h-8">
                          {getClosestDescription(value as number, criteria.descriptions)}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Commercial Success */}
              <div className="space-y-4">
                <h4 className="font-medium text-slate-900 flex items-center justify-between">
                  Commercial Success <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{(scores.commercialSuccessScore * 100).toFixed(0)}%</span>
                </h4>
                {Object.entries(formData.qualitativeAssessment!.commercialSuccess).map(([key, value]) => {
                  const criteria = qualitativeCriteria.commercialSuccess[key as keyof typeof qualitativeCriteria.commercialSuccess];
                  return (
                    <div key={key} className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <label className="block text-xs font-medium text-slate-700 mb-2">{criteria?.label || key}</label>
                      <input type="range" min="0.1" max="1.0" step="0.3" value={value as number} onChange={(e) => updateQualitative('commercialSuccess', key, parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1 mb-2"><span>10%</span><span>40%</span><span>70%</span><span>100%</span></div>
                      {criteria && (
                        <p className="text-[11px] text-slate-500 leading-tight h-8">
                          {getClosestDescription(value as number, criteria.descriptions)}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Technical Success */}
              <div className="space-y-4">
                <h4 className="font-medium text-slate-900 flex items-center justify-between">
                  Technical Success <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{(scores.technicalSuccessScore * 100).toFixed(0)}%</span>
                </h4>
                {Object.entries(formData.qualitativeAssessment!.technicalSuccess).map(([key, value]) => {
                  const criteria = qualitativeCriteria.technicalSuccess[key as keyof typeof qualitativeCriteria.technicalSuccess];
                  return (
                    <div key={key} className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <label className="block text-xs font-medium text-slate-700 mb-2">{criteria?.label || key}</label>
                      <input type="range" min="0.1" max="1.0" step="0.3" value={value as number} onChange={(e) => updateQualitative('technicalSuccess', key, parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1 mb-2"><span>10%</span><span>40%</span><span>70%</span><span>100%</span></div>
                      {criteria && (
                        <p className="text-[11px] text-slate-500 leading-tight h-8">
                          {getClosestDescription(value as number, criteria.descriptions)}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Financial Projections */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
              <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-slate-400" /> Financial Projections
              </h3>
              <div className="flex gap-4 text-sm">
                <div className="bg-slate-50 px-3 py-1 rounded-md border border-slate-200">
                  <span className="text-slate-500 mr-2">NPV:</span>
                  <span className={`font-mono font-medium ${financials.npv < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {formatCurrency(financials.npv, globalSettings)}
                  </span>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-y border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-medium">Metric</th>
                    {Array.from({ length: horizon }).map((_, i) => (
                      <th key={i} className="px-4 py-3 font-medium font-mono text-right w-32">{formatYear(i, globalSettings)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <FinancialRow label="Projected Volume (Units)" field="volume" data={formData.financialData!} horizon={horizon} onChange={updateFinancial} settings={globalSettings} />
                  <FinancialRow label={`Unit Price (${getCurrencyLabel(globalSettings)})`} field="unitPrice" data={formData.financialData!} horizon={horizon} onChange={updateFinancial} settings={globalSettings} isCurrency />
                  <FinancialRow label={`Cannibalization (${getCurrencyLabel(globalSettings)})`} field="cannibalization" data={formData.financialData!} horizon={horizon} onChange={updateFinancial} settings={globalSettings} isCurrency />
                  <FinancialRow label={`Synergy Sales (${getCurrencyLabel(globalSettings)})`} field="synergySales" data={formData.financialData!} horizon={horizon} onChange={updateFinancial} settings={globalSettings} isCurrency />
                  <FinancialRow label={`Variable Costs (${getCurrencyLabel(globalSettings)})`} field="variableCosts" data={formData.financialData!} horizon={horizon} onChange={updateFinancial} settings={globalSettings} isCurrency />
                  <FinancialRow label={`R&D Disbursements (${getCurrencyLabel(globalSettings)})`} field="rdDisbursements" data={formData.financialData!} horizon={horizon} onChange={updateFinancial} settings={globalSettings} isCurrency />
                  <FinancialRow label={`Marketing Expenses (${getCurrencyLabel(globalSettings)})`} field="marketingExpenses" data={formData.financialData!} horizon={horizon} onChange={updateFinancial} settings={globalSettings} isCurrency />
                  <FinancialRow label={`Capex Standard (${getCurrencyLabel(globalSettings)})`} field="capexStandard" data={formData.financialData!} horizon={horizon} onChange={updateFinancial} settings={globalSettings} isCurrency />
                  <FinancialRow label={`Capex Special (${getCurrencyLabel(globalSettings)})`} field="capexSpecial" data={formData.financialData!} horizon={horizon} onChange={updateFinancial} settings={globalSettings} isCurrency />
                  
                  {/* Calculated Rows */}
                  <tr className="bg-slate-50/50">
                    <td className="px-4 py-3 font-medium text-slate-700">Net Turnover</td>
                    {financials.years.map((y, i) => (
                      <td key={i} className="px-4 py-3 text-right font-mono text-slate-600">{formatCurrency(y.netTurnover, globalSettings, 0)}</td>
                    ))}
                  </tr>
                  <tr className="bg-slate-50/50">
                    <td className="px-4 py-3 font-medium text-slate-700">EBIT</td>
                    {financials.years.map((y, i) => (
                      <td key={i} className="px-4 py-3 text-right font-mono text-slate-600">{formatCurrency(y.ebit, globalSettings, 0)}</td>
                    ))}
                  </tr>
                  <tr className="bg-indigo-50/30 border-t-2 border-indigo-100">
                    <td className="px-4 py-3 font-semibold text-indigo-900">Cash Flow</td>
                    {financials.years.map((y, i) => (
                      <td key={i} className={`px-4 py-3 text-right font-mono font-medium ${y.cashFlow < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {formatCurrency(y.cashFlow, globalSettings, 0)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Launch Performance Tracking */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-semibold text-slate-900">Launch Performance Tracking</h3>
              </div>
              <div className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
                Actual vs. Projected Volume
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <div className="lg:col-span-2 overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-y border-slate-200">
                    <tr>
                      <th className="px-4 py-3 font-medium min-w-[200px]">Metric</th>
                      {Array.from({ length: horizon }).map((_, i) => (
                        <th key={i} className="px-4 py-3 font-medium font-mono text-right w-32">{formatYear(i, globalSettings)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <FinancialRow label="Actual Volume (Units)" field="actualVolume" data={formData.financialData!} horizon={horizon} onChange={updateFinancial} settings={globalSettings} />
                    <FinancialRow label="Booked Volume (Units)" field="bookedVolume" data={formData.financialData!} horizon={horizon} onChange={updateFinancial} settings={globalSettings} />
                    
                    <tr className="bg-slate-50/50">
                      <td className="px-4 py-3 font-medium text-slate-700">Volume Variance (%)</td>
                      {formData.financialData!.slice(0, horizon).map((d, i) => {
                        const variance = d.volume > 0 ? ((d.actualVolume || 0) - d.volume) / d.volume : 0;
                        return (
                          <td key={i} className={`px-4 py-3 text-right font-mono font-medium ${variance < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {d.volume > 0 ? `${(variance * 100).toFixed(1)}%` : '-'}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col">
                <h4 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" /> Volume Comparison
                </h4>
                <div className="flex-1 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={formData.financialData!.slice(0, horizon)}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="year" tickFormatter={(val) => `Y${val}`} tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                        itemStyle={{ fontSize: '12px' }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                      <Bar dataKey="volume" name="Projected" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="actualVolume" name="Actual" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="bookedVolume" name="Booked" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

const FinancialRow = ({ label, field, data, horizon, onChange, settings, isCurrency }: { 
  label: string, 
  field: keyof FinancialYearData, 
  data: FinancialYearData[], 
  horizon: number, 
  onChange: (i: number, f: keyof FinancialYearData, v: number) => void,
  settings: GlobalSettings,
  isCurrency?: boolean
}) => (
  <tr className="hover:bg-slate-50 transition-colors">
    <td className="px-4 py-3 font-medium text-slate-700 flex items-center gap-2">
      {label}
      {financialDefinitions[field] && (
        <div className="group relative flex items-center">
          <Info className="w-4 h-4 text-slate-400 cursor-help" />
          <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 w-64 p-2 bg-slate-800 text-white text-xs rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none">
            {financialDefinitions[field]}
          </div>
        </div>
      )}
    </td>
    {Array.from({ length: horizon }).map((_, i) => {
      const rawValue = data[i]?.[field] || 0;
      const displayValue = isCurrency ? rawValue / settings.currencyScale : rawValue;
      
      return (
        <td key={i} className="px-2 py-2">
          <input
            type="number"
            value={displayValue}
            onChange={(e) => {
              const val = parseFloat(e.target.value) || 0;
              const finalValue = isCurrency ? val * settings.currencyScale : val;
              onChange(i, field, finalValue);
            }}
            className="w-full px-2 py-1 text-right font-mono text-sm border border-transparent hover:border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded bg-transparent focus:bg-white transition-all outline-none"
          />
        </td>
      );
    })}
  </tr>
);
