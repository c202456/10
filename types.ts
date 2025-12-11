export interface Plan {
  id: string;
  country: string;
  name: string;
  priceCNY: number;
  isDayPass: boolean;
  rawString: string;
  supportedCountries: string[];
}

export interface GroupedPlans {
  fixedPlans: Plan[];
  dayPassPlans: Plan[];
}

export const EXCHANGE_RATE_CNY_TO_TWD = 4.5; // Approximate rate, can be made dynamic