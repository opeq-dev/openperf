import { isNullish } from "radashi";

export const readOptionalNumber = (value: unknown): null | number => {
  if (isNullish(value) || value === "") {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};
