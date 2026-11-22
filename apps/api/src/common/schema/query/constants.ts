import { z } from "zod";

import { queryArray } from "./query-array";

export const stringList = queryArray(z.string()).optional();

export const searchText = z.string().max(500).optional();

export const sortOrderSchema = z.enum(["asc", "desc"]).meta({ id: "SortOrder" });
