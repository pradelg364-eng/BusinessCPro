import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BusinessCase, Portfolio, GlobalSettings } from './types';

interface AppState {
  globalSettings: GlobalSettings;
  portfolios: Portfolio[];
  activePortfolioId: string | null;
  businessCases: BusinessCase[];
  updateGlobalSettings: (updates: Partial<GlobalSettings>) => void;
  addPortfolio: (portfolio: Portfolio) => void;
  updatePortfolio: (id: string, updates: Partial<Portfolio>) => void;
  deletePortfolio: (id: string) => void;
  setActivePortfolio: (id: string) => void;
  addBusinessCase: (businessCase: BusinessCase) => void;
  updateBusinessCase: (id: string, updates: Partial<BusinessCase>) => void;
  deleteBusinessCase: (id: string) => void;
}

const defaultGlobalSettings: GlobalSettings = {
  currentYear: new Date().getFullYear(),
  currencySymbol: '$',
  currencyScale: 1000000,
  waccAdaptation: 0.10,
  waccDerivative: 0.12,
  waccPlatform: 0.16,
};

const defaultPortfolios: Portfolio[] = [
  {
    id: 'p1',
    name: 'Global Enterprise',
    description: 'Core enterprise software and platform solutions.',
    type: 'Business Unit',
    taxRate: 0.25,
    globalCapexBudget: 5000000,
    targetNpv: 10000000,
    targetInnovationIndex: 0.25,
    globalBaselineSales: {
      1: 1000000, 2: 1050000, 3: 1100000, 4: 1150000, 5: 1200000,
      6: 1250000, 7: 1300000, 8: 1350000, 9: 1400000, 10: 1450000,
    },
    globalBaselineEbit: {
      1: 150000, 2: 157500, 3: 165000, 4: 172500, 5: 180000,
      6: 187500, 7: 195000, 8: 202500, 9: 210000, 10: 217500,
    },
  },
  {
    id: 'p2',
    name: 'Consumer Electronics',
    description: 'Smart devices, wearables, and home automation products.',
    type: 'Market Segment',
    taxRate: 0.21,
    globalCapexBudget: 8000000,
    targetNpv: 15000000,
    targetInnovationIndex: 0.40,
    globalBaselineSales: {
      1: 2000000, 2: 2100000, 3: 2200000, 4: 2300000, 5: 2400000,
      6: 2500000, 7: 2600000, 8: 2700000, 9: 2800000, 10: 2900000,
    },
    globalBaselineEbit: {
      1: 300000, 2: 315000, 3: 330000, 4: 345000, 5: 360000,
      6: 375000, 7: 390000, 8: 405000, 9: 420000, 10: 435000,
    },
  },
  {
    id: 'p3',
    name: 'Cloud Services',
    description: 'Infrastructure, AI analytics, and edge computing.',
    type: 'Corporate',
    taxRate: 0.20,
    globalCapexBudget: 12000000,
    targetNpv: 25000000,
    targetInnovationIndex: 0.50,
    globalBaselineSales: {
      1: 5000000, 2: 5500000, 3: 6000000, 4: 6500000, 5: 7000000,
      6: 7500000, 7: 8000000, 8: 8500000, 9: 9000000, 10: 9500000,
    },
    globalBaselineEbit: {
      1: 1000000, 2: 1100000, 3: 1200000, 4: 1300000, 5: 1400000,
      6: 1500000, 7: 1600000, 8: 1700000, 9: 1800000, 10: 1900000,
    },
  }
];

