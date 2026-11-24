import { setDefaultTimeout } from "bun:test";

import { GlobalRegistrator } from "@happy-dom/global-registrator";

GlobalRegistrator.register({ url: "https://app.test/" });
setDefaultTimeout(15_000);
