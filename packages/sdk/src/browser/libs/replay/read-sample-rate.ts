export interface ReadSampleRateParams {
  name: string;
  value: number | undefined;
}

export const readSampleRate = ({ name, value = 0 }: ReadSampleRateParams): number => {
  if (!(value >= 0 && value <= 1)) {
    throw new RangeError(`Invalid OpenPerf ${name}: expected a number from 0 to 1`);
  }

  return value;
};
