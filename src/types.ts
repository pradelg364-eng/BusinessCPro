export type ProjectClassification = 'Adaptation' | 'Derivative' | 'Platform';

export interface GlobalSettings {
  currentYear: number;
  currencySymbol: string;
  currencyScale: number; // e.g., 1 (Absolute), 1000 (Thousands), 1000000 (Millions)
  waccAdaptation: number;
  waccDerivative: number;
  waccPlatform: number;
}

export interface QualitativeAssessment {
  strategicFit: {
    alignment: number;
    impact: number;
    proprietaryFunction: number;
    platformForGrowth: number;
    durability: number;
    synergies: number;
    marketDefinition: number;
    regulatoryImpact: number;
    timeToMarketUrgency: number;
  };
  commercialSuccess: {
    marketNeed: number;
    marketMaturity: number;
    competitivePositioning: number;
    salesForceCapabilities: number;
    marketKnowledge: number;
  };
  technicalSuccess: {
    technologyGap: number;
    technologyReadiness: number;
    projectComplexity: number;
    capabilitiesExistence: number;
  };
}

export interface FinancialYearData {
  year: number;
  volume: number;
  actualVolume?: number;
  bookedVolume?: number;
  unitPrice: number;
  cannibalization: number;
  synergySales: number;
  variableCosts: number;
  rdDisbursements: number;
  marketingExpenses: number;
  capexStandard: number;
  capexSpecial: number;
}

export interface BusinessCase {
  id: string;
  portfolioId: string;
  name: string;
  description: string;
  businessUnit: string;
  marketSegment: string;
  classification: ProjectClassification;
  qualitativeAssessment: QualitativeAssessment;
  financialData: FinancialYearData[];
  version: number;
  lastModified: string;
  author: string;
  visibility: 'SHOW' | 'HIDE';
  marketConfidenceIndex: number; // 1-10
}

export interface Portfolio {
  id: string;
  name: string;
  description: string;
  type: 'Business Unit' | 'Market Segment' | 'Corporate';
  taxRate: number;
  globalCapexBudget: number;
  targetNpv: number;
  targetInnovationIndex: number;
  globalBaselineSales: Record<number, number>; // year -> sales
  globalBaselineEbit: Record<number, number>; // year -> ebit
}
