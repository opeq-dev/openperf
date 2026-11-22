interface BuildRampRatesParams {
  maxRate: number;
  rate: number;
}

export const buildRampRates = ({ maxRate, rate }: BuildRampRatesParams): number[] =>
  rate > maxRate ? [] : [rate, ...buildRampRates({ rate: rate * 2, maxRate })];
