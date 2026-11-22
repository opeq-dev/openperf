import { faker } from "@faker-js/faker/locale/en";

export const generateOpaqueId = (): string =>
  faker.string.alphanumeric({ length: 26, casing: "upper" });
