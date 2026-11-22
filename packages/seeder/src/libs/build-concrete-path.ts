import { faker } from "@faker-js/faker/locale/en";

export const buildConcretePath = (route: string): string =>
  route.replaceAll(":id", String(faker.number.int({ min: 1, max: 999 })));
