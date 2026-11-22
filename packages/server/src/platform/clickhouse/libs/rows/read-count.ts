import { isNullish } from "radashi";

export const readCount = (value: unknown): number => (isNullish(value) ? 0 : Number(value));
