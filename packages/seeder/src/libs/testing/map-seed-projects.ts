import { demoServices } from "@openperf/server/ingest";
import { objectify } from "radashi";

import type { SeedProjects } from "../types";

export const mapSeedProjects = (projectId: string): SeedProjects =>
  objectify(
    demoServices,
    (service) => service.key,
    () => projectId,
  );
