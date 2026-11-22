import { readScalarText } from "./read-scalar-text";

export const readText = (value: unknown): string => readScalarText(value) ?? "";
