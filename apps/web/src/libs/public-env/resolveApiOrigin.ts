import { readGlobalPublicEnv } from "./readGlobalPublicEnv";

const DEFAULT_API_ORIGIN = "http://localhost:4000";

export const resolveApiOrigin = (): string =>
  typeof window === "undefined"
    ? (process.env.API_INTERNAL_ORIGIN ?? process.env.API_ORIGIN ?? DEFAULT_API_ORIGIN)
    : (readGlobalPublicEnv()?.apiOrigin ?? DEFAULT_API_ORIGIN);
