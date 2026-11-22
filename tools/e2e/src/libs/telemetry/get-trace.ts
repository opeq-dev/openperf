import { inject } from "vite-plus/test";

import { fetchApi } from "../api";
import { traceSchema } from "./trace-schema";

export const getTrace = async (traceId: string) => {
  const path = `/api/v1/traces/${traceId}`;
  const response = await fetchApi({ path, session: inject("e2e") });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`GET ${path} failed with ${response.status}: ${await response.text()}`);
  }

  return traceSchema.parse(await response.json());
};
