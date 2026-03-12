import { GlobalSettings } from '../types';

export const formatCurrency = (value: number, settings: GlobalSettings, maxFractionDigits = 2) => {
  const scaledValue = value / settings.currencyScale;
  
  let suffix = '';
  if (settings.currencyScale === 1000000) suffix = 'M';
  else if (settings.currencyScale === 1000) suffix = 'k';

  return `${settings.currencySymbol}${scaledValue.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFractionDigits,
  })}${suffix}`;
};

export const getCurrencyLabel = (settings: GlobalSettings) => {
  if (settings.currencyScale === 1000000) return `${settings.currencySymbol}M`;
  if (settings.currencyScale === 1000) return `${settings.currencySymbol}k`;
  return settings.currencySymbol;
};

export const formatYear = (yearIndex: number, settings: GlobalSettings) => {
  return `${settings.currentYear + yearIndex}`;
};
