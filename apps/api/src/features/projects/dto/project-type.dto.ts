import { projectTypes } from "@openperf/server/postgres";
import { z } from "zod";

export const projectTypeSchema = z.enum(projectTypes).meta({ id: "ProjectType" });
