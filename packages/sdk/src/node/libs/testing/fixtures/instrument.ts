import { addHook } from "import-in-the-middle";

import { init } from "../../..";

init({ serviceName: "node-esm" });
addHook((url) => {
  process.stdout.write(`${url}\n`);
});
