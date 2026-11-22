import type { ParsedStackTrace } from "../../types";
import type { StackReading } from "./types";

export const toParsedStackTrace = ({ exceptions }: StackReading): ParsedStackTrace => {
  const [error, ...causes] = exceptions;

  return { title: error?.title ?? "", frames: error?.frames ?? [], causes };
};
