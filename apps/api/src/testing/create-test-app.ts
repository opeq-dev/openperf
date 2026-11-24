import type { NestFastifyApplication } from "@nestjs/platform-fastify";

import { createApp } from "../create-app";
import { createTestEnvironment } from "./create-test-environment";

let sharedApp: Promise<NestFastifyApplication> | undefined;

export const createTestApp = () => {
  sharedApp ??= (async () => {
    const app = await createApp(createTestEnvironment());
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
    Object.defineProperty(app, "close", { configurable: true, value: () => Promise.resolve() });

    return app;
  })();

  return sharedApp;
};
