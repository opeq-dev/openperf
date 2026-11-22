import { getIngestKey, isOriginAllowed, type ProjectKeyResolution } from "@openperf/server/ingest";

import { createJsonError } from "../http/create-json-error";

export type ProjectKeyResolver = (key: string) => Promise<null | ProjectKeyResolution>;

export const authenticateProjectKey = async (
  request: Request,
  resolve: ProjectKeyResolver,
): Promise<ProjectKeyResolution | Response> => {
  const resolved = await resolve(getIngestKey(request));

  if (!resolved) {
    return createJsonError({ status: 401, message: "Invalid ingestion key", request });
  }

  const origin = request.headers.get("origin") ?? undefined;

  if (!isOriginAllowed({ allowedOrigins: resolved.allowedOrigins, origin })) {
    return createJsonError({ status: 403, message: "Origin not allowed", request });
  }

  return resolved;
};
