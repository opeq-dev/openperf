import type { Healthz } from "./types";

export const createHealthRoutes = (healthz: Healthz) => ({
  "/healthz": { GET: healthz },
  "/health/live": { GET: () => Response.json({ status: "ok" }) },
});
