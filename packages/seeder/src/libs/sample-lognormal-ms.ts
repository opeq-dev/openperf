import { faker } from "@faker-js/faker/locale/en";

const normal = (): number => {
  const u1 = Math.max(faker.number.float(), Number.EPSILON);
  const u2 = faker.number.float();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
};

interface SampleLognormalMsParams {
  medianMs: number;
  sigma: number;
}

export const sampleLognormalMs = ({ medianMs, sigma }: SampleLognormalMsParams): number =>
  Math.max(1, Math.round(medianMs * Math.exp(sigma * normal())));
