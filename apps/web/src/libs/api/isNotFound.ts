import { isErrorResponse } from "./isErrorResponse";

export const isNotFound = (error: unknown) =>
  isErrorResponse(error) &&
  (error.code === "HTTP_404" || ("status" in error && error.status === 404));
