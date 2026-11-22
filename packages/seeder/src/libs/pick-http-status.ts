import { faker } from "@faker-js/faker/locale/en";

interface PickHttpStatusParams {
  clientError: boolean;
  failed: boolean;
  method: string;
}

export const pickHttpStatus = ({ method, failed, clientError }: PickHttpStatusParams): number => {
  if (failed) {
    return faker.helpers.weightedArrayElement([
      { weight: 6, value: 500 },
      { weight: 2, value: 502 },
      { weight: 2, value: 503 },
      { weight: 1, value: 504 },
    ]);
  }

  if (clientError) {
    return faker.helpers.weightedArrayElement([
      { weight: 3, value: 400 },
      { weight: 3, value: 401 },
      { weight: 2, value: 403 },
      { weight: 6, value: 404 },
      { weight: 1, value: 409 },
      { weight: 2, value: 422 },
      { weight: 2, value: 429 },
    ]);
  }

  if (method === "POST") {
    return faker.datatype.boolean(0.6) ? 201 : 200;
  }

  if (method === "DELETE") {
    return 204;
  }

  if (method === "GET") {
    const roll = faker.number.float();

    if (roll < 0.06) {
      return 304;
    }

    return roll < 0.075 ? 301 : 200;
  }

  return 200;
};
