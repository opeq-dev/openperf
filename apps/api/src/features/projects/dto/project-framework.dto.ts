import { projectFrameworks } from "@openperf/server/postgres";
import { z } from "zod";

export const projectFrameworkSchema = z.enum(projectFrameworks).meta({ id: "ProjectFramework" });
