import { afterAll } from "bun:test";

import { GlobalRegistrator } from "@happy-dom/global-registrator";

export const registerDom = (): void => {
  GlobalRegistrator.register({ url: "https://app.test/" });

  afterAll(async () => {
    await GlobalRegistrator.unregister();
  });
};
