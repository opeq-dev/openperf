import type { SeedProjects } from "../types";

export const mapSeedProjects = (projectId: string): SeedProjects => ({
  api: projectId,
  inventory: projectId,
  orders: projectId,
  payments: projectId,
  web: projectId,
  worker: projectId,
});
