import { sift } from "radashi";

export const joinValues = (values: (null | string | undefined)[], separator = " ") =>
  sift(values).join(separator) || null;
