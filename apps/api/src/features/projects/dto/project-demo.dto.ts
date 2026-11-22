import { projectDemoStates } from "@openperf/server/postgres";
import { z } from "zod";

export const projectDemoSchema = z.enum(projectDemoStates).meta({ id: "ProjectDemo" });