const defaultBusinessCases: BusinessCase[] = [
  {
    id: '1',
    portfolioId: 'p1',
    name: 'Project Alpha - NextGen Platform',
    description: 'A revolutionary new platform for our core market.',
    businessUnit: 'Core Tech',
    marketSegment: 'Enterprise',
    classification: 'Platform',
    qualitativeAssessment: {
      strategicFit: { alignment: 0.9, impact: 0.8, proprietaryFunction: 0.9, platformForGrowth: 0.8, durability: 0.7, synergies: 0.7, marketDefinition: 0.8, regulatoryImpact: 0.9, timeToMarketUrgency: 0.5 },
      commercialSuccess: { marketNeed: 0.8, marketMaturity: 0.9, competitivePositioning: 0.8, salesForceCapabilities: 0.6, marketKnowledge: 0.7 },
      technicalSuccess: { technologyGap: 0.4, technologyReadiness: 0.5, projectComplexity: 0.6, capabilitiesExistence: 0.7 },
    },
    financialData: Array.from({ length: 10 }, (_, i) => ({
      year: i + 1,
      volume: i < 2 ? 0 : 50000 * (i - 1),
      unitPrice: 120,
      cannibalization: i < 2 ? 0 : 10000 * (i - 1),
      synergySales: 0,
      variableCosts: i < 2 ? 0 : 20000 * (i - 1),
      rdDisbursements: i < 3 ? 2000000 : 500000,
      marketingExpenses: i === 2 ? 1000000 : 200000,
      capexStandard: i === 0 ? 5000000 : 0,
      capexSpecial: i === 1 ? 2000000 : 0,
    })),
    version: 1,
    lastModified: new Date().toISOString(),
    author: 'System',
    visibility: 'SHOW',
    marketConfidenceIndex: 7,
  },
  {
    id: '2',
    portfolioId: 'p1',
    name: 'Project Beta - Feature Refresh',
    description: 'Minor update to existing product line.',
    businessUnit: 'Consumer',
    marketSegment: 'Retail',
    classification: 'Adaptation',
    qualitativeAssessment: {
      strategicFit: { alignment: 0.6, impact: 0.4, proprietaryFunction: 0.3, platformForGrowth: 0.5, durability: 0.6, synergies: 0.2, marketDefinition: 0.5, regulatoryImpact: 0.6, timeToMarketUrgency: 0.9 },
      commercialSuccess: { marketNeed: 0.7, marketMaturity: 0.5, competitivePositioning: 0.4, salesForceCapabilities: 0.9, marketKnowledge: 0.6 },
      technicalSuccess: { technologyGap: 0.9, technologyReadiness: 0.9, projectComplexity: 0.8, capabilitiesExistence: 0.9 },
    },
    financialData: Array.from({ length: 10 }, (_, i) => ({
      year: i + 1,
      volume: 100000,
      unitPrice: 45,
      cannibalization: 20000,
      synergySales: 5000,
      variableCosts: 25000,
      rdDisbursements: i === 0 ? 500000 : 0,
      marketingExpenses: i === 0 ? 200000 : 50000,
      capexStandard: i === 0 ? 1000000 : 0,
      capexSpecial: 0,
    })),
    version: 1,
    lastModified: new Date().toISOString(),
    author: 'System',
    visibility: 'SHOW',
    marketConfidenceIndex: 9,
  },
  {
    id: '3',
    portfolioId: 'p1',
    name: 'Project Gamma - Legacy Migration',
    description: 'Migrating legacy clients to the new architecture.',
    businessUnit: 'Core Tech',
    marketSegment: 'Enterprise',
    classification: 'Derivative',
    qualitativeAssessment: {
      strategicFit: { alignment: 0.8, impact: 0.9, proprietaryFunction: 0.6, platformForGrowth: 0.7, durability: 0.8, synergies: 0.5, marketDefinition: 0.7, regulatoryImpact: 0.8, timeToMarketUrgency: 0.7 },
      commercialSuccess: { marketNeed: 0.9, marketMaturity: 0.8, competitivePositioning: 0.5, salesForceCapabilities: 0.8, marketKnowledge: 0.8 },
      technicalSuccess: { technologyGap: 0.2, technologyReadiness: 0.8, projectComplexity: 0.4, capabilitiesExistence: 0.6 },
    },
    financialData: Array.from({ length: 10 }, (_, i) => ({
      year: i + 1,
      volume: i < 1 ? 0 : 20000 * i,
      unitPrice: 80,
      cannibalization: 5000 * i,
      synergySales: 2000 * i,
      variableCosts: 15000 * i,
      rdDisbursements: i < 2 ? 800000 : 100000,
      marketingExpenses: i === 1 ? 300000 : 50000,
      capexStandard: i === 0 ? 1500000 : 0,
      capexSpecial: 0,
    })),
    version: 1,
    lastModified: new Date().toISOString(),
    author: 'System',
    visibility: 'SHOW',
    marketConfidenceIndex: 8,
  },
  {
    id: '4',
    portfolioId: 'p2',
    name: 'Smart Home Hub v2',
    description: 'Next generation central hub for smart home automation.',
    businessUnit: 'Smart Home',
    marketSegment: 'Consumer',
    classification: 'Platform',
    qualitativeAssessment: {
      strategicFit: { alignment: 0.9, impact: 0.7, proprietaryFunction: 0.8, platformForGrowth: 0.9, durability: 0.8, synergies: 0.9, marketDefinition: 0.8, regulatoryImpact: 0.7, timeToMarketUrgency: 0.8 },
      commercialSuccess: { marketNeed: 0.8, marketMaturity: 0.6, competitivePositioning: 0.7, salesForceCapabilities: 0.8, marketKnowledge: 0.7 },
      technicalSuccess: { technologyGap: 0.5, technologyReadiness: 0.6, projectComplexity: 0.7, capabilitiesExistence: 0.8 },
    },
    financialData: Array.from({ length: 10 }, (_, i) => ({
      year: i + 1,
      volume: i < 2 ? 0 : 150000 * (i - 1),
      unitPrice: 199,
      cannibalization: i < 2 ? 0 : 30000 * (i - 1),
      synergySales: i < 2 ? 0 : 50000 * (i - 1),
      variableCosts: i < 2 ? 0 : 80000 * (i - 1),
      rdDisbursements: i < 3 ? 3000000 : 800000,
      marketingExpenses: i === 2 ? 2000000 : 500000,
      capexStandard: i === 0 ? 4000000 : 0,
      capexSpecial: i === 1 ? 1500000 : 0,
    })),
    version: 1,
    lastModified: new Date().toISOString(),
    author: 'System',
    visibility: 'SHOW',
    marketConfidenceIndex: 8,
  },
  {
    id: '5',
    portfolioId: 'p2',
    name: 'Wearable Fitness Tracker',
    description: 'Entry-level fitness band with basic health tracking.',
    businessUnit: 'Wearables',
    marketSegment: 'Consumer',
    classification: 'Derivative',
    qualitativeAssessment: {
      strategicFit: { alignment: 0.7, impact: 0.5, proprietaryFunction: 0.4, platformForGrowth: 0.6, durability: 0.5, synergies: 0.6, marketDefinition: 0.6, regulatoryImpact: 0.5, timeToMarketUrgency: 0.9 },
      commercialSuccess: { marketNeed: 0.9, marketMaturity: 0.8, competitivePositioning: 0.5, salesForceCapabilities: 0.9, marketKnowledge: 0.8 },
      technicalSuccess: { technologyGap: 0.8, technologyReadiness: 0.9, projectComplexity: 0.3, capabilitiesExistence: 0.9 },
    },
    financialData: Array.from({ length: 10 }, (_, i) => ({
      year: i + 1,
      volume: 300000 + (i * 50000),
      unitPrice: 49,
      cannibalization: 50000,
      synergySales: 10000,
      variableCosts: 200000 + (i * 30000),
      rdDisbursements: i === 0 ? 1000000 : 200000,
      marketingExpenses: i === 0 ? 1500000 : 400000,
      capexStandard: i === 0 ? 2000000 : 0,
      capexSpecial: 0,
    })),
    version: 1,
    lastModified: new Date().toISOString(),
    author: 'System',
    visibility: 'SHOW',
    marketConfidenceIndex: 7,
  },
  {
    id: '6',
    portfolioId: 'p2',
    name: 'Wireless Earbuds Pro',
    description: 'Premium earbuds with active noise cancellation.',
    businessUnit: 'Audio',
    marketSegment: 'Consumer',
    classification: 'Adaptation',
    qualitativeAssessment: {
      strategicFit: { alignment: 0.8, impact: 0.6, proprietaryFunction: 0.7, platformForGrowth: 0.6, durability: 0.7, synergies: 0.5, marketDefinition: 0.6, regulatoryImpact: 0.7, timeToMarketUrgency: 0.8 },
      commercialSuccess: { marketNeed: 0.9, marketMaturity: 0.7, competitivePositioning: 0.8, salesForceCapabilities: 0.9, marketKnowledge: 0.8 },
      technicalSuccess: { technologyGap: 0.7, technologyReadiness: 0.8, projectComplexity: 0.5, capabilitiesExistence: 0.8 },
    },
    financialData: Array.from({ length: 10 }, (_, i) => ({
      year: i + 1,
      volume: 200000 + (i * 20000),
      unitPrice: 149,
      cannibalization: 80000,
      synergySales: 20000,
      variableCosts: 100000 + (i * 10000),
      rdDisbursements: i === 0 ? 1500000 : 300000,
      marketingExpenses: i === 0 ? 2000000 : 600000,
      capexStandard: i === 0 ? 2500000 : 0,
      capexSpecial: i === 0 ? 500000 : 0,
    })),
    version: 1,
    lastModified: new Date().toISOString(),
    author: 'System',
    visibility: 'SHOW',
    marketConfidenceIndex: 9,
  },
  {
    id: '7',
    portfolioId: 'p3',
    name: 'Edge Computing Nodes',
    description: 'Distributed edge servers for low-latency processing.',
    businessUnit: 'Infrastructure',
    marketSegment: 'B2B',
    classification: 'Platform',
    qualitativeAssessment: {
      strategicFit: { alignment: 1.0, impact: 0.9, proprietaryFunction: 0.9, platformForGrowth: 1.0, durability: 0.9, synergies: 0.8, marketDefinition: 0.9, regulatoryImpact: 0.8, timeToMarketUrgency: 0.7 },
      commercialSuccess: { marketNeed: 0.9, marketMaturity: 0.4, competitivePositioning: 0.8, salesForceCapabilities: 0.5, marketKnowledge: 0.6 },
      technicalSuccess: { technologyGap: 0.3, technologyReadiness: 0.4, projectComplexity: 0.9, capabilitiesExistence: 0.6 },
    },
    financialData: Array.from({ length: 10 }, (_, i) => ({
      year: i + 1,
      volume: i < 3 ? 0 : 10000 * (i - 2),
      unitPrice: 5000,
      cannibalization: 0,
      synergySales: i < 3 ? 0 : 2000000 * (i - 2),
      variableCosts: i < 3 ? 0 : 20000000 * (i - 2),
      rdDisbursements: i < 4 ? 8000000 : 2000000,
      marketingExpenses: i === 3 ? 3000000 : 500000,
      capexStandard: i === 0 ? 15000000 : (i === 1 ? 10000000 : 0),
      capexSpecial: i === 2 ? 5000000 : 0,
    })),
    version: 1,
    lastModified: new Date().toISOString(),
    author: 'System',
    visibility: 'SHOW',
    marketConfidenceIndex: 6,
  },
  {
    id: '8',
    portfolioId: 'p3',
    name: 'AI Analytics Dashboard',
    description: 'SaaS product for enterprise data analytics.',
    businessUnit: 'Software',
    marketSegment: 'B2B',
    classification: 'Derivative',
    qualitativeAssessment: {
      strategicFit: { alignment: 0.8, impact: 0.6, proprietaryFunction: 0.7, platformForGrowth: 0.8, durability: 0.7, synergies: 0.9, marketDefinition: 0.8, regulatoryImpact: 0.7, timeToMarketUrgency: 0.9 },
      commercialSuccess: { marketNeed: 0.9, marketMaturity: 0.7, competitivePositioning: 0.6, salesForceCapabilities: 0.8, marketKnowledge: 0.7 },
      technicalSuccess: { technologyGap: 0.6, technologyReadiness: 0.8, projectComplexity: 0.5, capabilitiesExistence: 0.8 },
    },
    financialData: Array.from({ length: 10 }, (_, i) => ({
      year: i + 1,
      volume: i < 1 ? 0 : 5000 * i,
      unitPrice: 1200,
      cannibalization: i < 1 ? 0 : 500000 * i,
      synergySales: i < 1 ? 0 : 1000000 * i,
      variableCosts: i < 1 ? 0 : 1000000 * i,
      rdDisbursements: i < 2 ? 3000000 : 500000,
      marketingExpenses: i === 1 ? 2000000 : 800000,
      capexStandard: i === 0 ? 2000000 : 0,
      capexSpecial: 0,
    })),
    version: 1,
    lastModified: new Date().toISOString(),
    author: 'System',
    visibility: 'SHOW',
    marketConfidenceIndex: 8,
  }
];

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      globalSettings: defaultGlobalSettings,
      portfolios: defaultPortfolios,
      activePortfolioId: 'p1',
      businessCases: defaultBusinessCases,
      updateGlobalSettings: (updates) =>
        set((state) => ({
          globalSettings: { ...state.globalSettings, ...updates },
        })),
      addPortfolio: (portfolio) =>
        set((state) => ({
          portfolios: [...state.portfolios, portfolio],
          activePortfolioId: portfolio.id,
        })),
      updatePortfolio: (id, updates) =>
        set((state) => ({
          portfolios: state.portfolios.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        })),
      deletePortfolio: (id) =>
        set((state) => {
          const newPortfolios = state.portfolios.filter((p) => p.id !== id);
          return {
            portfolios: newPortfolios,
            activePortfolioId:
              state.activePortfolioId === id
                ? newPortfolios[0]?.id || null
                : state.activePortfolioId,
          };
        }),
      setActivePortfolio: (id) => set({ activePortfolioId: id }),
      addBusinessCase: (businessCase) =>
        set((state) => ({
          businessCases: [...state.businessCases, businessCase],
        })),
      updateBusinessCase: (id, updates) =>
        set((state) => ({
          businessCases: state.businessCases.map((bc) =>
            bc.id === id
              ? {
                  ...bc,
                  ...updates,
                  version: bc.version + 1,
                  lastModified: new Date().toISOString(),
                }
              : bc
          ),
        })),
      deleteBusinessCase: (id) =>
        set((state) => ({
          businessCases: state.businessCases.filter((bc) => bc.id !== id),
        })),
    }),
    {
      name: 'business-case-builder-storage',
    }
  )
);
