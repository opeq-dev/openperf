export const getCorsHeaders = (request: Request): Record<string, string> => {
  const origin = request.headers.get("origin");
  return origin === null
    ? {}
    : {
        "access-control-allow-origin": origin,
        "access-control-expose-headers": "retry-after",
        vary: "Origin",
      };
};
