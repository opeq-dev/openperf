import { z } from "zod";

interface QueryArrayBounds {
  max: number;
  min: number;
}

export const queryArray = <T extends z.ZodType>(item: T, bounds?: QueryArrayBounds) => {
  const array = z.array(item);

  return z.preprocess(
    (value) => (value === undefined || Array.isArray(value) ? value : [value]),
    bounds ? array.min(bounds.min).max(bounds.max) : array,
  );
};
