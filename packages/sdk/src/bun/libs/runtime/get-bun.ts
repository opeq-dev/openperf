import type { BunRuntime } from "../../types";

const isBunRuntime = (value: unknown): value is BunRuntime => {
  return typeof value === "object" && value !== null && "serve" in value && "version" in value;
};

export const getBun = (): BunRuntime => {
  const bun: unknown = Reflect.get(globalThis, "Bun");

  if (!isBunRuntime(bun)) {
    throw new Error("Bun is not available in this runtime.");
  }

  return bun;
};
