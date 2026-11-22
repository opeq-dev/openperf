const BASE_TRANSACTIONS_PER_DAY = 800;
const BASE_PAGE_VIEWS_PER_DAY = 500;

export interface SeedRates {
  pageViewsPerDay: number;
  transactionsPerDay: number;
}

interface ResolveRatesParams {
  volume: number;
}

export const resolveRates = ({ volume }: ResolveRatesParams): SeedRates => ({
  transactionsPerDay: Math.round(BASE_TRANSACTIONS_PER_DAY * volume),
  pageViewsPerDay: Math.round(BASE_PAGE_VIEWS_PER_DAY * volume),
});
