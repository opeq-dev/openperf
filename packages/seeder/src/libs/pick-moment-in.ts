import { faker } from "@faker-js/faker/locale/en";

import { HOUR_MS } from "./constants";
import type { SeedHour } from "./list-seed-hours";

export const pickMomentIn = (hour: SeedHour): Date =>
  new Date(hour.start.getTime() + faker.number.int(HOUR_MS - 1000));
