import type { NestFastifyApplication } from "@nestjs/platform-fastify";

import { ENVIRONMENT, type Environment } from "../config";

interface PostTestAuthParams {
  app: NestFastifyApplication;
  cookie?: string;
  path: string;
  payload: Record<string, unknown>;
  remoteAddress?: string;
}

export const postTestAuth = ({ app, cookie, path, payload, remoteAddress }: PostTestAuthParams) => {
  return app.inject({
    method: "POST",
    url: `/api/auth${path}`,
    remoteAddress: remoteAddress ?? `10.${crypto.getRandomValues(new Uint8Array(3)).join(".")}`,
    headers: {
      origin: app.get<Environment>(ENVIRONMENT).APP_DASHBOARD_ORIGIN,
      ...(cookie ? { cookie } : {}),
    },
    payload,
  });
};
