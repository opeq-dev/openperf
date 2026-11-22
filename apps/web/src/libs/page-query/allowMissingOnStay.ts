import { isNotFound } from "@/libs/api";

export const allowMissingOnStay = (cause: "enter" | "preload" | "stay") => (error: unknown) => {
  if (cause === "stay" && isNotFound(error)) {
    return undefined;
  }

  throw error;
};
