import { PUBLIC_ENV_GLOBAL } from "./constants";
import type { PublicEnv } from "./types";

const isPublicEnv = (value: unknown): value is PublicEnv => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "apiOrigin" in value &&
    "appOrigin" in value &&
    "ingestOrigin" in value &&
    "mcpOrigin" in value &&
    typeof value.apiOrigin === "string" &&
    typeof value.appOrigin === "string" &&
    typeof value.ingestOrigin === "string" &&
    typeof value.mcpOrigin === "string"
  );
};

export const readGlobalPublicEnv = (): PublicEnv | undefined => {
  const value: unknown = Reflect.get(globalThis, PUBLIC_ENV_GLOBAL) as unknown;
  return isPublicEnv(value) ? value : undefined;
};
