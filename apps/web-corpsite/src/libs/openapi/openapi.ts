import { createOpenAPI } from "fumadocs-openapi/server";

import { buildApiDocument } from "./buildApiDocument";

export const openapi = createOpenAPI({ input: { openperf: buildApiDocument } });
