import { projectColors } from "@openperf/server/postgres";
import { z } from "zod";

export const projectColorSchema = z.enum(projectColors).meta({ id: "ProjectColor" });
