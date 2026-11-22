import { ORIGINAL } from "./constants";
import type { Callable, Wrapped } from "./types";

export const isWrapped = <Value extends Callable>(value: Value): value is Wrapped<Value> => {
  return ORIGINAL in value;
};
