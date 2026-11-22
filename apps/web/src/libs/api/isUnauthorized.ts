import { isErrorResponse } from "./isErrorResponse";

export const isUnauthorized = (error: unknown) =>
  isErrorResponse(error) && "status" in error && error.status === 401;
