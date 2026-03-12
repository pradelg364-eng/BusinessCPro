import { BusinessCase, FinancialYearData, ProjectClassification, GlobalSettings } from '../types';

export const getWACC = (classification: ProjectClassification, settings: GlobalSettings): number => {
  switch (classification) {
    case 'Adaptation':
      return settings.waccAdaptation;
    case 'Derivative':
      return settings.waccDerivative;
    case 'Platform':
      return settings.waccPlatform;
    default:
      return settings.waccDerivative;
  }
};

export const getHorizon = (classification: ProjectClassification): number => {
  switch (classification) {
    case 'Adaptation':
      return 3;
    case 'Derivative':
      return 5;
    case 'Platform':
      return 10;
    default:
      return 5;
  }
};

export const calculateQualitativeScores = (assessment: BusinessCase['qualitativeAssessment']) => {
  const sf = assessment.strategicFit;
  const cs = assessment.commercialSuccess;
  const ts = assessment.technicalSuccess;

  const strategicFitScore =
    (sf.alignment +
      sf.impact +
      sf.proprietaryFunction +
      sf.platformForGrowth +
      sf.durability +
      sf.synergies +
      sf.marketDefinition +
      sf.regulatoryImpact +
      sf.timeToMarketUrgency) /
    9;

  const commercialSuccessScore =
    (cs.marketNeed + cs.marketMaturity + cs.competitivePositioning + cs.salesForceCapabilities + cs.marketKnowledge) / 5;

  const technicalSuccessScore =
    (ts.technologyGap +
      ts.technologyReadiness +
      ts.projectComplexity +
      ts.capabilitiesExistence) /
    4;

  const feasibilityScore = commercialSuccessScore * technicalSuccessScore;

  const aggregateScore = strategicFitScore * 0.25 + feasibilityScore * 0.75;

  return {
    strategicFitScore,
    commercialSuccessScore,
    technicalSuccessScore,
    feasibilityScore,
    aggregateScore,
  };
};

export interface CalculatedYearData {
  year: number;
  grossTurnover: number;
  netTurnover: number;
  opEx: number;
  ebit: number;
  debtors: number;
  inventories: number;
  creditors: number;
  nwc: number;
  deltaNwc: number;
  depreciation: number;
  capex: number;
  cashFlow: number;
  discountedCashFlow: number;
}

export const calculateFinancials = (
  financialData: FinancialYearData[],
  classification: ProjectClassification,
  taxRate: number,
  settings: GlobalSettings
): { years: CalculatedYearData[]; npv: number; totalCapex: number; totalProjectExpensePV: number } => {
  const wacc = getWACC(classification, settings);
  const horizon = getHorizon(classification);

  let previousNwc = 0;
  let npv = 0;
  let totalCapex = 0;
  let totalProjectExpensePV = 0;

  // Simple straight-line depreciation tracking
  // Standard: 5 years, Special: 3 years
  const standardDepreciationSchedule: number[] = Array(horizon + 5).fill(0);
  const specialDepreciationSchedule: number[] = Array(horizon + 3).fill(0);

  const years: CalculatedYearData[] = [];

  for (let i = 0; i < horizon; i++) {
    const data = financialData[i] || {
      year: i + 1,
      volume: 0,
      unitPrice: 0,
      cannibalization: 0,
      synergySales: 0,
      variableCosts: 0,
      rdDisbursements: 0,
      marketingExpenses: 0,
      capexStandard: 0,
      capexSpecial: 0,
    };

    const grossTurnover = data.volume * data.unitPrice;
    const netTurnover = grossTurnover - data.cannibalization + data.synergySales;
    const opEx = data.variableCosts + data.rdDisbursements + data.marketingExpenses;
    const ebit = netTurnover - opEx;

    const debtors = netTurnover * 0.166;
    const inventories = data.variableCosts * 0.15;
    const creditors = data.variableCosts * 0.08;
    const nwc = debtors + inventories - creditors;
    const deltaNwc = nwc - previousNwc;
    previousNwc = nwc;

    const capex = data.capexStandard + data.capexSpecial;
    totalCapex += capex;

    // Add to depreciation schedules
    if (data.capexStandard > 0) {
      const annualDep = data.capexStandard / 5;
      for (let j = 0; j < 5; j++) {
        if (i + j < standardDepreciationSchedule.length) {
          standardDepreciationSchedule[i + j] += annualDep;
        }
      }
    }
    if (data.capexSpecial > 0) {
      const annualDep = data.capexSpecial / 3;
      for (let j = 0; j < 3; j++) {
        if (i + j < specialDepreciationSchedule.length) {
          specialDepreciationSchedule[i + j] += annualDep;
        }
      }
    }

    const depreciation = standardDepreciationSchedule[i] + specialDepreciationSchedule[i];

    const cashFlow = ebit * (1 - taxRate) + depreciation - capex - deltaNwc;
    const discountedCashFlow = cashFlow / Math.pow(1 + wacc, i + 1);
    
    // Project expense PV (OpEx discounted)
    const discountedOpEx = opEx / Math.pow(1 + wacc, i + 1);
    totalProjectExpensePV += discountedOpEx;

    npv += discountedCashFlow;

    years.push({
      year: i + 1,
      grossTurnover,
      netTurnover,
      opEx,
      ebit,
      debtors,
      inventories,
      creditors,
      nwc,
      deltaNwc,
      depreciation,
      capex,
      cashFlow,
      discountedCashFlow,
    });
  }

  return { years, npv, totalCapex, totalProjectExpensePV };
};
