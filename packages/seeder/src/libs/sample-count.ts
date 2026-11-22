import { faker } from "@faker-js/faker/locale/en";

export const sampleCount = (expected: number): number =>
  Math.floor(expected) + Number(faker.datatype.boolean(expected % 1));
