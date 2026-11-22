export const isUniqueViolation = (error: unknown): boolean =>
  error instanceof Error &&
  (("errno" in error && error.errno === "23505") ||
    ("code" in error && error.code === "23505") ||
    isUniqueViolation(error.cause));
