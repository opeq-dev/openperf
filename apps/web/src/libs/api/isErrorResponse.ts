import type { ErrorResponse } from "./generated";

export const isErrorResponse = (error: unknown): error is ErrorResponse => {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  return (
    "code" in error &&
    "message" in error &&
    typeof error.code === "string" &&
    typeof error.message === "string"
  );
};
