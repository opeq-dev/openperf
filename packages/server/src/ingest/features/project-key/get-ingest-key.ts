export const getIngestKey = (request: Request): string => {
  const authorization = request.headers.get("authorization") ?? "";

  if (authorization.startsWith("Bearer ")) {
    return authorization.slice(7);
  }

  const key = new URL(request.url).searchParams.get("key");
  return key?.trim() ?? "";
};
