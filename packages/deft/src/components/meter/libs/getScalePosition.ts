export interface GetScalePositionParams {
  good: number;
  poor: number;
  value: number;
}

const OVERSHOOT = 0.5;

export const getScalePosition = ({ good, poor, value }: GetScalePositionParams) => {
  if (value <= good) {
    return Math.max(value / good, 0) / 3;
  }

  if (value <= poor) {
    return (1 + (value - good) / (poor - good)) / 3;
  }

  return (2 + Math.min((value - poor) / (poor * OVERSHOOT), 1)) / 3;
};
