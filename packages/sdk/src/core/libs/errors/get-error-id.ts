import { createHexId } from "../ids";

const ids = new WeakMap<object, string>();

export const getErrorId = (error: unknown): string => {
  if (typeof error !== "object" || error === null) {
    return createHexId(16);
  }

  const id = ids.get(error) ?? createHexId(16);
  ids.set(error, id);
  return id;
};
