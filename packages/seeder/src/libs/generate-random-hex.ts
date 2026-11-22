import { faker } from "@faker-js/faker/locale/en";

export const generateRandomHex = (length: number): string =>
  faker.string.hexadecimal({ length, casing: "lower", prefix: "" });
