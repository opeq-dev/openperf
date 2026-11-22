import { platforms } from "@openperf/shared";
import { z } from "zod";

export const platformSchema = z.enum(platforms).meta({ id: "Platform" });
