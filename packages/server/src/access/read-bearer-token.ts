const BEARER = /^Bearer\s+(\S+)$/iu;

export const readBearerToken = (authorization: null | string | undefined) =>
  BEARER.exec(authorization ?? "")?.[1] ?? null;
