import { RAW_DATA, REGION_COUNTRIES_MAP } from './constants';
import { Plan } from './types';

// Helper to determine if a plan is "DayPass" (daily rate)
const isDayPassPlan = (name: string): boolean => {
  const lowerName = name.toLowerCase();
  // If it explicitly says DayPass, it's a daily plan
  if (lowerName.includes('daypass')) return true;
  // Note: Some plans say "Unlimited 4 Days" or "10GB/15Days" -> These are fixed total prices, not daily.
  // The logic seems to be: "DayPass" keyword indicates a daily rate unit.
  return false;
};

export const parseRawData = (): Plan[] => {
  const lines = RAW_DATA.trim().split('\n');
  const plans: Plan[] = [];

  lines.forEach((line, index) => {
    // Split by tab or multiple spaces
    const parts = line.split(/\t+/);
    if (parts.length >= 3) {
      const country = parts[0].trim(); // This acts as Category/Region
      const name = parts[1].trim();
      const priceStr = parts[2].trim();
      const priceCNY = parseFloat(priceStr);

      if (country && name && !isNaN(priceCNY)) {
        // Look up supported countries in the map
        const supportedCountries = REGION_COUNTRIES_MAP[country] || [country];

        plans.push({
          id: `plan-${index}`,
          country,
          name,
          priceCNY,
          isDayPass: isDayPassPlan(name),
          rawString: line,
          supportedCountries
        });
      }
    }
  });

  return plans;
};

export const formatCurrency = (amount: number, currency: 'CNY' | 'TWD'): string => {
  return new Intl.NumberFormat(currency === 'CNY' ? 'zh-CN' : 'zh-TW', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0, // Changed to 0 for cleaner look on TWD usually, but standard is fine
  }).format(amount);
};

export const calculateSellingPriceTWD = (costCNY: number): number => {
  // Formula: Round up RMB cost to nearest integer, then multiply by 10
  return Math.ceil(costCNY) * 10;
};