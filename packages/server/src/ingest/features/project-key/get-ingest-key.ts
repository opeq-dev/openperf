export const getIngestKey = (request: Request): string => {
  const authorization = request.headers.get("authorization") ?? "";

  if (authorization.startsWith("Bearer ")) {
    return authorization.slice(7);
  }

  const queryStart = request.url.indexOf("?");

  if (queryStart === -1) {
    return "";
  }

  const fragmentStart = request.url.indexOf("#", queryStart + 1);
  const query =
    fragmentStart === -1
      ? request.url.slice(queryStart + 1)
      : request.url.slice(queryStart + 1, fragmentStart);

  return new URLSearchParams(query).get("key")?.trim() ?? "";
};
