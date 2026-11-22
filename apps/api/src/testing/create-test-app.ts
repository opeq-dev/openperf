import { createApp } from "../create-app";
import { createTestEnvironment } from "./create-test-environment";

export const createTestApp = async () => {
  const app = await createApp(createTestEnvironment());
  await app.init();
  await app.getHttpAdapter().getInstance().ready();

  return app;
};
